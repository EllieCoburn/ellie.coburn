import { announcements, AVAILABILITY_TIME_ZONE, type Announcement } from "@/content/availability";
import type { ServiceSlug } from "@/content/types";

/** Today's date (YYYY-MM-DD) in America/Los_Angeles. */
export function todayInLosAngeles(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: AVAILABILITY_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isAnnouncementActive(a: Announcement, today: string): boolean {
  if (!a.enabled || !a.message.trim()) return false;
  if (a.startDate && today < a.startDate) return false;
  if (a.endDate && today > a.endDate) return false;
  return true;
}

/**
 * The announcement to show. With a service, a service-specific announcement wins over a
 * site-wide one. Returns null when nothing is active.
 */
export function getActiveAnnouncement(
  options: { service?: ServiceSlug; now?: Date; list?: Announcement[] } = {},
): Announcement | null {
  const today = todayInLosAngeles(options.now);
  const active = (options.list ?? announcements).filter((a) => isAnnouncementActive(a, today));
  if (options.service) {
    const specific = active.find((a) => a.services?.includes(options.service!));
    if (specific) return specific;
  }
  return active.find((a) => !a.services || a.services.length === 0) ?? null;
}
