import "server-only";
import Stripe from "stripe";

/**
 * The Stripe client: payment processing only (Checkout in one-time payment mode).
 * No Stripe Invoicing, Billing, subscriptions or Tax. Invoices, balances and
 * agreements live in the practice's own database.
 *
 * STRIPE_SECRET_KEY must be a sandbox key (sk_test_ or, preferably, a restricted
 * rk_test_ key) from the practice's own Stripe account. Live keys are refused unless
 * ALLOW_LIVE_PAYMENTS=true, which is set only with Ellie's explicit approval.
 */

export const STRIPE_API_VERSION = "2026-12-16.endive" as const;

/** The parts of the Stripe client the portal uses (so tests can supply a fake). */
export interface StripeLike {
  checkout: { sessions: { create: Stripe["checkout"]["sessions"]["create"] } };
  customers: { create: Stripe["customers"]["create"] };
}

export class StripeNotConfigured extends Error {}
export class LiveModeRefused extends Error {}

export const liveAllowed = (env: Record<string, string | undefined> = process.env) => env.ALLOW_LIVE_PAYMENTS === "true";

export function checkKey(key: string | undefined, env: Record<string, string | undefined> = process.env) {
  const k = key?.trim();
  if (!k) throw new StripeNotConfigured("STRIPE_SECRET_KEY is not set");
  if (/^(sk|rk)_test_/.test(k)) return k;
  if (/^(sk|rk)_live_/.test(k)) {
    if (liveAllowed(env)) return k;
    throw new LiveModeRefused("A live Stripe key is set but ALLOW_LIVE_PAYMENTS is not true");
  }
  throw new StripeNotConfigured("STRIPE_SECRET_KEY is not a Stripe secret or restricted key");
}

let client: StripeLike | null = null;

export function getStripe(): StripeLike {
  if (!client) {
    client = new Stripe(checkKey(process.env.STRIPE_SECRET_KEY), {
      apiVersion: STRIPE_API_VERSION,
      maxNetworkRetries: 2,
      timeout: 20_000,
      appInfo: { name: "elliecoburn-portal" },
    });
  }
  return client;
}

export function stripeConfigured() {
  try {
    checkKey(process.env.STRIPE_SECRET_KEY);
    return Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim());
  } catch {
    return false;
  }
}

/** Tests: use a fake client. */
export function setStripeForTests(fake: StripeLike | null) {
  client = fake;
}

/** Verifies a webhook signature against the raw body. Throws if it doesn't match. */
export function constructWebhookEvent(rawBody: string, signature: string | null, secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()) {
  if (!secret) throw new StripeNotConfigured("STRIPE_WEBHOOK_SECRET is not set");
  if (!signature) throw new Error("missing signature");
  return Stripe.webhooks.constructEvent(rawBody, signature, secret, 300);
}
