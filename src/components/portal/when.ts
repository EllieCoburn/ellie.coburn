import { formatDayLong, formatDuration, formatTime, minutesBetween, toLocal } from "@/server/core/time";

/** "Tuesday, January 5 · 9:00 AM – 1:00 PM" or, overnight, "… 9:00 PM – Saturday 7:00 AM". */
export function whenText(startsAt: Date, endsAt: Date, tz?: string) {
  const sameDay = toLocal(startsAt, tz).date === toLocal(endsAt, tz).date;
  const end = sameDay ? formatTime(endsAt, tz) : `${formatDayLong(endsAt, tz).split(",")[0]} ${formatTime(endsAt, tz)}`;
  return { day: formatDayLong(startsAt, tz), time: `${formatTime(startsAt, tz)} – ${end}`, duration: formatDuration(minutesBetween(startsAt, endsAt)), overnight: !sameDay };
}
