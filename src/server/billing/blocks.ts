import "server-only";
import { and, asc, eq, gt, gte, inArray, lt, ne, notInArray, or, sql } from "drizzle-orm";
import type { Db, DbOrTx, Tx } from "../db";
import { blockSegments, familyRates, invoiceLines, recurrenceSeries, services, supportBlocks, type RecurrenceRule, type SegmentKind } from "../db/schema";
import { audit } from "../audit";
import { computeSegment, resolveRate, validateSegments, type SegmentInput } from "../core/billing";
import { expandSeries, validateRule } from "../core/recurrence";
import { DEFAULT_TZ, fromLocal, minutesBetween, toLocal } from "../core/time";

/**
 * Scheduling. A support block is one appointment; recurring schedules are expanded into
 * individual blocks that share a series. Billing (segments) hangs off each block and is
 * edited separately; invoices copy what they bill, so changing a block later never
 * alters an issued invoice.
 */

export class ScheduleError extends Error {}

export interface BlockFields {
  familyId: string;
  serviceId: string | null;
  customServiceName: string | null;
  location: string | null;
  familyNotes: string | null;
  privateNotes: string | null;
  rateOverrideCents: number | null;
  flatFeeCents: number | null;
  scheduleStatus: "tentative" | "confirmed" | "completed" | "cancelled";
}

export interface Overlap {
  id: string;
  familyId: string;
  startsAt: Date;
  endsAt: Date;
}

/** Other non-cancelled blocks (any family: Ellie can't be in two homes) overlapping a range. */
export async function findOverlaps(db: DbOrTx, ranges: { startsAt: Date; endsAt: Date }[], excludeIds: string[] = []): Promise<Overlap[]> {
  if (!ranges.length) return [];
  const conds = ranges.map((r) => and(lt(supportBlocks.startsAt, r.endsAt), gt(supportBlocks.endsAt, r.startsAt)));
  const rows = await db
    .select({ id: supportBlocks.id, familyId: supportBlocks.familyId, startsAt: supportBlocks.startsAt, endsAt: supportBlocks.endsAt })
    .from(supportBlocks)
    .where(and(ne(supportBlocks.scheduleStatus, "cancelled"), or(...conds), excludeIds.length ? notInArray(supportBlocks.id, excludeIds) : undefined));
  return rows;
}

export interface CreateBlocksInput extends BlockFields {
  date: string;
  startTime: string;
  /** End wall-clock time; at or before the start means it ends the next morning. */
  endTime: string;
  endDate?: string | null;
  recurrence?: RecurrenceRule | null;
  allowOverlap?: boolean;
  timezone?: string;
}

export async function createBlocks(db: Db, input: CreateBlocksInput, actor: string | null) {
  const tz = input.timezone ?? DEFAULT_TZ;
  if (!input.serviceId && !input.customServiceName?.trim()) throw new ScheduleError("Choose a service or enter a custom one.");
  const startsAt = fromLocal(input.date, input.startTime, tz);
  let endDate = input.endDate || input.date;
  if (!input.endDate && input.endTime <= input.startTime) {
    const d = new Date(`${input.date}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    endDate = d.toISOString().slice(0, 10);
  }
  const endsAt = fromLocal(endDate, input.endTime, tz);
  if (endsAt <= startsAt) throw new ScheduleError("The end must be after the start.");
  const duration = minutesBetween(startsAt, endsAt);
  if (duration > 24 * 60) throw new ScheduleError("A support block can be at most 24 hours.");

  let occurrences = [{ occurrenceDate: input.date, startsAt, endsAt }];
  if (input.recurrence) {
    const problem = validateRule(input.recurrence, input.date);
    if (problem) throw new ScheduleError(problem);
    const wall = (toMinutes(input.endTime) - toMinutes(input.startTime) + 1440) % 1440 || 1440;
    occurrences = expandSeries(input.recurrence, input.date, input.startTime, wall, tz);
    if (!occurrences.length) throw new ScheduleError("That pattern has no dates in the range.");
  }

  const overlaps = await findOverlaps(db, occurrences);
  if (overlaps.length && !input.allowOverlap) return { created: [], overlaps };

  const created = await db.transaction(async (tx) => {
    let seriesId: string | null = null;
    if (input.recurrence) {
      const [s] = await tx
        .insert(recurrenceSeries)
        .values({ familyId: input.familyId, rule: input.recurrence, startDate: input.date, startTime: input.startTime, durationMinutes: duration, timezone: tz })
        .returning();
      seriesId = s.id;
    }
    const rows = await tx
      .insert(supportBlocks)
      .values(
        occurrences.map((o) => ({
          ...pickFields(input),
          seriesId,
          occurrenceDate: seriesId ? o.occurrenceDate : null,
          startsAt: o.startsAt,
          endsAt: o.endsAt,
          timezone: tz,
        })),
      )
      .returning();
    await audit(tx, { actor, action: "schedule", entity: "support_block", entityId: rows[0].id, familyId: input.familyId, details: { count: rows.length, seriesId } });
    return rows;
  });
  return { created, overlaps };
}

function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function pickFields(f: BlockFields) {
  return {
    familyId: f.familyId,
    serviceId: f.serviceId,
    customServiceName: f.customServiceName?.trim() || null,
    location: f.location?.trim() || null,
    familyNotes: f.familyNotes?.trim() || null,
    privateNotes: f.privateNotes?.trim() || null,
    rateOverrideCents: f.rateOverrideCents,
    flatFeeCents: f.flatFeeCents,
    scheduleStatus: f.scheduleStatus,
  };
}

export type EditScope = "this" | "future" | "all";

export interface EditBlockInput extends Omit<BlockFields, "familyId"> {
  date: string;
  startTime: string;
  endTime: string;
  allowOverlap?: boolean;
}

/** True once a block has been completed or has billing on an invoice: history stays untouched. */
async function lockedBlockIds(db: DbOrTx, ids: string[]) {
  if (!ids.length) return new Set<string>();
  const billed = await db
    .selectDistinct({ id: invoiceLines.blockId })
    .from(invoiceLines)
    .where(and(inArray(invoiceLines.blockId, ids), eq(invoiceLines.claimsSegment, true)));
  const done = await db.select({ id: supportBlocks.id }).from(supportBlocks).where(and(inArray(supportBlocks.id, ids), inArray(supportBlocks.scheduleStatus, ["completed"])));
  return new Set([...billed.map((b) => b.id!), ...done.map((d) => d.id)]);
}

/**
 * Edits one block, it and the later blocks in its series, or the whole series. Only
 * upcoming, unbilled occurrences are changed by series edits; completed or invoiced
 * blocks (history) are never rewritten. Times shift by wall clock per occurrence.
 */
export async function editBlock(db: Db, blockId: string, scope: EditScope, input: EditBlockInput, actor: string | null) {
  const [block] = await db.select().from(supportBlocks).where(eq(supportBlocks.id, blockId));
  if (!block) throw new ScheduleError("Support block not found.");
  const tz = block.timezone;
  let targets = [block];
  if (scope !== "this" && block.seriesId) {
    const siblings = await db
      .select()
      .from(supportBlocks)
      .where(and(eq(supportBlocks.seriesId, block.seriesId), scope === "future" ? gte(supportBlocks.startsAt, block.startsAt) : undefined))
      .orderBy(asc(supportBlocks.startsAt));
    const locked = await lockedBlockIds(db, siblings.map((s) => s.id));
    targets = siblings.filter((s) => s.id === block.id || (!locked.has(s.id) && !s.detached));
  }
  const lockedTarget = await lockedBlockIds(db, [block.id]);
  if (lockedTarget.has(block.id) && scope === "this" && (await isInvoiced(db, block.id)))
    throw new ScheduleError("This block is on an invoice. Void or replace the invoice to change it.");

  const shiftDays = daysDiff(toLocal(block.startsAt, tz).date, input.date);
  const wall = (toMinutes(input.endTime) - toMinutes(input.startTime) + 1440) % 1440 || 1440;
  const plan = targets.map((t) => {
    const localDate = addDaysStr(toLocal(t.startsAt, tz).date, shiftDays);
    const startsAt = fromLocal(localDate, input.startTime, tz);
    const endMin = toMinutes(input.startTime) + wall;
    const endsAt = fromLocal(addDaysStr(localDate, Math.floor(endMin / 1440)), fromMin(endMin % 1440), tz);
    return { id: t.id, startsAt, endsAt };
  });
  const overlaps = await findOverlaps(db, plan, plan.map((p) => p.id));
  if (overlaps.length && !input.allowOverlap) return { updated: 0, overlaps };

  await db.transaction(async (tx) => {
    let seriesId = block.seriesId;
    if (scope === "future" && block.seriesId) {
      // Split: later occurrences move to a new series so earlier history keeps the original rule.
      const [orig] = await tx.select().from(recurrenceSeries).where(eq(recurrenceSeries.id, block.seriesId));
      const [next] = await tx
        .insert(recurrenceSeries)
        .values({ familyId: block.familyId, rule: orig.rule, startDate: input.date, startTime: input.startTime, durationMinutes: wall, timezone: tz })
        .returning();
      seriesId = next.id;
    }
    for (const p of plan) {
      const target = targets.find((t) => t.id === p.id)!;
      await tx
        .update(supportBlocks)
        .set({
          ...pickFields({ ...input, familyId: block.familyId }),
          // Series-wide edits leave each occurrence's own status alone.
          scheduleStatus: scope === "this" || p.id === block.id ? input.scheduleStatus : target.scheduleStatus,
          startsAt: p.startsAt,
          endsAt: p.endsAt,
          seriesId: scope === "future" ? seriesId : target.seriesId,
          detached: scope === "this" && Boolean(block.seriesId) ? true : target.detached,
          updatedAt: new Date(),
        })
        .where(eq(supportBlocks.id, p.id));
    }
    await audit(tx, { actor, action: `edit_block_${scope}`, entity: "support_block", entityId: blockId, familyId: block.familyId, details: { count: plan.length } });
  });
  return { updated: plan.length, overlaps };
}

async function isInvoiced(db: DbOrTx, blockId: string) {
  const [r] = await db.select({ id: invoiceLines.id }).from(invoiceLines).where(and(eq(invoiceLines.blockId, blockId), eq(invoiceLines.claimsSegment, true)));
  return Boolean(r);
}

function daysDiff(a: string, b: string) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}
function addDaysStr(d: string, n: number) {
  const t = new Date(`${d}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
function fromMin(n: number) {
  return `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
}

/** Cancels this, future or all occurrences (unbilled, uncompleted only). */
export async function cancelBlocks(db: Db, blockId: string, scope: EditScope, actor: string | null) {
  const [block] = await db.select().from(supportBlocks).where(eq(supportBlocks.id, blockId));
  if (!block) throw new ScheduleError("Support block not found.");
  let ids = [block.id];
  if (scope !== "this" && block.seriesId) {
    const rows = await db
      .select({ id: supportBlocks.id })
      .from(supportBlocks)
      .where(and(eq(supportBlocks.seriesId, block.seriesId), scope === "future" ? gte(supportBlocks.startsAt, block.startsAt) : undefined));
    const locked = await lockedBlockIds(db, rows.map((r) => r.id));
    ids = rows.map((r) => r.id).filter((id) => !locked.has(id));
  }
  if (!ids.length) return [];
  const rows = await db
    .update(supportBlocks)
    .set({ scheduleStatus: "cancelled", updatedAt: new Date() })
    .where(and(inArray(supportBlocks.id, ids), ne(supportBlocks.scheduleStatus, "completed")))
    .returning();
  await audit(db, { actor, action: `cancel_block_${scope}`, entity: "support_block", entityId: blockId, familyId: block.familyId, details: { count: rows.length } });
  return rows;
}

// ---------------------------------------------------------------------------
// Billing segments

export async function rateForBlock(db: DbOrTx, block: typeof supportBlocks.$inferSelect) {
  let serviceDefault: number | null = null;
  let unit: string = "hour";
  let familyRate: number | null = null;
  if (block.serviceId) {
    const [s] = await db.select().from(services).where(eq(services.id, block.serviceId));
    serviceDefault = s?.defaultRateCents ?? null;
    unit = s?.unit ?? "hour";
    const [fr] = await db.select().from(familyRates).where(and(eq(familyRates.familyId, block.familyId), eq(familyRates.serviceId, block.serviceId)));
    familyRate = fr?.rateCents ?? null;
  }
  return { ...resolveRate({ serviceDefaultCents: serviceDefault, familyRateCents: familyRate, appointmentRateCents: block.rateOverrideCents }), unit };
}

export async function serviceName(db: DbOrTx, block: { serviceId: string | null; customServiceName: string | null }) {
  if (block.customServiceName) return block.customServiceName;
  if (!block.serviceId) return "Support";
  const [s] = await db.select({ name: services.name }).from(services).where(eq(services.id, block.serviceId));
  return s?.name ?? "Support";
}

export interface SegmentRow {
  kind: SegmentKind;
  description: string;
  startsAt: Date | null;
  endsAt: Date | null;
  rateCents: number | null;
  amountCents: number | null;
  billable: boolean;
}

/**
 * Marks a block complete with the actual time worked. If it has no segments yet, one
 * default segment is created from the actual time and the resolved rate (plus the
 * block's flat fee), ready to review. Existing segments are left as they are.
 */
export async function completeBlock(db: Db, blockId: string, actual: { startsAt: Date; endsAt: Date }, actor: string | null) {
  if (actual.endsAt <= actual.startsAt) throw new ScheduleError("The end must be after the start.");
  return db.transaction(async (tx) => {
    const [block] = await tx.select().from(supportBlocks).where(eq(supportBlocks.id, blockId)).for("update");
    if (!block) throw new ScheduleError("Support block not found.");
    if (block.scheduleStatus === "cancelled") throw new ScheduleError("This block was cancelled.");
    if (await isInvoiced(tx, blockId)) throw new ScheduleError("This block is already on an invoice.");
    await tx
      .update(supportBlocks)
      .set({ actualStartsAt: actual.startsAt, actualEndsAt: actual.endsAt, scheduleStatus: "completed", billingStatus: block.billingStatus === "non_billable" ? "non_billable" : "ready", updatedAt: new Date() })
      .where(eq(supportBlocks.id, blockId));
    const existing = await tx.select({ id: blockSegments.id }).from(blockSegments).where(eq(blockSegments.blockId, blockId));
    if (!existing.length) {
      const { rateCents, unit } = await rateForBlock(tx, block);
      const name = await serviceName(tx, block);
      const rows: SegmentRow[] =
        unit === "hour"
          ? [{ kind: "active", description: name, startsAt: actual.startsAt, endsAt: actual.endsAt, rateCents, amountCents: null, billable: true }]
          : [{ kind: "flat_fee", description: name, startsAt: null, endsAt: null, rateCents: null, amountCents: rateCents, billable: true }];
      if (block.flatFeeCents) rows.push({ kind: "flat_fee", description: "Flat fee", startsAt: null, endsAt: null, rateCents: null, amountCents: block.flatFeeCents, billable: true });
      await insertSegments(tx, blockId, rows);
    }
    await audit(tx, { actor, action: "complete_block", entity: "support_block", entityId: blockId, familyId: block.familyId });
  });
}

async function insertSegments(tx: Tx, blockId: string, rows: SegmentRow[]) {
  if (!rows.length) return;
  await tx.insert(blockSegments).values(
    rows.map((r, i) => {
      const c = computeSegment(r as SegmentInput);
      return { blockId, sortOrder: i, kind: r.kind, description: r.description.trim(), startsAt: r.startsAt, endsAt: r.endsAt, rateCents: r.rateCents, amountCents: c.amountCents, billable: r.billable };
    }),
  );
}

/** Replaces a block's segments after validating them. Refused once any segment is on an invoice. */
export async function saveSegments(db: Db, blockId: string, rows: SegmentRow[], actor: string | null) {
  return db.transaction(async (tx) => {
    const [block] = await tx.select().from(supportBlocks).where(eq(supportBlocks.id, blockId)).for("update");
    if (!block) throw new ScheduleError("Support block not found.");
    if (await isInvoiced(tx, blockId)) throw new ScheduleError("These segments are on an invoice. Void or replace the invoice to change them.");
    const window = { start: block.actualStartsAt ?? block.startsAt, end: block.actualEndsAt ?? block.endsAt };
    const problems = validateSegments(rows as SegmentInput[], window);
    if (problems.length) return { problems };
    await tx.delete(blockSegments).where(eq(blockSegments.blockId, blockId));
    await insertSegments(tx, blockId, rows);
    await audit(tx, { actor, action: "save_segments", entity: "support_block", entityId: blockId, familyId: block.familyId, details: { count: rows.length } });
    return { problems: [] };
  });
}

export async function setBillingStatus(db: DbOrTx, blockId: string, status: "ready" | "non_billable" | "not_ready", actor: string | null) {
  if (await isInvoiced(db, blockId)) throw new ScheduleError("This block is already on an invoice.");
  const [b] = await db.update(supportBlocks).set({ billingStatus: status, updatedAt: new Date() }).where(eq(supportBlocks.id, blockId)).returning();
  if (b) await audit(db, { actor, action: `billing_${status}`, entity: "support_block", entityId: blockId, familyId: b.familyId });
}

/** Completed, billable blocks with at least one segment that isn't on a live invoice. */
export async function unbilledBlocks(db: DbOrTx, opts: { familyId?: string; from?: Date; to?: Date } = {}) {
  const claimed = db.select({ id: invoiceLines.segmentId }).from(invoiceLines).where(eq(invoiceLines.claimsSegment, true));
  const rows = await db
    .select({ block: supportBlocks, segment: blockSegments })
    .from(supportBlocks)
    .innerJoin(blockSegments, eq(blockSegments.blockId, supportBlocks.id))
    .where(
      and(
        eq(supportBlocks.scheduleStatus, "completed"),
        eq(supportBlocks.billingStatus, "ready"),
        eq(blockSegments.billable, true),
        sql`${blockSegments.id} not in (${claimed})`,
        opts.familyId ? eq(supportBlocks.familyId, opts.familyId) : undefined,
        opts.from ? gte(supportBlocks.startsAt, opts.from) : undefined,
        opts.to ? lt(supportBlocks.startsAt, opts.to) : undefined,
      ),
    )
    .orderBy(asc(supportBlocks.startsAt), asc(blockSegments.sortOrder));
  const map = new Map<string, { block: typeof supportBlocks.$inferSelect; segments: (typeof blockSegments.$inferSelect)[] }>();
  for (const r of rows) {
    const e = map.get(r.block.id) ?? { block: r.block, segments: [] };
    e.segments.push(r.segment);
    map.set(r.block.id, e);
  }
  return [...map.values()];
}

