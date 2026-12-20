import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { draftSnapshot } from "@/server/billing/invoices";
import { todayLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { InvoiceView } from "@/components/portal/InvoiceView";

export const metadata: Metadata = { title: "Invoice Preview" };

/** The draft as the family would see it if it were issued today. Nothing is issued or stored. */
export default async function InvoicePreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const s = await draftSnapshot(getDb(), id, todayLocal());
  if (!s) redirect(`/admin/invoices/${id}`);
  return (
    <>
      <div className="page-head">
        <div>
          <Link href={`/admin/invoices/${id}`} className="crumb link">
            Back to the Draft
          </Link>
          <h1>Preview</h1>
          <p className="muted">As the family would see it if you issued it today. The number is assigned when you issue.</p>
        </div>
        <div className="page-head__actions">
          <a href={`/admin/files/draft/${id}`} className="btn btn--secondary btn--small" target="_blank" rel="noopener">
            Preview PDF
          </a>
          <Link href={`/admin/invoices/${id}`} className="btn btn--primary btn--small">
            Continue Editing
          </Link>
        </div>
      </div>
      <InvoiceView s={s} />
    </>
  );
}
