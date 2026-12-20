import "server-only";
import { createHmac } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "../db";
import { invoices, paymentAttempts, payments, refunds, stripeEvents } from "../db/schema";
import { safeEqual } from "../auth/crypto";
import { canPayOnline } from "../core/billing";
import { portalUrl } from "../settings";
import { invoiceMoney, isUniqueViolation } from "./invoices";
import { markAttemptExpired, markDisputed, recordRefund, settleCheckout } from "./payments";

/**
 * Stripe Checkout in one-time payment mode, called over HTTPS (no SDK). The app owns
 * invoices, numbering, receipts and balances; Stripe only takes the payment. Nothing
 * here uses Stripe Invoicing, Billing or post-payment invoice creation.
 *
 * Use this practice's own Stripe account (never Yalla's), in test mode until Ellie
 * authorizes live payments. Metadata carries opaque identifiers only.
 */

export class CheckoutError extends Error {}

export interface StripeApi {
  createCheckoutSession(params: Record<string, string>, idempotencyKey: string): Promise<{ id: string; url: string; expires_at: number }>;
  expireCheckoutSession(id: string): Promise<void>;
  createRefund(params: Record<string, string>, idempotencyKey: string): Promise<{ id: string; status: string; amount: number }>;
  retrievePaymentFee(paymentIntentId: string): Promise<number | null>;
}

export function stripeConfigured(env = process.env) {
  return Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET);
}

async function call<T>(method: "GET" | "POST", path: string, params?: Record<string, string>, idempotencyKey?: string): Promise<T> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new CheckoutError("Online payments aren't set up yet.");
  if (key.startsWith("sk_live_") && process.env.STRIPE_ALLOW_LIVE !== "true") throw new CheckoutError("Live payments aren't enabled.");
  const res = await fetch(`https://api.stripe.com/v1/${path}${method === "GET" && params ? `?${new URLSearchParams(params)}` : ""}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Stripe-Version": "2025-03-31.basil",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: method === "POST" && params ? new URLSearchParams(params).toString() : undefined,
  });
  const body = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) throw new CheckoutError(body.error?.message ? `Stripe: ${body.error.message}` : `Stripe responded ${res.status}`);
  return body;
}

export const httpStripe: StripeApi = {
  createCheckoutSession: (params, key) => call("POST", "checkout/sessions", params, key),
  async expireCheckoutSession(id) {
    await call("POST", `checkout/sessions/${encodeURIComponent(id)}/expire`).catch(() => undefined);
  },
  createRefund: (params, key) => call("POST", "refunds", params, key),
  async retrievePaymentFee(pi) {
    const r = await call<{ latest_charge?: { balance_transaction?: { fee?: number } } }>("GET", `payment_intents/${encodeURIComponent(pi)}`, { "expand[]": "latest_charge.balance_transaction" });
    return r.latest_charge?.balance_transaction?.fee ?? null;
  },
};

let api: StripeApi = httpStripe;
export function setStripeApi(a: StripeApi) {
  api = a;
}

const FIVE_MIN = 5 * 60 * 1000;

/**
 * Starts (or reuses) a Checkout Session for an invoice's current balance. The caller
 * has already verified billing access to this invoice's family. The amount is computed
 * here from the database; one live session per invoice is enforced by a unique index.
 */
export async function startCheckout(db: Db, opts: { familyId: string; invoiceId: string; userId: string; email: string | null }) {
  const now = Date.now();
  const prep = await db.transaction(async (tx) => {
    const [inv] = await tx.select().from(invoices).where(and(eq(invoices.id, opts.invoiceId), eq(invoices.familyId, opts.familyId))).for("update");
    if (!inv || inv.status !== "issued") throw new CheckoutError("This invoice can't be paid online.");
    const m = (await invoiceMoney(tx, [inv.id])).get(inv.id)!;
    if (!canPayOnline(m)) throw new CheckoutError("There's nothing left to pay on this invoice.");
    const amount = m.totalCents - m.creditAppliedCents - (m.paidCents - m.refundedCents) - m.processingCents;
    if (amount < 50) throw new CheckoutError("The remaining amount is too small to pay online.");
    const [open] = await tx
      .select()
      .from(paymentAttempts)
      .where(and(eq(paymentAttempts.invoiceId, inv.id), inArray(paymentAttempts.status, ["creating", "open"])));
    if (open) {
      if (open.status === "open" && open.amountCents === amount && open.url && open.expiresAt && open.expiresAt.getTime() - now > FIVE_MIN)
        return { reuse: open.url };
      if (open.status === "creating" && now - open.createdAt.getTime() < 60_000) throw new CheckoutError("A payment is already being prepared. Please try again in a moment.");
      await tx.update(paymentAttempts).set({ status: "expired" }).where(eq(paymentAttempts.id, open.id));
    }
    try {
      const [attempt] = await tx.insert(paymentAttempts).values({ familyId: opts.familyId, invoiceId: inv.id, amountCents: amount, createdBy: opts.userId }).returning();
      return { attempt, number: inv.number!, staleSession: open?.stripeSessionId ?? null };
    } catch (e) {
      if (isUniqueViolation(e)) throw new CheckoutError("A payment is already being prepared. Please try again in a moment.");
      throw e;
    }
  });
  if ("reuse" in prep) return prep.reuse!;
  if (prep.staleSession) await api.expireCheckoutSession(prep.staleSession);

  const { attempt, number } = prep;
  const expiresAt = Math.floor(now / 1000) + 60 * 60;
  const params: Record<string, string> = {
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(attempt.amountCents),
    "line_items[0][price_data][product_data][name]": `Invoice ${number}`,
    client_reference_id: attempt.id,
    "metadata[attempt_id]": attempt.id,
    "metadata[invoice_id]": attempt.invoiceId,
    "payment_intent_data[metadata][attempt_id]": attempt.id,
    "payment_intent_data[metadata][invoice_id]": attempt.invoiceId,
    "payment_intent_data[description]": `Invoice ${number}`,
    success_url: portalUrl(`/portal/invoices/${attempt.invoiceId}?checkout=returned`),
    cancel_url: portalUrl(`/portal/invoices/${attempt.invoiceId}`),
    expires_at: String(expiresAt),
  };
  if (opts.email) params.customer_email = opts.email;
  try {
    const s = await api.createCheckoutSession(params, `checkout-${attempt.id}`);
    await db
      .update(paymentAttempts)
      .set({ status: "open", stripeSessionId: s.id, url: s.url, expiresAt: new Date(s.expires_at * 1000) })
      .where(eq(paymentAttempts.id, attempt.id));
    return s.url;
  } catch (e) {
    await db.update(paymentAttempts).set({ status: "failed" }).where(eq(paymentAttempts.id, attempt.id));
    throw e instanceof CheckoutError ? e : new CheckoutError("Online payment is unavailable right now. Please try again later.");
  }
}

/** Expires any open checkout for an invoice (after a manual payment changes the balance). */
export async function expireOpenCheckouts(db: Db, invoiceId: string) {
  const open = await db
    .update(paymentAttempts)
    .set({ status: "expired" })
    .where(and(eq(paymentAttempts.invoiceId, invoiceId), inArray(paymentAttempts.status, ["creating", "open"])))
    .returning();
  for (const a of open) if (a.stripeSessionId) await api.expireCheckoutSession(a.stripeSessionId);
}

export async function refundStripePayment(db: Db, paymentId: string, amountCents: number, reason: string, actor: string | null, today: string) {
  const [p] = await db.select().from(payments).where(eq(payments.id, paymentId));
  if (!p || p.method !== "stripe" || !p.stripePaymentIntentId || p.status !== "succeeded") throw new CheckoutError("This payment can't be refunded through Stripe.");
  const r = await api.createRefund({ payment_intent: p.stripePaymentIntentId, amount: String(amountCents), "metadata[payment_id]": p.id }, `refund-${p.id}-${amountCents}-${today}`);
  return recordRefund(db, { paymentId, amountCents: r.amount, reason, refundedOn: today, stripeRefundId: r.id, status: r.status === "failed" ? "failed" : r.status === "succeeded" ? "succeeded" : "pending" }, actor);
}

// ---------------------------------------------------------------------------
// Webhooks

/** Verifies a Stripe-Signature header (HMAC-SHA256 over "t.body"), with a 5-minute tolerance. */
export function verifyStripeSignature(rawBody: string, header: string | null, secret: string, now = Date.now()): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((kv) => kv.split("=") as [string, string]).filter((p) => p.length === 2)) as Record<string, string>;
  const t = Number(parts.t);
  if (!Number.isFinite(t) || Math.abs(now / 1000 - t) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex");
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  return sigs.some((s) => safeEqual(s, expected));
}

export function signStripePayload(rawBody: string, secret: string, now = Date.now()) {
  const t = Math.floor(now / 1000);
  return `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex")}`;
}

interface StripeEvent {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
}

export const HANDLED_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
  "refund.created",
  "refund.updated",
  "charge.dispute.created",
  "charge.dispute.closed",
] as const;

export type WebhookResult = { status: "processed" | "duplicate" | "ignored"; settled?: Awaited<ReturnType<typeof settleCheckout>> };

/**
 * Processes one verified event exactly once (stripe_events.id is the primary key).
 * Returns what happened so the route can send receipts after commit.
 */
export async function handleStripeEvent(db: Db, event: StripeEvent, today: string): Promise<WebhookResult> {
  const obj = event.data.object;
  const inserted = await db
    .insert(stripeEvents)
    .values({ id: event.id, type: event.type, objectId: typeof obj.id === "string" ? obj.id : null })
    .onConflictDoNothing()
    .returning();
  if (!inserted.length) {
    const [prev] = await db.select().from(stripeEvents).where(eq(stripeEvents.id, event.id));
    if (prev?.processedAt) return { status: "duplicate" };
  }
  try {
    let settled: WebhookResult["settled"];
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
      case "checkout.session.async_payment_failed": {
        if (obj.mode !== "payment") break;
        const state =
          event.type === "checkout.session.async_payment_failed" ? "failed" : obj.payment_status === "paid" ? "paid" : obj.payment_status === "unpaid" ? "processing" : null;
        if (!state) break;
        settled = await settleCheckout(
          db,
          { sessionId: String(obj.id), paymentIntentId: typeof obj.payment_intent === "string" ? obj.payment_intent : null, amountCents: Number(obj.amount_total), state },
          today,
        );
        break;
      }
      case "checkout.session.expired":
        await markAttemptExpired(db, String(obj.id));
        break;
      case "refund.created":
      case "refund.updated": {
        const pi = typeof obj.payment_intent === "string" ? obj.payment_intent : null;
        if (!pi) break;
        const [p] = await db.select().from(payments).where(eq(payments.stripePaymentIntentId, pi));
        if (!p) break;
        const status = obj.status === "succeeded" ? "succeeded" : obj.status === "failed" || obj.status === "canceled" ? "failed" : "pending";
        const [existing] = await db.select().from(refunds).where(eq(refunds.stripeRefundId, String(obj.id)));
        if (existing) {
          if (existing.status !== status) await db.update(refunds).set({ status }).where(eq(refunds.stripeRefundId, String(obj.id)));
        } else if (status !== "failed") {
          await recordRefund(db, { paymentId: p.id, amountCents: Number(obj.amount), reason: "Refunded through Stripe", refundedOn: today, stripeRefundId: String(obj.id), status }, null);
        }
        break;
      }
      case "charge.dispute.created":
      case "charge.dispute.closed": {
        const pi = typeof obj.payment_intent === "string" ? obj.payment_intent : null;
        if (!pi) break;
        if (event.type === "charge.dispute.created") await markDisputed(db, pi, true);
        else {
          const p = await markDisputed(db, pi, false);
          if (p && obj.status === "lost")
            await recordRefund(db, { paymentId: p.id, amountCents: Number(obj.amount), reason: "Dispute lost", refundedOn: today, stripeRefundId: `dispute:${String(obj.id)}` }, null);
        }
        break;
      }
      default:
        await db.update(stripeEvents).set({ processedAt: new Date() }).where(eq(stripeEvents.id, event.id));
        return { status: "ignored" };
    }
    await db.update(stripeEvents).set({ processedAt: new Date(), error: null }).where(eq(stripeEvents.id, event.id));
    return { status: "processed", settled };
  } catch (e) {
    await db.update(stripeEvents).set({ error: e instanceof Error ? e.message.slice(0, 300) : "error" }).where(eq(stripeEvents.id, event.id));
    throw e;
  }
}

/** Records Stripe's processing fee for reporting, when available. Best effort. */
export async function recordFee(db: Db, paymentId: string, paymentIntentId: string | null) {
  if (!paymentIntentId) return;
  try {
    const fee = await api.retrievePaymentFee(paymentIntentId);
    if (fee != null) await db.update(payments).set({ feeCents: fee }).where(eq(payments.id, paymentId));
  } catch {
    /* fees are informational */
  }
}
