import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHead } from "@/components/portal/AdminHead";
import { Notice } from "@/components/portal/Notice";
import { publishedServices } from "@/content/services";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/next";
import { amountDue, getInvoice, getInvoiceLines, isUuid, paymentsForInvoice } from "@/lib/portal/billing";
import { getAgreement, getFamily } from "@/lib/portal/records";
import { formatCents, formatHours } from "@/lib/portal/money";
import { formatDate, INVOICE_KIND, INVOICE_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from "@/lib/portal/format";
import { ADMIN_DONE, adminError } from "@/lib/portal/admin-messages";
import {
  addLineAction,
  addSessionsAction,
  deleteDraftAction,
  issueInvoiceAction,
  offlinePaymentAction,
  removeLineAction,
  voidInvoiceAction,
} from "../../../../actions";

export default async function AdminInvoice({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; invoiceId: string }>;
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  await requireAdmin();
  const { id, invoiceId } = await params;
  const { error, done } = await searchParams;
  if (!isUuid(id) || !isUuid(invoiceId)) notFound();
  const db = await getDb();
  const [family, invoice] = await Promise.all([getFamily(db, id), getInvoice(db, id, invoiceId, { includeDrafts: true })]);
  if (!family || !invoice) notFound();
  const [lines, payments, agreement] = await Promise.all([
    getInvoiceLines(db, invoice.id),
    paymentsForInvoice(db, id, invoice.id),
    invoice.agreement_id ? getAgreement(db, id, invoice.agreement_id) : null,
  ]);
  const draft = invoice.status === "draft";
  const refs = (
    <>
      <input type="hidden" name="family" value={id} />
      <input type="hidden" name="invoice" value={invoice.id} />
    </>
  );

  return (
    <section className="wrap portal">
      <AdminHead title={invoice.number ? `Invoice ${invoice.number}` : "Draft Invoice"} meta={family.display_name} current="" />
      {adminError(error) && <Notice tone="error" title={adminError(error)!} />}
      {done && ADMIN_DONE[done] && <Notice title={ADMIN_DONE[done]} />}
      <p>
        <Link className="link" href={`/admin/families/${id}`}>Back to {family.display_name}</Link>
      </p>

      <div className="portal-section">
        <dl className="figures">
          <div><dt>Status</dt><dd>{INVOICE_STATUS[invoice.status]}</dd></div>
          <div><dt>Type</dt><dd>{INVOICE_KIND[invoice.kind]}</dd></div>
          <div><dt>Agreement</dt><dd>{agreement?.title ?? "None"}</dd></div>
          <div><dt>Due</dt><dd>{invoice.due_on ? formatDate(invoice.due_on) : "On receipt"}</dd></div>
          <div><dt>Amount due</dt><dd>{invoice.status === "void" ? "\u2014" : formatCents(amountDue(invoice))}</dd></div>
        </dl>
        {invoice.memo && <p style={{ marginTop: "var(--s-5)" }}>{invoice.memo}</p>}
      </div>

      <div className="portal-section">
        <h2>Items</h2>
        <div className="table-scroll" role="region" aria-label="Invoice items" tabIndex={0}>
          <table className="statement">
            <thead>
              <tr>
                <th scope="col">Description</th>
                <th scope="col" className="num">Quantity</th>
                <th scope="col" className="num">Rate</th>
                <th scope="col" className="num">Amount</th>
                {draft && <th scope="col"><span className="sr-only">Remove</span></th>}
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.id}>
                  <td>{l.description}</td>
                  <td className="num">{formatHours(l.quantity_x100)}</td>
                  <td className="num">{formatCents(l.unit_amount_cents)}</td>
                  <td className="num">{formatCents(l.amount_cents)}</td>
                  {draft && (
                    <td>
                      <form action={removeLineAction}>
                        {refs}
                        <input type="hidden" name="line" value={l.id} />
                        <button type="submit" className="text-button">Remove</button>
                      </form>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><th scope="row" colSpan={3}>Total</th><td className="num">{formatCents(invoice.total_cents)}</td>{draft && <td />}</tr>
              {invoice.credit_applied_cents > 0 && (
                <tr><th scope="row" colSpan={3}>Prepaid credit applied</th><td className="num">&minus;{formatCents(invoice.credit_applied_cents)}</td></tr>
              )}
              {invoice.amount_paid_cents > 0 && (
                <tr><th scope="row" colSpan={3}>Paid</th><td className="num">&minus;{formatCents(invoice.amount_paid_cents)}</td></tr>
              )}
            </tfoot>
          </table>
        </div>

        {draft && (
          <>
            {invoice.kind !== "arrangement" && (
              <>
                <h3 className="portal-sub">Add an Item</h3>
                <form action={addLineAction} className="form-grid form-grid--3">
                  {refs}
                  <div className="field span-all">
                    <label className="field__label" htmlFor="l-desc">Description</label>
                    <input className="field__input" id="l-desc" name="description" required maxLength={200} />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="l-service">Service (optional)</label>
                    <select className="field__input" id="l-service" name="service" defaultValue="">
                      <option value="">None</option>
                      {publishedServices.map((s) => (
                        <option key={s.slug} value={s.slug}>{s.title ?? s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="l-qty">Quantity (hours or units)</label>
                    <input className="field__input" id="l-qty" name="quantity" required inputMode="decimal" defaultValue="1" />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="l-unit">Rate ($)</label>
                    <input className="field__input" id="l-unit" name="unit_amount" required inputMode="decimal" defaultValue={agreement ? (agreement.rate_cents / 100).toFixed(2) : ""} />
                  </div>
                  <div className="span-all">
                    <button type="submit" className="btn btn--secondary">Add Item</button>
                  </div>
                </form>
              </>
            )}
            {invoice.kind === "services" && (
              <>
                <h3 className="portal-sub">Add Completed Sessions</h3>
                <form action={addSessionsAction} className="form-grid">
                  {refs}
                  <div className="field">
                    <label className="field__label" htmlFor="l-fallback">Hourly rate for sessions without an agreement ($)</label>
                    <input className="field__input" id="l-fallback" name="fallback_rate" inputMode="decimal" />
                  </div>
                  <div className="span-all">
                    <button type="submit" className="btn btn--secondary">Add Completed Sessions</button>
                  </div>
                </form>
              </>
            )}
            <div className="inline-actions portal-section">
              <form action={issueInvoiceAction}>
                {refs}
                <button type="submit" className="btn btn--primary">Issue Invoice</button>
              </form>
              <form action={deleteDraftAction}>
                {refs}
                <button type="submit" className="text-button">Delete Draft</button>
              </form>
            </div>
            <p className="muted">Issuing numbers the invoice, applies any prepaid credit and makes it visible in the family&rsquo;s portal. It can&rsquo;t be edited afterward, only voided.</p>
          </>
        )}
      </div>

      {!draft && (
        <div className="portal-section">
          <h2>Payments</h2>
          {payments.length > 0 ? (
            <div className="table-scroll" role="region" aria-label="Payments" tabIndex={0}>
              <table className="statement">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Method</th>
                    <th scope="col">Status</th>
                    <th scope="col">Reference</th>
                    <th scope="col" className="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td>{formatDate(p.settled_at ?? p.created_at)}</td>
                      <td>{p.method ? PAYMENT_METHOD[p.method] : "\u2014"}</td>
                      <td>
                        {PAYMENT_STATUS[p.status]}
                        {p.amount_refunded_cents > 0 && `, ${formatCents(p.amount_refunded_cents)} refunded`}
                        {p.needs_review && <span className="review-note"><br />Review: {p.needs_review}</span>}
                      </td>
                      <td>{p.reference ?? p.stripe_payment_intent_id ?? "\u2014"}</td>
                      <td className="num">{formatCents(p.amount_cents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No payments yet.</p>
          )}

          {invoice.status === "open" && (
            <>
              <h3 className="portal-sub">Record a Payment Received Outside Stripe</h3>
              <form action={offlinePaymentAction} className="form-grid form-grid--3">
                {refs}
                <div className="field">
                  <label className="field__label" htmlFor="p-amount">Amount ($)</label>
                  <input className="field__input" id="p-amount" name="amount" required inputMode="decimal" defaultValue={(amountDue(invoice) / 100).toFixed(2)} />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="p-method">Method</label>
                  <select className="field__input" id="p-method" name="method" defaultValue="check">
                    <option value="check">Check</option>
                    <option value="bank_transfer">Bank transfer</option>
                    <option value="cash">Cash</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="p-ref">Reference (optional)</label>
                  <input className="field__input" id="p-ref" name="reference" maxLength={120} placeholder="Check 1042" />
                </div>
                <div className="span-all inline-actions">
                  <button type="submit" className="btn btn--secondary">Record Payment</button>
                </div>
              </form>
              <form action={voidInvoiceAction} className="portal-section">
                {refs}
                <p className="muted">Voiding returns any applied prepaid credit. Invoices with a payment received or processing can&rsquo;t be voided.</p>
                <button type="submit" className="text-button">Void Invoice</button>
              </form>
            </>
          )}
        </div>
      )}
    </section>
  );
}
