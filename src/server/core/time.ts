/**
 * Time zone helpers built on Intl (no dependency). All instants are stored in UTC;
 * local wall-clock values ("2027-01-11", "09:00") are interpreted in the practice's
 * zone, America/Los_Angeles by default, with daylight saving handled explicitly.
 */
export const DEFAULT_TZ = "America/Los_Angeles";

const partsCache = new Map<string, Intl.DateTimeFormat>();
function fmt(tz: string) {
  let f = partsCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
    });
    partsCache.set(tz, f);
  }
  return f;
}

export interface LocalParts {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** ISO weekday 1 (Mon) – 7 (Sun). */
  weekday: number;
}

const WD: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

export function toLocal(instant: Date, tz = DEFAULT_TZ): LocalParts {
  const p: Record<string, string> = {};
  for (const { type, value } of fmt(tz).formatToParts(instant)) p[type] = value;
  const year = Number(p.year), month = Number(p.month), day = Number(p.day);
  const hour = Number(p.hour), minute = Number(p.minute);
  return {
    year, month, day, hour, minute,
    date: `${p.year}-${p.month}-${p.day}`,
    time: `${p.hour}:${p.minute}`,
    weekday: WD[p.weekday],
  };
}

function offsetMinutes(instant: Date, tz: string): number {
  const l = toLocal(instant, tz);
  const asUtc = Date.UTC(l.year, l.month - 1, l.day, l.hour, l.minute, instant.getUTCSeconds());
  return Math.round((asUtc - instant.getTime()) / 60000);
}

/**
 * The UTC instant of a local wall-clock time. Nonexistent times (the spring-forward
 * gap) move forward by the gap; ambiguous times (fall-back) take the earlier instant.
 */
export function fromLocal(date: string, time: string, tz = DEFAULT_TZ): Date {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  if (![y, mo, d, h, mi].every(Number.isFinite)) throw new Error(`Invalid local time ${date} ${time}`);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  // Try both candidate offsets around the guess.
  const o1 = offsetMinutes(new Date(guess), tz);
  const c1 = guess - o1 * 60000;
  const o2 = offsetMinutes(new Date(c1), tz);
  const c2 = guess - o2 * 60000;
  const candidates = [c1, c2].filter((c) => toLocal(new Date(c), tz).time === time && toLocal(new Date(c), tz).date === date);
  if (candidates.length) return new Date(Math.min(...candidates));
  // In the gap: use the offset before the transition, which lands after the gap.
  return new Date(guess - Math.min(o1, o2) * 60000);
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return t.toISOString().slice(0, 10);
}

/** ISO weekday of a calendar date. */
export function weekdayOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return w === 0 ? 7 : w;
}

/** Monday of the week containing `date`. */
export function startOfWeek(date: string): string {
  return addDays(date, 1 - weekdayOf(date));
}

export function startOfMonth(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

export function addMonths(date: string, months: number): string {
  const [y, m] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + months, 1));
  return t.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

export function todayLocal(tz = DEFAULT_TZ, now = new Date()): string {
  return toLocal(now, tz).date;
}

export function minutesBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 60000);
}

/** The UTC range [start, end) covering local dates from..to inclusive. */
export function localDayRange(from: string, to: string, tz = DEFAULT_TZ): { start: Date; end: Date } {
  return { start: fromLocal(from, "00:00", tz), end: fromLocal(addDays(to, 1), "00:00", tz) };
}

const DATE_LONG = new Map<string, Intl.DateTimeFormat>();
function df(key: string, tz: string, opts: Intl.DateTimeFormatOptions) {
  const k = `${key}|${tz}`;
  let f = DATE_LONG.get(k);
  if (!f) DATE_LONG.set(k, (f = new Intl.DateTimeFormat("en-US", { timeZone: tz, ...opts })));
  return f;
}

/** "Monday, January 11" */
export function formatDayLong(instant: Date, tz = DEFAULT_TZ) {
  return df("long", tz, { weekday: "long", month: "long", day: "numeric" }).format(instant);
}
/** "Mon, Jan 11" */
export function formatDayShort(instant: Date, tz = DEFAULT_TZ) {
  return df("short", tz, { weekday: "short", month: "short", day: "numeric" }).format(instant);
}
/** "9:00 AM" */
export function formatTime(instant: Date, tz = DEFAULT_TZ) {
  return df("time", tz, { hour: "numeric", minute: "2-digit" }).format(instant);
}
/** A plain calendar date ("2027-01-04") as "January 4, 2027". */
export function formatDate(date: string, style: "long" | "short" | "day" = "long") {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d, 12));
  const opts: Intl.DateTimeFormatOptions =
    style === "long" ? { month: "long", day: "numeric", year: "numeric" } : style === "short" ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" };
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...opts }).format(t);
}

/** "January 4–10, 2027", "January 28 – February 3, 2027", "December 28, 2026 – January 3, 2027". */
export function formatPeriod(from: string | null, to: string | null): string {
  if (!from && !to) return "";
  if (!from || !to || from === to) return formatDate((from ?? to)!);
  const [y1, m1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  const month = (d: string) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long" }).format(new Date(`${d}T12:00:00Z`));
  const day = (d: string) => Number(d.slice(8));
  if (y1 !== y2) return `${formatDate(from)} – ${formatDate(to)}`;
  if (m1 !== m2) return `${month(from)} ${day(from)} – ${month(to)} ${d2}, ${y2}`;
  return `${month(from)} ${day(from)}–${d2}, ${y2}`;
}

/** "5 hours", "1 hour 30 minutes", "45 minutes" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  const hs = h ? `${h} ${h === 1 ? "hour" : "hours"}` : "";
  const ms = m ? `${m} ${m === 1 ? "minute" : "minutes"}` : "";
  return [hs, ms].filter(Boolean).join(" ") || "0 minutes";
}

export function isValidDate(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

export function isValidTime(s: unknown): s is string {
  return typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
}
