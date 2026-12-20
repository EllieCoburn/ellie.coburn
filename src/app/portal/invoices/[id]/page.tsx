import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FamilyHead } from "@/components/portal/FamilyHead";
import { Notice } from "@/components/portal/Notice";
import { getDb } from "@/lib/db";
import { requireFamily } from "@/lib/auth/next";
import { amountDue, getInvoice, getInvoiceLines, paymentsForInvoice } from "@/lib/portal/billing";
import { formatCents, formatHours } from "@/lib/portal/money";
import { formatDate, INVOICE_KIND, INVOICE_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from "@/lib/portal/format";
import { MIN_CHARGE_CENTS } from "@/lib/payments/checkout";
import { payInvoice } from "../../actions";

export const metadata: Metadata = { title: "Invoice | Ellie Coburn" };

const ERRORS: Record<string, string> = {
  invoice_not_open: "This invoice isn't open for payment.",
  payment_processing: "A bank payment for this invoice is already processing. Bank payments take a few business days to clear.",
  checkout_in_progress: "A payment for this invoice was just started. Please wait a minute and try again.",
  amount_too_small: "This balance is too small to pay online. Please contact me and I'll settle it another way.",
  payments_unavailable: "Online payment isn't available at the moment. Please try again later, or contact me directly.",
  payment_start_failed: "The secure payment page couldn't be opened. Please try again in a moment.",
  rate_limited: "Too many attempts. Please wait a few minutes and try again.",
};

export default async function PortalInvoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const family = await requireFamily();
  const { id } = await params;
  const { error } = await searchParams;
  const db = await getDb();
  const invoice = await getInvoice(db, family.familyId, id);
  if (!invoice) notFound();
  const [lines, payments] = await Promise.all([getInvoiceLines(db, invoice.id), paymentsForInvoice(db, family.familyId, invoice.id)]);
  const due = amountDue(invoice);
  const shown = payments.filter((p) => p.status !== "pending" && p.status !== "canceled");
  const processing = payments.some((p) => p.status === "processing");

  return (
    <section className="wrap portal">
      <FamilyHead title={`Invoice ${invoice.number}`} familyName={family.familyName} current="/portal/invoices" />
      {error && ERRORS[error] && <Notice tone="error" title={ERRORS[error]} />}
      {processing && (
        <Notice title="Your bank payment is processing.">
          <p>Bank payments (ACH) usually take three to five business days to clear. This invoice will show as paid once it does.</p>
        </Notice>
      )}

      <div className="portal-columns portal-columns--aside-first">
        <div className="portal-section">
          <h2>Payment</h2>
          {invoice.status === "open" && due >= MIN_CHARGE_CENTS && !processing ? (
            <>
              <p>
                Pay {formatCents(due)} securely by card, Apple Pay, Google Pay or bank account (ACH). Payments are processed by Stripe; I never see your card or bank details.
              </p>
              <form action={payInvoice} style={{ marginTop: "var(--s-5)" }}>
                <input type="hidden" name="invoice" value={invoice.id} />
                <button type="submit" className="btn btn--primary">
                  Pay Invoice
                </button>
              </form>
            </>
          ) : invoice.status === "paid" ? (
            <p>This invoice is paid. Thank you.</p>
          ) : invoice.status === "void" ? (
            <p>This invoice was voided and nothing is owed on it.</p>
          ) : (
            !processing && <p>Please contact me about settling this invoice.</p>
          )}

          {shown.length > 0 && (
            <>
              <h3 className="portal-sub">Payments</h3>
              <ul className="session-list">
                {shown.map((p) => (
                  <li key={p.id}>
                    <strong>{formatCents(p.amount_cents)}</strong> &middot; {PAYMENT_STATUS[p.status]}
                    <br />
                    <span className="muted">
                      {p.method ? PAYMENT_METHOD[p.method] : "Payment"}, {formatDate(p.settled_at ?? p.created_at)}
                      {p.amount_refunded_cents > 0 && `; ${formatCents(p.amount_refunded_cents)} refunded`}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p style={{ marginTop: "var(--s-6)" }}>
            <Link href="/portal/invoices" className="link">All Invoices</Link>
          </p>
        </div>
        <div className="portal-section">
          <h2>Details</h2>
          <dl className="figures">
            <div>
              <dt>Status</dt>
              <dd>{INVOICE_STATUS[invoice.status]}</dd>
            </div>
            <div>
              <dt>Issued</dt>
              <dd>{formatDate(invoice.issued_at)}</dd>
            </div>
            <div>
              <dt>Due</dt>
              <dd>{invoice.due_on ? formatDate(invoice.due_on) : "On receipt"}</dd>
            </div>
            <div>
              <dt>For</dt>
              <dd>{INVOICE_KIND[invoice.kind]}</dd>
            </div>
          </dl>
          {invoice.memo && <p style={{ marginTop: "var(--s-5)" }}>{invoice.memo}</p>}

          <h3 className="portal-sub">Items</h3>
          <div className="table-scroll" role="region" aria-label="Invoice items" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Description</th>
                  <th scope="col" className="num">Quantity</th>
                  <th scope="col" className="num">Rate</th>
                  <th scope="col" className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.id}>
                    <td>{l.description}</td>
                    <td className="num">{invoice.kind === "services" ? formatHours(l.quantity_x100) : l.quantity_x100 / 100}</td>
                    <td className="num">{formatCents(l.unit_amount_cents)}</td>
                    <td className="num">{formatCents(l.amount_cents)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={3}>Total</th>
                  <td className="num">{formatCents(invoice.total_cents)}</td>
                </tr>
                {invoice.credit_applied_cents > 0 && (
                  <tr>
                    <th scope="row" colSpan={3}>Prepaid credit applied</th>
                    <td className="num">&minus;{formatCents(invoice.credit_applied_cents)}</td>
                  </tr>
                )}
                {invoice.amount_paid_cents > 0 && (
                  <tr>
                    <th scope="row" colSpan={3}>Paid</th>
                    <td className="num">&minus;{formatCents(invoice.amount_paid_cents)}</td>
                  </tr>
                )}
                <tr>
                  <th scope="row" colSpan={3}>Amount due</th>
                  <td className="num">{invoice.status === "void" ? "\u2014" : formatCents(due)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
}
