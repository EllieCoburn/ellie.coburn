import { stripeConfigured } from "@/server/billing/stripe";
import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { requirePortal } from "@/server/auth/session";
import { familyCredit, familyInvoiceList, familyPayments } from "@/server/portal/data";
import { formatUsd } from "@/server/core/money";
import { formatDate, formatPeriod, todayLocal } from "@/server/core/time";
import { InvoiceStatus } from "@/components/portal/Status";
import { METHOD_LABEL } from "@/server/billing/documents";
import { payInvoice } from "../../actions";

export const metadata: Metadata = { title: "Invoices" };

export default async function PortalInvoices({ searchParams }: { searchParams: Promise<{ show?: string; year?: string }> }) {
  const ctx = await requirePortal("billing");
  const q = await searchParams;
  const db = getDb();
  const online = stripeConfigured();
  const today = todayLocal();
  const [all, credit, pays] = await Promise.all([familyInvoiceList(db, ctx.familyId, today), familyCredit(db, ctx.familyId), familyPayments(db, ctx.familyId)]);
  const outstanding = all.filter((i) => i.status === "issued" && i.balanceCents > 0);
  const owed = outstanding.reduce((n, i) => n + i.balanceCents, 0);
  const years = [...new Set(all.map((i) => i.issueDate.slice(0, 4)))].sort().reverse();
  const show = q.show === "outstanding" || q.show === "paid" ? q.show : "all";
  const year = years.includes(q.year ?? "") ? q.year : undefined;
  const list = all
    .filter((i) => (show === "outstanding" ? i.status === "issued" && i.balanceCents > 0 : show === "paid" ? i.status === "issued" && i.balanceCents === 0 : true))
    .filter((i) => !year || i.issueDate.startsWith(year));
  const href = (s: string, y?: string) => `/portal/invoices?show=${s}${y ? `&year=${y}` : ""}`;
  const hasCredit = credit.balanceCents > 0 || credit.history.length > 0;

  return (
    <>
      <div className="page-head">
        <h1>Invoices</h1>
      </div>

      <div className="figures">
        <div className="figure">
          <span className="figure__label">Outstanding balance</span>
          <span className="figure__value">{formatUsd(owed)}</span>
        </div>
        {hasCredit ? (
          <div className="figure">
            <span className="figure__label">Prepaid credit</span>
            <span className="figure__value">
              <a href="#prepaid">{formatUsd(credit.balanceCents)}</a>
            </span>
          </div>
        ) : null}
      </div>

      <section className="block mt-8" aria-labelledby="inv-h">
        <div className="block__head">
          <h2 id="inv-h">Invoice History</h2>
        </div>
        <div className="filters" role="navigation" aria-label="Filter invoices">
          <Link href={href("all", year)} aria-current={show === "all" ? "true" : undefined}>
            All
          </Link>
          <Link href={href("outstanding", year)} aria-current={show === "outstanding" ? "true" : undefined}>
            Outstanding
          </Link>
          <Link href={href("paid", year)} aria-current={show === "paid" ? "true" : undefined}>
            Paid
          </Link>
          {years.length > 1
            ? years.map((y) => (
                <Link key={y} href={href(show, year === y ? undefined : y)} aria-current={year === y ? "true" : undefined}>
                  {y}
                </Link>
              ))
            : null}
        </div>
        {list.length ? (
          <ul className="rows">
            {list.map((i) => (
              <li key={i.id} className="row">
                <div className="row__main">
                  <p className="row__title">
                    <Link href={`/portal/invoices/${i.id}`}>
                      {i.kind === "advance" ? "Advance payment request" : "Invoice"} {i.number}
                    </Link>
                  </p>
                  <p className="row__meta">
                    {i.periodStart || i.periodEnd ? `${formatPeriod(i.periodStart, i.periodEnd)} · ` : ""}Issued {formatDate(i.issueDate, "short")}
                    {i.dueDate && i.status === "issued" && i.balanceCents > 0 ? ` · Due ${formatDate(i.dueDate, "short")}` : ""}
                  </p>
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(i.totalCents)}</p>
                  {i.status === "issued" && i.balanceCents > 0 && i.balanceCents !== i.totalCents ? <p className="row__meta">{formatUsd(i.balanceCents)} remaining</p> : null}
                  <InvoiceStatus status={i.status} payment={i.payment} overdue={i.overdue} />
                </div>
                <div className="row__actions">
                  <a href={`/portal/files/invoice/${i.id}`} className="link">
                    Download PDF<span className="sr-only"> of invoice {i.number}</span>
                  </a>
                  {i.canPay && online ? (
                    <form action={payInvoice} className="inline-form">
                      <input type="hidden" name="invoiceId" value={i.id} />
                      <button type="submit" className="link-button">
                        Pay {formatUsd(i.balanceCents)}
                        <span className="sr-only"> on invoice {i.number}</span>
                      </button>
                    </form>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="block__note">{all.length ? "No invoices match." : "No invoices yet."}</p>
        )}
      </section>

      {pays.length ? (
        <section className="block" aria-labelledby="pay-h">
          <div className="block__head">
            <h2 id="pay-h">Payments and Receipts</h2>
            {years.length ? (
              <span className="row__meta">
                Annual summary:{" "}
                {years.map((y, n) => (
                  <span key={y}>
                    {n ? ", " : ""}
                    <a className="link" href={`/portal/files/summary/${y}`}>
                      {y}
                    </a>
                  </span>
                ))}
              </span>
            ) : null}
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
                    <a className="link row__meta" href={`/portal/files/receipt/${p.id}`}>
                      Receipt {p.receiptNumber}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hasCredit ? (
        <section className="block" id="prepaid" aria-labelledby="pre-h">
          <div className="block__head">
            <h2 id="pre-h">Prepaid Credit</h2>
            <span className="tabular">{formatUsd(credit.balanceCents)} available</span>
          </div>
          <div className="table-wrap" role="region" aria-labelledby="pre-h" tabIndex={0}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Description</th>
                  <th scope="col">Invoice</th>
                  <th scope="col" className="num">
                    Amount
                  </th>
                  <th scope="col" className="num">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...credit.history].reverse().map((h) => (
                  <tr key={h.id}>
                    <td className="nowrap">{formatDate(h.date, "short")}</td>
                    <td>{h.description}</td>
                    <td className="nowrap">{h.invoiceId && h.invoiceNumber ? <Link href={`/portal/invoices/${h.invoiceId}`}>{h.invoiceNumber}</Link> : ""}</td>
                    <td className="num">{formatUsd(h.amountCents, { sign: true })}</td>
                    <td className="num">{formatUsd(h.runningCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </>
  );
}
