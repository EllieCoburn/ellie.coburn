import "server-only";
import { and, eq, sql } from "drizzle-orm";
import type { DbOrTx } from "../db";
import { emailDeliveries } from "../db/schema";

/**
 * Transactional email for the portal, through Resend's HTTP API (as the inquiry form).
 *
 * Delivery mode (EMAIL_DELIVERY):
 * - "log" (default): nothing leaves the server. The delivery is recorded as suppressed;
 *   outside production the subject and any portal link are printed to the server
 *   console so sign-in works in development.
 * - "redirect": every message goes to EMAIL_REDIRECT_TO instead of the recipient
 *   (staging and test runs).
 * - "live": messages go to their real recipients. Only set this in production, with
 *   Ellie's authorization.
 *
 * Every message has a dedupe key, so a retried request or webhook can't send it twice.
 */
export type DeliveryMode = "log" | "redirect" | "live";

export function deliveryMode(env = process.env): DeliveryMode {
  const m = env.EMAIL_DELIVERY;
  if (m === "live" || m === "redirect") return m;
  return "log";
}

export interface OutgoingEmail {
  dedupeKey: string;
  template: string;
  to: string;
  familyId?: string | null;
  subject: string;
  html: string;
  text: string;
  /** A link worth printing in development log mode (sign-in links). */
  devLink?: string;
}

export type SendResult = { status: "sent" | "suppressed" | "duplicate" | "failed"; error?: string };

const MAX_ATTEMPTS = 4;

export async function sendEmail(db: DbOrTx, msg: OutgoingEmail, env = process.env): Promise<SendResult> {
  const mode = deliveryMode(env);
  const to = msg.to.trim().toLowerCase();

  const inserted = await db
    .insert(emailDeliveries)
    .values({ dedupeKey: msg.dedupeKey, template: msg.template, toEmail: to, familyId: msg.familyId ?? null, subject: msg.subject })
    .onConflictDoNothing({ target: emailDeliveries.dedupeKey })
    .returning({ id: emailDeliveries.id });

  let deliveryId = inserted[0]?.id;
  if (!deliveryId) {
    const [existing] = await db.select().from(emailDeliveries).where(eq(emailDeliveries.dedupeKey, msg.dedupeKey));
    // A message recorded while email was off (log mode) never left the server, so it
    // doesn't block a real send once email is on.
    const blocked = existing && (existing.status === "sent" || (existing.status === "suppressed" && mode === "log") || existing.attempts >= MAX_ATTEMPTS);
    if (!existing || blocked) return { status: "duplicate" };
    deliveryId = existing.id; // a failed earlier attempt, or one recorded in log mode: send it now
  }

  if (mode === "log") {
    await db.update(emailDeliveries).set({ status: "suppressed" }).where(eq(emailDeliveries.id, deliveryId));
    if (env.NODE_ENV !== "production") {
      console.info(`[email:log] ${msg.template} → ${to}: ${msg.subject}${msg.devLink ? `\n  ${msg.devLink}` : ""}`);
    }
    return { status: "suppressed" };
  }

  const apiKey = env.RESEND_API_KEY?.trim();
  const from = (env.PORTAL_FROM_EMAIL || env.INQUIRY_FROM_EMAIL || "").trim();
  const recipient = mode === "redirect" ? env.EMAIL_REDIRECT_TO?.trim() : to;
  if (!apiKey || !from || !recipient) {
    await markFailed(db, deliveryId, "Email is not configured");
    return { status: "failed", error: "Email is not configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": msg.dedupeKey.slice(0, 256) },
      body: JSON.stringify({
        from: `Ellie Coburn <${from.replace(/^.*<|>.*$/g, "")}>`,
        to: [recipient],
        reply_to: env.PORTAL_REPLY_TO || undefined,
        subject: mode === "redirect" ? `[to ${to}] ${msg.subject}` : msg.subject,
        html: msg.html,
        text: msg.text,
      }),
    });
    if (!res.ok) throw new Error(`Provider responded ${res.status}`);
    const body = (await res.json().catch(() => ({}))) as { id?: string };
    await db
      .update(emailDeliveries)
      .set({ status: "sent", providerId: body.id ?? null, sentAt: new Date(), attempts: sql`${emailDeliveries.attempts} + 1`, lastError: null })
      .where(eq(emailDeliveries.id, deliveryId));
    return { status: "sent" };
  } catch (e) {
    const error = e instanceof Error ? e.message : "Delivery failed";
    await markFailed(db, deliveryId, error);
    console.error(`[email] ${msg.template} delivery failed`);
    return { status: "failed", error };
  }
}

async function markFailed(db: DbOrTx, id: string, error: string) {
  await db
    .update(emailDeliveries)
    .set({ status: "failed", lastError: error.slice(0, 300), attempts: sql`${emailDeliveries.attempts} + 1` })
    .where(and(eq(emailDeliveries.id, id)));
}
