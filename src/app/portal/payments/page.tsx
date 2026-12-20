import type { Metadata } from "next";
import Link from "next/link";
import { FamilyHead } from "@/components/portal/FamilyHead";
import { getDb } from "@/lib/db";
import { requireFamily } from "@/lib/auth/next";
import { listLedger, listPayments } from "@/lib/portal/billing";
import { formatCents } from "@/lib/portal/money";
import { formatDate, PAYMENT_METHOD, PAYMENT_STATUS } from "@/lib/portal/format";

export const metadata: Metadata = { title: "Payments | Ellie Coburn" };

const LEDGER: Record<string, string> = {
  credit_purchase: "Prepaid credit added",
  credit_applied: "Credit applied",
  refund: "Refund",
  adjustment: "Adjustment",
};

export default async function PortalPayments() {
  const family = await requireFamily();
  const db = await getDb();
  const [payments, ledger] = await Promise.all([listPayments(db, family.familyId), listLedger(db, family.familyId)]);

  return (
    <section className="wrap portal">
      <FamilyHead title="Payments" familyName={family.familyName} current="/portal/payments" />

      <div className="portal-section">
        <h2>Payment History</h2>
        {payments.length ? (
          <div className="table-scroll" role="region" aria-label="Payment history" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Invoice</th>
                  <th scope="col">Method</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>{formatDate(p.settled_at ?? p.created_at)}</td>
                    <td>
                      <Link href={`/portal/invoices/${p.invoice_id}`} className="link">{p.invoice_number}</Link>
                    </td>
                    <td>{p.method ? PAYMENT_METHOD[p.method] : "\u2014"}</td>
                    <td>
                      {PAYMENT_STATUS[p.status]}
                      {p.amount_refunded_cents > 0 && `, ${formatCents(p.amount_refunded_cents)} refunded`}
                    </td>
                    <td className="num">{formatCents(p.amount_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">No payments yet.</p>
        )}
      </div>

      {ledger.length > 0 && (
        <div className="portal-section">
          <h2>Prepaid Credit Activity</h2>
          <div className="table-scroll" role="region" aria-label="Prepaid credit activity" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Activity</th>
                  <th scope="col" className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((l) => (
                  <tr key={l.id}>
                    <td>{formatDate(l.created_at)}</td>
                    <td>
                      {LEDGER[l.kind]}
                      {l.kind === "adjustment" && l.memo ? `: ${l.memo}` : l.invoice_number ? `, invoice ${l.invoice_number}` : ""}
                    </td>
                    <td className="num">{l.amount_cents < 0 ? `\u2212${formatCents(-l.amount_cents)}` : formatCents(l.amount_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
