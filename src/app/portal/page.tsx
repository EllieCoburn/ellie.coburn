import type { Metadata } from "next";
import Link from "next/link";
import { FamilyHead } from "@/components/portal/FamilyHead";
import { getDb } from "@/lib/db";
import { requireFamily } from "@/lib/auth/next";
import { amountDue, balances, listInvoices, serviceLabel } from "@/lib/portal/billing";
import { listSessions } from "@/lib/portal/records";
import { formatCents, formatHours } from "@/lib/portal/money";
import { formatDate, formatDateTime } from "@/lib/portal/format";

export const metadata: Metadata = { title: "Family Portal | Ellie Coburn" };

export default async function PortalOverview() {
  const family = await requireFamily();
  const db = await getDb();
  const [invoices, bal, upcoming] = await Promise.all([
    listInvoices(db, family.familyId),
    balances(db, family.familyId),
    listSessions(db, family.familyId, "upcoming"),
  ]);
  const open = invoices.filter((i) => i.status === "open");
  const due = open.reduce((sum, i) => sum + amountDue(i), 0);

  return (
    <section className="wrap portal">
      <FamilyHead title="Your Family Portal" familyName={family.familyName} current="/portal" />

      <div className="portal-section">
        <h2>Summary</h2>
        <dl className="figures">
          <div>
            <dt>Amount due</dt>
            <dd>{formatCents(due)}</dd>
          </div>
          <div>
            <dt>Prepaid balance</dt>
            <dd>{formatCents(Math.max(0, bal.total))}</dd>
          </div>
          <div>
            <dt>Upcoming sessions</dt>
            <dd>{upcoming.length}</dd>
          </div>
        </dl>
      </div>

      <div className="portal-columns">
        <div className="portal-section">
          <h2>Invoices Due</h2>
          {open.length ? (
            <div className="table-scroll" role="region" aria-label="Invoices due" tabIndex={0}>
              <table className="statement">
                <thead>
                  <tr>
                    <th scope="col">Invoice</th>
                    <th scope="col">Due</th>
                    <th scope="col" className="num">Amount due</th>
                  </tr>
                </thead>
                <tbody>
                  {open.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <Link href={`/portal/invoices/${i.id}`} className="link">{i.number}</Link>
                      </td>
                      <td>{i.due_on ? formatDate(i.due_on) : "On receipt"}</td>
                      <td className="num">{formatCents(amountDue(i))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">Nothing is due. Thank you.</p>
          )}
        </div>

        <div className="portal-section">
          <h2>Upcoming Sessions</h2>
          {upcoming.length ? (
            <ul className="session-list">
              {upcoming.slice(0, 6).map((s) => (
                <li key={s.id}>
                  <strong>{formatDateTime(s.starts_at)}</strong>
                  <br />
                  <span className="muted">
                    {serviceLabel(s.service_slug)}, {formatHours(s.duration_x100)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No sessions are scheduled.</p>
          )}
        </div>
      </div>
    </section>
  );
}
