import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
import type { Db } from "@/lib/db";
import { freshDb } from "./helpers/db";
import { addMember, createAgreement, createFamily } from "@/lib/portal/records";
import { addLine, balances, createDraftInvoice, getInvoice, issueInvoice, type Payment } from "@/lib/portal/billing";
import { startCheckout } from "@/lib/payments/checkout";
import { checkKey, LiveModeRefused, setStripeForTests, type StripeLike } from "@/lib/payments/stripe";
import { POST } from "@/app/api/stripe/webhook/route";

const WEBHOOK_SECRET = "whsec_test_secret_for_unit_tests";
const SITE = "http://localhost:3000";

beforeAll(() => {
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
  delete process.env.ALLOW_LIVE_PAYMENTS;
  delete process.env.RESEND_API_KEY;
});

let db: Db;
let fake: ReturnType<typeof fakeStripe>;
beforeEach(async () => {
  db = await freshDb();
  fake = fakeStripe();
  setStripeForTests(fake);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  setStripeForTests(null);
});

function fakeStripe() {
  let n = 0;
  const sessions: { params: Stripe.Checkout.SessionCreateParams; key?: string }[] = [];
  const customers: { params: Stripe.CustomerCreateParams; key?: string }[] = [];
  const client: StripeLike = {
    customers: {
      create: vi.fn(async (params: Stripe.CustomerCreateParams, opts?: Stripe.RequestOptions) => {
        customers.push({ params, key: opts?.idempotencyKey });
        return { id: "cus_test_1" } as Stripe.Response<Stripe.Customer>;
      }) as never,
    },
    checkout: {
      sessions: {
        create: vi.fn(async (params: Stripe.Checkout.SessionCreateParams, opts?: Stripe.RequestOptions) => {
          n += 1;
          sessions.push({ params, key: opts?.idempotencyKey });
          return { id: `cs_test_${n}`, url: `https://checkout.stripe.com/c/pay/cs_test_${n}`, expires_at: params.expires_at } as Stripe.Response<Stripe.Checkout.Session>;
        }) as never,
      },
    },
  };
  return Object.assign(client, { createdSessions: sessions, createdCustomers: customers });
}

async function setup(cents = 12500, kind: "services" | "arrangement" = "services") {
  const f = await db.tx((q) => createFamily(q, "Rivera"));
  await db.tx((q) => addMember(q, f.id, "Sam Rivera", "sam@example.com"));
  const inv = await db.tx(async (q) => {
    if (kind === "arrangement") {
      const a = await createAgreement(q, { familyId: f.id, title: "Prepaid", kind: "prepaid", serviceSlugs: ["postpartum"], standardRateCents: 5500, discountBps: 500, prepaidHoursX100: 2000 });
      const d = await createDraftInvoice(q, { familyId: f.id, kind: "arrangement", agreementId: a.id });
      return issueInvoice(q, f.id, d.id);
    }
    const d = await createDraftInvoice(q, { familyId: f.id, kind: "services" });
    await addLine(q, f.id, d.id, { description: "Consultation", quantityX100: 100, unitAmountCents: cents });
    return issueInvoice(q, f.id, d.id);
  });
  const checkout = () => startCheckout(db, fake, { familyId: f.id, email: "sam@example.com", invoiceId: inv.id, siteUrl: SITE });
  return { f, inv, checkout };
}

let eventN = 0;
function event(type: string, object: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  eventN += 1;
  return { id: `evt_test_${eventN}`, object: "event", type, livemode: false, created: Math.floor(Date.now() / 1000), data: { object }, ...extra };
}

function session(paymentId: string, sessionId: string, payment_status: "paid" | "unpaid", amount_total = 12500) {
  return { id: sessionId, object: "checkout.session", mode: "payment", client_reference_id: paymentId, payment_status, payment_intent: "pi_test_1", amount_total };
}

async function deliver(evt: object, secret = WEBHOOK_SECRET) {
  const payload = JSON.stringify(evt);
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret });
  const res = await POST(new Request(`${SITE}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": header, "content-type": "application/json" }, body: payload }));
  return { status: res.status, body: await res.json() };
}

const onlyPayment = async () => (await db.query<Payment>("SELECT * FROM payments ORDER BY created_at DESC"))[0];

describe("Stripe keys", () => {
  it("accepts sandbox keys and refuses live keys unless explicitly allowed", () => {
    expect(checkKey("rk_test_abc", {})).toBe("rk_test_abc");
    expect(checkKey("sk_test_abc", {})).toBe("sk_test_abc");
    expect(() => checkKey("sk_live_abc", {})).toThrow(LiveModeRefused);
    expect(() => checkKey("rk_live_abc", {})).toThrow(LiveModeRefused);
    expect(checkKey("sk_live_abc", { ALLOW_LIVE_PAYMENTS: "true" })).toBe("sk_live_abc");
    expect(() => checkKey("pk_test_abc", {})).toThrow();
    expect(() => checkKey("", {})).toThrow();
  });
});

describe("starting Checkout", () => {
  it("creates a one-time payment session for the amount due, with cards and ACH only and no Stripe invoice or tax", async () => {
    const { f, inv, checkout } = await setup();
    const url = await checkout();
    expect(url).toBe("https://checkout.stripe.com/c/pay/cs_test_1");
    const { params, key } = fake.createdSessions[0];
    const payment = await onlyPayment();
    expect(params).toMatchObject({
      mode: "payment",
      customer: "cus_test_1",
      client_reference_id: payment.id,
      allowed_payment_method_types: ["card", "us_bank_account"],
      automatic_tax: { enabled: false },
      metadata: { payment_id: payment.id, invoice_id: inv.id, family_id: f.id },
    });
    expect(params.line_items?.[0].price_data?.unit_amount).toBe(12500);
    expect(params).not.toHaveProperty("invoice_creation");
    expect(params).not.toHaveProperty("subscription_data");
    expect(key).toBe(`checkout-${payment.id}`);
    expect(fake.createdCustomers[0].key).toBe(`customer-${f.id}`);
  });

  it("resumes an unexpired session instead of creating a second one", async () => {
    const { checkout } = await setup();
    const a = await checkout();
    const b = await checkout();
    expect(b).toBe(a);
    expect(fake.createdSessions).toHaveLength(1);
    expect(fake.createdCustomers).toHaveLength(1);
  });

  it("refuses another family's invoice and invoices that aren't open", async () => {
    const { inv } = await setup();
    const other = await db.tx((q) => createFamily(q, "Chen"));
    await expect(startCheckout(db, fake, { familyId: other.id, email: "x@example.com", invoiceId: inv.id, siteUrl: SITE })).rejects.toThrow("invoice_not_found");
    await expect(startCheckout(db, fake, { familyId: other.id, email: "x@example.com", invoiceId: "not-a-uuid", siteUrl: SITE })).rejects.toThrow("invoice_not_found");
    expect(fake.createdSessions).toHaveLength(0);
  });

  it("marks the attempt canceled when Stripe fails", async () => {
    const { checkout } = await setup();
    (fake.checkout.sessions.create as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("network"));
    await expect(checkout()).rejects.toThrow("network");
    expect((await onlyPayment()).status).toBe("canceled");
  });
});

describe("webhook", () => {
  it("rejects a bad signature and changes nothing", async () => {
    const { checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    const res = await deliver(event("checkout.session.completed", session(p.id, "cs_test_1", "paid")), "whsec_wrong");
    expect(res.status).toBe(400);
    expect((await onlyPayment()).status).toBe("pending");
  });

  it("marks a card payment paid once, even when the event is delivered twice", async () => {
    const { f, inv, checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    const evt = event("checkout.session.completed", session(p.id, "cs_test_1", "paid"));
    expect((await deliver(evt)).body.status).toBe("applied");
    expect((await deliver(evt)).body.status).toBe("duplicate");
    const after = (await getInvoice(db, f.id, inv.id))!;
    expect(after).toMatchObject({ status: "paid", amount_paid_cents: 12500 });
    expect(await onlyPayment()).toMatchObject({ status: "succeeded", method: "card", stripe_payment_intent_id: "pi_test_1", needs_review: null });
  });

  it("holds an ACH payment as processing until it settles", async () => {
    const { f, inv, checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    await deliver(event("checkout.session.completed", session(p.id, "cs_test_1", "unpaid")));
    expect((await onlyPayment()).status).toBe("processing");
    expect((await getInvoice(db, f.id, inv.id))!.status).toBe("open");
    await expect(checkout()).rejects.toThrow("payment_processing");
    await deliver(event("checkout.session.async_payment_succeeded", session(p.id, "cs_test_1", "paid")));
    expect(await onlyPayment()).toMatchObject({ status: "succeeded", method: "us_bank_account" });
    expect((await getInvoice(db, f.id, inv.id))!.status).toBe("paid");
  });

  it("reopens the invoice for payment when ACH fails", async () => {
    const { f, inv, checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    await deliver(event("checkout.session.completed", session(p.id, "cs_test_1", "unpaid")));
    await deliver(event("checkout.session.async_payment_failed", session(p.id, "cs_test_1", "unpaid")));
    expect((await onlyPayment()).status).toBe("failed");
    expect((await getInvoice(db, f.id, inv.id))!).toMatchObject({ status: "open", amount_paid_cents: 0 });
    await checkout();
    expect(fake.createdSessions).toHaveLength(2);
  });

  it("handles events out of order without moving a payment backward", async () => {
    const { checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    await deliver(event("checkout.session.async_payment_succeeded", session(p.id, "cs_test_1", "paid")));
    await deliver(event("checkout.session.completed", session(p.id, "cs_test_1", "unpaid")));
    await deliver(event("checkout.session.expired", session(p.id, "cs_test_1", "unpaid")));
    expect((await onlyPayment()).status).toBe("succeeded");
  });

  it("cancels an abandoned session when it expires", async () => {
    const { checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    await deliver(event("checkout.session.expired", session(p.id, "cs_test_1", "unpaid")));
    expect((await onlyPayment()).status).toBe("canceled");
  });

  it("credits a prepaid arrangement on payment and removes refunded credit", async () => {
    const { f, checkout } = await setup(0, "arrangement");
    await checkout();
    const p = await onlyPayment();
    expect(p.amount_cents).toBe(104500);
    await deliver(event("checkout.session.completed", session(p.id, "cs_test_1", "paid", 104500)));
    expect((await balances(db, f.id)).total).toBe(104500);
    const charge = { id: "ch_test_1", object: "charge", payment_intent: "pi_test_1", amount_refunded: 52250 };
    await deliver(event("charge.refunded", charge));
    await deliver(event("charge.refunded", charge));
    expect((await balances(db, f.id)).total).toBe(52250);
    expect((await onlyPayment()).amount_refunded_cents).toBe(52250);
  });

  it("flags disputes and amount mismatches for review", async () => {
    const { checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    await deliver(event("checkout.session.completed", session(p.id, "cs_test_1", "paid", 999)));
    await deliver(event("charge.dispute.created", { id: "dp_test_1", object: "dispute", payment_intent: "pi_test_1" }));
    const after = await onlyPayment();
    expect(after.disputed).toBe(true);
    expect(after.needs_review).toContain("amount differs");
    expect(after.needs_review).toContain("disputed");
  });

  it("ignores live-mode events while live payments are off", async () => {
    const { checkout } = await setup();
    await checkout();
    const p = await onlyPayment();
    const res = await deliver(event("checkout.session.completed", session(p.id, "cs_test_1", "paid"), { livemode: true }));
    expect(res.body.status).toBe("ignored_live");
    expect((await onlyPayment()).status).toBe("pending");
  });

  it("acknowledges events it doesn't use", async () => {
    const res = await deliver(event("customer.created", { id: "cus_test_9", object: "customer" }));
    expect(res).toMatchObject({ status: 200, body: { status: "ignored" } });
  });
});
