import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/server/db";
import { activeServices, blocksBetween, familyDetail, invoiceRows, paymentRows } from "@/server/admin/queries";
import { ledgerHistory } from "@/server/billing/ledger";
import { isUuid } from "@/server/portal/data";
import { formatUsd } from "@/server/core/money";
import { addDays, formatDate, formatDayShort, formatTime, localDayRange, todayLocal } from "@/server/core/time";
import { METHOD_LABEL } from "@/server/billing/documents";
import { FamilyFields } from "@/components/admin/FamilyForm";
import { Area, Check, Select, Text, dollars } from "@/components/admin/fields";
import { InvoiceStatus, ScheduleStatus } from "@/components/portal/Status";
import { Notices, type SP } from "@/components/portal/Notices";
import { PaymentForm } from "@/components/admin/PaymentForm";
import { addCredit, inviteMember, reverseCredit, revokeMember, saveFamilyNotes, saveFamilyRate, saveMember, setFamilyArchived, updateFamily } from "../../../actions";

export const metadata: Metadata = { title: "Family" };

const TABS = [
  ["overview", "Overview"],
  ["calendar", "Calendar"],
  ["rates", "Services and Rates"],
  ["invoices", "Invoices"],
  ["payments", "Payments and Credit"],
  ["notes", "Private Notes"],
  ["access", "Account Access"],
] as const;

const ACCESS_LABEL = { full: "Calendar and billing", calendar: "Calendar only", billing: "Billing only", none: "No portal access" } as const;

export default async function FamilyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const { id } = await params;
  const q = await searchParams;
  if (!isUuid(id)) notFound();
  const db = getDb();
  const d = await familyDetail(db, id);
  if (!d) notFound();
  const f = d.family;
  const tab = TABS.some(([k]) => k === q.tab) ? q.tab! : "overview";
  const today = todayLocal();
  const base = `/admin/families/${id}`;

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <Link href="/admin/families" className="crumb link">
            Families
          </Link>
          <h1>
            {f.displayName}
            {f.archivedAt ? <span className="muted"> (archived)</span> : null}
          </h1>
        </div>
        <div className="page-head__actions">
          <Link href={`/admin/calendar/new?family=${id}`} className="btn btn--secondary btn--small">
            Schedule Support
          </Link>
          <Link href={`/admin/invoices/new?family=${id}`} className="btn btn--secondary btn--small">
            Create Invoice
          </Link>
        </div>
      </div>
      <nav className="tabs" aria-label="Family sections">
        {TABS.map(([k, label]) => (
          <Link key={k} href={`${base}?tab=${k}`} aria-current={tab === k ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>

      {tab === "overview" ? <OverviewTab id={id} d={d} today={today} /> : null}
      {tab === "calendar" ? <CalendarTab id={id} today={today} /> : null}
      {tab === "rates" ? <RatesTab id={id} rates={d.rates} /> : null}
      {tab === "invoices" ? <InvoicesTab id={id} today={today} /> : null}
      {tab === "payments" ? <PaymentsTab id={id} credit={d.creditCents} today={today} /> : null}
      {tab === "notes" ? (
        <form action={saveFamilyNotes} className="form">
          <input type="hidden" name="familyId" value={id} />
          <Area label="Private notes" name="privateNotes" rows={12} defaultValue={f.privateNotes ?? ""} hint="Only you see these. They never appear in the portal, on invoices, in calendar files or in emails." />
          <div className="form-actions">
            <button type="submit" className="btn btn--primary">
              Save Notes
            </button>
          </div>
        </form>
      ) : null}
      {tab === "access" ? <AccessTab id={id} members={d.members} archived={Boolean(f.archivedAt)} /> : null}
    </>
  );
}

async function OverviewTab({ id, d, today }: { id: string; d: NonNullable<Awaited<ReturnType<typeof familyDetail>>>; today: string }) {
  const db = getDb();
  const invs = await invoiceRows(db, today, { familyId: id });
  const owed = invs.filter((i) => i.status === "issued").reduce((n, i) => n + Math.max(0, i.balanceCents - i.money.processingCents), 0);
  const primary = d.members.find((m) => m.isPrimary) ?? d.members[0];
  const f = d.family;
  return (
    <>
      <div className="figures">
        <div className="figure">
          <span className="figure__label">Outstanding balance</span>
          <span className="figure__value">{formatUsd(owed)}</span>
        </div>
        <div className="figure">
          <span className="figure__label">Prepaid credit</span>
          <span className="figure__value">{formatUsd(d.creditCents)}</span>
        </div>
        <div className="figure">
          <span className="figure__label">Primary contact</span>
          <span>{primary ? primary.name : "None"}</span>
          {primary?.email ? <span className="row__meta">{primary.email}</span> : null}
          {primary?.phone ? <span className="row__meta">{primary.phone}</span> : null}
        </div>
      </div>
      <form action={updateFamily} className="form mt-8">
        <input type="hidden" name="familyId" value={id} />
        <FamilyFields f={f} />
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            Save
          </button>
        </div>
      </form>
      <form action={setFamilyArchived} className="mt-8">
        <input type="hidden" name="familyId" value={id} />
        <input type="hidden" name="archive" value={f.archivedAt ? "0" : "1"} />
        <button type="submit" className={f.archivedAt ? "btn btn--secondary" : "btn btn--danger"}>
          {f.archivedAt ? "Restore Family" : "Archive Family"}
        </button>
        <p className="hint mt-6">{f.archivedAt ? "Restoring lets invited adults sign in again." : "Archiving keeps every record and pauses portal access. You can restore it at any time."}</p>
      </form>
    </>
  );
}

async function CalendarTab({ id, today }: { id: string; today: string }) {
  const range = localDayRange(addDays(today, -120), addDays(today, 180));
  const blocks = await blocksBetween(getDb(), range.start, range.end, { familyId: id });
  const now = new Date().getTime();
  const upcoming = blocks.filter((b) => b.endsAt.getTime() >= now);
  const past = blocks.filter((b) => b.endsAt.getTime() < now).reverse();
  const list = (items: typeof blocks) => (
    <ul className="rows">
      {items.map((b) => (
        <li key={b.id} className="row">
          <div className="row__main">
            <p className="row__title">
              <Link href={`/admin/calendar/${b.id}`}>
                {formatDayShort(b.startsAt, b.timezone)}, {formatTime(b.startsAt, b.timezone)} – {formatTime(b.endsAt, b.timezone)}
              </Link>
            </p>
            <p className="row__meta">{b.customServiceName || b.serviceName}</p>
          </div>
          <div className="row__side">
            <ScheduleStatus status={b.scheduleStatus} />
            {b.scheduleStatus === "completed" ? <p className="row__meta">{b.billingStatus === "invoiced" ? "Invoiced" : b.billingStatus === "ready" ? "Ready to bill" : b.billingStatus === "non_billable" ? "Not billable" : "Held"}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <section className="block">
        <div className="block__head">
          <h2>Upcoming</h2>
          <Link href={`/admin/calendar/new?family=${id}`} className="link">
            Schedule Support
          </Link>
        </div>
        {upcoming.length ? list(upcoming) : <p className="block__note">Nothing scheduled.</p>}
      </section>
      <section className="block">
        <div className="block__head">
          <h2>History</h2>
        </div>
        {past.length ? list(past) : <p className="block__note">No past support.</p>}
      </section>
    </>
  );
}

async function RatesTab({ id, rates }: { id: string; rates: { serviceId: string; rateCents: number; note: string | null }[] }) {
  const svcs = await activeServices(getDb());
  return (
    <>
      <p className="muted" style={{ maxWidth: "40em" }}>
        A family rate replaces the service&rsquo;s standard rate for this family. A support block can override it again, and so can an invoice line. Leave a
        rate blank to use the standard rate.
      </p>
      <ul className="rows mt-6">
        {svcs.map((s) => {
          const r = rates.find((x) => x.serviceId === s.id);
          return (
            <li key={s.id} className="row" style={{ gridTemplateColumns: "1fr" }}>
              <form action={saveFamilyRate} className="form-grid form-grid--4" style={{ alignItems: "end" }}>
                <input type="hidden" name="familyId" value={id} />
                <input type="hidden" name="serviceId" value={s.id} />
                <div>
                  <p className="row__title">{s.name}</p>
                  <p className="row__meta">
                    Standard {formatUsd(s.defaultRateCents)}
                    {s.unit === "hour" ? "/hour" : ` per ${s.unit}`}
                  </p>
                </div>
                <Text label="Family rate ($)" name="rate" id={`rate-${s.id}`} inputMode="decimal" defaultValue={dollars(r?.rateCents)} />
                <Text label="Note" name="note" id={`note-${s.id}`} defaultValue={r?.note ?? ""} />
                <div>
                  <button type="submit" className="btn btn--secondary btn--small">
                    Save<span className="sr-only"> {s.name} rate</span>
                  </button>
                </div>
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}

async function InvoicesTab({ id, today }: { id: string; today: string }) {
  const rows = await invoiceRows(getDb(), today, { familyId: id });
  return rows.length ? (
    <ul className="rows">
      {rows.map((i) => (
        <li key={i.id} className="row">
          <div className="row__main">
            <p className="row__title">
              <Link href={`/admin/invoices/${i.id}`}>{i.number ?? "Draft"}</Link>
            </p>
            <p className="row__meta">{i.issueDate ? `Issued ${formatDate(i.issueDate, "short")}` : "Not issued"}</p>
          </div>
          <div className="row__side">
            <p className="tabular">{formatUsd(i.totalCents)}</p>
            <InvoiceStatus status={i.status} payment={i.payment} overdue={i.overdue} />
          </div>
        </li>
      ))}
    </ul>
  ) : (
    <p className="block__note">No invoices yet.</p>
  );
}

async function PaymentsTab({ id, credit, today }: { id: string; credit: number; today: string }) {
  const db = getDb();
  const [pays, history, invs] = await Promise.all([paymentRows(db, { familyId: id }), ledgerHistory(db, id), invoiceRows(db, today, { familyId: id })]);
  const open = invs.filter((i) => i.status === "issued" && i.balanceCents - i.money.processingCents > 0);
  const reversed = new Set(history.map((h) => h.reversesEntryId).filter(Boolean));
  return (
    <>
      <div className="figures">
        <div className="figure">
          <span className="figure__label">Prepaid credit available</span>
          <span className="figure__value">{formatUsd(credit)}</span>
        </div>
      </div>

      <section className="block mt-8">
        <div className="block__head">
          <h2>Credit History</h2>
        </div>
        {history.length ? (
          <div className="table-wrap" role="region" aria-label="Credit history" tabIndex={0}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Description</th>
                  <th scope="col" className="num">
                    Amount
                  </th>
                  <th scope="col" className="num">
                    Balance
                  </th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...history].reverse().map((h) => (
                  <tr key={h.id}>
                    <td className="nowrap">{formatDate(h.effectiveDate, "short")}</td>
                    <td>{h.description}</td>
                    <td className="num">{formatUsd(h.amountCents, { sign: true })}</td>
                    <td className="num">{formatUsd(h.runningCents)}</td>
                    <td>
                      {!h.reversesEntryId && !reversed.has(h.id) && (h.entryType === "adjustment" || h.entryType === "opening" || h.entryType === "applied") ? (
                        <details>
                          <summary className="link-button">Reverse</summary>
                          <form action={reverseCredit} className="form" style={{ minWidth: 220, marginTop: 8 }}>
                            <input type="hidden" name="familyId" value={id} />
                            <input type="hidden" name="entryId" value={h.id} />
                            <Text label="Reason (the family sees this)" name="reason" id={`reason-${h.id}`} required />
                            <button type="submit" className="btn btn--secondary btn--small">
                              Reverse Entry
                            </button>
                          </form>
                        </details>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="block__note">No prepaid credit yet.</p>
        )}
      </section>

      <details className="panel mt-8">
        <summary>Record a Payment</summary>
        <div className="panel__body">
          <PaymentForm familyId={id} invoices={open.map((i) => ({ id: i.id, label: `${i.number} · ${formatUsd(i.balanceCents - i.money.processingCents)} due` }))} back={`/admin/families/${id}?tab=payments`} />
        </div>
      </details>
      <details className="panel">
        <summary>Add or Adjust Prepaid Credit</summary>
        <div className="panel__body">
          <p className="hint" style={{ marginBottom: 16 }}>
            For money received, use Record a Payment with no invoice: it becomes prepaid credit with a receipt. Use this for an opening balance carried over
            from before the portal, or a correction.
          </p>
          <form action={addCredit} className="form">
            <input type="hidden" name="familyId" value={id} />
            <div className="form-grid form-grid--4">
              <Select
                label="Type"
                name="type"
                options={[
                  { value: "adjustment", label: "Adjustment" },
                  { value: "opening", label: "Opening balance" },
                ]}
              />
              <Select
                label="Direction"
                name="direction"
                options={[
                  { value: "add", label: "Add credit" },
                  { value: "remove", label: "Remove credit" },
                ]}
              />
              <Text label="Amount ($)" name="amount" inputMode="decimal" required />
              <Text label="Date" name="effectiveDate" type="date" defaultValue={today} />
            </div>
            <Text label="Explanation (the family sees this)" name="description" required />
            <Check label="Email the family about this change" name="notify" />
            <div className="form-actions">
              <button type="submit" className="btn btn--primary">
                Save
              </button>
            </div>
          </form>
        </div>
      </details>

      <section className="block mt-8">
        <div className="block__head">
          <h2>Payments</h2>
        </div>
        {pays.length ? (
          <ul className="rows">
            {pays.map((p) => (
              <li key={p.id} className="row">
                <div className="row__main">
                  <p className="row__title">
                    <Link href={`/admin/payments/${p.id}`}>
                      {formatDate(p.receivedOn)} · {METHOD_LABEL[p.method]}
                    </Link>
                  </p>
                  <p className="row__meta">
                    {p.receiptNumber ?? ""}
                    {p.reference ? ` · ${p.reference}` : ""}
                  </p>
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(p.amountCents)}</p>
                  <p className="row__meta">{p.status === "succeeded" ? (p.disputed ? "Disputed" : "Received") : p.status[0].toUpperCase() + p.status.slice(1)}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="block__note">No payments yet.</p>
        )}
      </section>
    </>
  );
}

function AccessTab({ id, members, archived }: { id: string; members: NonNullable<Awaited<ReturnType<typeof familyDetail>>>["members"]; archived: boolean }) {
  const accessOptions = Object.entries(ACCESS_LABEL).map(([value, label]) => ({ value, label }));
  return (
    <>
      <p className="muted" style={{ maxWidth: "40em" }}>
        Each adult signs in with their own email address. Calendar-only adults see the schedule; billing-only adults see invoices and payments.
      </p>
      <ul className="rows mt-6">
        {members.map((m) => (
          <li key={m.id} className="row" style={{ gridTemplateColumns: "1fr" }}>
            <div className="row__main" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
              <div>
                <p className="row__title">
                  {m.name}
                  {m.isPrimary ? <span className="muted"> · Primary</span> : null}
                </p>
                <p className="row__meta">
                  {m.revokedAt ? "Access revoked" : ACCESS_LABEL[m.access]} · {m.userId && m.acceptedAt ? `Joined ${formatDate(m.acceptedAt.toISOString().slice(0, 10), "short")}` : m.email ? "Not yet joined" : "No email address"}
                </p>
              </div>
              <div className="page-head__actions">
                {!archived && m.email && m.access !== "none" ? (
                  <form action={inviteMember}>
                    <input type="hidden" name="familyId" value={id} />
                    <input type="hidden" name="memberId" value={m.id} />
                    <button type="submit" className="btn btn--secondary btn--small">
                      {m.userId && !m.revokedAt ? "Resend Invitation" : m.revokedAt ? "Restore and Invite" : "Send Invitation"}
                    </button>
                  </form>
                ) : null}
                {!m.revokedAt && m.access !== "none" ? (
                  <form action={revokeMember}>
                    <input type="hidden" name="familyId" value={id} />
                    <input type="hidden" name="memberId" value={m.id} />
                    <button type="submit" className="btn btn--danger btn--small">
                      Revoke Access
                    </button>
                  </form>
                ) : null}
              </div>
            </div>
            <details className="mt-6">
              <summary className="link-button">Edit {m.name}</summary>
              <MemberForm id={id} m={m} accessOptions={accessOptions} />
            </details>
          </li>
        ))}
      </ul>
      <details className="panel mt-8">
        <summary>Add an Adult</summary>
        <div className="panel__body">
          <MemberForm id={id} accessOptions={accessOptions} />
        </div>
      </details>
    </>
  );
}

function MemberForm({ id, m, accessOptions }: { id: string; m?: NonNullable<Awaited<ReturnType<typeof familyDetail>>>["members"][number]; accessOptions: { value: string; label: string }[] }) {
  const k = m?.id ?? "new";
  return (
    <form action={saveMember} className="form mt-6">
      <input type="hidden" name="familyId" value={id} />
      {m ? <input type="hidden" name="memberId" value={m.id} /> : null}
      <div className="form-grid form-grid--4">
        <Text label="Name" name="name" id={`name-${k}`} required defaultValue={m?.name} autoComplete="off" />
        <Text label="Email" name="email" id={`email-${k}`} type="email" defaultValue={m?.email ?? ""} autoComplete="off" />
        <Text label="Phone" name="phone" id={`phone-${k}`} type="tel" defaultValue={m?.phone ?? ""} autoComplete="off" />
        <Select label="Portal access" name="access" id={`access-${k}`} defaultValue={m?.access ?? "full"} options={accessOptions} />
      </div>
      <Check label="Primary contact (named on invoices)" name="isPrimary" id={`primary-${k}`} defaultChecked={m?.isPrimary ?? false} />
      <div className="form-actions">
        <button type="submit" className="btn btn--primary btn--small">
          Save
        </button>
      </div>
    </form>
  );
}
