import type { InvoiceSnapshot } from "@/server/db/schema";
import { formatQuantity, formatUsd } from "@/server/core/money";
import { formatDate, formatPeriod } from "@/server/core/time";

/** The issued invoice exactly as it was issued (from its snapshot). */
/**
 * `live` is the invoice's current position (payments and refunds since it was issued).
 * Without it (draft previews), the amount due is the one on the issued document.
 */
export function InvoiceView({ s, live }: { s: InvoiceSnapshot; live?: { netPaidCents: number; dueCents: number } }) {
  const period = s.periodStart || s.periodEnd ? formatPeriod(s.periodStart, s.periodEnd) : null;
  return (
    <>
      <dl className="details">
        <div>
          <dt>Billed to</dt>
          <dd>{[s.billedTo.name, ...s.billedTo.lines].join("\n")}</dd>
        </div>
        <div>
          <dt>Issue date</dt>
          <dd>{formatDate(s.issueDate)}</dd>
        </div>
        {s.dueDate ? (
          <div>
            <dt>Due date</dt>
            <dd>{formatDate(s.dueDate)}</dd>
          </div>
        ) : null}
        {period ? (
          <div>
            <dt>Service period</dt>
            <dd>{period}</dd>
          </div>
        ) : null}
      </dl>
      <div className="table-wrap mt-8" role="region" aria-label="Invoice lines" tabIndex={0}>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Description</th>
              <th scope="col" className="num">
                Qty
              </th>
              <th scope="col" className="num">
                Rate
              </th>
              <th scope="col" className="num">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {s.lines.map((l, i) => (
              <tr key={i}>
                <td className="nowrap">{l.serviceDate ? formatDate(l.serviceDate, "day") : ""}</td>
                <td>
                  {l.description}
                  {l.detail ? <span className="table__sub">{l.detail}</span> : null}
                </td>
                <td className="num">{l.quantityMilli != null ? formatQuantity(l.quantityMilli) : ""}</td>
                <td className="num">{l.rateCents != null ? `${formatUsd(l.rateCents)}${l.unitLabel === "hour" ? "/hr" : ""}` : ""}</td>
                <td className="num">{formatUsd(l.amountCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatUsd(s.subtotalCents)}</dd>
        </div>
        {s.discountCents ? (
          <div>
            <dt>Discounts</dt>
            <dd>{formatUsd(-s.discountCents)}</dd>
          </div>
        ) : null}
        <div>
          <dt>Total</dt>
          <dd>{formatUsd(s.totalCents)}</dd>
        </div>
        {s.creditAppliedCents ? (
          <div>
            <dt>Prepaid credit applied</dt>
            <dd>{formatUsd(-s.creditAppliedCents)}</dd>
          </div>
        ) : null}
        {live && live.netPaidCents > 0 ? (
          <div>
            <dt>Paid</dt>
            <dd>{formatUsd(-live.netPaidCents)}</dd>
          </div>
        ) : null}
        <div className="totals__due">
          <dt>Amount due</dt>
          <dd>{formatUsd(live ? live.dueCents : s.amountDueCents)}</dd>
        </div>
      </dl>
      {s.message ? <p className="pre mt-8" style={{ maxWidth: "40em" }}>{s.message}</p> : null}
    </>
  );
}
