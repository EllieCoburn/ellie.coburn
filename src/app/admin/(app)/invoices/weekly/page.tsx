import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { activeServices, blocksBetween, familyOptions, invoiceRows } from "@/server/admin/queries";
import { unbilledBlocks } from "@/server/billing/blocks";
import { formatUsd } from "@/server/core/money";
import { addDays, formatDate, formatDayShort, formatTime, isValidDate, localDayRange, startOfWeek, todayLocal } from "@/server/core/time";
import { UnbilledList } from "@/components/admin/UnbilledList";
import { Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";
import { createWeeklyDrafts, issueDrafts } from "../../../actions";

export const metadata: Metadata = { title: "Weekly Billing" };

/**
 * The Friday review, in three steps: mark finished support complete, turn completed
 * support into one draft per family, then issue (and optionally email) the drafts.
 * Nothing is issued or sent without a deliberate press.
 */
export default async function WeeklyBilling({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const today = todayLocal();
  const from = isValidDate(q.from) ? q.from : startOfWeek(today);
  const to = isValidDate(q.to) && q.to >= from ? q.to : addDays(from, 6);
  const range = localDayRange(from, to);
  const [scheduled, unbilled, drafts, svcs, fams] = await Promise.all([
    blocksBetween(db, range.start, range.end),
    unbilledBlocks(db, { from: range.start, to: range.end }),
    invoiceRows(db, today, { status: "draft" }),
    activeServices(db),
    familyOptions(db, true),
  ]);
  const now = new Date().getTime();
  const toComplete = scheduled.filter((b) => (b.scheduleStatus === "confirmed" || b.scheduleStatus === "tentative") && b.endsAt.getTime() <= now);
  const svc = new Map(svcs.map((s) => [s.id, s.name]));
  const fam = new Map(fams.map((f) => [f.id, f.name]));
  const back = `/admin/invoices/weekly?from=${from}&to=${to}`;

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <Link href="/admin/invoices" className="crumb link">
            Invoices
          </Link>
          <h1>Weekly Billing</h1>
          <p className="muted">
            {formatDate(from)} – {formatDate(to)}
          </p>
        </div>
      </div>
      <form method="get" action="/admin/invoices/weekly" className="form-grid form-grid--3" style={{ alignItems: "end" }}>
        <Text label="From" name="from" type="date" defaultValue={from} />
        <Text label="To" name="to" type="date" defaultValue={to} />
        <div>
          <button type="submit" className="btn btn--secondary btn--small">
            Show
          </button>
        </div>
      </form>

      <section className="block mt-8">
        <div className="block__head">
          <h2>Mark Support Complete</h2>
        </div>
        {toComplete.length ? (
          <ul className="rows">
            {toComplete.map((b) => (
              <li key={b.id} className="row">
                <div className="row__main">
                  <p className="row__title">
                    <Link href={`/admin/calendar/${b.id}`}>
                      {b.familyName} · {formatDayShort(b.startsAt, b.timezone)}, {formatTime(b.startsAt, b.timezone)} – {formatTime(b.endsAt, b.timezone)}
                    </Link>
                  </p>
                  <p className="row__meta">{b.customServiceName || b.serviceName}</p>
                </div>
                <div className="row__side row__meta">Not yet complete</div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="block__note">Everything that has finished is marked complete.</p>
        )}
      </section>

      <section className="block">
        <div className="block__head">
          <h2>Create Drafts</h2>
        </div>
        {unbilled.length ? (
          <form action={createWeeklyDrafts} className="form">
            <input type="hidden" name="from" value={from} />
            <input type="hidden" name="to" value={to} />
            <UnbilledList showFamily items={unbilled.map((u) => ({ ...u, familyName: fam.get(u.block.familyId), serviceName: u.block.serviceId ? svc.get(u.block.serviceId) : undefined }))} />
            <div className="form-actions">
              <button type="submit" className="btn btn--primary">
                Create One Draft per Family
              </button>
            </div>
          </form>
        ) : (
          <p className="block__note">No completed support is waiting to be billed in these dates.</p>
        )}
      </section>

      <section className="block">
        <div className="block__head">
          <h2>Review and Issue</h2>
        </div>
        {drafts.length ? (
          <form action={issueDrafts} className="form">
            <input type="hidden" name="back" value={back} />
            <ul className="rows">
              {drafts.map((i) => (
                <li key={i.id} className="row">
                  <label className="row__main" style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer" }}>
                    <input type="checkbox" name="invoiceIds" value={i.id} className="row__check" />
                    <span>
                      <span className="row__title" style={{ display: "block" }}>
                        {i.familyName}
                      </span>
                      <span className="row__meta">{i.periodStart ? `${formatDate(i.periodStart, "short")} – ${formatDate(i.periodEnd ?? i.periodStart, "short")}` : "No period"}</span>
                    </span>
                  </label>
                  <div className="row__side">
                    <p className="tabular">{formatUsd(i.totalCents)}</p>
                    <Link href={`/admin/invoices/${i.id}`} className="link row__meta">
                      Review<span className="sr-only"> draft for {i.familyName}</span>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
            <label className="check">
              <input type="checkbox" name="send" />
              <span>Email each invoice to the family as it is issued</span>
            </label>
            <div className="form-actions">
              <button type="submit" className="btn btn--primary">
                Issue Selected
              </button>
            </div>
          </form>
        ) : (
          <p className="block__note">No drafts are waiting.</p>
        )}
      </section>
    </>
  );
}
