import { getDb, isDatabaseConfigured } from "@/server/db";
import { handleStripeEvent, recordFee, verifyStripeSignature } from "@/server/billing/stripe";
import { sendPaymentConfirmation } from "@/server/email/notify";
import { todayLocal } from "@/server/core/time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stripe webhook: the only way a card or bank payment is recorded. The raw body is
 * verified against STRIPE_WEBHOOK_SECRET before anything is read. Events are processed
 * once (by event id); failures return 500 so Stripe retries.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !isDatabaseConfigured()) return new Response("Not configured", { status: 503 });
  const raw = await req.text();
  if (raw.length > 512 * 1024) return new Response("Too large", { status: 413 });
  if (!verifyStripeSignature(raw, req.headers.get("stripe-signature"), secret)) return new Response("Invalid signature", { status: 400 });
  let event: { id: string; type: string; livemode?: boolean; data: { object: Record<string, unknown> } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Invalid payload", { status: 400 });
  }
  if (event.livemode && process.env.STRIPE_ALLOW_LIVE !== "true") return new Response("Live events are not enabled", { status: 200 });
  const db = getDb();
  try {
    const r = await handleStripeEvent(db, event, todayLocal());
    if (r.settled && r.settled.outcome === "succeeded" && "payment" in r.settled && r.settled.payment) {
      const p = r.settled.payment;
      await recordFee(db, p.id, p.stripePaymentIntentId);
      await sendPaymentConfirmation(db, p.id).catch(() => undefined);
    }
    return Response.json({ received: true, status: r.status });
  } catch {
    console.error(`[stripe] failed to process ${event.type}`);
    return new Response("Processing failed", { status: 500 });
  }
}
