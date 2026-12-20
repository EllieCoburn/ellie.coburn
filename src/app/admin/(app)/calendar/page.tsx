import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { activeServices, blocksBetween, familyOptions } from "@/server/admin/queries";
import { calendarState } from "@/components/portal/calendar";
import { Agenda, CalendarBar, Month, Week, type CalEvent } from "@/components/portal/CalendarViews";
import { Notices, type SP } from "@/components/portal/Notices";
import { isUuid } from "@/server/portal/data";

export const metadata: Metadata = { title: "Calendar" };

const STATUSES = [
  { value: "", label: "Any status" },
  { value: "confirmed", label: "Confirmed" },
  { value: "tentative", label: "Tentative" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default async function AdminCalendar({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const state = calendarState(q.view, q.date, ["agenda", "day", "week", "month"]);
  const familyId = isUuid(q.family) ? q.family : undefined;
  const serviceId = isUuid(q.service) ? q.service : undefined;
  const status = STATUSES.some((s) => s.value === q.status) ? q.status : undefined;
  const [blocks, fams, svcs] = await Promise.all([
    blocksBetween(db, state.start, state.end, { familyId, serviceId, status }),
    familyOptions(db),
    activeServices(db),
  ]);
  const extra = `${familyId ? `&family=${familyId}` : ""}${serviceId ? `&service=${serviceId}` : ""}${status ? `&status=${status}` : ""}`;
  const newHref = (d: string) => `/admin/calendar/new?date=${d}${familyId ? `&family=${familyId}` : ""}`;
  const events: CalEvent[] = blocks
    .filter((b) => status === "cancelled" || state.view === "month" || state.view === "week" || b.scheduleStatus !== "cancelled")
    .map((b) => ({
      id: b.id,
      startsAt: b.startsAt,
      endsAt: b.endsAt,
      timezone: b.timezone,
      title: b.familyName,
      sub: b.customServiceName || b.serviceName,
      href: `/admin/calendar/${b.id}`,
      status: b.scheduleStatus,
      tone: b.tone ?? 0,
    }));
  const filtered = Boolean(familyId || serviceId || status);

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <h1>Calendar</h1>
        <div className="page-head__actions">
          <Link href={newHref(state.view === "day" ? state.date : state.today)} className="btn btn--primary btn--small">
            Schedule Support
          </Link>
        </div>
      </div>
      <form className="filters" method="get" action="/admin/calendar">
        <input type="hidden" name="view" value={state.view} />
        <input type="hidden" name="date" value={state.date} />
        <label>
          <span className="sr-only">Family</span>
          <select name="family" defaultValue={familyId ?? ""} className="field__input">
            <option value="">All families</option>
            {fams.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Service</span>
          <select name="service" defaultValue={serviceId ?? ""} className="field__input">
            <option value="">All services</option>
            {svcs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select name="status" defaultValue={status ?? ""} className="field__input">
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn--secondary btn--small">
          Filter
        </button>
        {filtered ? (
          <Link href={`/admin/calendar?view=${state.view}&date=${state.date}`} className="link">
            Clear
          </Link>
        ) : null}
      </form>
      <CalendarBar state={state} base="/admin/calendar" views={["agenda", "day", "week", "month"]} extra={extra} />
      {state.view === "month" ? (
        <Month events={events} state={state} newHref={newHref} emptyText="Nothing scheduled this month." />
      ) : state.view === "week" ? (
        <Week events={events} state={state} newHref={newHref} />
      ) : (
        <Agenda events={events} today={state.today} emptyText={state.view === "day" ? "Nothing scheduled this day." : "Nothing scheduled in these six weeks."} />
      )}
    </>
  );
}
