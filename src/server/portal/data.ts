import "server-only";
import { and, asc, desc, eq, inArray, lt, ne, gt } from "drizzle-orm";
import type { DbOrTx } from "../db";
import { familyRates, invoices, paymentAllocations, payments, refunds, services, supportBlocks } from "../db/schema";
import { invoiceMoney } from "../billing/invoices";
import { creditBalance, ledgerHistory } from "../billing/ledger";
import { balanceDue, canPayOnline, isOverdue, paymentStatus, type PaymentStatus } from "../core/billing";

/**
 * Everything a family can see, always filtered by the family id from their session.
 * Columns are listed explicitly so private notes, overrides and billing configuration
 * can never reach a portal page, even by accident. The one deliberate exception is
 * `familyRateList`: a family's own agreed rates (Ellie, 2026-12-20, CLAUDE.md).
 */

const visibleBlock = {
  id: supportBlocks.id,
  startsAt: supportBlocks.startsAt,
  endsAt: supportBlocks.endsAt,
  timezone: supportBlocks.timezone,
  location: supportBlocks.location,
  familyNotes: supportBlocks.familyNotes,
  scheduleStatus: supportBlocks.scheduleStatus,
  updatedAt: supportBlocks.updatedAt,
  serviceName: services.name,
  customServiceName: supportBlocks.customServiceName,
} as const;

export type FamilyBlock = Awaited<ReturnType<typeof familyBlocks>>[number];

function shape<T extends { serviceName: string | null; customServiceName: string | null; scheduleStatus: string }>(rows: T[]) {
  return rows.map((r) => ({ ...r, service: r.customServiceName || r.serviceName || "Support", tentative: r.scheduleStatus === "tentative" }));
}

/** Blocks overlapping a range, cancelled ones included (shown as cancelled). */
export async function familyBlocks(db: DbOrTx, familyId: string, start: Date, end: Date) {
  const rows = await db
    .select(visibleBlock)
    .from(supportBlocks)
    .leftJoin(services, eq(services.id, supportBlocks.serviceId))
    .where(and(eq(supportBlocks.familyId, familyId), lt(supportBlocks.startsAt, end), gt(supportBlocks.endsAt, start)))
    .orderBy(asc(supportBlocks.startsAt));
  return shape(rows);
}

export async function upcomingBlocks(db: DbOrTx, familyId: string, now: Date, limit = 6) {
  const rows = await db
    .select(visibleBlock)
    .from(supportBlocks)
    .leftJoin(services, eq(services.id, supportBlocks.serviceId))
    .where(and(eq(supportBlocks.familyId, familyId), gt(supportBlocks.endsAt, now), ne(supportBlocks.scheduleStatus, "cancelled")))
    .orderBy(asc(supportBlocks.startsAt))
    .limit(limit);
  return shape(rows);
}

export async function pastBlocks(db: DbOrTx, familyId: string, now: Date, limit = 60) {
  const rows = await db
    .select(visibleBlock)
    .from(supportBlocks)
    .leftJoin(services, eq(services.id, supportBlocks.serviceId))
    .where(and(eq(supportBlocks.familyId, familyId), lt(supportBlocks.endsAt, now)))
    .orderBy(desc(supportBlocks.startsAt))
    .limit(limit);
  return shape(rows);
}

export async function familyBlock(db: DbOrTx, familyId: string, id: string) {
  if (!isUuid(id)) return null;
  const rows = await db
    .select(visibleBlock)
    .from(supportBlocks)
    .leftJoin(services, eq(services.id, supportBlocks.serviceId))
    .where(and(eq(supportBlocks.id, id), eq(supportBlocks.familyId, familyId)));
  return shape(rows)[0] ?? null;
}

export function isUuid(s: unknown): s is string {
  return typeof s === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
}

export interface FamilyInvoice {
  id: string;
  number: string;
  kind: "services" | "advance";
  status: "issued" | "void";
  issueDate: string;
  dueDate: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  totalCents: number;
  creditAppliedCents: number;
  balanceCents: number;
  payment: PaymentStatus;
  overdue: boolean;
  canPay: boolean;
  processingCents: number;
}

/** Issued and voided invoices (never drafts), with their live money state. */
export async function familyInvoiceList(db: DbOrTx, familyId: string, today: string): Promise<FamilyInvoice[]> {
  const rows = await db
    .select({ id: invoices.id, number: invoices.number, kind: invoices.kind, status: invoices.status, issueDate: invoices.issueDate, dueDate: invoices.dueDate, periodStart: invoices.periodStart, periodEnd: invoices.periodEnd, totalCents: invoices.totalCents })
    .from(invoices)
    .where(and(eq(invoices.familyId, familyId), inArray(invoices.status, ["issued", "void"])))
    .orderBy(desc(invoices.issueDate), desc(invoices.number));
  const money = await invoiceMoney(db, rows.map((r) => r.id));
  return rows.map((r) => {
    const m = money.get(r.id)!;
    return {
      ...r,
      number: r.number!,
      issueDate: r.issueDate!,
      status: r.status as "issued" | "void",
      creditAppliedCents: m.creditAppliedCents,
      balanceCents: r.status === "issued" ? Math.max(0, balanceDue(m)) : 0,
      payment: paymentStatus(m),
      overdue: isOverdue(m, today),
      canPay: canPayOnline(m),
      processingCents: m.processingCents,
    };
  });
}

export async function familyInvoice(db: DbOrTx, familyId: string, id: string) {
  if (!isUuid(id)) return null;
  const [inv] = await db
    .select({ id: invoices.id, familyId: invoices.familyId, status: invoices.status, snapshot: invoices.snapshot, voidReason: invoices.voidReason, replacesInvoiceId: invoices.replacesInvoiceId })
    .from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.familyId, familyId), inArray(invoices.status, ["issued", "void"])));
  if (!inv?.snapshot) return null;
  const m = (await invoiceMoney(db, [id])).get(id)!;
  // A corrected replacement points back to this one.
  const [replacement] = await db
    .select({ id: invoices.id, number: invoices.number })
    .from(invoices)
    .where(and(eq(invoices.replacesInvoiceId, id), eq(invoices.status, "issued")));
  return { ...inv, money: m, replacement: replacement ?? null };
}

/** Payments on an invoice, newest first, with receipt numbers (no private references). */
export async function invoicePayments(db: DbOrTx, familyId: string, invoiceId: string) {
  return db
    .select({ id: payments.id, receivedOn: payments.receivedOn, method: payments.method, status: payments.status, amountCents: paymentAllocations.amountCents, receiptNumber: payments.receiptNumber })
    .from(paymentAllocations)
    .innerJoin(payments, eq(payments.id, paymentAllocations.paymentId))
    .where(and(eq(paymentAllocations.invoiceId, invoiceId), eq(payments.familyId, familyId), inArray(payments.status, ["succeeded", "processing"])))
    .orderBy(desc(payments.receivedOn));
}

export async function familyPayments(db: DbOrTx, familyId: string) {
  return db
    .select({ id: payments.id, receivedOn: payments.receivedOn, method: payments.method, status: payments.status, amountCents: payments.amountCents, receiptNumber: payments.receiptNumber })
    .from(payments)
    .where(and(eq(payments.familyId, familyId), inArray(payments.status, ["succeeded", "processing"])))
    .orderBy(desc(payments.receivedOn), desc(payments.createdAt));
}

export async function familyPayment(db: DbOrTx, familyId: string, id: string) {
  if (!isUuid(id)) return null;
  const [p] = await db.select({ id: payments.id, status: payments.status, receiptNumber: payments.receiptNumber }).from(payments).where(and(eq(payments.id, id), eq(payments.familyId, familyId)));
  return p ?? null;
}

export async function familyRefunds(db: DbOrTx, familyId: string) {
  return db
    .select({ id: refunds.id, refundedOn: refunds.refundedOn, amountCents: refunds.amountCents, invoiceId: refunds.invoiceId })
    .from(refunds)
    .innerJoin(payments, eq(payments.id, refunds.paymentId))
    .where(and(eq(payments.familyId, familyId), eq(refunds.status, "succeeded")));
}

/** Prepaid credit history for the family: date, description, invoice, amount, running balance. */
export async function familyCredit(db: DbOrTx, familyId: string) {
  const [balance, history] = await Promise.all([creditBalance(db, familyId), ledgerHistory(db, familyId)]);
  const ids = [...new Set(history.map((h) => h.invoiceId).filter(Boolean))] as string[];
  const nums = ids.length ? await db.select({ id: invoices.id, number: invoices.number }).from(invoices).where(inArray(invoices.id, ids)) : [];
  const byId = new Map(nums.map((n) => [n.id, n.number]));
  return {
    balanceCents: balance,
    history: history.map((h) => ({ id: h.id, date: h.effectiveDate, description: h.description, invoiceId: h.invoiceId, invoiceNumber: h.invoiceId ? byId.get(h.invoiceId) ?? null : null, amountCents: h.amountCents, runningCents: h.runningCents })),
  };
}


/**
 * The family's own agreed rates, for billing adults only. Ellie's note on each rate
 * stays private; archived services are left out. Preferential pricing is shown only
 * where the family's rate is below the service's standard rate.
 */
export async function familyRateList(db: DbOrTx, familyId: string) {
  const rows = await db
    .select({ id: familyRates.id, service: services.name, unit: services.unit, rateCents: familyRates.rateCents, standardCents: services.defaultRateCents, archivedAt: services.archivedAt })
    .from(familyRates)
    .innerJoin(services, eq(services.id, familyRates.serviceId))
    .where(eq(familyRates.familyId, familyId))
    .orderBy(asc(services.sortOrder), asc(services.name));
  return rows
    .filter((r) => !r.archivedAt)
    .map((r) => ({
      id: r.id,
      service: r.service,
      unit: r.unit,
      rateCents: r.rateCents,
      standardCents: r.standardCents,
      discountPercent: r.standardCents > 0 && r.rateCents < r.standardCents ? Math.round(((r.standardCents - r.rateCents) / r.standardCents) * 1000) / 10 : null,
    }));
}
