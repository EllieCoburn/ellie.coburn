import type Stripe from "stripe";
import { describe, it, expect, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/server/db/schema";
import type { Db } from "@/server/db";
import { freshDb, seedBasics, TODAY } from "./harness";
import { createBlocks, completeBlock, saveSegments, unbilledBlocks } from "@/server/billing/blocks";
import { draftFromBlocks, createDraft, issueInvoice, invoiceMoney, voidInvoice, replaceInvoice, InvoiceError } from "@/server/billing/invoices";
import { addCreditEntry, creditBalance, ledgerHistory, CreditError } from "@/server/billing/ledger";
import { recordExternalPayment, reverseExternalPayment, recordRefund } from "@/server/billing/payments";
import { setStripeApi, startCheckout, handleStripeEvent, expireOpenCheckouts, verifyStripeSignature, signStripePayload, usableKey, stripeConfigured, sdkStripe, type StripeApi } from "@/server/billing/stripe";
import { paymentStatus, balanceDue, canPayOnline } from "@/server/core/billing";
import { fromLocal } from "@/server/core/time";

let db: Db;
let base: Awaited<ReturnType<typeof seedBasics>>;

class FakeStripe implements StripeApi {
  sessions: { id: string; params: Stripe.Checkout.SessionCreateParams; key: string }[] = [];
  expired: string[] = [];
  async createCheckoutSession(params: Stripe.Checkout.SessionCreateParams, key: string) {
    const prior = this.sessions.find((x) => x.key === key);
    if (prior) return { id: prior.id, url: `https://checkout.test/${prior.id}`, expires_at: Math.floor(Date.now() / 1000) + 3600 };
    const id = `cs_test_${this.sessions.length + 1}`;
    this.sessions.push({ id, params, key });
    return { id, url: `https://checkout.test/${id}`, expires_at: Math.floor(Date.now() / 1000) + 3600 };
  }
  async expireCheckoutSession(id: string) {
    this.expired.push(id);
  }
  async createRefund(params: Stripe.RefundCreateParams) {
    return { id: `re_${params.amount}`, status: "succeeded", amount: Number(params.amount) };
  }
  async retrievePaymentFee() {
    return 100;
  }
}
let stripe: FakeStripe;
let evt = 0;
const event = (type: string, object: Record<string, unknown>) => ({ id: `evt_${++evt}`, type, data: { object } });
const completed = (id: string, amount: number, payment_status: "paid" | "unpaid", pi = `pi_${id}`) =>
  event("checkout.session.completed", { id, mode: "payment", payment_status, amount_total: amount, payment_intent: pi });

async function money(id: string) {
  return (await invoiceMoney(db, [id])).get(id)!;
}

/** A completed hourly block on a date, ready to bill. */
async function workedBlock(date: string, start: string, end: string, serviceId = base.svc.id, familyId = base.family.id) {
  const { created } = await createBlocks(
    db,
    { familyId, serviceId, customServiceName: null, location: null, familyNotes: null, privateNotes: "Private: gate code", rateOverrideCents: null, flatFeeCents: null, scheduleStatus: "confirmed", date, startTime: start, endTime: end, allowOverlap: true },
    null,
  );
  const b = created[0];
  await completeBlock(db, b.id, { startsAt: b.startsAt, endsAt: b.endsAt }, null);
  return b;
}

async function issuedFor(blocks: { id: string }[], familyId = base.family.id, plannedCreditCents?: number) {
  const d = await draftFromBlocks(db, familyId, blocks.map((b) => b.id), plannedCreditCents == null ? {} : { plannedCreditCents }, null);
  return issueInvoice(db, d.id, null, TODAY);
}

beforeEach(async () => {
  db = await freshDb();
  base = await seedBasics(db);
  stripe = new FakeStripe();
  setStripeApi(stripe);
  process.env.STRIPE_SECRET_KEY = "sk_test_fake";
});

describe("invoicing", () => {
  it("numbers issued invoices sequentially and snapshots them", async () => {
    const a = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    const b = await issuedFor([await workedBlock("2027-01-05", "09:00", "11:30")]);
    expect(a.number).toBe("EC-2027-0001");
    expect(b.number).toBe("EC-2027-0002");
    expect(a.totalCents).toBe(22000); // 4h × $55
    expect(b.totalCents).toBe(13750); // 2.5h × $55
    // Later rate changes never alter an issued invoice.
    await db.update(s.services).set({ defaultRateCents: 9900 }).where(eq(s.services.id, base.svc.id));
    const [again] = await db.select().from(s.invoices).where(eq(s.invoices.id, a.id));
    expect(again.snapshot!.lines[0].amountCents).toBe(22000);
  });

  it("keeps private notes out of the issued snapshot", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    expect(JSON.stringify(inv.snapshot)).not.toContain("gate code");
  });

  it("never bills the same support twice", async () => {
    const blk = await workedBlock("2027-01-04", "09:00", "13:00");
    await draftFromBlocks(db, base.family.id, [blk.id], {}, null);
    await expect(draftFromBlocks(db, base.family.id, [blk.id], {}, null)).rejects.toThrow(InvoiceError);
    expect((await unbilledBlocks(db, { familyId: base.family.id })).length).toBe(0);
  });

  it("bills an overnight block at multiple rates", async () => {
    const { created } = await createBlocks(
      db,
      { familyId: base.family.id, serviceId: base.services[1].id, customServiceName: null, location: null, familyNotes: null, privateNotes: null, rateOverrideCents: null, flatFeeCents: null, scheduleStatus: "confirmed", date: "2027-01-08", startTime: "21:00", endTime: "07:00" },
      null,
    );
    const b = created[0];
    expect((b.endsAt.getTime() - b.startsAt.getTime()) / 3600000).toBe(10);
    await completeBlock(db, b.id, { startsAt: b.startsAt, endsAt: b.endsAt }, null);
    const at = (d: string, t: string) => fromLocal(d, t);
    await saveSegments(
      db,
      b.id,
      [
        { kind: "active", description: "Overnight care", startsAt: at("2027-01-08", "21:00"), endsAt: at("2027-01-09", "00:00"), rateCents: 6200, amountCents: null, billable: true },
        { kind: "rest", description: "Rest period", startsAt: at("2027-01-09", "00:00"), endsAt: at("2027-01-09", "05:00"), rateCents: 3000, amountCents: null, billable: true },
        { kind: "active", description: "Overnight care", startsAt: at("2027-01-09", "05:00"), endsAt: at("2027-01-09", "07:00"), rateCents: 6200, amountCents: null, billable: true },
      ],
      null,
    );
    const inv = await issuedFor([b]);
    expect(inv.totalCents).toBe(3 * 6200 + 5 * 3000 + 2 * 6200);
    expect(inv.snapshot!.lines).toHaveLength(3);
  });

  it("voids and replaces with an auditable trail, freeing the support only once", async () => {
    const blk = await workedBlock("2027-01-04", "09:00", "13:00");
    const inv = await issuedFor([blk]);
    await recordExternalPayment(db, { familyId: base.family.id, method: "zelle", amountCents: 10000, receivedOn: TODAY, invoiceId: inv.id }, null, TODAY);
    const draft = await replaceInvoice(db, inv.id, "Wrong hours", null, TODAY);
    const [old] = await db.select().from(s.invoices).where(eq(s.invoices.id, inv.id));
    expect(old.status).toBe("void");
    expect(old.snapshot!.number).toBe("EC-2027-0001");
    expect(draft.replacesInvoiceId).toBe(inv.id);
    expect(draft.message).toBe("This invoice replaces EC-2027-0001.");
    expect(await creditBalance(db, base.family.id)).toBe(10000); // the payment became credit
    const reissued = await issueInvoice(db, draft.id, null, TODAY);
    expect(reissued.number).toBe("EC-2027-0002");
    expect(reissued.creditAppliedCents).toBe(10000);
    expect(balanceDue(await money(reissued.id))).toBe(12000);
    await expect(draftFromBlocks(db, base.family.id, [blk.id], {}, null)).rejects.toThrow(InvoiceError);
  });
});

describe("prepaid credit", () => {
  it("applies a $15,000 advance across invoices without going negative", async () => {
    await recordExternalPayment(db, { familyId: base.family.id, method: "bank_transfer", amountCents: 1_500_000, receivedOn: "2027-01-02", invoiceId: null }, null, TODAY);
    await db.update(s.families).set({ autoApplyCredit: true }).where(eq(s.families.id, base.family.id));
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "17:00")]);
    const m = await money(inv.id);
    expect(m.creditAppliedCents).toBe(44000);
    expect(paymentStatus(m)).toBe("covered_by_credit");
    expect(canPayOnline(m)).toBe(false);
    expect(inv.snapshot!.amountDueCents).toBe(0);
    expect(await creditBalance(db, base.family.id)).toBe(1_500_000 - 44000);
    const h = await ledgerHistory(db, base.family.id);
    expect(h.at(-1)!.runningCents).toBe(1_456_000);
    await expect(addCreditEntry(db, { familyId: base.family.id, entryType: "adjustment", amountCents: -2_000_000, effectiveDate: TODAY, description: "Too much" })).rejects.toThrow(CreditError);
  });

  it("uses partial credit first, then the family pays the difference", async () => {
    await addCreditEntry(db, { familyId: base.family.id, entryType: "opening", amountCents: 5000, effectiveDate: TODAY, description: "Opening balance" });
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")], base.family.id, 22000);
    const m = await money(inv.id);
    expect(m.creditAppliedCents).toBe(5000);
    expect(balanceDue(m)).toBe(17000);
    expect(await creditBalance(db, base.family.id)).toBe(0);
  });

  it("previews credit on drafts but consumes it only at issue", async () => {
    await addCreditEntry(db, { familyId: base.family.id, entryType: "opening", amountCents: 30000, effectiveDate: TODAY, description: "Opening balance" });
    const d1 = await draftFromBlocks(db, base.family.id, [(await workedBlock("2027-01-04", "09:00", "13:00")).id], { plannedCreditCents: 22000 }, null);
    const d2 = await draftFromBlocks(db, base.family.id, [(await workedBlock("2027-01-05", "09:00", "13:00")).id], { plannedCreditCents: 22000 }, null);
    expect(await creditBalance(db, base.family.id)).toBe(30000);
    const a = await issueInvoice(db, d1.id, null, TODAY);
    const b = await issueInvoice(db, d2.id, null, TODAY);
    expect(a.creditAppliedCents).toBe(22000);
    expect(b.creditAppliedCents).toBe(8000); // only what was left
    expect(await creditBalance(db, base.family.id)).toBe(0);
  });

  it("itemizes an invoice even when nothing is due", async () => {
    await addCreditEntry(db, { familyId: base.family.id, entryType: "opening", amountCents: 100000, effectiveDate: TODAY, description: "Opening balance" });
    const d = await createDraft(db, base.family.id, "services", { plannedCreditCents: 12500 }, [{ kind: "service", serviceDate: "2027-01-06", description: "Consultation", detail: null, quantityMilli: 1000, unitLabel: "session", rateCents: 12500, amountCents: null }], null);
    const inv = await issueInvoice(db, d.id, null, TODAY);
    expect(inv.snapshot!.lines).toHaveLength(1);
    expect(inv.snapshot!.amountDueCents).toBe(0);
  });
});

describe("external payments", () => {
  it("records partial Zelle payments, receipts and a reversal", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    const p1 = await recordExternalPayment(db, { familyId: base.family.id, method: "zelle", amountCents: 10000, receivedOn: TODAY, reference: "ZL123", invoiceId: inv.id }, null, TODAY);
    expect(p1.payment.receiptNumber).toBe("R-2027-0001");
    expect(paymentStatus(await money(inv.id))).toBe("partially_paid");
    await recordExternalPayment(db, { familyId: base.family.id, method: "check", amountCents: 12000, receivedOn: TODAY, invoiceId: inv.id }, null, TODAY);
    expect(paymentStatus(await money(inv.id))).toBe("paid");
    await reverseExternalPayment(db, p1.payment.id, "Entered twice", null, TODAY);
    expect(balanceDue(await money(inv.id))).toBe(10000);
  });

  it("keeps an overpayment as prepaid credit", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    const r = await recordExternalPayment(db, { familyId: base.family.id, method: "cash", amountCents: 25000, receivedOn: TODAY, invoiceId: inv.id }, null, TODAY);
    expect(r.allocatedCents).toBe(22000);
    expect(await creditBalance(db, base.family.id)).toBe(3000);
  });
});

describe("Stripe checkout and webhooks", () => {
  it("asks Stripe for a one-time payment by card or ACH only, with no Stripe invoice, subscription or tax", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: "family@example.com" });
    const { params, key } = stripe.sessions[0];
    expect(params.mode).toBe("payment");
    expect(params.allowed_payment_method_types).toEqual(["card", "us_bank_account"]);
    expect(params.automatic_tax).toEqual({ enabled: false });
    expect(params).not.toHaveProperty("invoice_creation");
    expect(params).not.toHaveProperty("subscription_data");
    expect(params.customer_email).toBe("family@example.com");
    expect(key).toMatch(/^checkout-/);
  });

  it("refuses live keys, restricted ones included, unless live payments are allowed", () => {
    expect(usableKey("sk_test_x", {})).toBe("sk_test_x");
    expect(usableKey("rk_test_x", {})).toBe("rk_test_x");
    expect(usableKey("sk_live_x", {})).toBeNull();
    expect(usableKey("rk_live_x", {})).toBeNull();
    expect(usableKey("pk_test_x", {})).toBeNull();
    expect(usableKey("rk_live_x", { STRIPE_ALLOW_LIVE: "true" })).toBe("rk_live_x");
    expect(stripeConfigured({ STRIPE_SECRET_KEY: "rk_live_x", STRIPE_WEBHOOK_SECRET: "whsec_x" })).toBe(false);
    expect(stripeConfigured({ STRIPE_SECRET_KEY: "rk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x" })).toBe(true);
  });

  it("won't start a payment with a live restricted key", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    setStripeApi(sdkStripe);
    process.env.STRIPE_SECRET_KEY = "rk_live_not_real";
    delete process.env.STRIPE_ALLOW_LIVE;
    await expect(startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null })).rejects.toThrow(/aren't enabled|unavailable/);
  });

  it("is paid only by a verified webhook, never the return URL, and dedupes events", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    expect(stripe.sessions[0].params.line_items?.[0].price_data?.unit_amount).toBe(22000);
    expect(JSON.stringify(stripe.sessions[0].params)).not.toMatch(/Avery|gate/);
    expect(paymentStatus(await money(inv.id))).toBe("unpaid");
    const e = completed(stripe.sessions[0].id, 22000, "paid");
    expect((await handleStripeEvent(db, e, TODAY)).status).toBe("processed");
    expect((await handleStripeEvent(db, e, TODAY)).status).toBe("duplicate");
    expect(paymentStatus(await money(inv.id))).toBe("paid");
    expect((await db.select().from(s.payments)).length).toBe(1);
  });

  it("refuses a payment for another family's invoice", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    const [other] = await db.insert(s.families).values({ displayName: "Other" }).returning();
    await expect(startCheckout(db, { familyId: other.id, invoiceId: inv.id, userId: base.user.id, email: null })).rejects.toThrow();
  });

  it("reuses one open session for concurrent attempts", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    const a = await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    const b = await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    expect(a).toBe(b);
    expect(stripe.sessions).toHaveLength(1);
  });

  it("handles delayed ACH success and out-of-order events", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    const id = stripe.sessions[0].id;
    await handleStripeEvent(db, completed(id, 22000, "unpaid"), TODAY);
    const m = await money(inv.id);
    expect(paymentStatus(m)).toBe("processing");
    expect(canPayOnline(m)).toBe(false);
    await handleStripeEvent(db, event("checkout.session.async_payment_succeeded", { id, mode: "payment", payment_status: "paid", amount_total: 22000, payment_intent: `pi_${id}` }), TODAY);
    expect(paymentStatus(await money(inv.id))).toBe("paid");
    // A late "processing" event can't move it backward.
    await handleStripeEvent(db, completed(id, 22000, "unpaid"), TODAY);
    expect(paymentStatus(await money(inv.id))).toBe("paid");
  });

  it("reopens the balance when ACH fails", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    const id = stripe.sessions[0].id;
    await handleStripeEvent(db, completed(id, 22000, "unpaid"), TODAY);
    await handleStripeEvent(db, event("checkout.session.async_payment_failed", { id, mode: "payment", payment_status: "unpaid", amount_total: 22000 }), TODAY);
    const m = await money(inv.id);
    expect(paymentStatus(m)).toBe("unpaid");
    expect(canPayOnline(m)).toBe(true);
  });

  it("keeps money as credit when a manual payment lands while checkout is open", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    const id = stripe.sessions[0].id;
    await recordExternalPayment(db, { familyId: base.family.id, method: "zelle", amountCents: 22000, receivedOn: TODAY, invoiceId: inv.id }, null, TODAY);
    await expireOpenCheckouts(db, inv.id);
    expect(stripe.expired).toContain(id);
    // The family completed checkout just before it was expired.
    await handleStripeEvent(db, completed(id, 22000, "paid"), TODAY);
    expect(paymentStatus(await money(inv.id))).toBe("paid");
    expect(await creditBalance(db, base.family.id)).toBe(22000);
  });

  it("records an abandoned (expired) session without a payment", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    await handleStripeEvent(db, event("checkout.session.expired", { id: stripe.sessions[0].id }), TODAY);
    const [a] = await db.select().from(s.paymentAttempts);
    expect(a.status).toBe("expired");
    expect((await db.select().from(s.payments)).length).toBe(0);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    expect(stripe.sessions).toHaveLength(2);
  });

  it("records partial and full refunds, and lost disputes", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null });
    const id = stripe.sessions[0].id;
    await handleStripeEvent(db, completed(id, 22000, "paid"), TODAY);
    const refund = event("refund.created", { id: "re_1", payment_intent: `pi_${id}`, amount: 5000, status: "succeeded" });
    await handleStripeEvent(db, refund, TODAY);
    await handleStripeEvent(db, { ...refund, id: "evt_dupe_refund" }, TODAY);
    expect(paymentStatus(await money(inv.id))).toBe("partially_refunded");
    expect((await money(inv.id)).refundedCents).toBe(5000);
    await handleStripeEvent(db, event("charge.dispute.created", { id: "dp_1", payment_intent: `pi_${id}`, amount: 17000 }), TODAY);
    expect((await db.select().from(s.payments))[0].disputed).toBe(true);
    await handleStripeEvent(db, event("charge.dispute.closed", { id: "dp_1", payment_intent: `pi_${id}`, amount: 17000, status: "lost" }), TODAY);
    expect(paymentStatus(await money(inv.id))).toBe("refunded");
  });

  it("refunds a prepaid advance out of credit, never below zero", async () => {
    const p = await recordExternalPayment(db, { familyId: base.family.id, method: "check", amountCents: 50000, receivedOn: TODAY, invoiceId: null }, null, TODAY);
    await recordRefund(db, { paymentId: p.payment.id, amountCents: 20000, reason: "Agreement ended", refundedOn: TODAY }, null);
    expect(await creditBalance(db, base.family.id)).toBe(30000);
    await expect(recordRefund(db, { paymentId: p.payment.id, amountCents: 40000, reason: "Too much", refundedOn: TODAY }, null)).rejects.toThrow();
  });

  it("verifies webhook signatures", () => {
    const body = JSON.stringify({ id: "evt_x" });
    const header = signStripePayload(body, "whsec_test");
    expect(verifyStripeSignature(body, header, "whsec_test")).toBe(true);
    expect(verifyStripeSignature(body + " ", header, "whsec_test")).toBe(false);
    expect(verifyStripeSignature(body, header, "whsec_other")).toBe(false);
    expect(verifyStripeSignature(body, header, "whsec_test", Date.now() + 10 * 60 * 1000)).toBe(false);
  });

  it("refuses payment on a voided invoice", async () => {
    const inv = await issuedFor([await workedBlock("2027-01-04", "09:00", "13:00")]);
    await voidInvoice(db, inv.id, "Issued in error", null, TODAY);
    await expect(startCheckout(db, { familyId: base.family.id, invoiceId: inv.id, userId: base.user.id, email: null })).rejects.toThrow();
  });
});
