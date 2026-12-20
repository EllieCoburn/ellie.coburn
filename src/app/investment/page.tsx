import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { seo } from "@/content/seo";
import { hasPublishedRates, investmentCopy, investmentSummary, publicInvestmentCards } from "@/content/pricing";
import { serviceHref, publishedServices } from "@/content/services";
import { faqGroup } from "@/content/faq";
import { about } from "@/content/about";
import { publicContact } from "@/content/contact";
import { Photo, hasPicture } from "@/components/Photo";
import { Arrow } from "@/components/Arrow";
import { FaqList } from "@/components/FaqList";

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
 * Investment (DESIGN.md §7.5, redesigned 2026-12-20): a compact introduction, one
 * card per service with its starting rate, a quieter band for end-of-life and
 * bereavement support, a personal note on arrangements, questions, and one closing
 * invitation. Figures come from src/content/pricing.ts; provisional rates render only
 * on preview builds. Discounts, package totals and savings are never rendered
 * (EDITORIAL_GUIDELINES.md §13). With no published rate the page 404s.
 */
export default function InvestmentPage() {
  if (!hasPublishedRates()) notFound();
  const c = investmentCopy;
  const cards = publicInvestmentCards();
  const anyProvisional = cards.some((card) => card.provisional);
  const endOfLife = publishedServices.some((s) => s.slug === "end-of-life-bereavement");
  const faq = faqGroup("investment");
  const portrait = hasPicture(about.photos.portrait) ? about.photos.portrait : null;
  const contact = publicContact();

  return (
    <>
      <header className="section invest-intro">
        <div className="wrap">
          <h1 className="t-page">{c.heading}</h1>
          <div className="invest-intro__text">
            <p className="t-lead">{c.intro[0]}</p>
            <p>{c.intro[1]}</p>
            <p className="invest-intro__note">{c.introNote}</p>
          </div>
        </div>
      </header>

      <section className="section invest-cards-section" aria-labelledby="cards-title">
        <div className="wrap">
          <h2 id="cards-title" className="sr-only">
            {c.cardsHeading}
          </h2>
          <ul className="invest-cards">
            {cards.map((card) => (
              <li key={card.id} className="invest-card">
                <h3 className="invest-card__title">{card.title}</h3>
                {card.price ? (
                  <p className="invest-card__price">
                    <span className="invest-card__from">{c.startingAt}</span>
                    <span className="invest-card__figure">
                      <span className="invest-card__amount">{card.price.amount}</span>
                      <span className="invest-card__unit"> / {card.price.unit}</span>
                    </span>
                  </p>
                ) : (
                  <p className="invest-card__price">
                    <span className="invest-card__amount invest-card__amount--text">{c.priceOnRequest}</span>
                  </p>
                )}
                <p className="invest-card__text">{card.description}</p>
                <Link href={serviceHref(card.service)} className="link invest-card__link">
                  {c.cardLinkLabel}
                  <span className="sr-only">: {card.title}</span>
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
          <div className="invest-cards__notes">
            <p className="small muted">{investmentSummary.expensesNote}</p>
            {anyProvisional && <p className="small invest-cards__provisional">{c.provisionalNote}</p>}
          </div>
        </div>
      </section>

      {endOfLife && (
        <section className="section invest-eol" aria-labelledby="eol-title">
          <div className="wrap invest-eol__grid">
            <h2 id="eol-title" className="t-subsection invest-eol__head">
              {c.endOfLife.heading}
            </h2>
            <div className="invest-eol__body">
              <p className="t-lead-sm">{c.endOfLife.text}</p>
              <p className="muted">{c.endOfLife.note}</p>
              <Link href="/inquire?service=end-of-life-bereavement" className="link link--onward">
                {c.endOfLife.linkLabel}
                <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="section tone-warm invest-note" aria-labelledby="note-title">
        <div className={`wrap about-home__grid${portrait ? " about-home__grid--photo" : ""}`}>
          {portrait && (
            <div className="about-home__media">
              <Photo id={portrait} ratio="4 / 5" sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw" />
            </div>
          )}
          <div className="about-home__body">
            <h2 id="note-title" className="t-section">
              {c.note.heading}
            </h2>
            <p className="t-lead">{c.note.paragraphs[0]}</p>
            {c.note.paragraphs.slice(1).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {faq && faq.items.length > 0 && (
        <section className="section invest-faq" aria-labelledby="faq-title">
          <div className="wrap invest-grid">
            <h2 id="faq-title" className="t-subsection invest-grid__head">
              {c.faqHeading}
            </h2>
            <FaqList groups={[faq]} showGroupTitles={false} />
          </div>
        </section>
      )}

      <section className="section invest-closing" aria-labelledby="closing-title">
        <div className="wrap">
          <div className="inquiry-panel">
            <div className="inquiry-panel__text">
              <h2 id="closing-title" className="t-subsection">
                {c.closing.heading}
              </h2>
              <p className="muted">{c.closing.text}</p>
              {(contact.emailHref || contact.telHref) && (
                <p className="invest-closing__contact">
                  {contact.emailHref && (
                    <a href={contact.emailHref} className="link">
                      {contact.email}
                    </a>
                  )}
                  {contact.telHref && (
                    <a href={contact.telHref} className="link">
                      {contact.phoneDisplay}
                    </a>
                  )}
                </p>
              )}
            </div>
            <Link href="/inquire" className="btn btn--primary inquiry-panel__button">
              {c.closing.ctaLabel}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
