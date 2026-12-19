import Link from "next/link";
import { howItWorks, inquiryCopy } from "@/content/home";
import { publicBlocks, ratesCopy } from "@/content/pricing";
import { RateSummary } from "@/components/RateSummary";
import { getActiveAnnouncement } from "@/lib/availability";
import { ExpiryGuard } from "@/components/ExpiryGuard";

/**
 * How it works, rates and the page's inquiry action (DESIGN.md §6, pattern 6).
 * Server component: pricing.ts is server-only. The published support blocks appear as
 * a short list linking to /investment; with none, one honest paragraph.
 */
export function HowItWorks() {
  const notice = getActiveAnnouncement({});
  return (
    <section id="how-it-works" className="section tone-stone how" aria-labelledby="how-title">
      <div className="wrap">
        <div className="how__top">
          <h2 id="how-title" className="t-section how__title">
            {howItWorks.heading}
          </h2>
          <ol className="steps">
            {howItWorks.steps.map((step, i) => (
              <li key={step.title} className="step-item">
                <span className="step-item__num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="t-card step-item__title">{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div id="rates" className="how__rates">
          <h3 className="t-subsection how__rates-title">{ratesCopy.heading}</h3>
          <div className="how__rates-body">
            <RateSummary blocks={publicBlocks()} />
            <p className="small muted">{ratesCopy.expensesNote}</p>
          </div>
          <div className="how__cta">
            <Link href="/inquire" className="btn btn--primary">
              {ratesCopy.ctaLabel}
            </Link>
            {notice && (
              <ExpiryGuard startDate={notice.startDate} endDate={notice.endDate}>
                <p className="small muted">{notice.message}.</p>
              </ExpiryGuard>
            )}
            <p className="small muted">{inquiryCopy.reservationNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
