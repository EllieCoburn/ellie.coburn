import "server-only";
import { and, asc, eq, gte, inArray, isNull, lte } from "drizzle-orm";
import type { DbOrTx } from "../db";
import { creditLedger, documents, families, invoices, paymentAllocations, payments, refunds } from "../db/schema";
import { sha256 } from "../auth/crypto";
import { getSettings } from "../settings";
import { formatDate } from "../core/time";
import { formatUsd } from "../core/money";
import { invoiceFilename, receiptFilename, renderInvoicePdf, renderReceiptPdf, renderStatementPdf, type StatementRow } from "../pdf/documents";

/**
 * Private documents. The original invoice PDF is rendered once from the issued
 * snapshot and kept in the database (never public storage); later payments, credit
 * and refunds never change it. Receipts are separate documents, also kept once.
 */

export const METHOD_LABEL: Record<string, string> = {
  stripe: "Online payment",
  zelle: "Zelle",
  check: "Check",
  cash: "Cash",
  bank_transfer: "Bank transfer",
  other: "Other",
};

export async function originalInvoicePdf(db: DbOrTx, invoiceId: string) {
  const [doc] = await db.select().from(documents).where(and(eq(documents.invoiceId, invoiceId), eq(documents.kind, "invoice_original")));
  if (doc) return { bytes: doc.bytes, filename: doc.filename };
  const [inv] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));
  if (!inv?.snapshot || inv.status === "draft") return null;
  const bytes = await renderInvoicePdf(inv.snapshot);
  const filename = invoiceFilename(inv.snapshot.number);
  await db
    .insert(documents)
    .values({ familyId: inv.familyId, kind: "invoice_original", invoiceId, filename, sha256: sha256(bytes), bytes })
    .onConflictDoNothing();
  const [stored] = await db.select().from(documents).where(and(eq(documents.invoiceId, invoiceId), eq(documents.kind, "invoice_original")));
  return { bytes: stored.bytes, filename: stored.filename };
}

export async function receiptPdf(db: DbOrTx, paymentId: string) {
  const [doc] = await db.select().from(documents).where(and(eq(documents.paymentId, paymentId), eq(documents.kind, "receipt")));
  if (doc) return { bytes: doc.bytes, filename: doc.filename };
  const [p] = await db.select().from(payments).where(eq(payments.id, paymentId));
  if (!p || !p.receiptNumber || (p.status !== "succeeded" && p.status !== "reversed")) return null;
  const [fam] = await db.select().from(families).where(eq(families.id, p.familyId));
  const allocs = await db
    .select({ number: invoices.number, amountCents: paymentAllocations.amountCents })
    .from(paymentAllocations)
    .innerJoin(invoices, eq(invoices.id, paymentAllocations.invoiceId))
    .where(eq(paymentAllocations.paymentId, p.id));
  const applied = allocs.filter((a) => a.number).map((a) => ({ number: a.number!, amountCents: a.amountCents }));
  const settings = await getSettings(db);
  const bytes = await renderReceiptPdf({
    business: settings.business,
    receiptNumber: p.receiptNumber,
    familyName: fam.displayName,
    receivedOn: p.receivedOn,
    amountCents: p.amountCents,
    method: METHOD_LABEL[p.method] ?? p.method,
    reference: p.method === "stripe" ? null : p.reference,
    appliedTo: applied,
    toCreditCents: p.amountCents - applied.reduce((n, a) => n + a.amountCents, 0),
    refundedCents: 0,
  });
  const filename = receiptFilename(p.receiptNumber);
  await db.insert(documents).values({ familyId: p.familyId, kind: "receipt", paymentId: p.id, filename, sha256: sha256(bytes), bytes }).onConflictDoNothing();
  return { bytes, filename };
}

/**
 * A statement of invoices and payments in a date range (by issue date and date
 * received). Used for account statements and annual payment summaries. It states
 * amounts only; it makes no claim about tax treatment.
 */
export async function statementPdf(db: DbOrTx, familyId: string, from: string, to: string, kind: "statement" | "annual") {
  const [fam] = await db.select().from(families).where(eq(families.id, familyId));
  if (!fam) return null;
  const { rows, summary } = await statementData(db, familyId, from, to);
  const settings = await getSettings(db);
  const year = from.slice(0, 4);
  const title = kind === "annual" ? `${year} Payment Summary` : "Account Statement";
  const bytes = await renderStatementPdf({
    business: settings.business,
    title,
    familyName: fam.displayName,
    rangeLabel: `${formatDate(from)} – ${formatDate(to)}`,
    rows,
    summary,
  });
  const slug = kind === "annual" ? `Payment-Summary-${year}` : `Statement-${from}-to-${to}`;
  return { bytes, filename: `Ellie-Coburn-${slug}.pdf` };
}

/** The statement's rows and totals, without rendering. */
export async function statementData(db: DbOrTx, familyId: string, from: string, to: string) {
  const invs = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.familyId, familyId), eq(invoices.status, "issued"), gte(invoices.issueDate, from), lte(invoices.issueDate, to)))
    .orderBy(asc(invoices.issueDate));
  const pays = await db
    .select()
    .from(payments)
    .where(and(eq(payments.familyId, familyId), eq(payments.status, "succeeded"), gte(payments.receivedOn, from), lte(payments.receivedOn, to)))
    .orderBy(asc(payments.receivedOn));
  const refs = pays.length
    ? await db
        .select()
        .from(refunds)
        .where(and(inArray(refunds.paymentId, pays.map((p) => p.id)), eq(refunds.status, "succeeded")))
    : [];
  // Credit Ellie added by hand (an opening balance or an adjustment), not backed by a
  // payment. Credit bought with a payment is already counted as that payment.
  const adjustments = await db
    .select()
    .from(creditLedger)
    .where(
      and(
        eq(creditLedger.familyId, familyId),
        inArray(creditLedger.entryType, ["opening", "adjustment"]),
        isNull(creditLedger.invoiceId),
        isNull(creditLedger.paymentId),
        gte(creditLedger.effectiveDate, from),
        lte(creditLedger.effectiveDate, to),
      ),
    );
  // Service invoices count at their full total: prepaid credit used on them was paid for
  // by a payment (listed) or added by hand (listed), so subtracting it here too would
  // count it twice. An advance request is a request for prepayment, not a charge.
  const services = invs.filter((i) => i.kind !== "advance");
  const rows: StatementRow[] = [
    ...invs.map((i) =>
      i.kind === "advance"
        ? { date: i.issueDate!, description: `Advance payment request ${i.number} (${formatUsd(i.totalCents)})`, chargeCents: null, paymentCents: null }
        : { date: i.issueDate!, description: `Invoice ${i.number}${i.creditAppliedCents ? `, ${formatUsd(i.creditAppliedCents)} paid from prepaid credit` : ""}`, chargeCents: i.totalCents, paymentCents: null },
    ),
    ...pays.map((p) => ({ date: p.receivedOn, description: `Payment received, ${METHOD_LABEL[p.method] ?? p.method}${p.receiptNumber ? `, receipt ${p.receiptNumber}` : ""}`, chargeCents: null, paymentCents: p.amountCents })),
    ...refs.map((r) => ({ date: r.refundedOn, description: "Refund", chargeCents: null, paymentCents: -r.amountCents })),
    ...adjustments.map((a) => ({ date: a.effectiveDate, description: `Prepaid credit ${a.entryType === "opening" ? "opening balance" : "adjustment"}: ${a.description}`, chargeCents: null, paymentCents: a.amountCents })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const paid = pays.reduce((n, p) => n + p.amountCents, 0) - refs.reduce((n, r) => n + r.amountCents, 0);
  const summary = [
    { label: "Invoiced for services", cents: services.reduce((n, i) => n + i.totalCents, 0) },
    { label: "Payments received, less refunds", cents: paid },
    ...(adjustments.length ? [{ label: "Prepaid credit adjustments", cents: adjustments.reduce((n, a) => n + a.amountCents, 0) }] : []),
  ];
  return { rows, summary };
}
