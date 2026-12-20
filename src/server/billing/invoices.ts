import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db, DbOrTx, Tx } from "../db";
import {
  blockSegments,
  families,
  familyMembers,
  invoiceCounters,
  invoiceLines,
  invoices,
  payments,
  paymentAllocations,
  refunds,
  supportBlocks,
  type InvoiceSnapshot,
} from "../db/schema";
import { audit } from "../audit";
import { creditToApply, invoiceTotals, lineAmount, type InvoiceMoney } from "../core/billing";
import { minutesToHoursMilli } from "../core/money";
import { addDays, formatTime, minutesBetween, toLocal } from "../core/time";
import { getSettings } from "../settings";
import { appendEntry, creditAppliedByInvoice, creditBalance, lockFamily } from "./ledger";
import { serviceName } from "./blocks";

/**
 * The native invoicing system. Drafts are freely editable; issuing assigns a number,
 * consumes prepaid credit, and freezes a snapshot (recipient, business details, lines,
 * totals) that later edits to rates, families or blocks can never change. Corrections
 * are voids and replacement invoices; nothing issued is rewritten.
 */

export class InvoiceError extends Error {}

export interface LineDraft {
  kind: "service" | "fee" | "discount" | "adjustment" | "advance";
  serviceDate: string | null;
  description: string;
  detail: string | null;
  quantityMilli: number | null;
  unitLabel: string | null;
  rateCents: number | null;
  amountCents: number | null;
  blockId?: string | null;
  segmentId?: string | null;
}

export interface DraftHeader {
  periodStart: string | null;
  periodEnd: string | null;
  issueDate: string | null;
  dueDate: string | null;
  message: string | null;
  paymentInstructions: string | null;
  privateNotes: string | null;
  plannedCreditCents: number;
}

async function lockDraft(tx: Tx, invoiceId: string) {
  const [inv] = await tx.select().from(invoices).where(eq(invoices.id, invoiceId)).for("update");
  if (!inv) throw new InvoiceError("Invoice not found.");
  if (inv.status !== "draft") throw new InvoiceError("Only drafts can be edited.");
  return inv;
}

/** Amounts on segment lines always come from the segment itself, so they can't drift. */
async function computeLines(tx: Tx, familyId: string, lines: LineDraft[]) {
  const segIds = lines.map((l) => l.segmentId).filter(Boolean) as string[];
  const segs = segIds.length
    ? await tx
        .select({ s: blockSegments, familyId: supportBlocks.familyId, blockId: supportBlocks.id })
        .from(blockSegments)
        .innerJoin(supportBlocks, eq(supportBlocks.id, blockSegments.blockId))
        .where(inArray(blockSegments.id, segIds))
    : [];
  const byId = new Map(segs.map((r) => [r.s.id, r]));
  return lines.map((l, i) => {
    if (!l.description.trim()) throw new InvoiceError(`Line ${i + 1} needs a description.`);
    let amount: number;
    let blockId = l.blockId ?? null;
    if (l.segmentId) {
      const seg = byId.get(l.segmentId);
      if (!seg || seg.familyId !== familyId) throw new InvoiceError(`Line ${i + 1} refers to support for another family.`);
      // An invoice-level rate override replaces the segment's rate.
      if (l.rateCents != null && seg.s.rateCents != null && l.rateCents !== seg.s.rateCents && l.quantityMilli != null) amount = lineAmount(l);
      else amount = seg.s.amountCents;
      blockId = seg.blockId;
    } else {
      amount = lineAmount({ kind: l.kind, quantityMilli: l.quantityMilli, rateCents: l.rateCents, amountCents: l.amountCents });
    }
    if (!Number.isSafeInteger(amount) || Math.abs(amount) > 100_000_000) throw new InvoiceError(`Line ${i + 1} has an invalid amount.`);
    return {
      sortOrder: i,
      kind: l.kind,
      serviceDate: l.serviceDate,
      description: l.description.trim().slice(0, 200),
      detail: l.detail?.trim().slice(0, 300) || null,
      quantityMilli: l.quantityMilli,
      unitLabel: l.unitLabel,
      rateCents: l.rateCents,
      amountCents: amount,
      blockId,
      segmentId: l.segmentId ?? null,
      claimsSegment: Boolean(l.segmentId),
    };
  });
}

async function writeLines(tx: Tx, invoiceId: string, familyId: string, lines: LineDraft[]) {
  const computed = await computeLines(tx, familyId, lines);
  await tx.delete(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId));
  if (computed.length) {
    try {
      await tx.insert(invoiceLines).values(computed.map((c) => ({ ...c, invoiceId })));
    } catch (e) {
      if (isUniqueViolation(e)) throw new InvoiceError("Some of this support is already on another invoice.");
      throw e;
    }
  }
  return invoiceTotals(computed);
}

export function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string }; message?: string };
  return err?.code === "23505" || err?.cause?.code === "23505" || /duplicate key|unique constraint/i.test(err?.message ?? "");
}

export async function createDraft(db: Db, familyId: string, kind: "services" | "advance", header: Partial<DraftHeader>, lines: LineDraft[], actor: string | null) {
  return db.transaction(async (tx) => {
    const [fam] = await tx.select().from(families).where(eq(families.id, familyId));
    if (!fam || fam.archivedAt) throw new InvoiceError("Choose an active family.");
    const [inv] = await tx
      .insert(invoices)
      .values({
        familyId,
        kind,
        periodStart: header.periodStart ?? null,
        periodEnd: header.periodEnd ?? null,
        issueDate: header.issueDate ?? null,
        dueDate: header.dueDate ?? null,
        message: header.message ?? null,
        paymentInstructions: header.paymentInstructions ?? null,
        privateNotes: header.privateNotes ?? null,
        plannedCreditCents: kind === "advance" ? 0 : header.plannedCreditCents ?? 0,
      })
      .returning();
    const totals = await writeLines(tx, inv.id, familyId, lines);
    const planned = kind === "advance" ? 0 : header.plannedCreditCents ?? (fam.autoApplyCredit ? totals.totalCents : 0);
    const [out] = await tx.update(invoices).set({ ...totals, plannedCreditCents: Math.max(0, planned), updatedAt: new Date() }).where(eq(invoices.id, inv.id)).returning();
    await audit(tx, { actor, action: "create_draft", entity: "invoice", entityId: inv.id, familyId, details: { kind, lines: lines.length } });
    return out;
  });
}

export async function saveDraft(db: Db, invoiceId: string, header: DraftHeader, lines: LineDraft[], actor: string | null) {
  return db.transaction(async (tx) => {
    const inv = await lockDraft(tx, invoiceId);
    const totals = await writeLines(tx, invoiceId, inv.familyId, lines);
    const [out] = await tx
      .update(invoices)
      .set({ ...header, plannedCreditCents: inv.kind === "advance" ? 0 : Math.max(0, header.plannedCreditCents), ...totals, updatedAt: new Date() })
      .where(eq(invoices.id, invoiceId))
      .returning();
    await audit(tx, { actor, action: "save_draft", entity: "invoice", entityId: invoiceId, familyId: inv.familyId, details: { lines: lines.length, totalCents: totals.totalCents } });
    return out;
  });
}

export async function deleteDraft(db: Db, invoiceId: string, actor: string | null) {
  await db.transaction(async (tx) => {
    const inv = await lockDraft(tx, invoiceId);
    await tx.delete(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId));
    await tx.delete(invoices).where(eq(invoices.id, invoiceId));
    await audit(tx, { actor, action: "delete_draft", entity: "invoice", entityId: invoiceId, familyId: inv.familyId });
  });
}

/** Lines for completed, unbilled segments, in date order. */
export async function linesFromSegments(db: DbOrTx, segmentIds: string[]): Promise<LineDraft[]> {
  if (!segmentIds.length) return [];
  const rows = await db
    .select({ s: blockSegments, b: supportBlocks })
    .from(blockSegments)
    .innerJoin(supportBlocks, eq(supportBlocks.id, blockSegments.blockId))
    .where(inArray(blockSegments.id, segmentIds))
    .orderBy(asc(supportBlocks.startsAt), asc(blockSegments.sortOrder));
  const out: LineDraft[] = [];
  for (const { s, b } of rows) {
    const service = await serviceName(db, b);
    const date = toLocal(b.startsAt, b.timezone).date;
    const timed = s.startsAt && s.endsAt;
    const detailParts = [s.description !== service ? s.description : null, timed ? `${formatTime(s.startsAt!, b.timezone)} – ${formatTime(s.endsAt!, b.timezone)}` : null].filter(Boolean);
    out.push({
      kind: s.kind === "discount" ? "discount" : s.kind === "flat_fee" || s.kind === "cancellation" ? "fee" : "service",
      serviceDate: date,
      description: s.kind === "flat_fee" || s.kind === "cancellation" || s.kind === "discount" ? s.description : service,
      detail: detailParts.join(" · ") || null,
      quantityMilli: timed ? minutesToHoursMilli(minutesBetween(s.startsAt!, s.endsAt!)) : null,
      unitLabel: timed ? "hour" : null,
      rateCents: timed ? s.rateCents : null,
      amountCents: s.amountCents,
      blockId: b.id,
      segmentId: s.id,
    });
  }
  return out;
}

/** Draft from selected blocks: every billable segment not already on a live invoice. */
export async function draftFromBlocks(db: Db, familyId: string, blockIds: string[], header: Partial<DraftHeader>, actor: string | null) {
  if (!blockIds.length) throw new InvoiceError("Choose at least one support block.");
  const claimed = db.select({ id: invoiceLines.segmentId }).from(invoiceLines).where(eq(invoiceLines.claimsSegment, true));
  const segs = await db
    .select({ id: blockSegments.id, familyId: supportBlocks.familyId, date: supportBlocks.startsAt })
    .from(blockSegments)
    .innerJoin(supportBlocks, eq(supportBlocks.id, blockSegments.blockId))
    .where(
      and(
        inArray(supportBlocks.id, blockIds),
        eq(supportBlocks.familyId, familyId),
        eq(supportBlocks.scheduleStatus, "completed"),
        eq(supportBlocks.billingStatus, "ready"),
        eq(blockSegments.billable, true),
        sql`${blockSegments.id} not in (${claimed})`,
      ),
    );
  if (!segs.length) throw new InvoiceError("Those blocks have nothing left to bill.");
  const lines = await linesFromSegments(db, segs.map((s) => s.id));
  const dates = lines.map((l) => l.serviceDate!).sort();
  return createDraft(db, familyId, "services", { periodStart: dates[0], periodEnd: dates.at(-1), ...header }, lines, actor);
}

async function nextNumber(tx: Tx, scope: string) {
  const [row] = await tx
    .insert(invoiceCounters)
    .values({ scope, next: 1 })
    .onConflictDoUpdate({ target: invoiceCounters.scope, set: { next: sql`${invoiceCounters.next} + 1` } })
    .returning({ next: invoiceCounters.next });
  return row.next;
}

export async function nextInvoiceNumber(tx: Tx, prefix: string, year: number) {
  const n = await nextNumber(tx, `${prefix}-${year}`);
  return `${prefix}-${year}-${String(n).padStart(4, "0")}`;
}

export async function nextReceiptNumber(tx: Tx, year: number) {
  const n = await nextNumber(tx, `R-${year}`);
  return `R-${year}-${String(n).padStart(4, "0")}`;
}

/**
 * Issues a draft: number, credit, snapshot, in one transaction. The family row is
 * locked first, so concurrent issues for the same family apply credit one at a time.
 */
export async function issueInvoice(db: Db, invoiceId: string, actor: string | null, today: string) {
  return db.transaction(async (tx) => {
    const draft = await lockDraft(tx, invoiceId);
    await lockFamily(tx, draft.familyId);
    const lines = await tx.select().from(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId)).orderBy(asc(invoiceLines.sortOrder));
    if (!lines.length) throw new InvoiceError("Add at least one line before issuing.");
    const totals = invoiceTotals(lines);
    if (totals.totalCents < 0) throw new InvoiceError("The total can't be negative.");
    const [fam] = await tx.select().from(families).where(eq(families.id, draft.familyId));
    const settings = await getSettings(tx);
    const issueDate = draft.issueDate ?? today;
    const dueDate = draft.dueDate ?? addDays(issueDate, fam.paymentTermsDays);

    const before = await creditBalance(tx, draft.familyId);
    const apply = draft.kind === "advance" ? 0 : creditToApply({ requestedCents: draft.plannedCreditCents, availableCents: before, totalCents: totals.totalCents });
    const number = await nextInvoiceNumber(tx, settings.invoicePrefix, Number(issueDate.slice(0, 4)));
    if (apply > 0) {
      await appendEntry(tx, {
        familyId: draft.familyId,
        entryType: "applied",
        amountCents: -apply,
        effectiveDate: issueDate,
        description: `Applied to invoice ${number}`,
        invoiceId,
        actor,
      });
    }
    const snapshot = await buildSnapshot(tx, draft, lines, { number, issueDate, dueDate, before, apply, totals });
    const [issued] = await tx
      .update(invoices)
      .set({ status: "issued", number, issueDate, dueDate, ...totals, creditAppliedCents: apply, snapshot, issuedAt: new Date(), updatedAt: new Date() })
      .where(eq(invoices.id, invoiceId))
      .returning();
    const blockIds = [...new Set(lines.map((l) => l.blockId).filter(Boolean))] as string[];
    if (blockIds.length) await tx.update(supportBlocks).set({ billingStatus: "invoiced", updatedAt: new Date() }).where(inArray(supportBlocks.id, blockIds));
    await audit(tx, { actor, action: "issue", entity: "invoice", entityId: invoiceId, familyId: draft.familyId, details: { number, totalCents: totals.totalCents, creditAppliedCents: apply } });
    return issued;
  });
}

type DraftRow = typeof invoices.$inferSelect;
type LineRow = typeof invoiceLines.$inferSelect;

/** The frozen document an invoice shows. Shared by issuing and the draft preview. */
async function buildSnapshot(
  db: DbOrTx,
  draft: DraftRow,
  lines: LineRow[],
  o: { number: string; issueDate: string; dueDate: string | null; before: number; apply: number; totals: ReturnType<typeof invoiceTotals> },
): Promise<InvoiceSnapshot> {
  const [fam] = await db.select().from(families).where(eq(families.id, draft.familyId));
  const settings = await getSettings(db);
  const [primary] = await db
    .select({ name: familyMembers.name })
    .from(familyMembers)
    .where(and(eq(familyMembers.familyId, draft.familyId), eq(familyMembers.isPrimary, true)));
  const noCredit = draft.kind === "advance" || (o.before === 0 && o.apply === 0);
  return {
    number: o.number,
    issueDate: o.issueDate,
    dueDate: o.dueDate,
    periodStart: draft.periodStart,
    periodEnd: draft.periodEnd,
    kind: draft.kind,
    billedTo: { name: fam.displayName, lines: [primary?.name, ...(fam.billingAddress ?? fam.serviceAddress ?? "").split("\n")].filter((x): x is string => Boolean(x && x.trim())) },
    business: settings.business,
    lines: lines.map((l) => ({
      sortOrder: l.sortOrder,
      kind: l.kind,
      serviceDate: l.serviceDate,
      description: l.description,
      detail: l.detail,
      quantityMilli: l.quantityMilli,
      unitLabel: l.unitLabel,
      rateCents: l.rateCents,
      amountCents: l.amountCents,
    })),
    ...o.totals,
    creditAppliedCents: o.apply,
    creditBalanceBeforeCents: noCredit ? null : o.before,
    creditBalanceAfterCents: noCredit ? null : o.before - o.apply,
    amountDueCents: o.totals.totalCents - o.apply,
    message: draft.message,
    paymentInstructions: draft.paymentInstructions ?? settings.defaultPaymentInstructions,
  };
}

/**
 * What a draft would look like if issued today, for the preview. Nothing is stored,
 * numbered or applied; the number reads "Draft".
 */
export async function draftSnapshot(db: DbOrTx, invoiceId: string, today: string): Promise<InvoiceSnapshot | null> {
  const [draft] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));
  if (!draft || draft.status !== "draft") return null;
  const lines = await db.select().from(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId)).orderBy(asc(invoiceLines.sortOrder));
  const totals = invoiceTotals(lines);
  const [fam] = await db.select({ terms: families.paymentTermsDays }).from(families).where(eq(families.id, draft.familyId));
  const issueDate = draft.issueDate ?? today;
  const dueDate = draft.dueDate ?? addDays(issueDate, fam.terms);
  const before = await creditBalance(db, draft.familyId);
  const apply = draft.kind === "advance" ? 0 : creditToApply({ requestedCents: draft.plannedCreditCents, availableCents: before, totalCents: Math.max(0, totals.totalCents) });
  return buildSnapshot(db, draft, lines, { number: "Draft", issueDate, dueDate, before, apply, totals });
}

/**
 * Voids an issued invoice. Credit it consumed is returned to the prepaid balance, and
 * any amount already paid on it moves to prepaid credit so it can be applied to the
 * replacement (or refunded). Its support blocks become billable again.
 */
export async function voidInvoice(db: Db, invoiceId: string, reason: string, actor: string | null, today: string, existingTx?: Tx) {
  const run = async (tx: Tx) => {
    const [inv] = await tx.select().from(invoices).where(eq(invoices.id, invoiceId)).for("update");
    if (!inv) throw new InvoiceError("Invoice not found.");
    if (inv.status !== "issued") throw new InvoiceError("Only issued invoices can be voided.");
    if (!reason.trim()) throw new InvoiceError("Give a reason for voiding.");
    await lockFamily(tx, inv.familyId);
    const money = (await invoiceMoney(tx, [invoiceId])).get(invoiceId)!;
    if (money.processingCents > 0) throw new InvoiceError("A payment on this invoice is still processing. Wait for it to settle first.");
    if (money.creditAppliedCents > 0) {
      await appendEntry(tx, {
        familyId: inv.familyId,
        entryType: "application_reversal",
        amountCents: money.creditAppliedCents,
        effectiveDate: today,
        description: `Credit returned from voided invoice ${inv.number}`,
        invoiceId,
        actor,
      });
    }
    // Advance payments are already prepaid credit; only service payments move.
    const net = inv.kind === "advance" ? 0 : money.paidCents - money.refundedCents;
    if (net > 0) {
      await appendEntry(tx, {
        familyId: inv.familyId,
        entryType: "adjustment",
        amountCents: net,
        effectiveDate: today,
        description: `Payment on voided invoice ${inv.number} moved to prepaid credit`,
        invoiceId,
        actor,
      });
    }
    await tx.update(invoiceLines).set({ claimsSegment: false }).where(eq(invoiceLines.invoiceId, invoiceId));
    const lines = await tx.select({ blockId: invoiceLines.blockId }).from(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId));
    const blockIds = [...new Set(lines.map((l) => l.blockId).filter(Boolean))] as string[];
    if (blockIds.length) await tx.update(supportBlocks).set({ billingStatus: "ready", updatedAt: new Date() }).where(inArray(supportBlocks.id, blockIds));
    const [out] = await tx.update(invoices).set({ status: "void", voidedAt: new Date(), voidReason: reason.trim(), updatedAt: new Date() }).where(eq(invoices.id, invoiceId)).returning();
    await audit(tx, { actor, action: "void", entity: "invoice", entityId: invoiceId, familyId: inv.familyId, details: { number: inv.number, movedToCreditCents: net, creditReturnedCents: money.creditAppliedCents } });
    return out;
  };
  return existingTx ? run(existingTx) : db.transaction(run);
}

/** Voids an invoice and opens a corrected draft with the same lines (re-claiming its support). */
export async function replaceInvoice(db: Db, invoiceId: string, reason: string, actor: string | null, today: string) {
  return db.transaction(async (tx) => {
    const before = (await invoiceMoney(tx, [invoiceId])).get(invoiceId);
    const old = await voidInvoice(db, invoiceId, reason, actor, today, tx);
    // What the family had already covered (credit and payments, both now prepaid credit)
    // is planned against the replacement, so they aren't asked to pay it twice.
    const carried = before ? before.creditAppliedCents + Math.max(0, before.paidCents - before.refundedCents) : 0;
    const lines = await tx.select().from(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId)).orderBy(asc(invoiceLines.sortOrder));
    const [draft] = await tx
      .insert(invoices)
      .values({
        familyId: old.familyId,
        kind: old.kind,
        periodStart: old.periodStart,
        periodEnd: old.periodEnd,
        // The family sees which invoice this one replaces (Ellie can reword it before issuing).
        message: [`This invoice replaces ${old.number}.`, old.message].filter(Boolean).join("\n\n"),
        paymentInstructions: old.paymentInstructions,
        plannedCreditCents: carried,
        replacesInvoiceId: old.id,
        subtotalCents: old.subtotalCents,
        discountCents: old.discountCents,
        totalCents: old.totalCents,
      })
      .returning();
    if (lines.length) {
      await tx.insert(invoiceLines).values(
        lines.map((l) => ({ ...l, id: undefined, invoiceId: draft.id, claimsSegment: Boolean(l.segmentId) })),
      );
    }
    await audit(tx, { actor, action: "replace", entity: "invoice", entityId: draft.id, familyId: old.familyId, details: { replaces: old.number } });
    return draft;
  });
}

/** A new draft with the same lines, without links to support (so nothing is billed twice). */
export async function duplicateInvoice(db: Db, invoiceId: string, actor: string | null) {
  const [src] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));
  if (!src) throw new InvoiceError("Invoice not found.");
  const lines = await db.select().from(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId)).orderBy(asc(invoiceLines.sortOrder));
  return createDraft(
    db,
    src.familyId,
    src.kind,
    { message: src.message, paymentInstructions: src.paymentInstructions, plannedCreditCents: 0 },
    lines.map((l) => ({ ...l, blockId: null, segmentId: null })),
    actor,
  );
}

/** Applies prepaid credit to an issued invoice's remaining balance. */
export async function applyCredit(db: Db, invoiceId: string, amountCents: number, actor: string | null, today: string) {
  return db.transaction(async (tx) => {
    const [inv] = await tx.select().from(invoices).where(eq(invoices.id, invoiceId)).for("update");
    if (!inv || inv.status !== "issued" || inv.kind !== "services") throw new InvoiceError("Credit can only be applied to an issued invoice.");
    await lockFamily(tx, inv.familyId);
    const m = (await invoiceMoney(tx, [invoiceId])).get(invoiceId)!;
    const owed = m.totalCents - m.creditAppliedCents - (m.paidCents - m.refundedCents) - m.processingCents;
    const apply = creditToApply({ requestedCents: amountCents, availableCents: await creditBalance(tx, inv.familyId), totalCents: owed });
    if (apply <= 0) throw new InvoiceError("There's no balance or credit to apply.");
    await appendEntry(tx, { familyId: inv.familyId, entryType: "applied", amountCents: -apply, effectiveDate: today, description: `Applied to invoice ${inv.number}`, invoiceId, actor });
    await tx.update(invoices).set({ creditAppliedCents: m.creditAppliedCents + apply, updatedAt: new Date() }).where(eq(invoices.id, invoiceId));
    return apply;
  });
}

// ---------------------------------------------------------------------------
// Reading money state

export interface InvoiceMoneyRow extends InvoiceMoney {
  id: string;
}

/** Live money state per invoice: credit (from the ledger), payments, refunds. */
export async function invoiceMoney(db: DbOrTx, ids: string[]): Promise<Map<string, InvoiceMoneyRow>> {
  const out = new Map<string, InvoiceMoneyRow>();
  if (!ids.length) return out;
  const invs = await db.select().from(invoices).where(inArray(invoices.id, ids));
  const credit = await creditAppliedByInvoice(db, ids);
  const alloc = await db
    .select({ invoiceId: paymentAllocations.invoiceId, status: payments.status, total: sql<string>`sum(${paymentAllocations.amountCents})` })
    .from(paymentAllocations)
    .innerJoin(payments, eq(payments.id, paymentAllocations.paymentId))
    .where(inArray(paymentAllocations.invoiceId, ids))
    .groupBy(paymentAllocations.invoiceId, payments.status);
  const refs = await db
    .select({ invoiceId: refunds.invoiceId, total: sql<string>`sum(${refunds.amountCents})` })
    .from(refunds)
    .where(and(inArray(refunds.invoiceId, ids), eq(refunds.status, "succeeded")))
    .groupBy(refunds.invoiceId);
  for (const inv of invs) {
    const a = alloc.filter((x) => x.invoiceId === inv.id);
    out.set(inv.id, {
      id: inv.id,
      status: inv.status,
      totalCents: inv.totalCents,
      creditAppliedCents: credit.get(inv.id) ?? 0,
      paidCents: Number(a.find((x) => x.status === "succeeded")?.total ?? 0),
      processingCents: Number(a.find((x) => x.status === "processing")?.total ?? 0),
      refundedCents: Number(refs.find((r) => r.invoiceId === inv.id)?.total ?? 0),
      dueDate: inv.dueDate,
    });
  }
  return out;
}

export async function familyInvoices(db: DbOrTx, familyId: string, opts: { includeDrafts: boolean }) {
  return db
    .select()
    .from(invoices)
    .where(and(eq(invoices.familyId, familyId), opts.includeDrafts ? undefined : inArray(invoices.status, ["issued", "void"])))
    .orderBy(desc(invoices.issueDate), desc(invoices.createdAt));
}
