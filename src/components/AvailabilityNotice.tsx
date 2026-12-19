import Link from "next/link";
import { getActiveAnnouncement } from "@/lib/availability";
import type { ServiceSlug } from "@/content/types";
import { ExpiryGuard } from "./ExpiryGuard";

/**
 * One quiet line above the header (DESIGN.md §13). Evaluated on the server at render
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
            <span className="notice__long">{a.message}</span>
            {a.shortMessage && <span className="notice__short">{a.shortMessage}</span>}{" "}
            <Link href={a.cta.href} className="link">
              {a.cta.label}
            </Link>
          </p>
        </div>
      </aside>
    </ExpiryGuard>
  );
}
