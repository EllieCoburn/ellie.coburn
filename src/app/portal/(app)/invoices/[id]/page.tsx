import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/server/db";
import { requirePortal } from "@/server/auth/session";
import { familyInvoice, invoicePayments } from "@/server/portal/data";
import { stripeConfigured } from "@/server/billing/stripe";
import { balanceDue, canPayOnline, isOverdue, paymentStatus } from "@/server/core/billing";
import { formatUsd } from "@/server/core/money";
import { formatDate, todayLocal } from "@/server/core/time";
import { InvoiceStatus } from "@/components/portal/Status";
import { InvoiceView } from "@/components/portal/InvoiceView";
import { METHOD_LABEL } from "@/server/billing/documents";
import { payInvoice } from "../../../actions";

export const metadata: Metadata = { title: "Invoice" };

const PAY_NOTES: Record<string, string> = {
  unavailable: "Online payment isn't available right now. Please contact Ellie for other ways to pay.",
  busy: "A payment is already being prepared. Please wait a moment and try again.",
  error: "Online payment couldn't be started. Nothing was charged. Please try again, or contact Ellie.",
};

export default async function PortalInvoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ checkout?: string; pay?: string }> }) {
  const ctx = await requirePortal("billing");
  const { id } = await params;
  const q = await searchParams;
  const db = getDb();
  const inv = await familyInvoice(db, ctx.familyId, id);
  if (!inv) notFound();
  const s = inv.snapshot!;
  const m = inv.money;
  const today = todayLocal();
  const due = Math.max(0, balanceDue(m) - m.processingCents);
  const pays = await invoicePayments(db, ctx.familyId, id);
  const canPay = canPayOnline(m) && stripeConfigured();
  return (
    <>
      <div className="page-head">
        <div>
          <Link href="/portal/invoices" className="crumb link">
            Invoices
          </Link>
          <h1>
            {s.kind === "advance" ? "Advance Payment Request" : "Invoice"} {s.number}
          </h1>
          <p>
            <InvoiceStatus status={inv.status} payment={paymentStatus(m)} overdue={isOverdue(m, today)} />
          </p>
        </div>
        <div className="page-head__actions">
          <a href={`/portal/files/invoice/${inv.id}`} className="btn btn--secondary btn--small">
            Download PDF
          </a>
        </div>
      </div>

      {q.checkout === "returned" && m.paidCents === 0 ? (
        <div className="notice" role="status">
          <p style={{ margin: 0 }}>
            Thank you. Your payment is being confirmed with the payment processor. This page will show it as soon as it&rsquo;s received, and you&rsquo;ll get
            an email receipt.
          </p>
        </div>
      ) : null}
      {q.pay && PAY_NOTES[q.pay] ? (
        <div className="notice notice--error" role="alert">
          <p style={{ margin: 0 }}>{PAY_NOTES[q.pay]}</p>
        </div>
      ) : null}
      {inv.status === "void" ? (
        <div className="notice" role="note">
          <p style={{ margin: 0 }}>
            This invoice was voided{inv.voidReason ? `: ${inv.voidReason}` : ""}.{" "}
            {inv.replacement ? (
              <>
                It was replaced by <Link href={`/portal/invoices/${inv.replacement.id}`}>invoice {inv.replacement.number}</Link>.
              </>
            ) : (
              "Nothing is owed on it."
            )}
          </p>
        </div>
      ) : null}

      {canPay ? (
        <div className="feature" style={{ marginBottom: "var(--s-8)" }}>
          <div>
            <p className="figure__label">Balance due</p>
            <p className="feature__when tabular">{formatUsd(due)}</p>
            {s.dueDate ? <p className="muted">Due {formatDate(s.dueDate)}</p> : null}
          </div>
          <form action={payInvoice}>
            <input type="hidden" name="invoiceId" value={inv.id} />
            <button type="submit" className="btn btn--primary">
              Pay {formatUsd(due)}
            </button>
          </form>
        </div>
      ) : null}
      {m.processingCents > 0 ? (
        <div className="notice" role="status">
          <p style={{ margin: 0 }}>A bank payment of {formatUsd(m.processingCents)} is processing. Bank payments usually take a few business days to clear.</p>
        </div>
      ) : null}

      <InvoiceView s={s} live={{ netPaidCents: m.paidCents - m.refundedCents, dueCents: balanceDue(m) }} />

      {pays.length ? (
        <section className="block mt-8" aria-labelledby="p-h">
          <div className="block__head">
            <h2 id="p-h">Payments</h2>
          </div>
          <ul className="rows">
            {pays.map((p) => (
              <li key={p.id} className="row">
                <div className="row__main">
                  <p>{formatDate(p.receivedOn)}</p>
                  <p className="row__meta">
                    {METHOD_LABEL[p.method] ?? p.method}
                    {p.status === "processing" ? " · Processing" : ""}
                  </p>
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(p.amountCents)}</p>
                  {p.receiptNumber && p.status === "succeeded" ? (
                    <a href={`/portal/files/receipt/${p.id}`} className="link row__meta">
                      Receipt {p.receiptNumber}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          {m.refundedCents > 0 ? <p className="block__note">Refunded: {formatUsd(m.refundedCents)}</p> : null}
        </section>
      ) : null}

      {s.paymentInstructions && due > 0 && inv.status === "issued" ? (
        <section className="block mt-8">
          <h2 className="t-label muted">Payment</h2>
          <p className="pre" style={{ maxWidth: "40em" }}>
            {s.paymentInstructions}
          </p>
        </section>
      ) : null}
    </>
  );
}
