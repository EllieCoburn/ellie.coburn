import Link from "next/link";
import { getActiveAnnouncement } from "@/lib/availability";
import type { ServiceSlug } from "@/content/types";
import { ExpiryGuard } from "./ExpiryGuard";

/**
 * One short line above the header (DESIGN.md §9.4). Evaluated on the server at render
 * time (pages revalidate hourly) and re-checked in the browser so a cached page never
 * shows an expired notice.
 */
export function AvailabilityNotice({ service }: { service?: ServiceSlug }) {
  const a = getActiveAnnouncement({ service });
  if (!a) return null;
  return (
    <ExpiryGuard endDate={a.endDate} startDate={a.startDate}>
      <aside className="notice" aria-label="Availability">
        <div className="wrap notice__inner">
          <p>
            <span>{a.message}</span>
            <Link href={a.cta.href} className="notice__link">
              {a.cta.label}
            </Link>
          </p>
        </div>
      </aside>
    </ExpiryGuard>
  );
}
