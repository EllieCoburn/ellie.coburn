import { getDb, isDatabaseConfigured } from "@/server/db";
import { safeEqual } from "@/server/auth/crypto";
import { runReminders } from "@/server/email/notify";
import { todayLocal } from "@/server/core/time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Reminder job, authorized with CRON_SECRET as a bearer token. vercel.json runs it once a
 * day at 02:00 UTC (6 PM Pacific in winter, 7 PM in summer). With the default 24-hour
 * window, support the next day is reminded the evening before; support starting later
 * that same evening is reminded a few hours ahead. Each reminder is sent once
 * (deduplicated), so running it more often on a plan that allows it is safe.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return new Response("Unauthorized", { status: 401 });
  if (!isDatabaseConfigured()) return new Response("Not configured", { status: 503 });
  const r = await runReminders(getDb(), new Date(), todayLocal());
  return Response.json(r);
}
