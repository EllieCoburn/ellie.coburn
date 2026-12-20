/**
 * Recurring schedules expand into concrete support blocks (one row per occurrence),
 * so history, completion and billing stay attached to real appointments. Wall-clock
 * times are kept in local time, so a 9:00 AM block stays at 9:00 AM across DST.
 */
import type { RecurrenceRule } from "../db/schema";
import { addDays, fromLocal, isValidDate, isValidTime, weekdayOf, startOfWeek, daysBetween } from "./time";

export interface Occurrence {
  occurrenceDate: string;
  startsAt: Date;
  endsAt: Date;
}

export const MAX_OCCURRENCES = 370;

export function validateRule(rule: RecurrenceRule, startDate: string): string | null {
  if (!isValidDate(startDate)) return "Choose a start date.";
  if (!Number.isInteger(rule.interval) || rule.interval < 1 || rule.interval > 8) return "Repeat every 1 to 8 weeks.";
  if (!rule.weekdays.length || rule.weekdays.some((d) => !Number.isInteger(d) || d < 1 || d > 7)) return "Choose at least one day.";
  if (!isValidDate(rule.until) || rule.until < startDate) return "Choose an end date on or after the start.";
  if (daysBetween(startDate, rule.until) > 731) return "Repeat for up to two years at a time.";
  return null;
}

/** Local dates matching the rule, from startDate through rule.until (inclusive). */
export function occurrenceDates(rule: RecurrenceRule, startDate: string): string[] {
  const days = new Set(rule.weekdays);
  const anchor = startOfWeek(startDate);
  const out: string[] = [];
  for (let d = startDate; d <= rule.until && out.length < MAX_OCCURRENCES; d = addDays(d, 1)) {
    const weekIndex = Math.floor(daysBetween(anchor, d) / 7);
    if (weekIndex % rule.interval === 0 && days.has(weekdayOf(d))) out.push(d);
  }
  return out;
}

export function expandSeries(
  rule: RecurrenceRule,
  startDate: string,
  startTime: string,
  durationMinutes: number,
  tz: string,
): Occurrence[] {
  if (!isValidTime(startTime)) throw new Error("Invalid start time");
  if (durationMinutes <= 0 || durationMinutes > 24 * 60) throw new Error("Invalid duration");
  return occurrenceDates(rule, startDate).map((date) => {
    const startsAt = fromLocal(date, startTime, tz);
    // End is computed in wall-clock terms so a 7 PM – 7 AM overnight block stays 7 AM
    // on the morning of a DST change (its real length is then 11 or 13 hours).
    const endMinute = toMinutes(startTime) + durationMinutes;
    const endDate = addDays(date, Math.floor(endMinute / 1440));
    const endTime = fromMinutes(endMinute % 1440);
    return { occurrenceDate: date, startsAt, endsAt: fromLocal(endDate, endTime, tz) };
  });
}

export function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
export function fromMinutes(n: number) {
  return `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
}

/** Duration between two local wall-clock times; an end at or before the start means the next day. */
export function wallDuration(start: string, end: string) {
  const d = toMinutes(end) - toMinutes(start);
  return d > 0 ? d : d + 1440;
}

/** Plain description: "Every Monday, Wednesday and Friday until March 31, 2027". */
export function describeRule(rule: RecurrenceRule): string {
  const names = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const days = [...rule.weekdays].sort().map((d) => names[d]);
  const list = days.length > 1 ? `${days.slice(0, -1).join(", ")} and ${days.at(-1)}` : days[0];
  const every = rule.interval === 1 ? "Every" : rule.interval === 2 ? "Every other" : `Every ${rule.interval} weeks on`;
  const [y, m, d] = rule.until.split("-").map(Number);
  const until = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }).format(new Date(Date.UTC(y, m - 1, d, 12)));
  return `${every} ${list} until ${until}`;
}
