import { addDays, addMonths, formatDate, isValidDate, localDayRange, startOfMonth, startOfWeek, todayLocal } from "@/server/core/time";

export type CalView = "agenda" | "week" | "month" | "day";

export interface CalState {
  view: CalView;
  date: string;
  from: string;
  to: string;
  start: Date;
  end: Date;
  title: string;
  prev: string;
  next: string;
  today: string;
}

/** Works out the visible local-date range for a view (weeks start on Monday, as recurrence does). */
export function calendarState(viewParam: string | undefined, dateParam: string | undefined, allowed: CalView[], fallback: CalView = "agenda"): CalState {
  const view = (allowed as string[]).includes(viewParam ?? "") ? (viewParam as CalView) : fallback;
  const today = todayLocal();
  const date = isValidDate(dateParam) ? dateParam : today;
  let from = date, to = date, prev = date, next = date, title = "";
  const monthName = (d: string) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${d}T12:00:00Z`));
  if (view === "month") {
    const first = startOfMonth(date);
    from = startOfWeek(first);
    const lastOfMonth = addDays(addMonths(first, 1), -1);
    to = addDays(startOfWeek(lastOfMonth), 6);
    prev = addMonths(first, -1);
    next = addMonths(first, 1);
    title = monthName(first);
  } else if (view === "week") {
    from = startOfWeek(date);
    to = addDays(from, 6);
    prev = addDays(from, -7);
    next = addDays(from, 7);
    title = rangeTitle(from, to);
  } else if (view === "day") {
    prev = addDays(date, -1);
    next = addDays(date, 1);
    title = formatDate(date);
  } else {
    to = addDays(date, 41);
    prev = addDays(date, -42);
    next = addDays(date, 42);
    title = rangeTitle(from, to);
  }
  const { start, end } = localDayRange(from, to);
  return { view, date, from, to, start, end, title, prev, next, today };
}

export function days(from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** "December 20 – January 30, 2027", or with both years when the range crosses one. */
function rangeTitle(from: string, to: string) {
  const start = from.slice(0, 4) === to.slice(0, 4) ? formatDate(from).replace(/, \d{4}$/, "") : formatDate(from);
  return `${start} – ${formatDate(to)}`;
}
