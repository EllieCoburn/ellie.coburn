import "server-only";
import type Stripe from "stripe";
import type { Db, Queryable } from "@/lib/db";
import {
  amountDue,
  applyRefund,
  BillingError,
  getInvoice,
  getPaymentForUpdate,
  markCanceled,
  markDisputed,
  markFailed,
  markProcessing,
  settlePayment,
  type Payment,
} from "@/lib/portal/billing";
import { liveAllowed, type StripeLike } from "./stripe";

/** Stripe's smallest USD charge. */
export const MIN_CHARGE_CENTS = 50;
const CHECKOUT_TTL_SECONDS = 60 * 60;

/**
 * Starts (or resumes) payment of one invoice with Stripe Checkout and returns the URL
 * to send the family to. The amount is always the invoice's amount due, from the
 * database; nothing from the browser decides it.
 */
export async function startCheckout(
  db: Db,
  stripe: StripeLike,
  input: { familyId: string; email: string; invoiceId: string; siteUrl: string },
): Promise<string> {
  const prepared = await db.tx(async (q) => {
    const inv = await getInvoice(q, input.familyId, input.invoiceId, { lock: true });
    if (!inv) throw new BillingError("invoice_not_found");
    if (inv.status !== "open") throw new BillingError("invoice_not_open");
    const due = amountDue(inv);
    if (due < MIN_CHARGE_CENTS) throw new BillingError("amount_too_small");

    await q.query(
      "UPDATE payments SET status = 'canceled', updated_at = now() WHERE invoice_id = $1 AND status = 'pending' AND checkout_expires_at < now() + interval '2 minutes'",
      [inv.id],
    );
    const active = await q.query<Payment>(
      "SELECT * FROM payments WHERE invoice_id = $1 AND status IN ('pending', 'processing') ORDER BY created_at DESC",
      [inv.id],
    );
    if (active.some((p) => p.status === "processing")) throw new BillingError("payment_processing");
    const open = active.find((p) => p.status === "pending" && p.source === "stripe");
    if (open?.checkout_url && open.amount_cents === due) return { resume: true as const, url: open.checkout_url };
    if (open && !open.checkout_url && Date.now() - open.created_at.getTime() < 60_000) throw new BillingError("checkout_in_progress");
    if (open) await q.query("UPDATE payments SET status = 'canceled', updated_at = now() WHERE id = $1", [open.id]);

    const [payment] = await q.query<Payment>(
      "INSERT INTO payments (family_id, invoice_id, amount_cents, source, status) VALUES ($1, $2, $3, 'stripe', 'pending') RETURNING *",
      [inv.family_id, inv.id, due],
    );
    const [fam] = await q.query<{ stripe_customer_id: string | null }>("SELECT stripe_customer_id FROM families WHERE id = $1", [inv.family_id]);
    return { resume: false as const, payment, invoice: inv, customerId: fam.stripe_customer_id };
  });
  if (prepared.resume) return prepared.url;

  const { payment, invoice } = prepared;
  try {
    let customerId = prepared.customerId;
    if (!customerId) {
      const customer = await stripe.customers.create(
        { email: input.email, metadata: { family_id: input.familyId } },
        { idempotencyKey: `customer-${input.familyId}` },
      );
      await db.query("UPDATE families SET stripe_customer_id = $2 WHERE id = $1 AND stripe_customer_id IS NULL", [input.familyId, customer.id]);
      const [fam] = await db.query<{ stripe_customer_id: string }>("SELECT stripe_customer_id FROM families WHERE id = $1", [input.familyId]);
      customerId = fam.stripe_customer_id;
    }

    const metadata = { payment_id: payment.id, invoice_id: invoice.id, family_id: input.familyId };
    const label = invoice.number ? `Invoice ${invoice.number}` : "Invoice";
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer: customerId,
        client_reference_id: payment.id,
        line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: payment.amount_cents, product_data: { name: label } } }],
        // Cards (with Apple Pay and Google Pay) and ACH Direct Debit. Other methods,
        // some with higher fees, stay off even if enabled in the Dashboard.
        allowed_payment_method_types: ["card", "us_bank_account"],
        payment_method_options: { us_bank_account: { verification_method: "automatic" } },
        payment_intent_data: { description: label, metadata },
        automatic_tax: { enabled: false },
        adaptive_pricing: { enabled: false },
        metadata,
        success_url: `${input.siteUrl}/portal/payments/return?payment=${payment.id}`,
        cancel_url: `${input.siteUrl}/portal/invoices/${invoice.id}`,
        expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
      },
      { idempotencyKey: `checkout-${payment.id}` },
    );
    if (!session.url) throw new Error("Checkout returned no URL");
    await db.query(
      "UPDATE payments SET stripe_checkout_session_id = $2, checkout_url = $3, checkout_expires_at = to_timestamp($4), updated_at = now() WHERE id = $1",
      [payment.id, session.id, session.url, session.expires_at],
    );
    return session.url;
  } catch (error) {
    await db.query("UPDATE payments SET status = 'canceled', updated_at = now() WHERE id = $1 AND status = 'pending'", [payment.id]);
    throw error;
  }
}

// Webhooks -----------------------------------------------------------------------------

export type WebhookOutcome =
  | { status: "duplicate" | "ignored" | "ignored_live" | "unknown_payment" }
  | { status: "applied"; settled?: { familyId: string; amountCents: number; invoiceId: string } };

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : v?.id ?? null);

/**
 * Applies one verified Stripe event. The event id is recorded in the same transaction
 * as the change, so a redelivered event is a no-op, and a failure rolls back both so
 * Stripe retries. Payment state only moves forward, so order doesn't matter.
 */
export async function handleStripeEvent(db: Db, event: Stripe.Event): Promise<WebhookOutcome> {
  if (event.livemode && !liveAllowed()) return { status: "ignored_live" };
  return db.tx(async (q) => {
    const fresh = await q.query("INSERT INTO stripe_events (id, type, livemode) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id", [
      event.id,
      event.type,
      event.livemode,
    ]);
    if (!fresh.length) return { status: "duplicate" as const };
    return apply(q, event);
  });
}

async function paymentForSession(q: Queryable, session: Stripe.Checkout.Session) {
  const p =
    (await getPaymentForUpdate(q, { checkoutSessionId: session.id })) ??
    (session.client_reference_id ? await getPaymentForUpdate(q, { id: session.client_reference_id }) : null);
  if (p && !p.stripe_checkout_session_id) {
    await q.query("UPDATE payments SET stripe_checkout_session_id = $2 WHERE id = $1", [p.id, session.id]);
  }
  return p;
}

async function apply(q: Queryable, event: Stripe.Event): Promise<WebhookOutcome> {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired": {
      const session = event.data.object;
      if (session.mode !== "payment") return { status: "ignored" };
      const payment = await paymentForSession(q, session);
      if (!payment) return { status: "unknown_payment" };
      const paymentIntentId = idOf(session.payment_intent);

      if (event.type === "checkout.session.expired") {
        await markCanceled(q, payment);
        return { status: "applied" };
      }
      if (event.type === "checkout.session.async_payment_failed") {
        await markFailed(q, payment, { paymentIntentId });
        return { status: "applied" };
      }
      const paid = event.type === "checkout.session.async_payment_succeeded" || session.payment_status === "paid";
      if (!paid) {
        // Bank debits (ACH) complete first and settle days later.
        await markProcessing(q, payment, { method: "us_bank_account", paymentIntentId });
        return { status: "applied" };
      }
      const settled = await settlePayment(q, payment, {
        method: event.type === "checkout.session.async_payment_succeeded" ? "us_bank_account" : "card",
        paymentIntentId,
        amountReceivedCents: session.amount_total,
      });
      return settled ? { status: "applied", settled: { familyId: payment.family_id, amountCents: payment.amount_cents, invoiceId: payment.invoice_id } } : { status: "applied" };
    }
    case "charge.refunded": {
      const charge = event.data.object;
      const payment = await getPaymentForUpdate(q, { paymentIntentId: idOf(charge.payment_intent) ?? undefined });
      if (!payment) return { status: "unknown_payment" };
      await applyRefund(q, payment, charge.amount_refunded);
      return { status: "applied" };
    }
    case "charge.dispute.created": {
      const dispute = event.data.object;
      const payment = await getPaymentForUpdate(q, { paymentIntentId: idOf(dispute.payment_intent) ?? undefined });
      if (!payment) return { status: "unknown_payment" };
      await markDisputed(q, payment);
      return { status: "applied" };
    }
    default:
      return { status: "ignored" };
  }
}

/** The events the webhook endpoint should subscribe to in the Stripe Dashboard. */
export const WEBHOOK_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
  "charge.refunded",
  "charge.dispute.created",
] as const;
