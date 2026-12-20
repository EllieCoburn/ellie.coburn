/**
 * Development seed: FICTIONAL households only (no real client information). Refuses
 * to run in production or against any database that isn't on this machine, and
 * refuses to touch a database that already has families.
 *
 * Usage: DATABASE_URL=postgres://localhost/… npm run db:seed:dev
 */
import { eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import * as s from "@/server/db/schema";
import { loadStarterCatalog } from "@/server/catalog";
import { createBlocks, completeBlock, saveSegments } from "@/server/billing/blocks";
import { draftFromBlocks, issueInvoice } from "@/server/billing/invoices";
import { recordExternalPayment, settleCheckout } from "@/server/billing/payments";
import { addCreditEntry } from "@/server/billing/ledger";
import { addDays, fromLocal, startOfWeek, todayLocal } from "@/server/core/time";

const url = process.env.DATABASE_URL ?? "";
const host = (() => {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
})();
if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production" || !["localhost", "127.0.0.1", "::1"].includes(host)) {
  console.error("Refusing to seed: the dev seed only runs against a database on this machine, outside production.");
  process.exit(1);
}

const db = getDb();
if ((await db.select({ id: s.families.id }).from(s.families).limit(1)).length) {
  console.error("Refusing to seed: this database already has families.");
  process.exit(1);
}

const today = todayLocal();
await loadStarterCatalog(db, null);
const svc = Object.fromEntries((await db.select().from(s.services)).map((x) => [x.name, x]));

async function family(displayName: string, extra: Partial<typeof s.families.$inferInsert>, adults: { name: string; email: string; access: "full" | "calendar" | "billing"; primary?: boolean }[]) {
  const [f] = await db.insert(s.families).values({ displayName, serviceAddress: "123 Example Street\nSan Diego, CA 92101", ...extra }).returning();
  for (const a of adults) {
    const [u] = await db.insert(s.users).values({ email: a.email, name: a.name, role: "family" }).returning();
    await db.insert(s.familyMembers).values({ familyId: f.id, name: a.name, email: a.email, access: a.access, isPrimary: a.primary ?? false, userId: u.id, acceptedAt: new Date() });
  }
  return f;
}

async function block(familyId: string, service: string, date: string, start: string, end: string, opts: { complete?: boolean; notes?: string; status?: "confirmed" | "tentative" } = {}) {
  const { created } = await createBlocks(
    db,
    { familyId, serviceId: svc[service].id, customServiceName: null, location: null, familyNotes: opts.notes ?? null, privateNotes: null, rateOverrideCents: null, flatFeeCents: null, scheduleStatus: opts.status ?? "confirmed", date, startTime: start, endTime: end, allowOverlap: true },
    null,
  );
  const b = created[0];
  if (opts.complete) await completeBlock(db, b.id, { startsAt: b.startsAt, endsAt: b.endsAt }, null);
  return b;
}

const lastWeek = addDays(startOfWeek(today), -7);
const twoWeeksAgo = addDays(lastWeek, -7);
const thisWeek = startOfWeek(today);

// 1. Weekly card payer (paid last week's invoice online in Stripe test mode).
const rivera = await family("Rivera", { billingFrequency: "weekly" }, [{ name: "Alex Rivera", email: "alex.rivera@example.test", access: "full", primary: true }]);
const r1 = [await block(rivera.id, "Postpartum Care", addDays(twoWeeksAgo, 1), "09:00", "13:00", { complete: true }), await block(rivera.id, "Postpartum Care", addDays(twoWeeksAgo, 3), "09:00", "13:00", { complete: true })];
const rInv1 = await issueInvoice(db, (await draftFromBlocks(db, rivera.id, r1.map((b) => b.id), { message: "Thank you for having me these two mornings." }, null)).id, null, addDays(twoWeeksAgo, 5));
const [att] = await db.insert(s.paymentAttempts).values({ familyId: rivera.id, invoiceId: rInv1.id, amountCents: rInv1.totalCents, status: "open", stripeSessionId: "cs_test_seed_rivera" }).returning();
await settleCheckout(db, { sessionId: att.stripeSessionId!, paymentIntentId: "pi_test_seed_rivera", amountCents: rInv1.totalCents, state: "paid" }, addDays(twoWeeksAgo, 6));
const r2 = [await block(rivera.id, "Postpartum Care", addDays(lastWeek, 1), "09:00", "13:00", { complete: true }), await block(rivera.id, "Housekeeping", addDays(lastWeek, 3), "10:00", "12:30", { complete: true })];
await issueInvoice(db, (await draftFromBlocks(db, rivera.id, r2.map((b) => b.id), {}, null)).id, null, addDays(lastWeek, 5));
await createBlocks(
  db,
  { familyId: rivera.id, serviceId: svc["Postpartum Care"].id, customServiceName: null, location: null, familyNotes: "Side gate is open; please text on arrival.", privateNotes: null, rateOverrideCents: null, flatFeeCents: null, scheduleStatus: "confirmed", date: addDays(thisWeek, 8), startTime: "09:00", endTime: "13:00", recurrence: { interval: 1, weekdays: [1, 3], until: addDays(thisWeek, 40) }, allowOverlap: true },
  null,
);

// 2. $15,000 prepaid family, credit applied automatically.
const nakamura = await family("Nakamura", { autoApplyCredit: true, billingFrequency: "biweekly" }, [{ name: "Jordan Nakamura", email: "jordan.nakamura@example.test", access: "full", primary: true }]);
await recordExternalPayment(db, { familyId: nakamura.id, method: "bank_transfer", amountCents: 1_500_000, receivedOn: addDays(twoWeeksAgo, -10), invoiceId: null, reference: "Prepaid arrangement" }, null, today);
const n1 = [];
for (let i = 0; i < 4; i++) n1.push(await block(nakamura.id, i % 2 ? "Kitchen & Pantry" : "Postpartum Care", addDays(twoWeeksAgo, i * 2), "13:00", "17:00", { complete: true }));
await issueInvoice(db, (await draftFromBlocks(db, nakamura.id, n1.map((b) => b.id), {}, null)).id, null, addDays(lastWeek, 1));
await block(nakamura.id, "Postpartum Care", addDays(today, 2), "13:00", "17:00");
await block(nakamura.id, "Home Organization", addDays(today, 9), "10:00", "14:00", { status: "tentative" });

// 3. Overnight family with a rest period at a different rate; invoice now overdue.
const okafor = await family("Okafor", { paymentTermsDays: 7, terms: { minimumMinutes: 480, restPeriod: "Midnight to 5 AM at a rest rate (fictional example)", cancellation: "48 hours' notice" } }, [{ name: "Chidi Okafor", email: "chidi.okafor@example.test", access: "full", primary: true }]);
const ov = await block(okafor.id, "Overnight Newborn Care", addDays(twoWeeksAgo, -4), "21:00", "07:00", { complete: true });
const d0 = addDays(twoWeeksAgo, -4), d1 = addDays(d0, 1);
await saveSegments(
  db,
  ov.id,
  [
    { kind: "active", description: "Overnight Newborn Care", startsAt: fromLocal(d0, "21:00"), endsAt: fromLocal(d1, "00:00"), rateCents: 6200, amountCents: null, billable: true },
    { kind: "rest", description: "Rest period (example rate)", startsAt: fromLocal(d1, "00:00"), endsAt: fromLocal(d1, "05:00"), rateCents: 3000, amountCents: null, billable: true },
    { kind: "active", description: "Overnight Newborn Care", startsAt: fromLocal(d1, "05:00"), endsAt: fromLocal(d1, "07:00"), rateCents: 6200, amountCents: null, billable: true },
  ],
  null,
);
await issueInvoice(db, (await draftFromBlocks(db, okafor.id, [ov.id], {}, null)).id, null, addDays(twoWeeksAgo, -2));
await block(okafor.id, "Overnight Newborn Care", addDays(today, 1), "21:00", "07:00", { notes: "Bottles are prepared in the fridge." });

// 4. Zelle payer: one paid in full, one partially.
const lind = await family("Lindqvist", { billingFrequency: "monthly" }, [{ name: "Robin Lindqvist", email: "robin.lindqvist@example.test", access: "full", primary: true }]);
const l1 = await block(lind.id, "Consultation", addDays(twoWeeksAgo, 2), "15:00", "16:30", { complete: true });
const lInv = await issueInvoice(db, (await draftFromBlocks(db, lind.id, [l1.id], {}, null)).id, null, addDays(twoWeeksAgo, 3));
await recordExternalPayment(db, { familyId: lind.id, method: "zelle", amountCents: lInv.totalCents, receivedOn: addDays(twoWeeksAgo, 4), invoiceId: lInv.id, reference: "ZL-0001" }, null, today);
const l2 = [await block(lind.id, "Home Organization", addDays(lastWeek, 2), "09:00", "15:00", { complete: true })];
const lInv2 = await issueInvoice(db, (await draftFromBlocks(db, lind.id, l2.map((b) => b.id), {}, null)).id, null, addDays(lastWeek, 4));
await recordExternalPayment(db, { familyId: lind.id, method: "zelle", amountCents: 20000, receivedOn: addDays(lastWeek, 6), invoiceId: lInv2.id, reference: "ZL-0002" }, null, today);

// 5. Two adults with different permissions; completed support waiting to be billed.
const hp = await family("Haddad-Price", {}, [
  { name: "Sam Haddad", email: "sam.haddad@example.test", access: "calendar", primary: true },
  { name: "Morgan Price", email: "morgan.price@example.test", access: "billing" },
]);
await addCreditEntry(db, { familyId: hp.id, entryType: "opening", amountCents: 10000, effectiveDate: addDays(twoWeeksAgo, 0), description: "Opening balance" });
await block(hp.id, "Family Concierge", addDays(lastWeek, 4), "10:00", "13:00", { complete: true });
await block(hp.id, "Housekeeping", addDays(today, 3), "09:30", "12:30");

console.log("Seeded five fictional households (Rivera, Nakamura, Okafor, Lindqvist, Haddad-Price) with the starter catalog.");
console.log("Sign in as any adult at /portal/login (EMAIL_DELIVERY=log prints the link in the server log).");
process.exit(0);
