import { NextResponse } from "next/server";
import { getDb, type Db } from "@/lib/db";
import { handleStripeEvent } from "@/lib/payments/checkout";
import { constructWebhookEvent, StripeNotConfigured } from "@/lib/payments/stripe";
import { sendReceipt } from "@/lib/portal/mail";
import { site } from "@/content/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 512 * 1024;

const reply = (status: number, body: Record<string, unknown> = {}) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Stripe webhook. Verifies the signature against the raw body, applies the event once
 * (see handleStripeEvent) and returns 200. Any failure returns 5xx so Stripe retries.
 * Logs carry event ids and types only, never family details.
 */
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > MAX_BODY_BYTES) return reply(413);

  let event;
  try {
    event = constructWebhookEvent(body, request.headers.get("stripe-signature"));
  } catch (error) {
    if (error instanceof StripeNotConfigured) return reply(503, { error: "unconfigured" });
    return reply(400, { error: "invalid_signature" });
  }

  let db: Db;
  try {
    db = await getDb();
  } catch {
    console.error(`[stripe] database unavailable for ${event.id}`);
    return reply(503, { error: "unavailable" });
  }

  let outcome;
  try {
    outcome = await handleStripeEvent(db, event);
  } catch {
    console.error(`[stripe] failed to apply ${event.type} ${event.id}`);
    return reply(500, { error: "failed" });
  }

  if (outcome.status === "applied" && outcome.settled) {
    // Best effort, after the payment is safely recorded.
    await sendReceipts(db, outcome.settled).catch(() => console.error(`[stripe] receipt not sent for ${event.id}`));
  }
  return reply(200, { received: true, status: outcome.status });
}

async function sendReceipts(db: Db, settled: { familyId: string; amountCents: number; invoiceId: string }) {
  const [inv] = await db.query<{ number: string | null }>("SELECT number FROM invoices WHERE id = $1", [settled.invoiceId]);
  const members = await db.query<{ email: string; name: string }>(
    "SELECT email, name FROM family_members WHERE family_id = $1 AND status = 'active'",
    [settled.familyId],
  );
  for (const m of members) {
    await sendReceipt(m.email, m.name, { amountCents: settled.amountCents, invoiceNumber: inv?.number ?? null, href: `${site.url}/portal` });
  }
}
