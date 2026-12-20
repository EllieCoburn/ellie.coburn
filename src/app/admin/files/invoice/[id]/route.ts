import { getDb } from "@/server/db";
import { adminOrNull } from "@/server/auth/session";
import { originalInvoicePdf } from "@/server/billing/documents";
import { isUuid } from "@/server/portal/data";
import { pdfResponse } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  if (!(await adminOrNull()) || !isUuid(id)) return new Response("Not found", { status: 404 });
  const pdf = await originalInvoicePdf(getDb(), id);
  return pdf ? pdfResponse(pdf) : new Response("Not found", { status: 404 });
}
