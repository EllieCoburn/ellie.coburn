import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { familyOptions, invoiceRows, paymentRows } from "@/server/admin/queries";
import { METHOD_LABEL } from "@/server/billing/documents";
import { formatUsd } from "@/server/core/money";
import { addDays, formatDate, isValidDate, todayLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { PaymentForm } from "@/components/admin/PaymentForm";
import { Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";

export const metadata: Metadata = { title: "Payments" };

const STATUS_WORD = { processing: "Processing", succeeded: "Received", failed: "Failed", reversed: "Reversed" } as const;

export default async function AdminPayments({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const today = todayLocal();
  const from = isValidDate(q.from) ? q.from : addDays(today, -90);
  const to = isValidDate(q.to) ? q.to : today;
  const familyId = isUuid(q.family) ? q.family : undefined;
  const [rows, fams, open] = await Promise.all([paymentRows(db, { familyId, from, to }), familyOptions(db), invoiceRows(db, today, { status: "outstanding" })]);
  const received = rows.filter((p) => p.status === "succeeded").reduce((n, p) => n + p.amountCents, 0);

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <h1>Payments</h1>
      </div>
      <details className="panel" open={q.record === "1"}>
        <summary>Record a Payment</summary>
        <div className="panel__body">
          <p className="hint" style={{ marginBottom: 16 }}>
            For Zelle, checks, cash and bank transfers. Online card and bank payments are recorded automatically once Stripe confirms them.
          </p>
          <PaymentForm
            families={fams}
            invoices={open.map((i) => ({ id: i.id, label: `${i.familyName} · ${i.number} · ${formatUsd(i.balanceCents - i.money.processingCents)} due` }))}
            back="/admin/payments"
          />
          <p className="hint mt-6">If you choose an invoice, it must belong to the family you chose.</p>
        </div>
      </details>

      <form method="get" action="/admin/payments" className="form-grid form-grid--4 mt-8" style={{ alignItems: "end" }}>
        <div className="field">
          <label className="field__label" htmlFor="family">
            Family
          </label>
          <select id="family" name="family" defaultValue={familyId ?? ""} className="field__input">
            <option value="">All families</option>
            {fams.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>
        <Text label="From" name="from" type="date" defaultValue={from} />
        <Text label="To" name="to" type="date" defaultValue={to} />
        <div>
          <button type="submit" className="btn btn--secondary btn--small">
            Show
          </button>
        </div>
      </form>
      <p className="muted mt-6">
        {rows.length} payment{rows.length === 1 ? "" : "s"} · {formatUsd(received)} received (before refunds)
      </p>
      {rows.length ? (
        <ul className="rows">
          {rows.map((p) => (
            <li key={p.id} className="row">
              <div className="row__main">
                <p className="row__title">
                  <Link href={`/admin/payments/${p.id}`}>
                    {formatDate(p.receivedOn, "short")} · {p.familyName}
                  </Link>
                </p>
                <p className="row__meta">
                  {METHOD_LABEL[p.method]}
                  {p.receiptNumber ? ` · ${p.receiptNumber}` : ""}
                  {p.reference ? ` · ${p.reference}` : ""}
                </p>
              </div>
              <div className="row__side">
                <p className="tabular">{formatUsd(p.amountCents)}</p>
                <p className="row__meta">{p.disputed ? "Disputed" : STATUS_WORD[p.status]}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="block__note">No payments in these dates.</p>
      )}
    </>
  );
}
