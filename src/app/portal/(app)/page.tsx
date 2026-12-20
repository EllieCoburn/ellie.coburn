import { stripeConfigured } from "@/server/billing/stripe";
import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { requirePortal } from "@/server/auth/session";
import { canSeeBilling, canSeeCalendar } from "@/server/auth/core";
import { familyCredit, familyInvoiceList, upcomingBlocks } from "@/server/portal/data";
import { todayLocal } from "@/server/core/time";
import { formatUsd } from "@/server/core/money";
import { formatDate } from "@/server/core/time";
import { whenText } from "@/components/portal/when";
import { InvoiceStatus } from "@/components/portal/Status";
import { publicContact } from "@/content/contact";
import { payInvoice } from "../actions";

export const metadata: Metadata = { title: "Overview" };

export default async function PortalOverview() {
  const ctx = await requirePortal();
  const db = getDb();
  const now = new Date();
  const today = todayLocal();
  const cal = canSeeCalendar(ctx.access);
  const bill = canSeeBilling(ctx.access);
  const [blocks, invoices, credit] = await Promise.all([
    cal ? upcomingBlocks(db, ctx.familyId, now, 6) : Promise.resolve([]),
    bill ? familyInvoiceList(db, ctx.familyId, today) : Promise.resolve([]),
    bill ? familyCredit(db, ctx.familyId) : Promise.resolve(null),
  ]);
  const [next, ...later] = blocks;
  const outstanding = invoices.filter((i) => i.status === "issued" && i.balanceCents > 0);
  const owed = outstanding.reduce((n, i) => n + i.balanceCents, 0);
  const showCredit = credit && (credit.balanceCents > 0 || credit.history.length > 0);
  const c = publicContact();
  const empty = !next && !outstanding.length && !showCredit;

  return (
    <>
      <div className="page-head">
        <h1>Welcome, {ctx.familyName} family.</h1>
      </div>

      {next ? (
        <section className="block" aria-labelledby="next-h">
          <h2 id="next-h" className="t-label muted" style={{ marginBottom: 8 }}>
            Next Support
          </h2>
          <NextBlock b={next} />
        </section>
      ) : null}

      {later.length ? (
        <section className="block" aria-labelledby="upcoming-h">
          <div className="block__head">
            <h2 id="upcoming-h">Upcoming Support</h2>
            <Link href="/portal/calendar" className="link">
              View Calendar
            </Link>
          </div>
          <ul className="rows">
            {later.map((b) => {
              const w = whenText(b.startsAt, b.endsAt, b.timezone);
              return (
                <li key={b.id} className="row">
                  <div className="row__main">
                    <p className="row__title">
                      <Link href={`/portal/calendar/${b.id}`}>{w.day}</Link>
                    </p>
                    <p className="row__meta">
                      {w.time} · {b.service}
                    </p>
                  </div>
                  <div className="row__side row__meta">{b.tentative ? "Tentative" : ""}</div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {outstanding.length ? (
        <section className="block" aria-labelledby="owed-h">
          <div className="block__head">
            <h2 id="owed-h">Outstanding Invoices</h2>
            <span className="tabular">{formatUsd(owed)} due</span>
          </div>
          <ul className="rows">
            {outstanding.map((i) => (
              <li key={i.id} className="row">
                <div className="row__main">
                  <p className="row__title">
                    <Link href={`/portal/invoices/${i.id}`}>Invoice {i.number}</Link>
                  </p>
                  <p className="row__meta">{i.dueDate ? `Due ${formatDate(i.dueDate)}` : `Issued ${formatDate(i.issueDate)}`}</p>
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(i.balanceCents)}</p>
                  <InvoiceStatus status={i.status} payment={i.payment} overdue={i.overdue} />
                </div>
                {i.canPay && stripeConfigured() ? (
                  <div className="row__actions">
                    <form action={payInvoice}>
                      <input type="hidden" name="invoiceId" value={i.id} />
                      <button type="submit" className="btn btn--primary btn--small">
                        Pay {formatUsd(i.balanceCents)}
                      </button>
                    </form>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {showCredit ? (
        <section className="block" aria-labelledby="credit-h">
          <div className="block__head">
            <h2 id="credit-h">Prepaid Credit</h2>
            <Link href="/portal/invoices#prepaid" className="link">
              View History
            </Link>
          </div>
          <p className="block__note" style={{ color: "var(--ink)" }}>
            <span className="t-card tabular">{formatUsd(credit!.balanceCents)}</span> <span className="muted">available</span>
          </p>
        </section>
      ) : null}

      {empty ? (
        <section className="block">
          <p className="t-lead-sm">Nothing is scheduled or due right now.</p>
          {c.emailHref ? (
            <p className="mt-6">
              To arrange support,{" "}
              <a href={c.emailHref} className="link">
                email Ellie
              </a>
              {c.smsHref ? (
                <>
                  {" "}
                  or{" "}
                  <a href={c.smsHref} className="link">
                    send a text
                  </a>
                </>
              ) : null}
              .
            </p>
          ) : null}
        </section>
      ) : null}
    </>
  );
}

function NextBlock({ b }: { b: Awaited<ReturnType<typeof upcomingBlocks>>[number] }) {
  const w = whenText(b.startsAt, b.endsAt, b.timezone);
  return (
    <div className="feature">
      <div>
        <p className="feature__when">{w.day}</p>
        <p>
          {w.time} <span className="muted">· {w.duration}</span>
        </p>
        <p className="mt-6">
          {b.service}
          {b.tentative ? <span className="muted"> · Tentative</span> : null}
        </p>
        {b.location ? <p className="muted">{b.location}</p> : null}
        {b.familyNotes ? <p className="pre mt-6">{b.familyNotes}</p> : null}
      </div>
      <div className="page-head__actions">
        <Link href={`/portal/calendar/${b.id}`} className="btn btn--secondary btn--small">
          View Details
        </Link>
      </div>
    </div>
  );
}
