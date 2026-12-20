import Link from "next/link";
import { homeInquiry } from "@/content/home";
import { getActiveAnnouncement } from "@/lib/availability";
import { ExpiryGuard } from "@/components/ExpiryGuard";

/**
 * Inquiry panel (DESIGN.md §8.5): a single inset stone panel that closes a page's last
 * section, with the heading and one sentence on the left and the inquiry button on the right.
 */
export function InquiryPanel() {
  const notice = getActiveAnnouncement({});
  return (
    <div className="inquiry-panel">
      <div className="inquiry-panel__text">
        <h2 id="inquiry-panel-title" className="t-subsection">
          {homeInquiry.heading}
        </h2>
        {notice && (
          <ExpiryGuard startDate={notice.startDate} endDate={notice.endDate}>
            <p className="inquiry-panel__availability">{notice.message}</p>
          </ExpiryGuard>
        )}
        <p className="muted">{homeInquiry.text}</p>
      </div>
      <Link href="/inquire" className="btn btn--primary inquiry-panel__button">
        {homeInquiry.ctaLabel}
      </Link>
    </div>
  );
}
