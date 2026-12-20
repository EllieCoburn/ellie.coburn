import { getDb, isDatabaseConfigured } from "@/server/db";
import { safeEqual } from "@/server/auth/crypto";
import { runReminders } from "@/server/email/notify";
import { todayLocal } from "@/server/core/time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Hourly job (Vercel Cron or any scheduler), authorized with CRON_SECRET as a bearer token. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return new Response("Unauthorized", { status: 401 });
  if (!isDatabaseConfigured()) return new Response("Not configured", { status: 503 });
  const r = await runReminders(getDb(), new Date(), todayLocal());
  return Response.json(r);
}
