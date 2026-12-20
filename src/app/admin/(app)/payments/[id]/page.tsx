import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { families, invoices, paymentAllocations, payments, refunds } from "@/server/db/schema";
import { METHOD_LABEL } from "@/server/billing/documents";
import { formatUsd } from "@/server/core/money";
import { formatDate, todayLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";
import { refundPayment, reversePayment } from "../../../actions";

export const metadata: Metadata = { title: "Payment" };

const STATUS_WORD = { processing: "Processing", succeeded: "Received", failed: "Failed", reversed: "Reversed" } as const;

export default async function AdminPayment({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const { id } = await params;
  const q = await searchParams;
  if (!isUuid(id)) notFound();
  const db = getDb();
  const [p] = await db.select().from(payments).where(eq(payments.id, id));
  if (!p) notFound();
  const [[fam], allocs, refs] = await Promise.all([
    db.select({ id: families.id, name: families.displayName }).from(families).where(eq(families.id, p.familyId)),
    db
      .select({ invoiceId: invoices.id, number: invoices.number, amountCents: paymentAllocations.amountCents })
      .from(paymentAllocations)
      .innerJoin(invoices, eq(invoices.id, paymentAllocations.invoiceId))
      .where(eq(paymentAllocations.paymentId, id)),
    db.select().from(refunds).where(eq(refunds.paymentId, id)),
  ]);
  const refunded = refs.filter((r) => r.status !== "failed").reduce((n, r) => n + r.amountCents, 0);
  const allocated = allocs.reduce((n, a) => n + a.amountCents, 0);
  const back = `/admin/payments/${id}`;
  const canRefund = p.status === "succeeded" && refunded < p.amountCents;
  const external = p.method !== "stripe";

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <Link href="/admin/payments" className="crumb link">
            Payments
          </Link>
          <h1>{formatUsd(p.amountCents)}</h1>
          <p className="muted">
            <Link href={`/admin/families/${fam.id}?tab=payments`} className="link">
              {fam.name}
            </Link>{" "}
            · {METHOD_LABEL[p.method]} · {formatDate(p.receivedOn)}
          </p>
        </div>
        <div className="row__side">
          <p>{p.disputed ? "Disputed" : STATUS_WORD[p.status]}</p>
        </div>
      </div>
      <dl className="details">
        {p.receiptNumber ? (
          <div>
            <dt>Receipt</dt>
            <dd>
              {p.receiptNumber}{" "}
              {p.status === "succeeded" || p.status === "reversed" ? (
                <a href={`/admin/files/receipt/${p.id}`} className="link">
                  Download
                </a>
              ) : null}
            </dd>
          </div>
        ) : null}
        {p.reference ? (
          <div>
            <dt>Reference</dt>
            <dd>{p.reference}</dd>
          </div>
        ) : null}
        <div>
          <dt>Applied to</dt>
          <dd>
            {allocs.map((a, i) => (
              <span key={a.invoiceId}>
                {i ? ", " : ""}
                <Link href={`/admin/invoices/${a.invoiceId}`} className="link">
                  {a.number}
                </Link>{" "}
                ({formatUsd(a.amountCents)})
              </span>
            ))}
            {p.amountCents - allocated > 0 ? `${allocs.length ? ", " : ""}${formatUsd(p.amountCents - allocated)} prepaid credit` : ""}
          </dd>
        </div>
        {p.feeCents != null ? (
          <div>
            <dt>Stripe fee</dt>
            <dd>{formatUsd(p.feeCents)}</dd>
          </div>
        ) : null}
        {p.privateNotes ? (
          <div>
            <dt>Private note</dt>
            <dd>{p.privateNotes}</dd>
          </div>
        ) : null}
      </dl>

      {refs.length ? (
        <section className="block mt-8">
          <div className="block__head">
            <h2>Refunds</h2>
          </div>
          <ul className="rows">
            {refs.map((r) => (
              <li key={r.id} className="row">
                <div className="row__main">
                  <p className="row__title">{formatDate(r.refundedOn)}</p>
                  <p className="row__meta">{r.reason}</p>
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(r.amountCents)}</p>
                  <p className="row__meta">{r.status === "succeeded" ? "Refunded" : r.status === "pending" ? "Pending" : "Failed"}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {canRefund ? (
        <details className="panel mt-8">
          <summary>Refund</summary>
          <div className="panel__body">
            <p className="hint" style={{ marginBottom: 16 }}>
              {external
                ? "Record money you returned to the family yourself. Nothing is sent from here."
                : "Asks Stripe to return the money to the family's card or bank. It's recorded as refunded once Stripe confirms."}
            </p>
            <form action={refundPayment} className="form">
              <input type="hidden" name="paymentId" value={p.id} />
              <input type="hidden" name="back" value={back} />
              <div className="form-grid form-grid--3">
                <Text label="Amount ($)" name="amount" inputMode="decimal" defaultValue={((p.amountCents - refunded) / 100).toFixed(2)} required />
                {external ? <Text label="Date refunded" name="refundedOn" type="date" defaultValue={todayLocal()} /> : null}
              </div>
              <Text label="Reason (the family sees this)" name="reason" required autoComplete="off" />
              <div className="form-actions">
                <button type="submit" className="btn btn--danger">
                  {external ? "Record Refund" : "Refund Through Stripe"}
                </button>
              </div>
            </form>
          </div>
        </details>
      ) : null}
      {external && p.status === "succeeded" && !refs.length ? (
        <details className="panel">
          <summary>Correct a Mistake</summary>
          <div className="panel__body">
            <p className="hint" style={{ marginBottom: 16 }}>
              For a payment entered in error, such as a check that bounced or the wrong family. It stays in the records, marked reversed, and the invoice
              balance returns.
            </p>
            <form action={reversePayment} className="form">
              <input type="hidden" name="paymentId" value={p.id} />
              <input type="hidden" name="back" value={back} />
              <Text label="What happened" name="reason" required autoComplete="off" />
              <div className="form-actions">
                <button type="submit" className="btn btn--danger">
                  Reverse Payment
                </button>
              </div>
            </form>
          </div>
        </details>
      ) : null}
    </>
  );
}
