import Link from "next/link";
import { formatDate, formatTime, toLocal } from "@/server/core/time";
import { days, type CalState, type CalView } from "./calendar";

export interface CalEvent {
  id: string;
  startsAt: Date;
  endsAt: Date;
  timezone: string;
  title: string;
  sub?: string | null;
  href: string;
  status: "tentative" | "confirmed" | "completed" | "cancelled";
  tone?: number;
}

const STATUS_WORD = { tentative: "Tentative", confirmed: "", completed: "Completed", cancelled: "Cancelled" } as const;

function byDay(events: CalEvent[]) {
  const map = new Map<string, CalEvent[]>();
  for (const e of events) {
    const d = toLocal(e.startsAt, e.timezone).date;
    map.set(d, [...(map.get(d) ?? []), e]);
  }
  return map;
}

/** Toolbar: title, previous/next, Today, and the view switch, all as links. */
export function CalendarBar({ state, base, views, extra = "" }: { state: CalState; base: string; views: CalView[]; extra?: string }) {
  const href = (view: CalView, date: string) => `${base}?view=${view}&date=${date}${extra}`;
  const label = { agenda: "Agenda", day: "Day", week: "Week", month: "Month" } as const;
  return (
    <div className="cal-bar">
      <h2 className="cal-bar__title" aria-live="polite">
        {state.title}
      </h2>
      <div className="cal-bar__nav">
        <div className="seg">
          <Link href={href(state.view, state.prev)} aria-label={`Previous ${state.view === "agenda" ? "weeks" : state.view}`}>
            ←
          </Link>
          <Link href={href(state.view, state.today)}>Today</Link>
          <Link href={href(state.view, state.next)} aria-label={`Next ${state.view === "agenda" ? "weeks" : state.view}`}>
            →
          </Link>
        </div>
        <nav className="seg" aria-label="Calendar view">
          {views.map((v) => (
            <Link key={v} href={href(v, state.date)} aria-current={state.view === v ? "page" : undefined}>
              {label[v]}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function Agenda({ events, today, emptyText }: { events: CalEvent[]; today: string; emptyText: string }) {
  if (!events.length) return <p className="block__note">{emptyText}</p>;
  const groups = byDay(events);
  return (
    <div>
      {[...groups.entries()].map(([d, list]) => (
        <section key={d} className="day" aria-labelledby={`d-${d}`}>
          <h3 id={`d-${d}`} className={`day__label${d === today ? " day__label--today" : ""}`}>
            {d === today ? "Today · " : ""}
            {new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date(`${d}T12:00:00Z`))}
          </h3>
          <ul className="rows" style={{ borderTop: "1px solid var(--line)" }}>
            {list.map((e) => (
              <li key={e.id} className={`row tone-${e.tone ?? 0}`} style={{ borderLeft: e.tone != null ? "3px solid var(--tone)" : undefined, paddingLeft: e.tone != null ? 12 : undefined }}>
                <div className="row__main">
                  <p className="row__title" style={e.status === "cancelled" ? { textDecoration: "line-through", color: "var(--muted)" } : undefined}>
                    <Link href={e.href}>
                      {formatTime(e.startsAt, e.timezone)} – {formatTime(e.endsAt, e.timezone)}
                    </Link>
                  </p>
                  <p className="row__meta">
                    {e.title}
                    {e.sub ? ` · ${e.sub}` : ""}
                  </p>
                </div>
                <div className="row__side row__meta">{STATUS_WORD[e.status]}</div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Week({ events, state, newHref }: { events: CalEvent[]; state: CalState; newHref?: (date: string) => string }) {
  const groups = byDay(events);
  return (
    <div className="week">
      {days(state.from, state.to).map((d) => (
        <section key={d} className="week__day" aria-label={formatDate(d)}>
          <h3 className={`week__head${d === state.today ? " week__head--today" : ""}`}>
            {new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }).format(new Date(`${d}T12:00:00Z`))}
            {newHref ? (
              <>
                {" "}
                <Link href={newHref(d)} className="link" aria-label={`Schedule support on ${formatDate(d)}`}>
                  +
                </Link>
              </>
            ) : null}
          </h3>
          {(groups.get(d) ?? []).map((e) => (
            <Chip key={e.id} e={e} />
          ))}
        </section>
      ))}
    </div>
  );
}

function Chip({ e }: { e: CalEvent }) {
  return (
    <Link href={e.href} className={`chip tone-${e.tone ?? 0}${e.status === "cancelled" ? " chip--cancelled" : ""}${e.status === "tentative" ? " chip--tentative" : ""}`}>
      {formatTime(e.startsAt, e.timezone).replace(":00", "")} {e.title}
      {STATUS_WORD[e.status] ? <span className="sr-only"> ({STATUS_WORD[e.status]})</span> : null}
    </Link>
  );
}

export function Month({ events, state, newHref, emptyText }: { events: CalEvent[]; state: CalState; newHref?: (date: string) => string; emptyText: string }) {
  const groups = byDay(events);
  const all = days(state.from, state.to);
  const month = state.date.slice(0, 7);
  const listDays = all.filter((d) => groups.has(d));
  return (
    <>
      <div className="month month--wide" role="table" aria-label={state.title}>
        <div role="row" style={{ display: "contents" }}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} role="columnheader" className="month__dow">
              {d}
            </div>
          ))}
        </div>
        {Array.from({ length: all.length / 7 }, (_, w) => (
          <div role="row" key={w} style={{ display: "contents" }}>
            {all.slice(w * 7, w * 7 + 7).map((d) => (
              <div role="cell" key={d} className={`month__cell${d.slice(0, 7) !== month ? " month__cell--out" : ""}${d === state.today ? " month__cell--today" : ""}`}>
                {newHref ? <Link href={newHref(d)} className="month__new" aria-label={`Schedule support on ${formatDate(d)}`} tabIndex={-1} /> : null}
                <span className="month__date">{Number(d.slice(8))}</span>
                {(groups.get(d) ?? []).map((e) => (
                  <Chip key={e.id} e={e} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="month-list">
        <Agenda events={listDays.flatMap((d) => groups.get(d)!)} today={state.today} emptyText={emptyText} />
      </div>
    </>
  );
}

