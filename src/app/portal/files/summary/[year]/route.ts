import { getDb } from "@/server/db";
import { getPortalContext } from "@/server/auth/session";
import { canSeeBilling } from "@/server/auth/core";
import { statementPdf } from "@/server/billing/documents";
import { pdfResponse } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Annual payment summary for the signed-in family (a record of amounts, not tax advice). */
export async function GET(_req: Request, { params }: { params: Promise<{ year: string }> }) {
  const ctx = await getPortalContext();
  if (!ctx || !canSeeBilling(ctx.access)) return new Response("Not found", { status: 404 });
  const { year } = await params;
  if (!/^20\d\d$/.test(year)) return new Response("Not found", { status: 404 });
  const pdf = await statementPdf(getDb(), ctx.familyId, `${year}-01-01`, `${year}-12-31`, "annual");
  return pdf ? pdfResponse(pdf) : new Response("Not found", { status: 404 });
}
