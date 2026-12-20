import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db";
import { freshDb } from "./helpers/db";
import { addMember, createAgreement, createFamily, createSession, setSessionStatus } from "@/lib/portal/records";
import {
  addAdjustment,
  addCompletedSessions,
  addLine,
  amountDue,
  applyRefund,
  balances,
  BillingError,
  createDraftInvoice,
  getInvoice,
  getPaymentForUpdate,
  issueInvoice,
  recordOfflinePayment,
  settlePayment,
  voidInvoice,
  type Payment,
} from "@/lib/portal/billing";
import { discountedRate, formatCents, formatHours, hoursCovered, lineAmount, parseDollars, parseHours, parsePercent } from "@/lib/portal/money";

let db: Db;
beforeEach(async () => {
  db = await freshDb();
});

async function family(name = "Rivera") {
  const f = await db.tx((q) => createFamily(q, name));
  await db.tx((q) => addMember(q, f.id, "Sam Rivera", `${name.toLowerCase()}@example.com`));
  return f;
}

async function stripePayment(familyId: string, invoiceId: string, amount: number) {
  const [p] = await db.query<Payment>(
    "INSERT INTO payments (family_id, invoice_id, amount_cents, source, status) VALUES ($1, $2, $3, 'stripe', 'pending') RETURNING *",
    [familyId, invoiceId, amount],
  );
  return p;
}

describe("money", () => {
  it("parses and formats without floating-point drift", () => {
    expect(parseDollars("1,045.5")).toBe(104550);
    expect(parseDollars("$0.10")).toBe(10);
    expect(parseDollars("1.234")).toBeNull();
    expect(parseDollars("-5")).toBeNull();
    expect(parseHours("1.5")).toBe(150);
    expect(parseHours("0")).toBeNull();
    expect(parsePercent("7.5")).toBe(750);
    expect(formatCents(104550)).toBe("$1,045.50");
    expect(formatHours(150)).toBe("1.5 hours");
    expect(formatHours(100)).toBe("1 hour");
    expect(lineAmount(150, 5500)).toBe(8250);
    expect(discountedRate(5500, 500)).toBe(5225);
    expect(hoursCovered(104500, 5225)).toBe(2000);
  });
});

describe("agreements", () => {
  it("derive the family's rate and arrangement total from the standard rate and discount", async () => {
    const f = await family();
    const a = await db.tx((q) =>
      createAgreement(q, { familyId: f.id, title: "Postpartum arrangement", kind: "prepaid", serviceSlugs: ["postpartum"], standardRateCents: 5500, discountBps: 500, prepaidHoursX100: 2000 }),
    );
    expect(a.rate_cents).toBe(5225);
    expect(a.prepaid_total_cents).toBe(104500);
  });
});

describe("invoices and prepaid credit", () => {
  it("credits an arrangement when its invoice is paid, then applies that credit to the arrangement's invoices only", async () => {
    const f = await family();
    const a = await db.tx((q) =>
      createAgreement(q, { familyId: f.id, title: "Prepaid", kind: "prepaid", serviceSlugs: ["postpartum"], standardRateCents: 5500, discountBps: 500, prepaidHoursX100: 2000 }),
    );
    const buy = await db.tx(async (q) => {
      const inv = await createDraftInvoice(q, { familyId: f.id, kind: "arrangement", agreementId: a.id });
      return issueInvoice(q, f.id, inv.id);
    });
    expect(buy.total_cents).toBe(104500);
    expect(buy.number).toMatch(/^EC-\d{4}$/);
    const p = await stripePayment(f.id, buy.id, 104500);
    await db.tx(async (q) => settlePayment(q, (await getPaymentForUpdate(q, { id: p.id }))!, { method: "card" }));
    expect((await balances(db, f.id)).byAgreement[a.id]).toBe(104500);

    // A services invoice for another agreement can't use the arrangement's credit.
    const other = await db.tx(async (q) => {
      const hourly = await createAgreement(q, { familyId: f.id, title: "Housekeeping", kind: "hourly", serviceSlugs: ["housekeeping"], standardRateCents: 5000, discountBps: 0 });
      const inv = await createDraftInvoice(q, { familyId: f.id, kind: "services", agreementId: hourly.id });
      await addLine(q, f.id, inv.id, { description: "Housekeeping", quantityX100: 300, unitAmountCents: 5000 });
      return issueInvoice(q, f.id, inv.id);
    });
    expect(other.credit_applied_cents).toBe(0);
    expect(amountDue(other)).toBe(15000);

    // Sessions under the arrangement draw on its credit.
    const s = await db.tx((q) => createSession(q, { familyId: f.id, agreementId: a.id, serviceSlug: "postpartum", startsAt: new Date("2027-01-10T17:00:00Z"), durationX100: 400 }));
    await db.tx((q) => setSessionStatus(q, f.id, s.id, "completed"));
    const used = await db.tx(async (q) => {
      const inv = await createDraftInvoice(q, { familyId: f.id, kind: "services", agreementId: a.id });
      expect(await addCompletedSessions(q, f.id, inv.id)).toBe(1);
      return issueInvoice(q, f.id, inv.id);
    });
    expect(used.total_cents).toBe(20900);
    expect(used.credit_applied_cents).toBe(20900);
    expect(used.status).toBe("paid");
    expect((await balances(db, f.id)).byAgreement[a.id]).toBe(104500 - 20900);
  });

  it("applies general credit from an advance payment to any services invoice, and returns it on void", async () => {
    const f = await family();
    await db.tx((q) => addAdjustment(q, f.id, { amountCents: 10000, memo: "Advance received" }));
    const inv = await db.tx(async (q) => {
      const d = await createDraftInvoice(q, { familyId: f.id, kind: "services" });
      await addLine(q, f.id, d.id, { description: "Home organization", quantityX100: 200, unitAmountCents: 6500 });
      return issueInvoice(q, f.id, d.id);
    });
    expect(inv.credit_applied_cents).toBe(10000);
    expect(amountDue(inv)).toBe(3000);
    expect((await balances(db, f.id)).general).toBe(0);
    await db.tx((q) => voidInvoice(q, f.id, inv.id));
    expect((await balances(db, f.id)).general).toBe(10000);
    expect((await getInvoice(db, f.id, inv.id))!.status).toBe("void");
  });

  it("only edits drafts and never issues an empty invoice", async () => {
    const f = await family();
    const d = await db.tx((q) => createDraftInvoice(q, { familyId: f.id, kind: "services" }));
    await expect(db.tx((q) => issueInvoice(q, f.id, d.id))).rejects.toBeInstanceOf(BillingError);
    await db.tx((q) => addLine(q, f.id, d.id, { description: "Consultation", quantityX100: 100, unitAmountCents: 12500 }));
    await db.tx((q) => issueInvoice(q, f.id, d.id));
    await expect(db.tx((q) => addLine(q, f.id, d.id, { description: "x", quantityX100: 100, unitAmountCents: 1 }))).rejects.toThrow("invoice_not_draft");
  });

  it("keeps each family's invoices private to that family", async () => {
    const a = await family("Rivera");
    const b = await family("Chen");
    const inv = await db.tx(async (q) => {
      const d = await createDraftInvoice(q, { familyId: a.id, kind: "services" });
      await addLine(q, a.id, d.id, { description: "Consultation", quantityX100: 100, unitAmountCents: 12500 });
      return issueInvoice(q, a.id, d.id);
    });
    expect(await getInvoice(db, b.id, inv.id)).toBeNull();
    expect(await getInvoice(db, a.id, inv.id)).not.toBeNull();
    await expect(db.tx((q) => voidInvoice(q, b.id, inv.id))).rejects.toThrow("invoice_not_found");
  });
});

describe("payments", () => {
  async function openInvoice(f: { id: string }, kind: "services" | "advance" = "services", cents = 12500) {
    return db.tx(async (q) => {
      const d = await createDraftInvoice(q, { familyId: f.id, kind });
      await addLine(q, f.id, d.id, { description: kind === "advance" ? "Advance payment" : "Consultation", quantityX100: 100, unitAmountCents: cents });
      return issueInvoice(q, f.id, d.id);
    });
  }

  it("settles once, however many times it's called", async () => {
    const f = await family();
    const inv = await openInvoice(f);
    const p = await stripePayment(f.id, inv.id, 12500);
    const first = await db.tx(async (q) => settlePayment(q, (await getPaymentForUpdate(q, { id: p.id }))!));
    const second = await db.tx(async (q) => settlePayment(q, (await getPaymentForUpdate(q, { id: p.id }))!));
    expect([first, second]).toEqual([true, false]);
    const after = (await getInvoice(db, f.id, inv.id))!;
    expect(after.amount_paid_cents).toBe(12500);
    expect(after.status).toBe("paid");
  });

  it("flags an overpayment for review instead of losing it", async () => {
    const f = await family();
    const inv = await openInvoice(f);
    const p1 = await stripePayment(f.id, inv.id, 12500);
    const p2 = await stripePayment(f.id, inv.id, 12500);
    for (const p of [p1, p2]) await db.tx(async (q) => settlePayment(q, (await getPaymentForUpdate(q, { id: p.id }))!));
    const [row] = await db.query<Payment>("SELECT * FROM payments WHERE id = $1", [p2.id]);
    expect(row.needs_review).toContain("overpayment");
  });

  it("removes refunded advance credit from the balance, counting each refund once", async () => {
    const f = await family();
    const inv = await openInvoice(f, "advance", 50000);
    const p = await stripePayment(f.id, inv.id, 50000);
    await db.tx(async (q) => settlePayment(q, (await getPaymentForUpdate(q, { id: p.id }))!));
    expect((await balances(db, f.id)).general).toBe(50000);
    await db.tx(async (q) => applyRefund(q, (await getPaymentForUpdate(q, { id: p.id }))!, 20000));
    await db.tx(async (q) => applyRefund(q, (await getPaymentForUpdate(q, { id: p.id }))!, 20000));
    expect((await balances(db, f.id)).general).toBe(30000);
  });

  it("records an offline payment against the amount due only", async () => {
    const f = await family();
    const inv = await openInvoice(f);
    await expect(db.tx((q) => recordOfflinePayment(q, { familyId: f.id, invoiceId: inv.id, amountCents: 99999, method: "check" }))).rejects.toThrow("invalid_amount");
    await db.tx((q) => recordOfflinePayment(q, { familyId: f.id, invoiceId: inv.id, amountCents: 12500, method: "check", reference: "Check 1042" }));
    expect((await getInvoice(db, f.id, inv.id))!.status).toBe("paid");
  });

  it("won't void an invoice with a payment in flight", async () => {
    const f = await family();
    const inv = await openInvoice(f);
    await db.query("INSERT INTO payments (family_id, invoice_id, amount_cents, source, status) VALUES ($1, $2, 12500, 'stripe', 'processing')", [f.id, inv.id]);
    await expect(db.tx((q) => voidInvoice(q, f.id, inv.id))).rejects.toThrow("invoice_has_payments");
  });
});
