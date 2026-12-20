import { getDb } from "@/server/db";
import { getPortalContext } from "@/server/auth/session";
import { canSeeBilling } from "@/server/auth/core";
import { familyPayment } from "@/server/portal/data";
import { receiptPdf } from "@/server/billing/documents";
import { pdfResponse } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getPortalContext();
  if (!ctx || !canSeeBilling(ctx.access)) return new Response("Not found", { status: 404 });
  const db = getDb();
  const p = await familyPayment(db, ctx.familyId, (await params).id);
  if (!p) return new Response("Not found", { status: 404 });
  const pdf = await receiptPdf(db, p.id);
  return pdf ? pdfResponse(pdf) : new Response("Not found", { status: 404 });
}
