import "server-only";
import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt, lte, ne, sql, gt } from "drizzle-orm";
import type { DbOrTx } from "../db";
import { blockSegments, creditLedger, families, familyMembers, familyRates, invoiceLines, invoices, paymentAllocations, payments, refunds, services, supportBlocks } from "../db/schema";
import { invoiceMoney } from "../billing/invoices";
import { creditBalances, creditBalance } from "../billing/ledger";
import { unbilledBlocks } from "../billing/blocks";
import { balanceDue, isOverdue, paymentStatus } from "../core/billing";
import { addDays, localDayRange, startOfMonth, addMonths } from "../core/time";

/** Read models for the dashboard. Everything here is administrator-only. */

export async function activeServices(db: DbOrTx, includeArchived = false) {
  return db
    .select()
    .from(services)
    .where(includeArchived ? undefined : isNull(services.archivedAt))
    .orderBy(asc(services.sortOrder), asc(services.name));
}

export async function familyOptions(db: DbOrTx, includeArchived = false) {
  return db
    .select({ id: families.id, name: families.displayName, archivedAt: families.archivedAt })
    .from(families)
    .where(includeArchived ? undefined : isNull(families.archivedAt))
    .orderBy(asc(families.displayName));
}

/** Blocks with family and service names for calendars and lists. */
export async function blocksBetween(db: DbOrTx, start: Date, end: Date, f: { familyId?: string; serviceId?: string; status?: string } = {}) {
  return db
    .select({
      id: supportBlocks.id,
      familyId: supportBlocks.familyId,
      familyName: families.displayName,
      startsAt: supportBlocks.startsAt,
      endsAt: supportBlocks.endsAt,
      timezone: supportBlocks.timezone,
      scheduleStatus: supportBlocks.scheduleStatus,
      billingStatus: supportBlocks.billingStatus,
      serviceId: supportBlocks.serviceId,
      serviceName: services.name,
      customServiceName: supportBlocks.customServiceName,
      tone: services.tone,
      location: supportBlocks.location,
      seriesId: supportBlocks.seriesId,
    })
    .from(supportBlocks)
    .innerJoin(families, eq(families.id, supportBlocks.familyId))
    .leftJoin(services, eq(services.id, supportBlocks.serviceId))
    .where(
      and(
        lt(supportBlocks.startsAt, end),
        gt(supportBlocks.endsAt, start),
        f.familyId ? eq(supportBlocks.familyId, f.familyId) : undefined,
        f.serviceId ? eq(supportBlocks.serviceId, f.serviceId) : undefined,
        f.status && ["tentative", "confirmed", "completed", "cancelled"].includes(f.status) ? eq(supportBlocks.scheduleStatus, f.status as "confirmed") : undefined,
      ),
    )
    .orderBy(asc(supportBlocks.startsAt));
}

/**
 * Overview figures, each counted once and labelled for what it is:
 * - collected: money received (payments less refunds) in the month, by date received;
 * - invoiced: totals of service invoices issued in the month, by issue date (earned);
 * - outstanding: what issued invoices still ask families to pay (receivables);
 * - prepaid: unused credit held for families (a liability, not revenue).
 */
export async function overview(db: DbOrTx, today: string) {
  const { start: todayStart } = localDayRange(today, today);
  const weekEnd = localDayRange(addDays(today, 7), addDays(today, 7)).end;
  const upcoming = await blocksBetween(db, todayStart, weekEnd);
  const unbilled = await unbilledBlocks(db);
  const unbilledCents = unbilled.reduce((n, u) => n + u.segments.reduce((m, s) => m + s.amountCents, 0), 0);
  const drafts = await db.select({ id: invoices.id, totalCents: invoices.totalCents }).from(invoices).where(eq(invoices.status, "draft"));
  const issued = await db.select({ id: invoices.id, familyId: invoices.familyId, number: invoices.number, dueDate: invoices.dueDate, kind: invoices.kind }).from(invoices).where(eq(invoices.status, "issued"));
  const money = await invoiceMoney(db, issued.map((i) => i.id));
  let outstanding = 0, overdue = 0, overdueCount = 0, outstandingCount = 0, processing = 0;
  for (const i of issued) {
    const m = money.get(i.id)!;
    const due = Math.max(0, balanceDue(m) - m.processingCents);
    processing += m.processingCents;
    if (due > 0) {
      outstanding += due;
      outstandingCount++;
      if (isOverdue(m, today)) {
        overdue += due;
        overdueCount++;
      }
    }
  }
  const monthStart = startOfMonth(today);
  const monthEnd = addDays(addMonths(monthStart, 1), -1);
  const [collected] = await db
    .select({ total: sql<string>`coalesce(sum(${payments.amountCents}), 0)` })
    .from(payments)
    .where(and(eq(payments.status, "succeeded"), gte(payments.receivedOn, monthStart), lte(payments.receivedOn, monthEnd)));
  const [refunded] = await db
    .select({ total: sql<string>`coalesce(sum(${refunds.amountCents}), 0)` })
    .from(refunds)
    .where(and(eq(refunds.status, "succeeded"), gte(refunds.refundedOn, monthStart), lte(refunds.refundedOn, monthEnd)));
  const [invoiced] = await db
    .select({ total: sql<string>`coalesce(sum(${invoices.totalCents}), 0)` })
    .from(invoices)
    .where(and(eq(invoices.status, "issued"), eq(invoices.kind, "services"), gte(invoices.issueDate, monthStart), lte(invoices.issueDate, monthEnd)));
  const [prepaid] = await db.select({ total: sql<string>`coalesce(sum(${creditLedger.amountCents}), 0)` }).from(creditLedger);
  return {
    upcoming,
    unbilledCount: unbilled.length,
    unbilledCents,
    draftCount: drafts.length,
    draftCents: drafts.reduce((n, d) => n + d.totalCents, 0),
    outstandingCents: outstanding,
    outstandingCount,
    overdueCents: overdue,
    overdueCount,
    processingCents: processing,
    collectedCents: Number(collected.total) - Number(refunded.total),
    invoicedCents: Number(invoiced.total),
    prepaidCents: Number(prepaid.total),
  };
}

export async function familiesList(db: DbOrTx, archived: boolean, today: string) {
  const fams = await db
    .select()
    .from(families)
    .where(archived ? isNotNull(families.archivedAt) : isNull(families.archivedAt))
    .orderBy(asc(families.displayName));
  const ids = fams.map((f) => f.id);
  if (!ids.length) return [];
  const credit = await creditBalances(db, ids);
  const issued = await db.select({ id: invoices.id, familyId: invoices.familyId }).from(invoices).where(and(eq(invoices.status, "issued"), inArray(invoices.familyId, ids)));
  const money = await invoiceMoney(db, issued.map((i) => i.id));
  const owed = new Map<string, { due: number; overdue: boolean }>();
  for (const i of issued) {
    const m = money.get(i.id)!;
    const d = Math.max(0, balanceDue(m) - m.processingCents);
    const cur = owed.get(i.familyId) ?? { due: 0, overdue: false };
    owed.set(i.familyId, { due: cur.due + d, overdue: cur.overdue || isOverdue(m, today) });
  }
  const next = await db
    .select({ familyId: supportBlocks.familyId, startsAt: sql<Date>`min(${supportBlocks.startsAt})` })
    .from(supportBlocks)
    .where(and(inArray(supportBlocks.familyId, ids), gt(supportBlocks.startsAt, new Date()), ne(supportBlocks.scheduleStatus, "cancelled")))
    .groupBy(supportBlocks.familyId);
  const adults = await db.select({ familyId: familyMembers.familyId, name: familyMembers.name, isPrimary: familyMembers.isPrimary }).from(familyMembers).where(and(inArray(familyMembers.familyId, ids), isNull(familyMembers.revokedAt)));
  return fams.map((f) => ({
    ...f,
    creditCents: credit.get(f.id) ?? 0,
    owedCents: owed.get(f.id)?.due ?? 0,
    overdue: owed.get(f.id)?.overdue ?? false,
    nextAt: next.find((n) => n.familyId === f.id)?.startsAt ?? null,
    adults: adults.filter((a) => a.familyId === f.id).sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary)).map((a) => a.name),
  }));
}

export async function familyDetail(db: DbOrTx, id: string) {
  const [f] = await db.select().from(families).where(eq(families.id, id));
  if (!f) return null;
  const members = await db.select().from(familyMembers).where(eq(familyMembers.familyId, id)).orderBy(desc(familyMembers.isPrimary), asc(familyMembers.createdAt));
  const rates = await db
    .select({ id: familyRates.id, serviceId: familyRates.serviceId, rateCents: familyRates.rateCents, note: familyRates.note })
    .from(familyRates)
    .where(eq(familyRates.familyId, id));
  return { family: f, members, rates, creditCents: await creditBalance(db, id) };
}

export async function invoiceRows(db: DbOrTx, today: string, f: { familyId?: string; status?: string } = {}) {
  const rows = await db
    .select({
      id: invoices.id,
      familyId: invoices.familyId,
      familyName: families.displayName,
      number: invoices.number,
      kind: invoices.kind,
      status: invoices.status,
      issueDate: invoices.issueDate,
      dueDate: invoices.dueDate,
      periodStart: invoices.periodStart,
      periodEnd: invoices.periodEnd,
      totalCents: invoices.totalCents,
      sentAt: invoices.sentAt,
      createdAt: invoices.createdAt,
    })
    .from(invoices)
    .innerJoin(families, eq(families.id, invoices.familyId))
    .where(and(f.familyId ? eq(invoices.familyId, f.familyId) : undefined, f.status === "draft" || f.status === "void" ? eq(invoices.status, f.status) : undefined))
    .orderBy(sql`${invoices.status} = 'draft' desc`, desc(invoices.issueDate), desc(invoices.createdAt));
  const money = await invoiceMoney(db, rows.map((r) => r.id));
  const out = rows.map((r) => {
    const m = money.get(r.id)!;
    return { ...r, money: m, balanceCents: r.status === "issued" ? Math.max(0, balanceDue(m)) : 0, payment: paymentStatus(m), overdue: isOverdue(m, today) };
  });
  if (f.status === "outstanding") return out.filter((r) => r.status === "issued" && r.balanceCents - r.money.processingCents > 0);
  if (f.status === "overdue") return out.filter((r) => r.overdue);
  if (f.status === "paid") return out.filter((r) => r.status === "issued" && r.balanceCents === 0);
  return out;
}

export async function invoiceWithLines(db: DbOrTx, id: string) {
  const [inv] = await db.select().from(invoices).where(eq(invoices.id, id));
  if (!inv) return null;
  const lines = await db.select().from(invoiceLines).where(eq(invoiceLines.invoiceId, id)).orderBy(asc(invoiceLines.sortOrder));
  const [fam] = await db.select().from(families).where(eq(families.id, inv.familyId));
  const money = (await invoiceMoney(db, [id])).get(id)!;
  const allocations = await db
    .select({ paymentId: payments.id, amountCents: paymentAllocations.amountCents, method: payments.method, status: payments.status, receivedOn: payments.receivedOn, receiptNumber: payments.receiptNumber, reference: payments.reference })
    .from(paymentAllocations)
    .innerJoin(payments, eq(payments.id, paymentAllocations.paymentId))
    .where(eq(paymentAllocations.invoiceId, id));
  return { inv, lines, family: fam, money, allocations };
}

export async function paymentRows(db: DbOrTx, f: { familyId?: string; from?: string; to?: string } = {}) {
  return db
    .select({
      id: payments.id,
      familyId: payments.familyId,
      familyName: families.displayName,
      method: payments.method,
      status: payments.status,
      amountCents: payments.amountCents,
      feeCents: payments.feeCents,
      receivedOn: payments.receivedOn,
      reference: payments.reference,
      receiptNumber: payments.receiptNumber,
      disputed: payments.disputed,
      privateNotes: payments.privateNotes,
    })
    .from(payments)
    .innerJoin(families, eq(families.id, payments.familyId))
    .where(and(f.familyId ? eq(payments.familyId, f.familyId) : undefined, f.from ? gte(payments.receivedOn, f.from) : undefined, f.to ? lte(payments.receivedOn, f.to) : undefined))
    .orderBy(desc(payments.receivedOn), desc(payments.createdAt));
}

export async function blockDetail(db: DbOrTx, id: string) {
  const [b] = await db.select().from(supportBlocks).where(eq(supportBlocks.id, id));
  if (!b) return null;
  const segs = await db.select().from(blockSegments).where(eq(blockSegments.blockId, id)).orderBy(asc(blockSegments.sortOrder));
  const lines = await db
    .select({ invoiceId: invoiceLines.invoiceId, segmentId: invoiceLines.segmentId, number: invoices.number, status: invoices.status })
    .from(invoiceLines)
    .innerJoin(invoices, eq(invoices.id, invoiceLines.invoiceId))
    .where(and(eq(invoiceLines.blockId, id), eq(invoiceLines.claimsSegment, true)));
  const [fam] = await db.select({ id: families.id, name: families.displayName, terms: families.terms }).from(families).where(eq(families.id, b.familyId));
  return { block: b, segments: segs, invoiceLines: lines, family: fam };
}
