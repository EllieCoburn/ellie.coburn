/**
 * Availability notice shown as a single quiet line above the header.
 * Dates are inclusive and interpreted in America/Los_Angeles.
 * When the end date passes, the notice disappears on its own. See CONTENT_GUIDE.md §4.
 *
 * Never add counts ("2 spots left") or countdowns.
 */
import type { ServiceSlug } from "./types";

export interface Announcement {
  id: string;
  enabled: boolean;
  message: string;
  /** Shorter version used on small screens. */
  shortMessage?: string;
  /** YYYY-MM-DD, inclusive, America/Los_Angeles. */
  startDate?: string;
  endDate?: string;
  cta: { label: string; href: string };
  /** Limit to particular services; omit for site-wide. */
  services?: ServiceSlug[];
}

export const announcements: Announcement[] = [
  {
    id: "winter-2027",
    enabled: true,
    message: "Currently welcoming new families for January and February 2027.",
    shortMessage: "January & February 2027 availability",
    startDate: "2026-12-01",
    endDate: "2027-02-28",
    cta: { label: "Inquire", href: "/inquire" },
  },
];

export const AVAILABILITY_TIME_ZONE = "America/Los_Angeles";
