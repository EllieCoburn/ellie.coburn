import { getDb } from "@/server/db";
import { adminOrNull } from "@/server/auth/session";
import { statementPdf } from "@/server/billing/documents";
import { isValidDate } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { pdfResponse } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** A family's payment summary for any period: /admin/files/statement?family=…&from=…&to=… */
export async function GET(req: Request) {
  if (!(await adminOrNull())) return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  const family = q.get("family"), from = q.get("from"), to = q.get("to");
  if (!isUuid(family) || !isValidDate(from) || !isValidDate(to) || from > to) return new Response("Choose a family and a date range.", { status: 400 });
  const annual = from.slice(5) === "01-01" && to.slice(5) === "12-31" && from.slice(0, 4) === to.slice(0, 4);
  const pdf = await statementPdf(getDb(), family, from, to, annual ? "annual" : "statement");
  return pdf ? pdfResponse(pdf) : new Response("Not found", { status: 404 });
}
