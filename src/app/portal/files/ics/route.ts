import { getDb } from "@/server/db";
import { getPortalContext } from "@/server/auth/session";
import { canSeeCalendar } from "@/server/auth/core";
import { upcomingBlocks } from "@/server/portal/data";
import { buildIcs } from "@/server/calendar/ics";

export const dynamic = "force-dynamic";

/** All upcoming confirmed support, as one calendar file. */
export async function GET() {
  const ctx = await getPortalContext();
  if (!ctx || !canSeeCalendar(ctx.access)) return new Response("Not found", { status: 404 });
  const blocks = (await upcomingBlocks(getDb(), ctx.familyId, new Date(), 200)).filter((b) => b.scheduleStatus === "confirmed");
  const body = buildIcs(blocks.map((b) => ({ uid: `${b.id}@elliecoburn.com`, startsAt: b.startsAt, endsAt: b.endsAt, summary: `${b.service} with Ellie Coburn`, location: b.location, description: b.familyNotes, updatedAt: b.updatedAt })));
  return new Response(body, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="Ellie-Coburn-Support.ics"', "Cache-Control": "private, no-store" } });
}
