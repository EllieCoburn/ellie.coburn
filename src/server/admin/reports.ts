import "server-only";
import { and, asc, eq, gte, lte, ne } from "drizzle-orm";
import type { DbOrTx } from "../db";
import { creditLedger, families, invoiceLines, invoices, payments, refunds, services, supportBlocks } from "../db/schema";
import { creditBalances } from "../billing/ledger";
import { METHOD_LABEL } from "../billing/documents";
import { formatQuantity } from "../core/money";
import { invoiceRows } from "./queries";

const STATUS_WORD: Record<string, string> = { processing: "Processing", succeeded: "Received", failed: "Failed", reversed: "Reversed", pending: "Pending" };
const REFUND_WORD: Record<string, string> = { pending: "Pending", succeeded: "Completed", failed: "Failed" };

/**
 * Reports for the dashboard and their CSV exports. Every report reads issued records
 * only (drafts are not money); amounts are plain dollars with two decimals so a
 * spreadsheet reads them as numbers. Nothing private (notes) is exported.
 */

export type Cell = string | number | null;
export interface Report {
  title: string;
  filename: string;
  header: string[];
  rows: Cell[][];
}

const usd = (c: number | null | undefined) => (c == null ? null : (c / 100).toFixed(2));

export const REPORTS = {
  payments: "Payments received",
  billed: "Services billed",
  outstanding: "Outstanding invoices",
  overdue: "Overdue invoices",
  prepaid: "Prepaid balances",
  credit: "Prepaid credit activity",
  hours: "Hours by service and family",
  revenue: "Billed by service and family",
  fees: "Stripe fees",
  refunds: "Refunds",
} as const;
export type ReportName = keyof typeof REPORTS;
export const isReport = (s: unknown): s is ReportName => typeof s === "string" && s in REPORTS;

/** Lines of issued (not void) services invoices with an issue date in the range, with their service. */
async function billedLines(db: DbOrTx, from: string, to: string) {
  return db
    .select({
      issueDate: invoices.issueDate,
      number: invoices.number,
      family: families.displayName,
      serviceDate: invoiceLines.serviceDate,
      kind: invoiceLines.kind,
      description: invoiceLines.description,
      quantityMilli: invoiceLines.quantityMilli,
      unitLabel: invoiceLines.unitLabel,
      rateCents: invoiceLines.rateCents,
      amountCents: invoiceLines.amountCents,
      service: services.name,
      customService: supportBlocks.customServiceName,
    })
    .from(invoiceLines)
    .innerJoin(invoices, eq(invoices.id, invoiceLines.invoiceId))
    .innerJoin(families, eq(families.id, invoices.familyId))
    .leftJoin(supportBlocks, eq(supportBlocks.id, invoiceLines.blockId))
    .leftJoin(services, eq(services.id, supportBlocks.serviceId))
    .where(and(eq(invoices.status, "issued"), eq(invoices.kind, "services"), gte(invoices.issueDate, from), lte(invoices.issueDate, to)))
    .orderBy(asc(invoices.issueDate), asc(invoices.number), asc(invoiceLines.sortOrder));
}

const serviceOf = (l: { service: string | null; customService: string | null; kind: string }) =>
  l.service ?? l.customService ?? (l.kind === "discount" ? "Discounts" : l.kind === "fee" ? "Fees" : "Other");

function group<T>(items: T[], key: (t: T) => string, add: (t: T) => number) {
  const m = new Map<string, number>();
  for (const t of items) m.set(key(t), (m.get(key(t)) ?? 0) + add(t));
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

export async function buildReport(db: DbOrTx, name: ReportName, from: string, to: string, today: string): Promise<Report> {
  const base = { title: REPORTS[name], filename: `ellie-coburn-${name}-${from}-to-${to}.csv` };
  switch (name) {
    case "payments": {
      const rows = await db
        .select({ p: payments, family: families.displayName })
        .from(payments)
        .innerJoin(families, eq(families.id, payments.familyId))
        .where(and(gte(payments.receivedOn, from), lte(payments.receivedOn, to)))
        .orderBy(asc(payments.receivedOn));
      return {
        ...base,
        header: ["Date received", "Family", "Method", "Status", "Amount", "Stripe fee", "Receipt", "Reference"],
        rows: rows.map(({ p, family }) => [p.receivedOn, family, METHOD_LABEL[p.method], p.disputed ? "Disputed" : STATUS_WORD[p.status], usd(p.amountCents), usd(p.feeCents), p.receiptNumber, p.reference]),
      };
    }
    case "billed": {
      const lines = await billedLines(db, from, to);
      return {
        ...base,
        header: ["Issue date", "Invoice", "Family", "Service date", "Service", "Description", "Quantity", "Unit", "Rate", "Amount"],
        rows: lines.map((l) => [l.issueDate, l.number, l.family, l.serviceDate, serviceOf(l), l.description, l.quantityMilli != null ? formatQuantity(l.quantityMilli) : null, l.unitLabel, usd(l.rateCents), usd(l.amountCents)]),
      };
    }
    case "outstanding":
    case "overdue": {
      // As of today, whatever the date range.
      const rows = await invoiceRows(db, today, { status: name });
      return {
        ...base,
        filename: `ellie-coburn-${name}-${today}.csv`,
        header: ["Invoice", "Family", "Issue date", "Due date", "Total", "Paid and credit", "Processing", "Balance"],
        rows: rows.map((r) => [
          r.number,
          r.familyName,
          r.issueDate,
          r.dueDate,
          usd(r.totalCents),
          usd(r.money.creditAppliedCents + r.money.paidCents - r.money.refundedCents),
          usd(r.money.processingCents),
          usd(r.balanceCents - r.money.processingCents),
        ]),
      };
    }
    case "prepaid": {
      const fams = await db.select({ id: families.id, name: families.displayName }).from(families).orderBy(asc(families.displayName));
      const bal = await creditBalances(db, fams.map((f) => f.id));
      return {
        ...base,
        filename: `ellie-coburn-prepaid-${today}.csv`,
        header: ["Family", "Prepaid balance"],
        rows: fams.filter((f) => (bal.get(f.id) ?? 0) !== 0).map((f) => [f.name, usd(bal.get(f.id) ?? 0)]),
      };
    }
    case "credit": {
      const rows = await db
        .select({ e: creditLedger, family: families.displayName, number: invoices.number })
        .from(creditLedger)
        .innerJoin(families, eq(families.id, creditLedger.familyId))
        .leftJoin(invoices, eq(invoices.id, creditLedger.invoiceId))
        .where(and(gte(creditLedger.effectiveDate, from), lte(creditLedger.effectiveDate, to)))
        .orderBy(asc(creditLedger.effectiveDate), asc(creditLedger.createdAt));
      return {
        ...base,
        header: ["Date", "Family", "Type", "Description", "Invoice", "Amount"],
        rows: rows.map(({ e, family, number }) => [e.effectiveDate, family, e.entryType.replace(/_/g, " "), e.description, number, usd(e.amountCents)]),
      };
    }
    case "hours": {
      const lines = (await billedLines(db, from, to)).filter((l) => l.quantityMilli != null && /^hour/i.test(l.unitLabel ?? ""));
      return {
        ...base,
        header: ["Service", "Family", "Hours"],
        rows: group(lines, (l) => `${serviceOf(l)}\u0000${l.family}`, (l) => l.quantityMilli!).map(([k, v]) => [...k.split("\u0000"), formatQuantity(v)]),
      };
    }
    case "revenue": {
      const lines = await billedLines(db, from, to);
      return {
        ...base,
        header: ["Service", "Family", "Billed"],
        rows: group(lines, (l) => `${serviceOf(l)}\u0000${l.family}`, (l) => l.amountCents).map(([k, v]) => [...k.split("\u0000"), usd(v)]),
      };
    }
    case "fees": {
      const rows = await db
        .select({ p: payments, family: families.displayName })
        .from(payments)
        .innerJoin(families, eq(families.id, payments.familyId))
        .where(and(eq(payments.method, "stripe"), gte(payments.receivedOn, from), lte(payments.receivedOn, to)))
        .orderBy(asc(payments.receivedOn));
      return {
        ...base,
        header: ["Date received", "Family", "Receipt", "Amount", "Stripe fee", "Net"],
        rows: rows.map(({ p, family }) => [p.receivedOn, family, p.receiptNumber, usd(p.amountCents), usd(p.feeCents), p.feeCents != null ? usd(p.amountCents - p.feeCents) : null]),
      };
    }
    case "refunds": {
      const rows = await db
        .select({ r: refunds, family: families.displayName, method: payments.method, receipt: payments.receiptNumber })
        .from(refunds)
        .innerJoin(payments, eq(payments.id, refunds.paymentId))
        .innerJoin(families, eq(families.id, payments.familyId))
        .where(and(ne(refunds.status, "failed"), gte(refunds.refundedOn, from), lte(refunds.refundedOn, to)))
        .orderBy(asc(refunds.refundedOn));
      return {
        ...base,
        header: ["Date", "Family", "Original payment", "Method", "Status", "Reason", "Amount"],
        rows: rows.map(({ r, family, method, receipt }) => [r.refundedOn, family, receipt, METHOD_LABEL[method], REFUND_WORD[r.status], r.reason, usd(r.amountCents)]),
      };
    }
  }
}
