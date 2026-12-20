import "server-only";
import { and, eq, gt, isNotNull, isNull, lte } from "drizzle-orm";
import type { DbOrTx } from "../db";
import { families, familyMembers, invoices, payments, paymentAllocations, supportBlocks } from "../db/schema";
import { canSeeBilling, canSeeCalendar, type Access } from "../auth/core";
import { portalUrl, getSettings } from "../settings";
import { serviceName } from "../billing/blocks";
import { creditBalance } from "../billing/ledger";
import { invoiceMoney } from "../billing/invoices";
import { balanceDue, isOverdue } from "../core/billing";
import { sendEmail, type SendResult } from "./deliver";
import { blockEmail, invoiceEmail, paymentConfirmationEmail, paymentReminderEmail, prepaidUpdateEmail, type Rendered } from "./templates";

/**
 * Who hears about what: schedule emails go to adults with calendar access, billing
 * emails to adults with billing access. Revoked or archived never receive anything.
 * Every send is deduplicated by key, so retries and double clicks don't repeat mail.
 */

async function recipients(db: DbOrTx, familyId: string, need: "calendar" | "billing") {
  const rows = await db
    .select({ name: familyMembers.name, email: familyMembers.email, access: familyMembers.access, archivedAt: families.archivedAt })
    .from(familyMembers)
    .innerJoin(families, eq(families.id, familyMembers.familyId))
    .where(and(eq(familyMembers.familyId, familyId), isNull(familyMembers.revokedAt), isNotNull(familyMembers.email)));
  return rows.filter((r) => !r.archivedAt && r.access !== "none" && (need === "calendar" ? canSeeCalendar(r.access as Access) : canSeeBilling(r.access as Access)));
}

/** Email addresses that would receive a family's schedule or billing email. */
export async function recipientEmails(db: DbOrTx, familyId: string, need: "calendar" | "billing") {
  return (await recipients(db, familyId, need)).map((r) => r.email!);
}

async function sendAll(db: DbOrTx, familyId: string, need: "calendar" | "billing", template: string, key: string, render: (name: string) => Rendered) {
  const results: SendResult[] = [];
  for (const r of await recipients(db, familyId, need)) {
    const m = render(r.name);
    results.push(await sendEmail(db, { dedupeKey: `${key}:${r.email}`, template, to: r.email!, familyId, ...m }));
  }
  return results;
}

/** Renders the first recipient's version of an email, for previews in the dashboard. */
export async function previewFor(db: DbOrTx, familyId: string, need: "calendar" | "billing", render: (name: string) => Rendered) {
  const [r] = await recipients(db, familyId, need);
  return { to: (await recipients(db, familyId, need)).map((x) => x.email!), ...render(r?.name ?? "there") };
}

async function blockInfo(db: DbOrTx, blockId: string) {
  const [b] = await db.select().from(supportBlocks).where(eq(supportBlocks.id, blockId));
  if (!b) return null;
  return { b, info: { startsAt: b.startsAt, endsAt: b.endsAt, service: await serviceName(db, b), location: b.location, notes: b.familyNotes } };
}

export function renderBlockEmail(kind: "confirmed" | "changed" | "cancelled" | "reminder", info: NonNullable<Awaited<ReturnType<typeof blockInfo>>>["info"]) {
  return (name: string) => blockEmail(kind, { name, block: info, url: portalUrl("/portal/calendar") });
}

export async function notifyBlock(db: DbOrTx, blockId: string, kind: "confirmed" | "changed" | "cancelled") {
  const x = await blockInfo(db, blockId);
  if (!x) return [];
  const [fam] = await db.select().from(families).where(eq(families.id, x.b.familyId));
  if (!fam?.notifyAppointments) return [];
  return sendAll(db, fam.id, "calendar", `block_${kind}`, `block:${blockId}:${kind}:${x.b.updatedAt.getTime()}`, renderBlockEmail(kind, x.info));
}

export async function invoiceEmailRender(db: DbOrTx, invoiceId: string) {
  const [inv] = await db.select().from(invoices).where(eq(invoices.id, invoiceId));
  if (!inv?.snapshot || inv.status !== "issued") return null;
  const s = inv.snapshot;
  return {
    inv,
    render: (name: string) =>
      invoiceEmail({
        name,
        number: s.number,
        periodStart: s.periodStart,
        periodEnd: s.periodEnd,
        amountDueCents: s.amountDueCents,
        creditAppliedCents: s.creditAppliedCents,
        creditRemainingCents: s.creditBalanceAfterCents,
        dueDate: s.dueDate,
        url: portalUrl(`/portal/invoices/${inv.id}`),
        kind: s.kind,
      }),
  };
}

/** Sends an issued invoice. Only ever called from an explicit action by Ellie. */
export async function sendInvoice(db: DbOrTx, invoiceId: string) {
  const x = await invoiceEmailRender(db, invoiceId);
  if (!x) throw new Error("Only issued invoices can be sent.");
  const results = await sendAll(db, x.inv.familyId, "billing", "invoice", `invoice:${invoiceId}`, x.render);
  // Only a delivered message marks the invoice as emailed; in log mode nothing was sent.
  if (results.some((r) => r.status === "sent")) await db.update(invoices).set({ sentAt: new Date() }).where(eq(invoices.id, invoiceId));
  return results;
}

export async function sendPaymentConfirmation(db: DbOrTx, paymentId: string) {
  const [p] = await db.select().from(payments).where(eq(payments.id, paymentId));
  if (!p || p.status !== "succeeded" || !p.receiptNumber) return [];
  const [a] = await db
    .select({ number: invoices.number })
    .from(paymentAllocations)
    .innerJoin(invoices, eq(invoices.id, paymentAllocations.invoiceId))
    .where(eq(paymentAllocations.paymentId, p.id));
  return sendAll(db, p.familyId, "billing", "payment_confirmation", `payment:${p.id}`, (name) =>
    paymentConfirmationEmail({ name, amountCents: p.amountCents, receiptNumber: p.receiptNumber!, invoiceNumber: a?.number ?? null, prepaid: !a, url: portalUrl("/portal/invoices") }),
  );
}

export async function sendPrepaidUpdate(db: DbOrTx, familyId: string, entryId: string, changeCents: number, description: string) {
  const balance = await creditBalance(db, familyId);
  return sendAll(db, familyId, "billing", "prepaid_update", `prepaid:${entryId}`, (name) =>
    prepaidUpdateEmail({ name, changeCents, balanceCents: balance, description, url: portalUrl("/portal/invoices#prepaid") }),
  );
}

/**
 * Scheduled job: appointment reminders (per family) and, only if Ellie turned them on
 * in Settings, one payment reminder per overdue invoice.
 */
export async function runReminders(db: DbOrTx, now = new Date(), today: string) {
  const settings = await getSettings(db);
  let sent = 0;
  const horizon = new Date(now.getTime() + settings.reminderHours * 3600 * 1000);
  const upcoming = await db
    .select({ id: supportBlocks.id, familyId: supportBlocks.familyId, startsAt: supportBlocks.startsAt })
    .from(supportBlocks)
    .innerJoin(families, eq(families.id, supportBlocks.familyId))
    .where(and(eq(supportBlocks.scheduleStatus, "confirmed"), gt(supportBlocks.startsAt, now), lte(supportBlocks.startsAt, horizon), eq(families.sendReminders, true), isNull(families.archivedAt)));
  for (const u of upcoming) {
    const x = await blockInfo(db, u.id);
    if (!x) continue;
    const r = await sendAll(db, u.familyId, "calendar", "block_reminder", `reminder:${u.id}:${u.startsAt.getTime()}`, renderBlockEmail("reminder", x.info));
    sent += r.filter((y) => y.status === "sent" || y.status === "suppressed").length;
  }
  if (settings.paymentReminderDays > 0) {
    const open = await db.select().from(invoices).where(and(eq(invoices.status, "issued"), eq(invoices.kind, "services"), isNotNull(invoices.dueDate)));
    const money = await invoiceMoney(db, open.map((i) => i.id));
    const cutoff = new Date(`${today}T12:00:00Z`);
    cutoff.setUTCDate(cutoff.getUTCDate() - settings.paymentReminderDays);
    const cutoffDate = cutoff.toISOString().slice(0, 10);
    for (const inv of open) {
      const m = money.get(inv.id)!;
      if (!isOverdue(m, today) || inv.dueDate! > cutoffDate) continue;
      const due = balanceDue(m) - m.processingCents;
      const r = await sendAll(db, inv.familyId, "billing", "payment_reminder", `payrem:${inv.id}`, (name) =>
        paymentReminderEmail({ name, number: inv.number!, amountDueCents: due, dueDate: inv.dueDate, url: portalUrl(`/portal/invoices/${inv.id}`) }),
      );
      sent += r.filter((y) => y.status === "sent" || y.status === "suppressed").length;
    }
  }
  return { sent };
}

