import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { invoices } from "@/server/db/schema";
import { invoiceWithLines } from "@/server/admin/queries";
import { creditBalance } from "@/server/billing/ledger";
import { METHOD_LABEL } from "@/server/billing/documents";
import { balanceDue, isOverdue, paymentStatus } from "@/server/core/billing";
import { formatUsd } from "@/server/core/money";
import { formatDate, todayLocal } from "@/server/core/time";
import { getSettings } from "@/server/settings";
import { invoiceEmailRender, previewFor, recipientEmails } from "@/server/email/notify";
import { deliveryMode } from "@/server/email/deliver";
import { isUuid } from "@/server/portal/data";
import { InvoiceBuilder } from "@/components/admin/InvoiceBuilder";
import { PaymentForm } from "@/components/admin/PaymentForm";
import { Text } from "@/components/admin/fields";
import { InvoiceView } from "@/components/portal/InvoiceView";
import { InvoiceStatus } from "@/components/portal/Status";
import { Notices, type SP } from "@/components/portal/Notices";
import { applyCredit, deleteDraft, duplicateInvoice, saveInvoiceDraft, sendInvoice, voidInvoice } from "../../../actions";

export const metadata: Metadata = { title: "Invoice" };

export default async function AdminInvoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const { id } = await params;
  const q = await searchParams;
  if (!isUuid(id)) notFound();
  const db = getDb();
  const d = await invoiceWithLines(db, id);
  if (!d) notFound();
  const { inv, family, money } = d;
  const today = todayLocal();
  const [credit, emails, settings, replacement, original] = await Promise.all([
    creditBalance(db, inv.familyId),
    recipientEmails(db, inv.familyId, "billing"),
    getSettings(db),
    db.select({ id: invoices.id, number: invoices.number, status: invoices.status }).from(invoices).where(eq(invoices.replacesInvoiceId, id)),
    inv.replacesInvoiceId ? db.select({ id: invoices.id, number: invoices.number }).from(invoices).where(eq(invoices.id, inv.replacesInvoiceId)) : Promise.resolve([]),
  ]);
  const head = (
    <div className="page-head">
      <div>
        <Link href={`/admin/invoices?family=${family.id}`} className="crumb link">
          Invoices
        </Link>
        <h1>{inv.number ?? (inv.kind === "advance" ? "Draft Advance Request" : "Draft Invoice")}</h1>
        <p className="muted">
          <Link href={`/admin/families/${family.id}?tab=invoices`} className="link">
            {family.displayName}
          </Link>
          {original[0] ? (
            <>
              {" "}
              · Replaces{" "}
              <Link href={`/admin/invoices/${original[0].id}`} className="link">
                {original[0].number}
              </Link>
            </>
          ) : null}
        </p>
      </div>
      <div className="row__side">
        <InvoiceStatus status={inv.status} payment={paymentStatus(money)} overdue={isOverdue(money, today)} />
      </div>
    </div>
  );

  if (inv.status === "draft") {
    return (
      <>
        <Notices q={q} />
        {head}
        {!emails.length ? <p className="notice">No adult in this family has billing access and an email address, so this invoice can&rsquo;t be emailed. You can still issue it and share the PDF.</p> : null}
        <InvoiceBuilder
          action={saveInvoiceDraft}
          invoiceId={inv.id}
          kind={inv.kind}
          lines={d.lines.map((l) => ({
            kind: l.kind,
            serviceDate: l.serviceDate,
            description: l.description,
            detail: l.detail,
            quantityMilli: l.quantityMilli,
            unitLabel: l.unitLabel,
            rateCents: l.rateCents,
            amountCents: l.amountCents,
            blockId: l.blockId,
            segmentId: l.segmentId,
          }))}
          header={inv}
          creditAvailableCents={credit}
          defaultInstructions={settings.defaultPaymentInstructions}
          hasBillingEmail={emails.length > 0}
        />
        <div className="form-actions mt-8">
          <form action={duplicateInvoice}>
            <input type="hidden" name="invoiceId" value={inv.id} />
            <button type="submit" className="link-button">
              Duplicate Draft
            </button>
          </form>
          <form action={deleteDraft}>
            <input type="hidden" name="invoiceId" value={inv.id} />
            <button type="submit" className="btn btn--danger btn--small">
              Delete Draft
            </button>
          </form>
        </div>
      </>
    );
  }

  const s = inv.snapshot!;
  const due = Math.max(0, balanceDue(money) - money.processingCents);
  const email = inv.status === "issued" ? await invoiceEmailRender(db, inv.id) : null;
  const preview = email ? await previewFor(db, inv.familyId, "billing", email.render) : null;
  const canCredit = inv.status === "issued" && inv.kind === "services" && credit > 0 && due > 0;

  return (
    <>
      <Notices q={q} />
      {head}
      {inv.status === "void" ? (
        <div className="notice">
          <p style={{ margin: 0 }}>
            Voided {inv.voidedAt ? formatDate(inv.voidedAt.toISOString().slice(0, 10)) : ""}
            {inv.voidReason ? `: ${inv.voidReason}` : "."}
            {replacement[0] ? (
              <>
                {" "}
                Replaced by{" "}
                <Link href={`/admin/invoices/${replacement[0].id}`} className="link">
                  {replacement[0].number ?? "a draft"}
                </Link>
                .
              </>
            ) : null}
          </p>
        </div>
      ) : null}

      <div className="figures">
        <div className="figure">
          <span className="figure__label">Total</span>
          <span className="figure__value">{formatUsd(money.totalCents)}</span>
        </div>
        <div className="figure">
          <span className="figure__label">Credit and payments</span>
          <span className="figure__value">{formatUsd(money.creditAppliedCents + money.paidCents - money.refundedCents)}</span>
        </div>
        <div className="figure">
          <span className="figure__label">Balance due</span>
          <span className="figure__value">{formatUsd(due)}</span>
          {money.processingCents ? <span className="row__meta">{formatUsd(money.processingCents)} processing</span> : null}
        </div>
      </div>

      <div className="form-actions mt-6">
        <a href={`/admin/files/invoice/${inv.id}`} className="btn btn--secondary btn--small">
          Download PDF
        </a>
        <form action={duplicateInvoice}>
          <input type="hidden" name="invoiceId" value={inv.id} />
          <button type="submit" className="link-button">
            Duplicate as New Draft
          </button>
        </form>
      </div>

      {inv.status === "issued" ? (
        <>
          <details className="panel mt-8" open={!inv.sentAt}>
            <summary>{inv.sentAt ? `Emailed ${formatDate(inv.sentAt.toISOString().slice(0, 10), "short")}` : "Email to the Family"}</summary>
            <div className="panel__body">
              {preview && preview.to.length ? (
                <>
                  <dl className="details">
                    <div>
                      <dt>To</dt>
                      <dd>{preview.to.join(", ")}</dd>
                    </div>
                    <div>
                      <dt>Subject</dt>
                      <dd>{preview.subject}</dd>
                    </div>
                  </dl>
                  <pre className="email-preview">{preview.text}</pre>
                  {!inv.sentAt && deliveryMode() === "log" ? (
                    <p className="block__note">Email is off (log mode). Sending records the message here, but nothing reaches the family.</p>
                  ) : null}
                  {!inv.sentAt ? (
                    <form action={sendInvoice} className="form-actions">
                      <input type="hidden" name="invoiceId" value={inv.id} />
                      <button type="submit" className="btn btn--primary">
                        Send Invoice
                      </button>
                    </form>
                  ) : null}
                </>
              ) : (
                <p className="block__note">No adult in this family has billing access and an email address.</p>
              )}
            </div>
          </details>
          {due > 0 ? (
            <details className="panel">
              <summary>Record a Payment</summary>
              <div className="panel__body">
                <PaymentForm familyId={inv.familyId} invoiceId={inv.id} invoices={[]} back={`/admin/invoices/${inv.id}`} />
              </div>
            </details>
          ) : null}
          {canCredit ? (
            <details className="panel">
              <summary>Apply Prepaid Credit</summary>
              <div className="panel__body">
                <form action={applyCredit} className="form">
                  <input type="hidden" name="invoiceId" value={inv.id} />
                  <Text label="Amount ($)" name="amount" inputMode="decimal" defaultValue={(Math.min(credit, due) / 100).toFixed(2)} hint={`${formatUsd(credit)} available.`} required />
                  <div className="form-actions">
                    <button type="submit" className="btn btn--secondary">
                      Apply Credit
                    </button>
                  </div>
                </form>
              </div>
            </details>
          ) : null}
          <details className="panel">
            <summary>Void or Replace</summary>
            <div className="panel__body">
              <p className="hint" style={{ marginBottom: 16 }}>
                The invoice keeps its number and stays in the family&rsquo;s records, marked void. Any credit it used returns to their prepaid balance, and any
                payment on it becomes prepaid credit. Replacing opens a corrected draft with that amount ready to apply.
              </p>
              <form action={voidInvoice} className="form">
                <input type="hidden" name="invoiceId" value={inv.id} />
                <Text label="Reason (the family sees this)" name="reason" required autoComplete="off" />
                <div className="form-actions">
                  <button type="submit" name="replace" value="1" className="btn btn--secondary">
                    Void and Replace
                  </button>
                  <button type="submit" name="replace" value="0" className="btn btn--danger">
                    Void Only
                  </button>
                </div>
              </form>
            </div>
          </details>
        </>
      ) : null}

      <section className="block mt-8">
        <div className="block__head">
          <h2>Invoice</h2>
        </div>
        <InvoiceView s={s} live={{ netPaidCents: money.paidCents - money.refundedCents, dueCents: balanceDue(money) }} />
      </section>

      {d.allocations.length ? (
        <section className="block">
          <div className="block__head">
            <h2>Payments</h2>
          </div>
          <ul className="rows">
            {d.allocations.map((a) => (
              <li key={a.paymentId} className="row">
                <div className="row__main">
                  <p className="row__title">
                    <Link href={`/admin/payments/${a.paymentId}`}>
                      {formatDate(a.receivedOn)} · {METHOD_LABEL[a.method]}
                    </Link>
                  </p>
                  <p className="row__meta">
                    {a.receiptNumber ?? ""}
                    {a.reference ? ` · ${a.reference}` : ""}
                  </p>
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(a.amountCents)}</p>
                  <p className="row__meta">{a.status === "succeeded" ? "Received" : a.status[0].toUpperCase() + a.status.slice(1)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
