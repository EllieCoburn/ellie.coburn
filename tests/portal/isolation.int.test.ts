import { describe, it, expect, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/server/db/schema";
import type { Db } from "@/server/db";
import { freshDb, seedBasics, TODAY } from "./harness";
import { createBlocks, completeBlock } from "@/server/billing/blocks";
import { draftFromBlocks, issueInvoice } from "@/server/billing/invoices";
import { recordExternalPayment } from "@/server/billing/payments";
import { familyBlock, familyBlocks, familyInvoice, familyInvoiceList, familyPayment, familyPayments, familyRateList, pastBlocks } from "@/server/portal/data";
import { recipientEmails } from "@/server/email/notify";
import { calendarState } from "@/components/portal/calendar";
import { weekdayOf } from "@/server/core/time";

let db: Db;
let base: Awaited<ReturnType<typeof seedBasics>>;
let other: { id: string };

async function worked(familyId: string, date: string) {
  const { created } = await createBlocks(
    db,
    { familyId, serviceId: base.svc.id, customServiceName: null, location: "Private street address", familyNotes: "Bring the stroller", privateNotes: "Private: gate code 1234", rateOverrideCents: 9900, flatFeeCents: null, scheduleStatus: "confirmed", date, startTime: "09:00", endTime: "12:00", allowOverlap: true },
    null,
  );
  await completeBlock(db, created[0].id, { startsAt: created[0].startsAt, endsAt: created[0].endsAt }, null);
  return created[0];
}

beforeEach(async () => {
  db = await freshDb();
  base = await seedBasics(db);
  [other] = await db.insert(s.families).values({ displayName: "Bishop" }).returning();
});

describe("family data isolation", () => {
  it("shows a family only its own agreed rates, without Ellie's notes", async () => {
    await db.insert(s.familyRates).values([
      { familyId: base.family.id, serviceId: base.svc.id, rateCents: 4950, note: "Private: agreed at consultation" },
      { familyId: other.id, serviceId: base.svc.id, rateCents: 4000, note: "Other family's note" },
    ]);
    const rates = await familyRateList(db, base.family.id);
    expect(rates).toHaveLength(1);
    expect(rates[0]).toMatchObject({ rateCents: 4950, standardCents: 5500, discountPercent: 10, unit: "hour" });
    expect(JSON.stringify(rates)).not.toMatch(/Private|note/);
    expect(await familyRateList(db, (await db.insert(s.families).values({ displayName: "Empty" }).returning())[0].id)).toEqual([]);
  });


  it("never returns another family's blocks, invoices or payments, even by id", async () => {
    const mine = await worked(base.family.id, "2027-01-11");
    const theirs = await worked(other.id, "2027-01-12");
    const d = await draftFromBlocks(db, other.id, [theirs.id], {}, null);
    const inv = await issueInvoice(db, d.id, null, TODAY);
    const p = await recordExternalPayment(db, { familyId: other.id, method: "zelle", amountCents: 1000, receivedOn: TODAY, invoiceId: inv.id }, null, TODAY);

    // Asking by the other family's ids from this family's context finds nothing.
    expect(await familyBlock(db, base.family.id, theirs.id)).toBeNull();
    expect(await familyInvoice(db, base.family.id, inv.id)).toBeNull();
    expect(await familyPayment(db, base.family.id, p.payment.id)).toBeNull();

    // Lists hold only this family's records.
    const range = await familyBlocks(db, base.family.id, new Date("2027-01-01T00:00:00Z"), new Date("2027-02-01T00:00:00Z"));
    expect(range.map((b) => b.id)).toEqual([mine.id]);
    expect((await pastBlocks(db, base.family.id, new Date("2027-02-01T00:00:00Z"))).map((b) => b.id)).toEqual([mine.id]);
    expect(await familyInvoiceList(db, base.family.id, TODAY)).toEqual([]);
    expect(await familyPayments(db, base.family.id)).toEqual([]);
  });

  it("keeps private notes and rates out of what a family can read", async () => {
    const mine = await worked(base.family.id, "2027-01-11");
    const b = await familyBlock(db, base.family.id, mine.id);
    const text = JSON.stringify(b);
    expect(text).toContain("Bring the stroller");
    expect(text).not.toContain("gate code");
    expect(text).not.toContain("9900");
  });

  it("finds nothing for malformed ids instead of erroring", async () => {
    expect(await familyBlock(db, base.family.id, "not-a-uuid")).toBeNull();
    expect(await familyInvoice(db, base.family.id, "'; drop table invoices; --")).toBeNull();
  });
});

describe("who receives email", () => {
  beforeEach(async () => {
    await db.insert(s.familyMembers).values([
      { familyId: base.family.id, name: "Cal Only", email: "cal@example.test", access: "calendar" },
      { familyId: base.family.id, name: "Bill Only", email: "bill@example.test", access: "billing" },
      { familyId: base.family.id, name: "Revoked", email: "gone@example.test", access: "full", revokedAt: new Date() },
      { familyId: base.family.id, name: "No Portal", email: "none@example.test", access: "none" },
      { familyId: base.family.id, name: "No Email", email: null, access: "full" },
    ]);
  });

  it("sends schedule email to calendar access and billing email to billing access", async () => {
    expect((await recipientEmails(db, base.family.id, "calendar")).sort()).toEqual(["cal@example.test", "sam@example.test"]);
    expect((await recipientEmails(db, base.family.id, "billing")).sort()).toEqual(["bill@example.test", "sam@example.test"]);
  });

  it("sends nothing to an archived family", async () => {
    await db.update(s.families).set({ archivedAt: new Date() }).where(eq(s.families.id, base.family.id));
    expect(await recipientEmails(db, base.family.id, "calendar")).toEqual([]);
    expect(await recipientEmails(db, base.family.id, "billing")).toEqual([]);
  });
});

describe("calendar grid", () => {
  it("starts month and week views on Monday, matching the column headers", () => {
    for (const date of ["2026-11-15", "2027-03-01", "2027-11-07"]) {
      const m = calendarState("month", date, ["month"]);
      expect(weekdayOf(m.from)).toBe(1);
      expect(weekdayOf(m.to)).toBe(7);
      const w = calendarState("week", date, ["week"]);
      expect(weekdayOf(w.from)).toBe(1);
    }
  });
});
