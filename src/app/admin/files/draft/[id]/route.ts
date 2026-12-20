import { getDb } from "@/server/db";
import { adminOrNull } from "@/server/auth/session";
import { draftSnapshot } from "@/server/billing/invoices";
import { renderInvoicePdf } from "@/server/pdf/documents";
import { todayLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { pdfResponse } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** A draft rendered as it would be issued today. Never stored. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  if (!(await adminOrNull()) || !isUuid(id)) return new Response("Not found", { status: 404 });
  const s = await draftSnapshot(getDb(), id, todayLocal());
  if (!s) return new Response("Not found", { status: 404 });
  const bytes = await renderInvoicePdf(s);
  return pdfResponse({ bytes, filename: "Ellie-Coburn-Invoice-Draft.pdf" }, true);
}
