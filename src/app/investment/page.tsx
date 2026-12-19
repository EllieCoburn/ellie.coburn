import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { seo } from "@/content/seo";
import { investmentCopy, investmentLead, investmentSummary, publicBlocks } from "@/content/pricing";
import { publishedServices, serviceHref } from "@/content/services";

export const metadata: Metadata = {
  title: seo.investment.title,
  description: seo.investment.description,
  alternates: { canonical: "/investment" },
  openGraph: {
    title: seo.investment.title,
    description: seo.investment.description,
    url: "/investment",
    images: [seo.ogImage],
  },
};

/**
 * Investment (DESIGN.md §7.5): the standard hourly rates with their minimums, a short
 * description of extended care arrangements, and how a proposal works. Figures come
 * from src/content/pricing.ts. Discounts, package totals and savings are private and
 * never rendered here (EDITORIAL_GUIDELINES.md §13). With no published rate the page
 * doesn't exist (404), so the header link and sitemap entry are gated on
 * hasPublishedRates() too.
 */
export default function InvestmentPage() {
  const blocks = publicBlocks();
  if (blocks.length === 0) notFound();
  const c = investmentCopy;
  const estimated = publishedServices.filter((s) => s.investmentText);

  return (
    <>
      <header className="section invest-intro">
        <div className="wrap">
          <h1 className="t-page">{c.heading}</h1>
          <p className="t-lead invest-intro__lead">{investmentLead()}</p>
        </div>
      </header>

      <section className="section invest-section" aria-labelledby="rates-title">
        <div className="wrap invest-grid">
          <h2 id="rates-title" className="t-subsection invest-grid__head">
            {c.ratesHeading}
          </h2>
          <div className="invest-body">
            <dl className="invest-rates">
              {blocks.map((b) => (
                <div key={b.id} className="invest-rates__item">
                  <dt className="t-card">{b.name}</dt>
                  <dd className="invest-rates__rate">
                    {b.rate}, {b.minimum}
                  </dd>
                  <dd className="muted">{b.description}</dd>
                </div>
              ))}
            </dl>
            <p className="small muted">{investmentSummary.expensesNote}</p>
          </div>
        </div>
      </section>

      <section className="section invest-section" aria-labelledby="arrangements-title">
        <div className="wrap invest-grid">
          <h2 id="arrangements-title" className="t-subsection invest-grid__head">
            {c.arrangementsHeading}
          </h2>
          <div className="invest-body">
            {c.arrangementsText.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </section>

      {estimated.length > 0 && (
        <section className="section invest-section" aria-labelledby="estimated-title">
          <div className="wrap invest-grid">
            <h2 id="estimated-title" className="t-subsection invest-grid__head">
              {c.estimatedHeading}
            </h2>
            <div className="invest-body">
              <p>{c.estimatedText}</p>
              <ul className="invest-links">
                {estimated.map((s) => (
                  <li key={s.slug}>
                    <Link href={serviceHref(s.slug)} className="link">
                      {s.title ?? s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section className="section invest-section" aria-labelledby="proposal-title">
        <div className="wrap invest-grid">
          <h2 id="proposal-title" className="t-subsection invest-grid__head">
            {c.proposalHeading}
          </h2>
          <div className="invest-body">
            <p>{c.proposalText}</p>
            <div className="actions">
              <Link href="/inquire" className="btn btn--primary">
                {c.ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
