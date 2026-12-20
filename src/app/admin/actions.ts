"use server";

import { redirect } from "next/navigation";
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/server/db";
import * as s from "@/server/db/schema";
import { requireAdmin } from "@/server/auth/session";
import { audit } from "@/server/audit";
import { createInvitation, isEmail, normalizeEmail, revokeMember as revokeMemberCore } from "@/server/auth/core";
import { cancelBlocks, completeBlock as completeBlockCore, createBlocks, editBlock, saveSegments as saveSegmentsCore, setBillingStatus, type EditScope, type SegmentRow } from "@/server/billing/blocks";
import {
  applyCredit as applyCreditCore,
  createDraft,
  deleteDraft as deleteDraftCore,
  draftFromBlocks,
  duplicateInvoice as duplicateCore,
  issueInvoice,
  linesFromSegments,
  replaceInvoice as replaceCore,
  saveDraft,
  voidInvoice as voidCore,
  type LineDraft,
} from "@/server/billing/invoices";
import { recordExternalPayment, recordRefund, reverseExternalPayment, type ExternalPaymentInput } from "@/server/billing/payments";
import { expireOpenCheckouts, refundStripePayment } from "@/server/billing/stripe";
import { addCreditEntry, reverseEntry } from "@/server/billing/ledger";
import { unbilledBlocks } from "@/server/billing/blocks";
import { loadStarterCatalog } from "@/server/catalog";
import { getSettings, portalUrl, saveSettings as saveSettingsCore, type PortalSettings } from "@/server/settings";
import { deliveryMode, sendEmail } from "@/server/email/deliver";
import { invitationEmail } from "@/server/email/templates";
import { notifyBlock, sendInvoice as sendInvoiceCore, sendPaymentConfirmation, sendPrepaidUpdate } from "@/server/email/notify";
import { formatUsd, parseUsd, parseQuantity } from "@/server/core/money";
import { fromLocal, isValidDate, isValidTime, todayLocal } from "@/server/core/time";
import { BILLING_UNITS, PAYMENT_METHODS, SEGMENT_KINDS } from "@/server/db/schema";
import { isUuid } from "@/server/portal/data";

// ---------------------------------------------------------------------------
// Helpers. Every action starts with requireAdmin(): a signed-in administrator who
// has passed two-step verification. Messages travel in the URL, so they never
// contain family details.

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const opt = (f: FormData, k: string) => str(f, k) || null;
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
const id = (f: FormData, k: string) => {
  const v = str(f, k);
  return isUuid(v) ? v : null;
};
const date = (f: FormData, k: string) => {
  const v = str(f, k);
  return isValidDate(v) ? v : null;
};
const cents = (f: FormData, k: string) => parseUsd(str(f, k));

/**
 * A typo in an amount must never be saved as $0 or as "no amount" (which would, for
 * example, silently remove a family's rate). Empty fields are fine; anything else must
 * read as dollars.
 */
const AMOUNT_ERROR = "Enter amounts in dollars, like 55 or 55.00. Nothing was saved.";
const HOURS_ERROR = "Enter hours as a number, like 3 or 1.5. Nothing was saved.";
function badAmount(f: FormData, ...keys: string[]) {
  return keys.some((k) => str(f, k) !== "" && cents(f, k) == null);
}
function badHours(f: FormData, k: string) {
  const v = str(f, k);
  return v !== "" && !(Number.isFinite(Number(v)) && Number(v) > 0);
}

function go(path: string, kind: "notice" | "error", msg: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);
}

function messageOf(e: unknown) {
  if (e instanceof Error && e.constructor.name !== "Error" && !/Failed query|violates|duplicate key/i.test(e.message)) return e.message;
  if (e instanceof Error && /^(This|That|Only|Choose|Enter|Add|Give|Line|Those|Some|A |The |There|Online|Invoice|Credit|Explain)/.test(e.message)) return e.message;
  console.error("[admin] action failed", e instanceof Error ? e.name : "error");
  return "Something went wrong. Nothing was changed.";
}

async function attempt<T>(fn: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  try {
    return { ok: true, value: await fn() };
  } catch (e) {
    return { ok: false, error: messageOf(e) };
  }
}

// ---------------------------------------------------------------------------
// Families

function familyFields(f: FormData) {
  return {
    displayName: str(f, "displayName").slice(0, 80),
    serviceAddress: opt(f, "serviceAddress"),
    billingAddress: opt(f, "billingAddress"),
    preferredContact: (["email", "phone", "text"].includes(str(f, "preferredContact")) ? str(f, "preferredContact") : "email") as "email",
    agreementStart: date(f, "agreementStart"),
    agreementEnd: date(f, "agreementEnd"),
    paymentTermsDays: Math.max(0, Math.min(90, Number(str(f, "paymentTermsDays")) || 0)),
    billingFrequency: (["weekly", "biweekly", "monthly", "per_service", "custom"].includes(str(f, "billingFrequency")) ? str(f, "billingFrequency") : "weekly") as "weekly",
    autoApplyCredit: bool(f, "autoApplyCredit"),
    notifyAppointments: bool(f, "notifyAppointments"),
    sendReminders: bool(f, "sendReminders"),
    emailInvoices: bool(f, "emailInvoices"),
    terms: {
      minimumMinutes: str(f, "termsMinimumHours") ? Math.round(Number(str(f, "termsMinimumHours")) * 60) || null : null,
      restPeriod: str(f, "termsRest"),
      extendedHours: str(f, "termsExtended"),
      cancellation: str(f, "termsCancellation"),
      other: str(f, "termsOther"),
    },
  };
}

export async function createFamily(f: FormData) {
  const admin = await requireAdmin();
  if (badHours(f, "termsMinimumHours")) go("/admin/families/new", "error", HOURS_ERROR);
  const fields = familyFields(f);
  if (!fields.displayName) go("/admin/families/new", "error", "Enter the family's name.");
  const name = str(f, "adultName");
  const email = str(f, "adultEmail") ? normalizeEmail(str(f, "adultEmail")) : null;
  if (email && !isEmail(email)) go("/admin/families/new", "error", "Enter a valid email address.");
  const db = getDb();
  const fam = await db.transaction(async (tx) => {
    const [row] = await tx.insert(s.families).values(fields).returning();
    if (name) await tx.insert(s.familyMembers).values({ familyId: row.id, name, email, phone: opt(f, "adultPhone"), isPrimary: true, access: "full" });
    await audit(tx, { actor: admin.userId, action: "create_family", entity: "family", entityId: row.id, familyId: row.id });
    return row;
  });
  go(`/admin/families/${fam.id}`, "notice", "Family added.");
}

export async function updateFamily(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  if (!familyId) redirect("/admin/families");
  if (badHours(f, "termsMinimumHours")) go(`/admin/families/${familyId}`, "error", HOURS_ERROR);
  const fields = familyFields(f);
  if (!fields.displayName) go(`/admin/families/${familyId}`, "error", "Enter the family's name.");
  const db = getDb();
  await db.update(s.families).set({ ...fields, updatedAt: new Date() }).where(eq(s.families.id, familyId));
  await audit(db, { actor: admin.userId, action: "update_family", entity: "family", entityId: familyId, familyId });
  go(`/admin/families/${familyId}`, "notice", "Saved.");
}

export async function saveFamilyNotes(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  if (!familyId) redirect("/admin/families");
  const db = getDb();
  await db.update(s.families).set({ privateNotes: opt(f, "privateNotes"), updatedAt: new Date() }).where(eq(s.families.id, familyId));
  await audit(db, { actor: admin.userId, action: "update_private_notes", entity: "family", entityId: familyId, familyId });
  go(`/admin/families/${familyId}?tab=notes`, "notice", "Notes saved.");
}

export async function setFamilyArchived(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  if (!familyId) redirect("/admin/families");
  const archive = str(f, "archive") === "1";
  const db = getDb();
  await db.update(s.families).set({ archivedAt: archive ? new Date() : null, updatedAt: new Date() }).where(eq(s.families.id, familyId));
  if (archive) {
    // Archived households can't sign in; their sessions end.
    const members = await db.select({ userId: s.familyMembers.userId }).from(s.familyMembers).where(eq(s.familyMembers.familyId, familyId));
    for (const m of members) if (m.userId) await db.delete(s.sessions).where(eq(s.sessions.userId, m.userId));
  }
  await audit(db, { actor: admin.userId, action: archive ? "archive_family" : "restore_family", entity: "family", entityId: familyId, familyId });
  go(`/admin/families/${familyId}`, "notice", archive ? "Family archived. Their portal access is paused." : "Family restored.");
}

export async function saveFamilyRate(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId"), serviceId = id(f, "serviceId");
  const back = `/admin/families/${familyId}?tab=rates`;
  if (!familyId || !serviceId) go(back, "error", "Choose a service.");
  if (badAmount(f, "rate")) go(back, "error", AMOUNT_ERROR);
  const rate = cents(f, "rate");
  const db = getDb();
  if (rate == null || str(f, "rate") === "") {
    await db.delete(s.familyRates).where(and(eq(s.familyRates.familyId, familyId), eq(s.familyRates.serviceId, serviceId)));
  } else {
    if (rate < 0) go(back, "error", "Enter a rate of $0 or more.");
    await db
      .insert(s.familyRates)
      .values({ familyId, serviceId, rateCents: rate, note: opt(f, "note") })
      .onConflictDoUpdate({ target: [s.familyRates.familyId, s.familyRates.serviceId], set: { rateCents: rate, note: opt(f, "note") } });
  }
  await audit(db, { actor: admin.userId, action: "family_rate", entity: "family", entityId: familyId, familyId, details: { serviceId, rateCents: rate } });
  go(back, "notice", "Rate saved.");
}

export async function saveMember(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  if (!familyId) redirect("/admin/families");
  const back = `/admin/families/${familyId}?tab=access`;
  const memberId = id(f, "memberId");
  const name = str(f, "name");
  const email = str(f, "email") ? normalizeEmail(str(f, "email")) : null;
  const access = (["full", "calendar", "billing", "none"].includes(str(f, "access")) ? str(f, "access") : "none") as "full";
  if (!name) go(back, "error", "Enter the adult's name.");
  if (email && !isEmail(email)) go(back, "error", "Enter a valid email address.");
  const db = getDb();
  const values = { name, email, phone: opt(f, "phone"), access, isPrimary: bool(f, "isPrimary") };
  let savedId = memberId;
  if (memberId) {
    const [m] = await db.select().from(s.familyMembers).where(and(eq(s.familyMembers.id, memberId), eq(s.familyMembers.familyId, familyId)));
    if (!m) go(back, "error", "That adult wasn't found.");
    // A changed email address unlinks the old sign-in; a new invitation links the new one.
    const relink = m.email !== email ? { userId: null, acceptedAt: null } : {};
    await db.update(s.familyMembers).set({ ...values, ...relink }).where(eq(s.familyMembers.id, memberId));
    if (m.email !== email && m.userId) await db.delete(s.sessions).where(eq(s.sessions.userId, m.userId));
  } else {
    const [row] = await db.insert(s.familyMembers).values({ ...values, familyId }).returning({ id: s.familyMembers.id });
    savedId = row.id;
  }
  if (values.isPrimary && savedId) {
    await db.update(s.familyMembers).set({ isPrimary: false }).where(and(eq(s.familyMembers.familyId, familyId), sql`${s.familyMembers.id} <> ${savedId}`));
  }
  await audit(db, { actor: admin.userId, action: memberId ? "update_member" : "add_member", entity: "family_member", entityId: memberId, familyId, details: { access } });
  go(back, "notice", "Saved.");
}

export async function inviteMember(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId"), memberId = id(f, "memberId");
  const back = `/admin/families/${familyId}?tab=access`;
  if (!familyId || !memberId) go(back, "error", "That adult wasn't found.");
  const db = getDb();
  const [fam] = await db.select().from(s.families).where(eq(s.families.id, familyId));
  if (!fam || fam.archivedAt) go(back, "error", "Restore the family before inviting anyone.");
  const r = await attempt(() => createInvitation(db, memberId, admin.userId));
  if (!r.ok) go(back, "error", r.error);
  const { token, member } = r.value;
  const url = portalUrl(`/portal/invite?token=${encodeURIComponent(token)}`);
  const sent = await sendEmail(db, { dedupeKey: `invite:${token.slice(0, 16)}`, template: "invitation", to: member.email!, familyId, ...invitationEmail({ name: member.name, familyName: fam.displayName, url }), devLink: url });
  go(back, sent.status === "failed" ? "error" : "notice", sent.status === "failed" ? "The invitation couldn't be emailed. Check the email settings and try again." : sent.status === "suppressed" ? "Invitation created. Email is in log mode, so nothing was sent." : "Invitation sent.");
}

export async function revokeMember(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId"), memberId = id(f, "memberId");
  if (!familyId || !memberId) redirect("/admin/families");
  await revokeMemberCore(getDb(), memberId, admin.userId);
  go(`/admin/families/${familyId}?tab=access`, "notice", "Access revoked.");
}

// ---------------------------------------------------------------------------
// Schedule

function blockFields(f: FormData) {
  const serviceId = id(f, "serviceId");
  return {
    serviceId,
    customServiceName: serviceId ? null : opt(f, "customServiceName"),
    location: opt(f, "location"),
    familyNotes: opt(f, "familyNotes"),
    privateNotes: opt(f, "privateNotes"),
    rateOverrideCents: str(f, "rateOverride") ? cents(f, "rateOverride") : null,
    flatFeeCents: str(f, "flatFee") ? cents(f, "flatFee") : null,
    scheduleStatus: (str(f, "scheduleStatus") === "tentative" ? "tentative" : "confirmed") as "confirmed",
  };
}

export async function createBlock(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  const d = date(f, "date"), st = str(f, "startTime"), et = str(f, "endTime");
  const back = `/admin/calendar/new?date=${d ?? ""}${familyId ? `&family=${familyId}` : ""}`;
  if (!familyId) go(back, "error", "Choose a family.");
  if (!d || !isValidTime(st) || !isValidTime(et)) go(back, "error", "Enter a date, start time and end time.");
  if (badAmount(f, "rateOverride", "flatFee")) go(back, "error", AMOUNT_ERROR);
  const repeat = bool(f, "repeat");
  const weekdays = f.getAll("weekdays").map(Number).filter((n) => n >= 1 && n <= 7);
  const recurrence = repeat ? { interval: Math.max(1, Number(str(f, "interval")) || 1), weekdays, until: str(f, "until") } : null;
  const db = getDb();
  const r = await attempt(() => createBlocks(db, { familyId, ...blockFields(f), date: d, startTime: st, endTime: et, recurrence, allowOverlap: bool(f, "allowOverlap") }, admin.userId));
  if (!r.ok) go(back, "error", r.error);
  if (!r.value.created.length && r.value.overlaps.length) go(`${back}&overlap=1`, "error", `This overlaps ${r.value.overlaps.length} other support block${r.value.overlaps.length === 1 ? "" : "s"}. Check "Schedule anyway" to keep both.`);
  if (bool(f, "notify") && r.value.created[0]?.scheduleStatus === "confirmed") await notifyBlock(db, r.value.created[0].id, "confirmed");
  const n = r.value.created.length;
  go(`/admin/calendar/${r.value.created[0].id}`, "notice", n === 1 ? "Scheduled." : `Scheduled ${n} support blocks.`);
}

export async function updateBlock(f: FormData) {
  const admin = await requireAdmin();
  const blockId = id(f, "blockId");
  if (!blockId) redirect("/admin/calendar");
  const back = `/admin/calendar/${blockId}`;
  const d = date(f, "date"), st = str(f, "startTime"), et = str(f, "endTime");
  if (!d || !isValidTime(st) || !isValidTime(et)) go(back, "error", "Enter a date, start time and end time.");
  if (badAmount(f, "rateOverride", "flatFee")) go(back, "error", AMOUNT_ERROR);
  const scope = (["this", "future", "all"].includes(str(f, "scope")) ? str(f, "scope") : "this") as EditScope;
  const db = getDb();
  const r = await attempt(() => editBlock(db, blockId, scope, { ...blockFields(f), date: d, startTime: st, endTime: et, allowOverlap: bool(f, "allowOverlap") }, admin.userId));
  if (!r.ok) go(back, "error", r.error);
  if (!r.value.updated && r.value.overlaps.length) go(back, "error", `This overlaps ${r.value.overlaps.length} other support block${r.value.overlaps.length === 1 ? "" : "s"}. Check "Schedule anyway" to keep both.`);
  if (bool(f, "notify")) await notifyBlock(db, blockId, "changed");
  go(back, "notice", r.value.updated === 1 ? "Saved." : `Saved ${r.value.updated} support blocks.`);
}

export async function cancelBlock(f: FormData) {
  const admin = await requireAdmin();
  const blockId = id(f, "blockId");
  if (!blockId) redirect("/admin/calendar");
  const scope = (["this", "future", "all"].includes(str(f, "scope")) ? str(f, "scope") : "this") as EditScope;
  const db = getDb();
  const r = await attempt(() => cancelBlocks(db, blockId, scope, admin.userId));
  if (!r.ok) go(`/admin/calendar/${blockId}`, "error", r.error);
  if (bool(f, "notify")) for (const b of r.value) await notifyBlock(db, b.id, "cancelled");
  go(`/admin/calendar/${blockId}`, "notice", r.value.length === 1 ? "Cancelled." : `Cancelled ${r.value.length} support blocks.`);
}

export async function completeBlock(f: FormData) {
  const admin = await requireAdmin();
  const blockId = id(f, "blockId");
  if (!blockId) redirect("/admin/calendar");
  const back = `/admin/calendar/${blockId}`;
  const sd = date(f, "actualDate"), st = str(f, "actualStart"), et = str(f, "actualEnd");
  if (!sd || !isValidTime(st) || !isValidTime(et)) go(back, "error", "Enter the actual start and end times.");
  const db = getDb();
  const [b] = await db.select({ tz: s.supportBlocks.timezone }).from(s.supportBlocks).where(eq(s.supportBlocks.id, blockId));
  const startsAt = fromLocal(sd, st, b.tz);
  let endsAt = fromLocal(sd, et, b.tz);
  if (endsAt <= startsAt) endsAt = fromLocal(new Date(Date.parse(`${sd}T12:00:00Z`) + 86400000).toISOString().slice(0, 10), et, b.tz);
  if (startsAt.getTime() > new Date().getTime()) go(back, "error", "Support can be marked complete once it has started. Check the actual date and start time.");
  const r = await attempt(() => completeBlockCore(db, blockId, { startsAt, endsAt }, admin.userId));
  if (!r.ok) go(back, "error", r.error);
  go(back, "notice", "Marked complete and ready to bill. Review the billing below.");
}

export async function saveSegments(f: FormData) {
  const admin = await requireAdmin();
  const blockId = id(f, "blockId");
  if (!blockId) redirect("/admin/calendar");
  const back = `/admin/calendar/${blockId}`;
  const db = getDb();
  const [b] = await db.select().from(s.supportBlocks).where(eq(s.supportBlocks.id, blockId));
  if (!b) redirect("/admin/calendar");
  const n = Number(str(f, "count")) || 0;
  const rows: SegmentRow[] = [];
  for (let i = 0; i < n && i < 40; i++) {
    if (bool(f, `remove_${i}`)) continue;
    const kind = str(f, `kind_${i}`) as SegmentRow["kind"];
    if (!(SEGMENT_KINDS as readonly string[]).includes(kind)) continue;
    if (badAmount(f, `rate_${i}`, `amount_${i}`)) go(back, "error", AMOUNT_ERROR);
    const sd = str(f, `start_${i}`), ed = str(f, `end_${i}`);
    const at = (v: string) => (v && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? fromLocal(v.slice(0, 10), v.slice(11), b.timezone) : null);
    rows.push({
      kind,
      description: str(f, `desc_${i}`),
      startsAt: at(sd),
      endsAt: at(ed),
      rateCents: str(f, `rate_${i}`) ? cents(f, `rate_${i}`) : null,
      amountCents: str(f, `amount_${i}`) ? cents(f, `amount_${i}`) : null,
      billable: bool(f, `billable_${i}`),
    });
  }
  const r = await attempt(() => saveSegmentsCore(db, blockId, rows, admin.userId));
  if (!r.ok) go(back, "error", r.error);
  if (r.value.problems.length) go(back, "error", r.value.problems.map((p) => p.message).join(" "));
  go(back, "notice", "Billing saved.");
}

export async function setBlockBilling(f: FormData) {
  const admin = await requireAdmin();
  const blockId = id(f, "blockId");
  if (!blockId) redirect("/admin/calendar");
  const status = str(f, "status") as "ready" | "non_billable" | "not_ready";
  if (!["ready", "non_billable", "not_ready"].includes(status)) redirect(`/admin/calendar/${blockId}`);
  const r = await attempt(() => setBillingStatus(getDb(), blockId, status, admin.userId));
  if (!r.ok) go(`/admin/calendar/${blockId}`, "error", r.error);
  go(`/admin/calendar/${blockId}`, "notice", status === "non_billable" ? "Marked not billable." : status === "ready" ? "Ready to bill." : "Held back from billing.");
}

// ---------------------------------------------------------------------------
// Invoices

export async function createInvoice(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  const mode = str(f, "mode");
  if (!familyId) go("/admin/invoices/new", "error", "Choose a family.");
  const db = getDb();
  const back = `/admin/invoices/new?family=${familyId}`;
  if (mode === "blocks") {
    const blockIds = f.getAll("blockIds").map(String).filter(isUuid);
    const r = await attempt(() => draftFromBlocks(db, familyId, blockIds, {}, admin.userId));
    if (!r.ok) go(back, "error", r.error);
    redirect(`/admin/invoices/${r.value.id}`);
  }
  if (mode === "range") {
    const from = date(f, "from"), to = date(f, "to");
    if (!from || !to) go(back, "error", "Choose a date range.");
    const { localDayRange } = await import("@/server/core/time");
    const range = localDayRange(from, to);
    const blocks = await unbilledBlocks(db, { familyId, from: range.start, to: range.end });
    if (!blocks.length) go(back, "error", "There's no completed, unbilled support in that range.");
    const lines = await linesFromSegments(db, blocks.flatMap((b) => b.segments.map((x) => x.id)));
    const r = await attempt(() => createDraft(db, familyId, "services", { periodStart: from, periodEnd: to }, lines, admin.userId));
    if (!r.ok) go(back, "error", r.error);
    redirect(`/admin/invoices/${r.value.id}`);
  }
  const kind = mode === "advance" ? "advance" : "services";
  if (kind === "advance" && badAmount(f, "advanceAmount")) go(back, "error", AMOUNT_ERROR);
  const lines: LineDraft[] =
    kind === "advance"
      ? [{ kind: "advance", serviceDate: null, description: "Advance payment toward prepaid support", detail: null, quantityMilli: null, unitLabel: null, rateCents: null, amountCents: cents(f, "advanceAmount") ?? 0 }]
      : [];
  if (kind === "advance" && !(lines[0].amountCents! > 0)) go(back, "error", "Enter the advance amount.");
  const r = await attempt(() => createDraft(db, familyId, kind, {}, lines, admin.userId));
  if (!r.ok) go(back, "error", r.error);
  redirect(`/admin/invoices/${r.value.id}`);
}

/** Saves the invoice builder (lines arrive as JSON from the builder component). */
export async function saveInvoiceDraft(f: FormData) {
  const admin = await requireAdmin();
  const invoiceId = id(f, "invoiceId");
  if (!invoiceId) redirect("/admin/invoices");
  const back = `/admin/invoices/${invoiceId}`;
  let raw: unknown;
  try {
    raw = JSON.parse(str(f, "lines") || "[]");
  } catch {
    go(back, "error", "The lines couldn't be read. Nothing was saved.");
  }
  if (!Array.isArray(raw) || raw.length > 300) go(back, "error", "The lines couldn't be read. Nothing was saved.");
  const filled = (v: unknown) => v != null && String(v).trim() !== "";
  for (const [n, l] of (raw as Record<string, unknown>[]).entries()) {
    if ((filled(l.rate) && parseUsd(String(l.rate)) == null) || (filled(l.amount) && parseUsd(String(l.amount)) == null))
      go(back, "error", `Line ${n + 1}: ${AMOUNT_ERROR}`);
    if (filled(l.quantity) && parseQuantity(String(l.quantity)) == null) go(back, "error", `Line ${n + 1}: enter the quantity as a number, like 3 or 1.5. Nothing was saved.`);
  }
  if (badAmount(f, "plannedCredit")) go(back, "error", AMOUNT_ERROR);
  const lines: LineDraft[] = (raw as Record<string, unknown>[]).map((l) => ({
    kind: (["service", "fee", "discount", "adjustment", "advance"].includes(String(l.kind)) ? l.kind : "service") as LineDraft["kind"],
    serviceDate: isValidDate(l.serviceDate) ? (l.serviceDate as string) : null,
    description: String(l.description ?? ""),
    detail: l.detail ? String(l.detail) : null,
    quantityMilli: l.quantity != null && l.quantity !== "" ? parseQuantity(String(l.quantity)) : null,
    unitLabel: l.unitLabel ? String(l.unitLabel).slice(0, 20) : null,
    rateCents: l.rate != null && l.rate !== "" ? parseUsd(String(l.rate)) : null,
    amountCents: l.amount != null && l.amount !== "" ? parseUsd(String(l.amount)) : null,
    blockId: typeof l.blockId === "string" && isUuid(l.blockId) ? l.blockId : null,
    segmentId: typeof l.segmentId === "string" && isUuid(l.segmentId) ? l.segmentId : null,
  }));
  const header = {
    periodStart: date(f, "periodStart"),
    periodEnd: date(f, "periodEnd"),
    issueDate: date(f, "issueDate"),
    dueDate: date(f, "dueDate"),
    message: opt(f, "message"),
    paymentInstructions: opt(f, "paymentInstructions"),
    privateNotes: opt(f, "privateNotes"),
    plannedCreditCents: cents(f, "plannedCredit") ?? 0,
  };
  const db = getDb();
  const r = await attempt(() => saveDraft(db, invoiceId, header, lines, admin.userId));
  if (!r.ok) go(back, "error", r.error);
  const next = str(f, "next");
  if (next === "preview") redirect(`/admin/invoices/${invoiceId}/preview`);
  if (next === "issue" || next === "issue_send") {
    const today = todayLocal();
    const issued = await attempt(() => issueInvoice(db, invoiceId, admin.userId, today));
    if (!issued.ok) go(back, "error", issued.error);
    if (next === "issue_send") {
      const sent = await attempt(() => sendInvoiceCore(db, invoiceId));
      if (!sent.ok) go(back, "error", `Issued as ${issued.value.number}, but the email failed: ${sent.error}`);
      const o = emailOutcome(sent.value);
      go(back, o.failed ? "error" : "notice", `Issued as ${issued.value.number}. ${o.text}`);
    }
    go(back, "notice", `Issued as ${issued.value.number}. Not emailed yet.`);
  }
  go(back, "notice", "Draft saved.");
}

export async function deleteDraft(f: FormData) {
  const admin = await requireAdmin();
  const invoiceId = id(f, "invoiceId");
  if (!invoiceId) redirect("/admin/invoices");
  const r = await attempt(() => deleteDraftCore(getDb(), invoiceId, admin.userId));
  if (!r.ok) go(`/admin/invoices/${invoiceId}`, "error", r.error);
  go("/admin/invoices", "notice", "Draft deleted. Any support on it is ready to bill again.");
}

/** What happened to an email, in words Ellie can rely on: never "sent" unless it was. */
function emailOutcome(results: { status: "sent" | "suppressed" | "duplicate" | "failed" }[]): { failed: boolean; text: string } {
  const st = results.map((x) => x.status);
  if (!st.length) return { failed: true, text: "No adult with billing access has an email address, so nothing was sent." };
  if (st.includes("failed")) return { failed: true, text: "The email couldn't be sent. Try again in a moment." };
  if (st.includes("sent")) return { failed: false, text: "Emailed to the family." };
  if (st.includes("suppressed") || deliveryMode() === "log") return { failed: false, text: "Email is off (log mode), so nothing was sent." };
  return { failed: false, text: "This was already emailed." };
}

export async function sendInvoice(f: FormData) {
  await requireAdmin();
  const invoiceId = id(f, "invoiceId");
  if (!invoiceId) redirect("/admin/invoices");
  const r = await attempt(() => sendInvoiceCore(getDb(), invoiceId));
  if (!r.ok) go(`/admin/invoices/${invoiceId}`, "error", r.error);
  const o = emailOutcome(r.value);
  go(`/admin/invoices/${invoiceId}`, o.failed ? "error" : "notice", o.text);
}

export async function voidInvoice(f: FormData) {
  const admin = await requireAdmin();
  const invoiceId = id(f, "invoiceId");
  if (!invoiceId) redirect("/admin/invoices");
  const back = `/admin/invoices/${invoiceId}`;
  const reason = str(f, "reason");
  const replace = str(f, "replace") === "1";
  const db = getDb();
  await expireOpenCheckouts(db, invoiceId).catch(() => undefined);
  if (replace) {
    const r = await attempt(() => replaceCore(db, invoiceId, reason, admin.userId, todayLocal()));
    if (!r.ok) go(back, "error", r.error);
    go(`/admin/invoices/${r.value.id}`, "notice", "The original is void. This corrected draft replaces it.");
  }
  const r = await attempt(() => voidCore(db, invoiceId, reason, admin.userId, todayLocal()));
  if (!r.ok) go(back, "error", r.error);
  go(back, "notice", "Invoice voided.");
}

export async function duplicateInvoice(f: FormData) {
  const admin = await requireAdmin();
  const invoiceId = id(f, "invoiceId");
  if (!invoiceId) redirect("/admin/invoices");
  const r = await attempt(() => duplicateCore(getDb(), invoiceId, admin.userId));
  if (!r.ok) go(`/admin/invoices/${invoiceId}`, "error", r.error);
  go(`/admin/invoices/${r.value.id}`, "notice", "Duplicated as a new draft.");
}

export async function applyCredit(f: FormData) {
  const admin = await requireAdmin();
  const invoiceId = id(f, "invoiceId");
  if (!invoiceId) redirect("/admin/invoices");
  const amount = cents(f, "amount");
  const db = getDb();
  const r = await attempt(() => applyCreditCore(db, invoiceId, amount ?? 0, admin.userId, todayLocal()));
  if (!r.ok) go(`/admin/invoices/${invoiceId}`, "error", r.error);
  await expireOpenCheckouts(db, invoiceId).catch(() => undefined);
  const applied = formatUsd(r.value);
  const capped = amount != null && amount > r.value ? ` That's all the balance or credit available, not the ${formatUsd(amount)} entered.` : "";
  go(`/admin/invoices/${invoiceId}`, "notice", `Applied ${applied} of prepaid credit.${capped}`);
}

/** Friday review: one draft per family from the selected completed blocks. */
export async function createWeeklyDrafts(f: FormData) {
  const admin = await requireAdmin();
  const from = date(f, "from"), to = date(f, "to");
  const back = `/admin/invoices/weekly?from=${from ?? ""}&to=${to ?? ""}`;
  const blockIds = f.getAll("blockIds").map(String).filter(isUuid);
  if (!blockIds.length) go(back, "error", "Select the support to bill.");
  const db = getDb();
  const rows = await db.select({ id: s.supportBlocks.id, familyId: s.supportBlocks.familyId }).from(s.supportBlocks).where(inArray(s.supportBlocks.id, blockIds));
  const byFamily = new Map<string, string[]>();
  for (const r of rows) byFamily.set(r.familyId, [...(byFamily.get(r.familyId) ?? []), r.id]);
  let made = 0;
  const errors: string[] = [];
  for (const [familyId, ids] of byFamily) {
    const r = await attempt(() => draftFromBlocks(db, familyId, ids, { periodStart: from, periodEnd: to }, admin.userId));
    if (r.ok) made++;
    else errors.push(r.error);
  }
  if (errors.length) go(back, "error", `${made} draft${made === 1 ? "" : "s"} created. ${errors[0]}`);
  go(back, "notice", `${made} draft${made === 1 ? "" : "s"} created. Review each one, then issue.`);
}

/** Issues (and optionally emails) the selected drafts, one at a time. */
export async function issueDrafts(f: FormData) {
  const admin = await requireAdmin();
  const back = str(f, "back").startsWith("/admin/") ? str(f, "back") : "/admin/invoices";
  const ids = f.getAll("invoiceIds").map(String).filter(isUuid);
  if (!ids.length) go(back, "error", "Select the drafts to issue.");
  const send = bool(f, "send");
  const db = getDb();
  const today = todayLocal();
  let issued = 0, emailed = 0, logged = 0;
  const problems: string[] = [];
  for (const invoiceId of ids) {
    const r = await attempt(() => issueInvoice(db, invoiceId, admin.userId, today));
    if (!r.ok) {
      problems.push(r.error);
      continue;
    }
    issued++;
    if (send) {
      const e = await attempt(() => sendInvoiceCore(db, invoiceId));
      if (!e.ok) {
        problems.push(`${r.value.number}: ${e.error}`);
        continue;
      }
      const o = emailOutcome(e.value);
      if (o.failed) problems.push(`${r.value.number}: ${o.text}`);
      else if (e.value.some((x) => x.status === "sent")) emailed++;
      else if (e.value.some((x) => x.status === "suppressed")) logged++;
    }
  }
  const mail = !send ? "" : logged && !emailed ? " Email is off (log mode), so nothing was sent." : ` ${emailed} emailed.`;
  go(back, problems.length ? "error" : "notice", `${issued} issued.${mail}${problems.length ? ` ${problems[0]}` : ""}`);
}

// ---------------------------------------------------------------------------
// Payments and credit

export async function recordPayment(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  const invoiceId = id(f, "invoiceId");
  const back = str(f, "back").startsWith("/admin/") ? str(f, "back") : "/admin/payments";
  if (!familyId) go(back, "error", "Choose a family.");
  const method = str(f, "method") as ExternalPaymentInput["method"];
  if (!(PAYMENT_METHODS as readonly string[]).includes(method) || method === ("stripe" as string)) go(back, "error", "Choose how it was paid.");
  const receivedOn = date(f, "receivedOn") ?? todayLocal();
  const amountCents = cents(f, "amount");
  if (!amountCents || amountCents <= 0) go(back, "error", "Enter the amount received.");
  const db = getDb();
  const r = await attempt(() => recordExternalPayment(db, { familyId, invoiceId, method, amountCents, receivedOn, reference: opt(f, "reference"), privateNotes: opt(f, "privateNotes") }, admin.userId, todayLocal()));
  if (!r.ok) go(back, "error", r.error);
  if (invoiceId) await expireOpenCheckouts(db, invoiceId).catch(() => undefined);
  let mail = "";
  if (bool(f, "sendReceipt")) {
    const results = await sendPaymentConfirmation(db, r.value.payment.id);
    if (!invoiceId) {
      const [entry] = await db.select().from(s.creditLedger).where(eq(s.creditLedger.paymentId, r.value.payment.id));
      if (entry) results.push(...(await sendPrepaidUpdate(db, familyId, entry.id, entry.amountCents, "Advance payment received")));
    }
    mail = ` ${emailOutcome(results).text.replace("Emailed to the family.", "Receipt emailed to the family.")}`;
  }
  const extra = r.value.excessCents > 0 && invoiceId ? ` ${(r.value.excessCents / 100).toFixed(2)} more than the balance was kept as prepaid credit.` : "";
  go(back, "notice", `Payment recorded (receipt ${r.value.payment.receiptNumber}).${extra}${mail}`);
}

export async function reversePayment(f: FormData) {
  const admin = await requireAdmin();
  const paymentId = id(f, "paymentId");
  const back = str(f, "back").startsWith("/admin/") ? str(f, "back") : "/admin/payments";
  if (!paymentId) go(back, "error", "Payment not found.");
  const r = await attempt(() => reverseExternalPayment(getDb(), paymentId, str(f, "reason"), admin.userId, todayLocal()));
  if (!r.ok) go(back, "error", r.error);
  go(back, "notice", "Payment reversed.");
}

export async function refundPayment(f: FormData) {
  const admin = await requireAdmin();
  const paymentId = id(f, "paymentId");
  const back = str(f, "back").startsWith("/admin/") ? str(f, "back") : "/admin/payments";
  if (!paymentId) go(back, "error", "Payment not found.");
  const amount = cents(f, "amount");
  const reason = str(f, "reason");
  if (!amount || amount <= 0) go(back, "error", "Enter the refund amount.");
  if (!reason) go(back, "error", "Give a reason for the refund.");
  const db = getDb();
  const [p] = await db.select().from(s.payments).where(eq(s.payments.id, paymentId));
  if (!p) go(back, "error", "Payment not found.");
  const today = todayLocal();
  const r = await attempt(() =>
    p.method === "stripe" ? refundStripePayment(db, paymentId, amount, reason, admin.userId, today) : recordRefund(db, { paymentId, amountCents: amount, reason, refundedOn: date(f, "refundedOn") ?? today }, admin.userId),
  );
  if (!r.ok) go(back, "error", r.error);
  go(back, "notice", p.method === "stripe" ? "Refund requested through Stripe." : "Refund recorded.");
}

export async function addCredit(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId");
  const back = `/admin/families/${familyId}?tab=payments`;
  if (!familyId) redirect("/admin/families");
  const type = str(f, "type") === "opening" ? "opening" : "adjustment";
  const amount = cents(f, "amount");
  const direction = str(f, "direction") === "remove" ? -1 : 1;
  const description = str(f, "description");
  if (!amount || amount <= 0) go(back, "error", "Enter an amount.");
  if (!description) go(back, "error", "Add a short explanation; the family sees it in their credit history.");
  const db = getDb();
  const r = await attempt(() => addCreditEntry(db, { familyId, entryType: type, amountCents: amount * direction, effectiveDate: date(f, "effectiveDate") ?? todayLocal(), description, actor: admin.userId }));
  if (!r.ok) go(back, "error", r.error);
  if (bool(f, "notify")) await sendPrepaidUpdate(db, familyId, r.value.id, r.value.amountCents, description);
  go(back, "notice", "Prepaid credit updated.");
}

export async function reverseCredit(f: FormData) {
  const admin = await requireAdmin();
  const familyId = id(f, "familyId"), entryId = id(f, "entryId");
  const back = `/admin/families/${familyId}?tab=payments`;
  if (!familyId || !entryId) redirect("/admin/families");
  const reason = str(f, "reason");
  const db = getDb();
  const r = await attempt(() => db.transaction((tx) => reverseEntry(tx, entryId, reason, admin.userId, todayLocal())));
  if (!r.ok) go(back, "error", r.error);
  go(back, "notice", "Entry reversed.");
}

// ---------------------------------------------------------------------------
// Services

function serviceFields(f: FormData) {
  return {
    name: str(f, "name").slice(0, 80),
    description: opt(f, "description"),
    defaultRateCents: cents(f, "rate") ?? 0,
    unit: ((BILLING_UNITS as readonly string[]).includes(str(f, "unit")) ? str(f, "unit") : "hour") as "hour",
    minimumMinutes: str(f, "minimumHours") ? Math.round(Number(str(f, "minimumHours")) * 60) || null : null,
    tone: Math.max(0, Math.min(5, Number(str(f, "tone")) || 0)),
  };
}

export async function saveService(f: FormData) {
  const admin = await requireAdmin();
  const serviceId = id(f, "serviceId");
  if (str(f, "rate") === "" || badAmount(f, "rate")) go("/admin/services", "error", "Enter the standard rate in dollars, like 55 or 55.00 (0 if it's arranged individually). Nothing was saved.");
  if (badHours(f, "minimumHours")) go("/admin/services", "error", HOURS_ERROR);
  const fields = serviceFields(f);
  if (!fields.name) go("/admin/services", "error", "Enter a service name.");
  if (fields.defaultRateCents < 0) go("/admin/services", "error", "Enter a rate of $0 or more.");
  const db = getDb();
  if (serviceId) await db.update(s.services).set(fields).where(eq(s.services.id, serviceId));
  else {
    const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${s.services.sortOrder}), -1)` }).from(s.services);
    await db.insert(s.services).values({ ...fields, sortOrder: Number(max) + 1 });
  }
  await audit(db, { actor: admin.userId, action: serviceId ? "update_service" : "create_service", entity: "service", entityId: serviceId, details: { rateCents: fields.defaultRateCents } });
  go("/admin/services", "notice", "Saved. Existing invoices are unchanged.");
}

export async function setServiceArchived(f: FormData) {
  const admin = await requireAdmin();
  const serviceId = id(f, "serviceId");
  if (!serviceId) redirect("/admin/services");
  const archive = str(f, "archive") === "1";
  const db = getDb();
  await db.update(s.services).set({ archivedAt: archive ? new Date() : null }).where(eq(s.services.id, serviceId));
  await audit(db, { actor: admin.userId, action: archive ? "archive_service" : "restore_service", entity: "service", entityId: serviceId });
  go("/admin/services", "notice", archive ? "Archived." : "Restored.");
}

export async function moveService(f: FormData) {
  await requireAdmin();
  const serviceId = id(f, "serviceId");
  const dir = str(f, "dir") === "up" ? -1 : 1;
  const db = getDb();
  const list = await db.select({ id: s.services.id }).from(s.services).where(isNull(s.services.archivedAt)).orderBy(asc(s.services.sortOrder), asc(s.services.name));
  const i = list.findIndex((x) => x.id === serviceId);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) redirect("/admin/services");
  [list[i], list[j]] = [list[j], list[i]];
  await db.transaction(async (tx) => {
    for (let k = 0; k < list.length; k++) await tx.update(s.services).set({ sortOrder: k }).where(eq(s.services.id, list[k].id));
  });
  redirect("/admin/services");
}

export async function loadCatalog() {
  const admin = await requireAdmin();
  const n = await loadStarterCatalog(getDb(), admin.userId);
  go("/admin/services", "notice", n ? `Added ${n} services from your approved rates.` : "The catalog already has services.");
}

// ---------------------------------------------------------------------------
// Settings

export async function saveSettings(f: FormData) {
  const admin = await requireAdmin();
  const db = getDb();
  const cur = await getSettings(db);
  const prefix = str(f, "invoicePrefix").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6) || cur.invoicePrefix;
  const next: PortalSettings = {
    business: {
      name: str(f, "name") || cur.business.name,
      descriptor: str(f, "descriptor"),
      email: str(f, "email"),
      phone: str(f, "phone"),
      addressLines: str(f, "address").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 4),
      website: str(f, "website"),
    },
    invoicePrefix: prefix,
    defaultPaymentInstructions: str(f, "paymentInstructions"),
    reminderHours: Math.max(0, Math.min(96, Number(str(f, "reminderHours")) || 0)),
    paymentReminderDays: Math.max(0, Math.min(60, Number(str(f, "paymentReminderDays")) || 0)),
  };
  await saveSettingsCore(db, next);
  await audit(db, { actor: admin.userId, action: "save_settings", entity: "settings", entityId: null });
  go("/admin/settings", "notice", "Settings saved. Invoices already issued keep the details they were issued with.");
}

export async function signOut() {
  const { clearSession } = await import("@/server/auth/session");
  await clearSession("admin");
  redirect("/admin/login?signedout=1");
}
