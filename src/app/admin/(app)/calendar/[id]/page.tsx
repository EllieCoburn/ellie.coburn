import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/server/db";
import { activeServices, blockDetail } from "@/server/admin/queries";
import { rateForBlock, serviceName } from "@/server/billing/blocks";
import { formatUsd } from "@/server/core/money";
import { formatDayLong, formatDuration, formatTime, minutesBetween, toLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { BlockFields } from "@/components/admin/BlockFields";
import { Check, Select, Text } from "@/components/admin/fields";
import { ScheduleStatus } from "@/components/portal/Status";
import { Notices, type SP } from "@/components/portal/Notices";
import { cancelBlock, completeBlock, saveSegments, setBlockBilling, updateBlock } from "../../../actions";

export const metadata: Metadata = { title: "Support" };

const KINDS = [
  { value: "active", label: "Active care" },
  { value: "rest", label: "Rest (overnight)" },
  { value: "sibling", label: "Additional child" },
  { value: "extended", label: "Extended time" },
  { value: "break", label: "Break (unpaid)" },
  { value: "custom", label: "Other timed" },
  { value: "flat_fee", label: "Flat fee" },
  { value: "cancellation", label: "Cancellation fee" },
  { value: "discount", label: "Discount" },
];
const SOURCE = { appointment: "this support's own rate", family: "the family's rate", service: "the standard rate", invoice: "the invoice", none: "no rate set" } as const;
const BILLING = { not_ready: "Held back from billing", ready: "Ready to bill", invoiced: "Invoiced", non_billable: "Not billable" } as const;

export default async function BlockPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const { id } = await params;
  const q = await searchParams;
  if (!isUuid(id)) notFound();
  const db = getDb();
  const d = await blockDetail(db, id);
  if (!d) notFound();
  const b = d.block;
  const [svcs, rate, name] = await Promise.all([activeServices(db), rateForBlock(db, b), serviceName(db, b)]);
  const tz = b.timezone;
  const s = toLocal(b.startsAt, tz), e = toLocal(b.endsAt, tz);
  const as = toLocal(b.actualStartsAt ?? b.startsAt, tz), ae = toLocal(b.actualEndsAt ?? b.endsAt, tz);
  const live = d.invoiceLines.filter((l) => l.status !== "void");
  const invoiced = live.length > 0;
  const open = b.scheduleStatus === "confirmed" || b.scheduleStatus === "tentative";
  const started = b.startsAt.getTime() <= new Date().getTime();
  const series = Boolean(b.seriesId);
  const dt = (x: Date | null) => (x ? `${toLocal(x, tz).date}T${toLocal(x, tz).time}` : "");
  const rows = [...d.segments.map((g) => ({ ...g, blank: false })), ...Array.from({ length: 2 }, (_, i) => ({ id: `new-${i}`, blank: true }) as const)];
  const segTotal = d.segments.reduce((n, g) => n + (g.billable ? g.amountCents : 0), 0);
  const scope = (key: string) =>
    series ? (
    <Select
      label="Apply to"
      name="scope"
      id={`scope-${key}`}
      options={[
        { value: "this", label: "This support only" },
        { value: "future", label: "This and following in the series" },
        { value: "all", label: "Every support in the series" },
      ]}
    />
    ) : null;

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <Link href={`/admin/calendar?view=day&date=${s.date}`} className="crumb link">
            Calendar
          </Link>
          <h1>{name}</h1>
          <p className="muted">
            <Link href={`/admin/families/${d.family.id}`} className="link">
              {d.family.name}
            </Link>{" "}
            · {formatDayLong(b.startsAt, tz)}, {formatTime(b.startsAt, tz)} – {formatTime(b.endsAt, tz)}
            {s.date !== e.date ? " (overnight)" : ""}
          </p>
        </div>
        <div className="row__side">
          <ScheduleStatus status={b.scheduleStatus} />
          {b.scheduleStatus === "completed" ? <p className="row__meta">{BILLING[b.billingStatus]}</p> : null}
        </div>
      </div>

      <dl className="details">
        <div>
          <dt>{b.scheduleStatus === "completed" ? "Current rate" : "Rate"}</dt>
          <dd>
            {b.flatFeeCents != null ? `Flat fee ${formatUsd(b.flatFeeCents)}` : `${formatUsd(rate.rateCents)}${rate.unit === "hour" ? "/hour" : ` per ${rate.unit}`}, from ${SOURCE[rate.source]}`}
          </dd>
        </div>
        {b.actualStartsAt && b.actualEndsAt ? (
          <div>
            <dt>Actual time</dt>
            <dd>
              {formatTime(b.actualStartsAt, tz)} – {formatTime(b.actualEndsAt, tz)} ({formatDuration(minutesBetween(b.actualStartsAt, b.actualEndsAt))})
            </dd>
          </div>
        ) : null}
        {b.location ? (
          <div>
            <dt>Location</dt>
            <dd>{b.location}</dd>
          </div>
        ) : null}
        {b.familyNotes ? (
          <div>
            <dt>Note for the family</dt>
            <dd>{b.familyNotes}</dd>
          </div>
        ) : null}
        {b.privateNotes ? (
          <div>
            <dt>Private note</dt>
            <dd>{b.privateNotes}</dd>
          </div>
        ) : null}
        {d.invoiceLines.length ? (
          <div>
            <dt>Invoices</dt>
            <dd>
              {d.invoiceLines
                .filter((l, i, all) => all.findIndex((x) => x.invoiceId === l.invoiceId) === i)
                .map((l, i) => (
                  <span key={l.invoiceId}>
                    {i ? ", " : ""}
                    <Link href={`/admin/invoices/${l.invoiceId}`} className="link">
                      {l.number ?? "Draft"}
                    </Link>
                    {l.status === "void" ? " (void)" : ""}
                  </span>
                ))}
            </dd>
          </div>
        ) : null}
      </dl>

      {open ? (
        <section className="block mt-8">
          <div className="block__head">
            <h2>Mark Complete</h2>
          </div>
          {!started ? (
            <p className="block__note">You can mark this complete once it has started.</p>
          ) : (
          <form action={completeBlock} className="form">
            <input type="hidden" name="blockId" value={id} />
            <div className="form-grid form-grid--3">
              <Text label="Date" name="actualDate" type="date" defaultValue={as.date} required />
              <Text label="Actual start" name="actualStart" type="time" defaultValue={as.time} required />
              <Text label="Actual end" name="actualEnd" type="time" defaultValue={ae.time} required />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn--primary">
                Mark Complete
              </button>
            </div>
          </form>
          )}
        </section>
      ) : null}

      {b.scheduleStatus === "completed" ? (
        <section className="block mt-8">
          <div className="block__head">
            <h2>Billing</h2>
            <p className="tabular">{formatUsd(segTotal)}</p>
          </div>
          {invoiced ? (
            <p className="block__note">This support is on an invoice. Void or replace that invoice to change its billing.</p>
          ) : (
            <>
              <p className="muted" style={{ maxWidth: "40em" }}>
                Each line becomes an invoice line. Timed lines are billed by the minute at their hourly rate; breaks are unpaid. Split an overnight into
                active and rest time, or add an additional-child rate.
              </p>
              <form action={saveSegments} className="form mt-6">
                <input type="hidden" name="blockId" value={id} />
                <input type="hidden" name="count" value={rows.length} />
                <ol className="bill-segs">
                  {rows.map((g, i) => (
                    <li key={g.id} className="bill-seg">
                      <fieldset className="fieldset">
                        <legend>{g.blank ? `New line ${i - d.segments.length + 1}` : `Line ${i + 1}`}</legend>
                        <div className="form-grid form-grid--4">
                          <Select label="Kind" name={`kind_${i}`} defaultValue={g.blank ? "" : g.kind} options={[...(g.blank ? [{ value: "", label: "Choose to add" }] : []), ...KINDS]} />
                          <Text label="Description" name={`desc_${i}`} className="span-2" defaultValue={g.blank ? "" : g.description} autoComplete="off" />
                          <Check label="Billable" name={`billable_${i}`} defaultChecked={g.blank ? true : g.billable} />
                          <Text label="Start" name={`start_${i}`} type="datetime-local" defaultValue={g.blank ? "" : dt(g.startsAt)} />
                          <Text label="End" name={`end_${i}`} type="datetime-local" defaultValue={g.blank ? "" : dt(g.endsAt)} />
                          <Text label="Hourly rate ($)" name={`rate_${i}`} inputMode="decimal" defaultValue={g.blank ? (rate.unit === "hour" ? (rate.rateCents / 100).toFixed(2) : "") : g.rateCents != null ? (g.rateCents / 100).toFixed(2) : ""} autoComplete="off" />
                          <Text label="Flat amount ($)" name={`amount_${i}`} inputMode="decimal" hint="Fees and discounts" defaultValue={!g.blank && g.rateCents == null ? (Math.abs(g.amountCents) / 100).toFixed(2) : ""} autoComplete="off" />
                        </div>
                        {g.blank ? null : (
                          <div className="line__foot">
                            <span className="tabular">{formatUsd(g.amountCents)}</span>
                            <Check label="Remove this line" name={`remove_${i}`} />
                          </div>
                        )}
                      </fieldset>
                    </li>
                  ))}
                </ol>
                <div className="form-actions">
                  <button type="submit" className="btn btn--primary">
                    Save Billing
                  </button>
                </div>
              </form>
              <form action={setBlockBilling} className="form-actions mt-6">
                <input type="hidden" name="blockId" value={id} />
                {b.billingStatus !== "ready" ? (
                  <button type="submit" name="status" value="ready" className="btn btn--secondary btn--small">
                    Ready to Bill
                  </button>
                ) : null}
                {b.billingStatus !== "not_ready" ? (
                  <button type="submit" name="status" value="not_ready" className="btn btn--secondary btn--small">
                    Hold Back
                  </button>
                ) : null}
                {b.billingStatus !== "non_billable" ? (
                  <button type="submit" name="status" value="non_billable" className="btn btn--secondary btn--small">
                    Not Billable
                  </button>
                ) : null}
              </form>
            </>
          )}
        </section>
      ) : null}

      {open ? (
        <details className="panel mt-8">
          <summary>Edit Support</summary>
          <div className="panel__body">
            <form action={updateBlock} className="form">
              <input type="hidden" name="blockId" value={id} />
              {scope("edit")}
              <BlockFields
                services={svcs}
                d={{
                  serviceId: b.serviceId,
                  customServiceName: b.customServiceName,
                  date: s.date,
                  startTime: s.time,
                  endTime: e.time,
                  scheduleStatus: b.scheduleStatus,
                  location: b.location,
                  familyNotes: b.familyNotes,
                  privateNotes: b.privateNotes,
                  rateOverrideCents: b.rateOverrideCents,
                  flatFeeCents: b.flatFeeCents,
                }}
              />
              <Check label="Email the family about the change" name="notify" />
              <div className="form-actions">
                <button type="submit" className="btn btn--primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </details>
      ) : null}
      {open ? (
        <details className="panel">
          <summary>Cancel Support</summary>
          <div className="panel__body">
            <form action={cancelBlock} className="form">
              <input type="hidden" name="blockId" value={id} />
              {scope("cancel")}
              <Check label="Email the family that it is cancelled" name="notify" />
              <p className="hint">To charge a cancellation fee, add it as a line when you next create this family&rsquo;s invoice.</p>
              <div className="form-actions">
                <button type="submit" className="btn btn--danger">
                  Cancel Support
                </button>
              </div>
            </form>
          </div>
        </details>
      ) : null}
    </>
  );
}
