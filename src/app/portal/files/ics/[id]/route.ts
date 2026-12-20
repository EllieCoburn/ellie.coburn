import { getDb } from "@/server/db";
import { getPortalContext } from "@/server/auth/session";
import { canSeeCalendar } from "@/server/auth/core";
import { familyBlock } from "@/server/portal/data";
import { buildIcs } from "@/server/calendar/ics";
import { toLocal } from "@/server/core/time";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getPortalContext();
  if (!ctx || !canSeeCalendar(ctx.access)) return new Response("Not found", { status: 404 });
  const b = await familyBlock(getDb(), ctx.familyId, (await params).id);
  if (!b || b.scheduleStatus !== "confirmed") return new Response("Not found", { status: 404 });
  const body = buildIcs([{ uid: `${b.id}@elliecoburn.com`, startsAt: b.startsAt, endsAt: b.endsAt, summary: `${b.service} with Ellie Coburn`, location: b.location, description: b.familyNotes, updatedAt: b.updatedAt }]);
  const date = toLocal(b.startsAt, b.timezone).date;
  return new Response(body, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="Ellie-Coburn-${date}.ics"`, "Cache-Control": "private, no-store" } });
}
