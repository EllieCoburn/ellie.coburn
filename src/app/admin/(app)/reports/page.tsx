import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { familyOptions } from "@/server/admin/queries";
import { REPORTS, buildReport, isReport, type ReportName } from "@/server/admin/reports";
import { addDays, addMonths, formatDate, isValidDate, startOfMonth, todayLocal } from "@/server/core/time";
import { Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";

export const metadata: Metadata = { title: "Reports" };

const sum = (rows: (string | number | null)[][], col: number) => rows.reduce((n, r) => n + Math.round(Number(r[col] ?? 0) * 100), 0);
const usd = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default async function AdminReports({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const today = todayLocal();
  const yearStart = `${today.slice(0, 4)}-01-01`;
  const from = isValidDate(q.from) ? q.from : yearStart;
  const to = isValidDate(q.to) && q.to >= from ? q.to : today;
  const show: ReportName | null = isReport(q.show) ? q.show : null;
  const [payments, refunds, billed, fees, fams, shown] = await Promise.all([
    buildReport(db, "payments", from, to, today),
    buildReport(db, "refunds", from, to, today),
    buildReport(db, "billed", from, to, today),
    buildReport(db, "fees", from, to, today),
    familyOptions(db, true),
    show ? buildReport(db, show, from, to, today) : Promise.resolve(null),
  ]);
  const received = sum(payments.rows.filter((r) => r[3] === "succeeded" || r[3] === "disputed"), 4);
  const refunded = sum(refunds.rows, 6);
  const range = (f: string, t: string) => `/admin/reports?from=${f}&to=${t}${show ? `&show=${show}` : ""}`;
  const thisMonth = startOfMonth(today);
  const lastMonth = addMonths(thisMonth, -1);
  const lastYear = String(Number(today.slice(0, 4)) - 1);
  const qs = `from=${from}&to=${to}`;

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <h1>Reports</h1>
          <p className="muted">
            {formatDate(from)} – {formatDate(to)}
          </p>
        </div>
      </div>
      <nav className="filters" aria-label="Date ranges">
        <Link href={range(thisMonth, today)}>This month</Link>
        <Link href={range(lastMonth, addDays(thisMonth, -1))}>Last month</Link>
        <Link href={range(yearStart, today)}>This year</Link>
        <Link href={range(`${lastYear}-01-01`, `${lastYear}-12-31`)}>Last year</Link>
      </nav>
      <form method="get" action="/admin/reports" className="form-grid form-grid--3" style={{ alignItems: "end" }}>
        {show ? <input type="hidden" name="show" value={show} /> : null}
        <Text label="From" name="from" type="date" defaultValue={from} />
        <Text label="To" name="to" type="date" defaultValue={to} />
        <div>
          <button type="submit" className="btn btn--secondary btn--small">
            Show
          </button>
        </div>
      </form>

      <div className="figures mt-8">
        <div className="figure">
          <span className="figure__label">Received, less refunds</span>
          <span className="figure__value">{usd(received - refunded)}</span>
        </div>
        <div className="figure">
          <span className="figure__label">Services billed</span>
          <span className="figure__value">{usd(sum(billed.rows, 9))}</span>
          <span className="row__meta">By issue date</span>
        </div>
        <div className="figure">
          <span className="figure__label">Stripe fees</span>
          <span className="figure__value">{usd(sum(fees.rows, 4))}</span>
        </div>
      </div>
      <p className="hint mt-6" style={{ maxWidth: "40em" }}>
        Prepaid money is counted when it&rsquo;s received, and again as billed when it&rsquo;s applied to services, so the two figures answer different
        questions. These reports are records for you and your accountant, not tax advice.
      </p>

      <section className="block mt-8">
        <div className="block__head">
          <h2>Exports</h2>
        </div>
        <ul className="rows">
          {(Object.keys(REPORTS) as ReportName[]).map((k) => (
            <li key={k} className="row">
              <div className="row__main">
                <p className="row__title">{REPORTS[k]}</p>
                {k === "outstanding" || k === "overdue" || k === "prepaid" ? <p className="row__meta">As of today</p> : null}
              </div>
              <div className="row__actions">
                <Link href={`/admin/reports?${qs}&show=${k}#report`} className="link">
                  View<span className="sr-only"> {REPORTS[k]}</span>
                </Link>
                <a href={`/admin/files/report/${k}?${qs}`} className="link">
                  CSV<span className="sr-only"> of {REPORTS[k]}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {shown ? (
        <section className="block" id="report">
          <div className="block__head">
            <h2>{shown.title}</h2>
            <a href={`/admin/files/report/${show}?${qs}`} className="link">
              Download CSV
            </a>
          </div>
          {shown.rows.length ? (
            <div className="table-wrap" role="region" aria-label={shown.title} tabIndex={0}>
              <table className="table">
                <thead>
                  <tr>
                    {shown.header.map((h, i) => (
                      <th key={h} scope="col" className={i === shown.header.length - 1 ? "num" : undefined}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.rows.slice(0, 500).map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) => (
                        <td key={j} className={j === r.length - 1 ? "num" : undefined}>
                          {c ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="block__note">Nothing in these dates.</p>
          )}
        </section>
      ) : null}

      <section className="block">
        <div className="block__head">
          <h2>Family Payment Summary</h2>
        </div>
        <form method="get" action="/admin/files/statement" className="form-grid form-grid--4" style={{ alignItems: "end" }}>
          <div className="field">
            <label className="field__label" htmlFor="st-family">
              Family
            </label>
            <select id="st-family" name="family" className="field__input" required>
              <option value="">Choose a family</option>
              {fams.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <Text label="From" name="from" id="st-from" type="date" defaultValue={from} />
          <Text label="To" name="to" id="st-to" type="date" defaultValue={to} />
          <div>
            <button type="submit" className="btn btn--secondary btn--small">
              Download PDF
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
