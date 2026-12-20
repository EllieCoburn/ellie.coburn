import type { Metadata } from "next";
import Link from "next/link";
import { FamilyHead } from "@/components/portal/FamilyHead";
import { getDb } from "@/lib/db";
import { requireFamily } from "@/lib/auth/next";
import { amountDue, listInvoices } from "@/lib/portal/billing";
import { formatCents } from "@/lib/portal/money";
import { formatDate, INVOICE_KIND, INVOICE_STATUS } from "@/lib/portal/format";

export const metadata: Metadata = { title: "Invoices | Ellie Coburn" };

export default async function PortalInvoices() {
  const family = await requireFamily();
  const invoices = await listInvoices(await getDb(), family.familyId);

  return (
    <section className="wrap portal">
      <FamilyHead title="Invoices" familyName={family.familyName} current="/portal/invoices" />
      <div className="portal-section">
        {invoices.length ? (
          <div className="table-scroll" role="region" aria-label="Invoices" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Invoice</th>
                  <th scope="col">Issued</th>
                  <th scope="col">For</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">Total</th>
                  <th scope="col" className="num">Amount due</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <Link href={`/portal/invoices/${i.id}`} className="link">{i.number}</Link>
                    </td>
                    <td>{formatDate(i.issued_at)}</td>
                    <td>{INVOICE_KIND[i.kind]}</td>
                    <td>{INVOICE_STATUS[i.status]}</td>
                    <td className="num">{formatCents(i.total_cents)}</td>
                    <td className="num">{i.status === "open" ? formatCents(amountDue(i)) : "\u2014"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">You don&rsquo;t have any invoices yet.</p>
        )}
      </div>
    </section>
  );
}
