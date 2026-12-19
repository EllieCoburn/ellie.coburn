import { NextResponse } from "next/server";
import { publishedServices } from "@/content/services";
import { publishedOfferings } from "@/content/signature-offerings";
import {
  HONEYPOT_FIELD,
  MAX_FILL_MS,
  MIN_FILL_MS,
  inquiryFingerprint,
  normalizeInquiry,
  validateInquiry,
} from "@/lib/inquiry";
import { acknowledgmentEmail, getEmailConfig, notificationEmail, sendEmail } from "@/lib/email";
import { rateLimit, remember, seenRecently } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 32 * 1024;

type Code = "ok" | "invalid" | "too_fast" | "rate_limited" | "unconfigured" | "delivery_failed" | "bad_request";

function reply(status: number, code: Code, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: code === "ok", code, ...extra }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Receives an inquiry, validates it, and emails it to Ellie.
 * Success is returned ONLY after the email provider accepts the notification.
 * Submitted content is never logged.
 */
export async function POST(request: Request) {
  // Same-origin only.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return reply(403, "bad_request");

  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) return reply(413, "bad_request");

  let raw: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > MAX_BODY_BYTES) return reply(413, "bad_request");
    raw = JSON.parse(body);
    if (!raw || typeof raw !== "object") throw new Error();
  } catch {
    return reply(400, "bad_request");
  }

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  const limit = rateLimit(`inquiry:${ip}`);
  if (!limit.ok) return reply(429, "rate_limited", { retryAfter: limit.retryAfter });

  // Spam: a hidden field people never see, and a minimum time to fill the form.
  // Bots that fill the hidden field get a generic response and nothing is sent.
  if (typeof raw[HONEYPOT_FIELD] === "string" && raw[HONEYPOT_FIELD]) return reply(200, "ok");
  const startedAt = Number(raw.startedAt);
  const elapsed = Date.now() - startedAt;
  if (!Number.isFinite(startedAt) || elapsed < MIN_FILL_MS) return reply(400, "too_fast");
  if (elapsed > MAX_FILL_MS) return reply(400, "too_fast");

  const input = normalizeInquiry(raw);
  const errors = validateInquiry(input, {
    allowedServices: publishedServices.map((s) => s.slug),
    allowedOfferings: publishedOfferings.map((o) => o.id),
  });
  if (Object.keys(errors).length > 0) return reply(400, "invalid", { errors });

  // A second identical submission shortly after an accepted one was already delivered.
  const fingerprint = inquiryFingerprint(input);
  if (seenRecently(fingerprint)) return reply(200, "ok", { duplicate: true });

  const config = getEmailConfig();
  if (!config) return reply(503, "unconfigured");

  const offeringName = publishedOfferings.find((o) => o.id === input.signatureOffering)?.name;
  const notification = notificationEmail(input, offeringName);

  try {
    await sendEmail(config, { to: config.to, replyTo: input.text.email, ...notification });
  } catch {
    // Log the fact of failure only, never the family's details.
    console.error("[inquiry] delivery failed");
    return reply(502, "delivery_failed");
  }

  remember(fingerprint);

  if (config.sendAcknowledgment && input.text.email) {
    try {
      await sendEmail(config, { to: input.text.email, ...acknowledgmentEmail(input.text.firstName || "") });
    } catch {
      // The inquiry itself was delivered; a failed acknowledgment doesn't change that.
      console.error("[inquiry] acknowledgment failed");
    }
  }

  return reply(200, "ok");
}

export function GET() {
  return reply(405, "bad_request");
}
