import { getDb } from "@/server/db";
import { adminOrNull } from "@/server/auth/session";
import { buildReport, isReport } from "@/server/admin/reports";
import { isValidDate, todayLocal } from "@/server/core/time";
import { csvResponse } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** CSV export of one report: /admin/files/report/payments?from=…&to=… */
export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name;
  if (!(await adminOrNull()) || !isReport(name)) return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  const from = q.get("from"), to = q.get("to");
  if (!isValidDate(from) || !isValidDate(to) || from > to) return new Response("Choose a date range.", { status: 400 });
  const r = await buildReport(getDb(), name, from, to, todayLocal());
  return csvResponse([r.header, ...r.rows], r.filename);
}
