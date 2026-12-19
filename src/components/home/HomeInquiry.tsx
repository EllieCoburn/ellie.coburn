import Link from "next/link";
import { homeInquiry, inquiryCopy } from "@/content/home";
import { hasPublishedRates } from "@/content/pricing";
import { getActiveAnnouncement } from "@/lib/availability";
import { ExpiryGuard } from "@/components/ExpiryGuard";

/**
 * The homepage's closing section (DESIGN.md §6.5): current availability, one line and
 * the inquiry action. Availability is evaluated on the server and re-checked in the
 * browser so a cached page never shows an expired line.
 */
export function HomeInquiry() {
  const notice = getActiveAnnouncement({});
  return (
    <section id="inquire" className="section tone-stone home-inquiry" aria-labelledby="inquiry-title">
      <div className="wrap home-inquiry__grid">
        <div className="home-inquiry__head">
          <h2 id="inquiry-title" className="t-section">
            {homeInquiry.heading}
          </h2>
          {notice && (
            <ExpiryGuard startDate={notice.startDate} endDate={notice.endDate}>
              <p className="t-lead home-inquiry__availability">{notice.message}</p>
            </ExpiryGuard>
          )}
        </div>
        <div className="home-inquiry__body">
          <p>{homeInquiry.text}</p>
          <div className="actions">
            <Link href="/inquire" className="btn btn--primary">
              {homeInquiry.ctaLabel}
            </Link>
            {hasPublishedRates() && (
              <Link href="/investment" className="link home-inquiry__link">
                {homeInquiry.investmentLabel}
              </Link>
            )}
          </div>
          <p className="small muted">{inquiryCopy.reservationNote}</p>
        </div>
      </div>
    </section>
  );
}
