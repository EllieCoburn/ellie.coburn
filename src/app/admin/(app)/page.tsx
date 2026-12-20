import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { overview } from "@/server/admin/queries";
import { formatUsd } from "@/server/core/money";
import { addDays, formatTime, todayLocal, toLocal } from "@/server/core/time";
import { Notices, type SP } from "@/components/portal/Notices";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverview({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const today = todayLocal();
  const o = await overview(getDb(), today);
  const tomorrow = addDays(today, 1);
  const groups = [
    { label: "Today", list: o.upcoming.filter((b) => toLocal(b.startsAt, b.timezone).date === today) },
    { label: "Tomorrow", list: o.upcoming.filter((b) => toLocal(b.startsAt, b.timezone).date === tomorrow) },
    { label: "Later This Week", list: o.upcoming.filter((b) => toLocal(b.startsAt, b.timezone).date > tomorrow) },
  ];
  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <h1>Overview</h1>
        <div className="page-head__actions">
          <Link href="/admin/calendar/new" className="btn btn--primary btn--small">
            Schedule Support
          </Link>
          <Link href="/admin/invoices/new" className="btn btn--secondary btn--small">
            Create Invoice
          </Link>
        </div>
      </div>
      <nav className="filters" aria-label="Quick actions" style={{ marginTop: -16 }}>
        <Link href="/admin/families/new" className="link">Add Family</Link>
        <Link href="/admin/payments?record=1" className="link">Record Payment</Link>
        <Link href="/admin/families?credit=1" className="link">Add Prepaid Credit</Link>
        <Link href="/admin/invoices/weekly" className="link">Weekly Billing Review</Link>
      </nav>

      <div className="figures mt-6">
        <Fig label="Completed, not yet billed" value={`${o.unbilledCount} ${o.unbilledCount === 1 ? "block" : "blocks"}`} sub={formatUsd(o.unbilledCents)} href="/admin/invoices/weekly" />
        <Fig label="Draft invoices" value={String(o.draftCount)} sub={formatUsd(o.draftCents)} href="/admin/invoices?status=draft" />
        <Fig label="Outstanding (receivable)" value={formatUsd(o.outstandingCents)} sub={`${o.outstandingCount} ${o.outstandingCount === 1 ? "invoice" : "invoices"}`} href="/admin/invoices?status=outstanding" />
        <Fig label="Overdue" value={formatUsd(o.overdueCents)} sub={`${o.overdueCount} ${o.overdueCount === 1 ? "invoice" : "invoices"}`} href="/admin/invoices?status=overdue" alert={o.overdueCount > 0} />
        <Fig label="Collected this month" value={formatUsd(o.collectedCents)} sub="Payments received, less refunds" href="/admin/payments" />
        <Fig label="Invoiced this month" value={formatUsd(o.invoicedCents)} sub="Service invoices issued" href="/admin/reports" />
        <Fig label="Unused prepaid credit" value={formatUsd(o.prepaidCents)} sub="Held for families" href="/admin/families" />
        {o.processingCents ? <Fig label="Bank payments processing" value={formatUsd(o.processingCents)} sub="Not yet collected" href="/admin/payments" /> : null}
      </div>

      {groups.map((g) =>
        g.list.length ? (
          <section key={g.label} className="block mt-8" aria-label={g.label}>
            <div className="block__head">
              <h2>{g.label}</h2>
              <Link href="/admin/calendar" className="link">
                Calendar
              </Link>
            </div>
            <ul className="rows">
              {g.list.map((b) => (
                <li key={b.id} className={`row tone-${b.tone ?? 0}`} style={{ borderLeft: "3px solid var(--tone)", paddingLeft: 12 }}>
                  <div className="row__main">
                    <p className="row__title" style={b.scheduleStatus === "cancelled" ? { textDecoration: "line-through" } : undefined}>
                      <Link href={`/admin/calendar/${b.id}`}>
                        {formatTime(b.startsAt, b.timezone)} – {formatTime(b.endsAt, b.timezone)} · {b.familyName}
                      </Link>
                    </p>
                    <p className="row__meta">
                      {g.label === "Later This Week" ? `${new Intl.DateTimeFormat("en-US", { timeZone: b.timezone, weekday: "long" }).format(b.startsAt)} · ` : ""}
                      {b.customServiceName || b.serviceName}
                    </p>
                  </div>
                  <div className="row__side row__meta">{b.scheduleStatus === "confirmed" ? "" : b.scheduleStatus[0].toUpperCase() + b.scheduleStatus.slice(1)}</div>
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
      {!o.upcoming.length ? <p className="block__note mt-8">Nothing is scheduled in the next seven days.</p> : null}
    </>
  );
}

function Fig({ label, value, sub, href, alert }: { label: string; value: string; sub?: string; href: string; alert?: boolean }) {
  return (
    <div className="figure">
      <span className="figure__label">{label}</span>
      <span className="figure__value" style={alert ? { color: "var(--error)" } : undefined}>
        <Link href={href}>{value}</Link>
      </span>
      {sub ? <span className="row__meta">{sub}</span> : null}
    </div>
  );
}
