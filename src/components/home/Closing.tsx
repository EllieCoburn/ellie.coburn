import Link from "next/link";
import { faqIntro, publishedFaqGroups } from "@/content/faq";
import { serviceArea } from "@/content/site";
import { inquiryCopy } from "@/content/home";
import { approvedTestimonials, hasKindWords, kindWordsIntro } from "@/content/testimonials";
import { publishedServices, serviceHref } from "@/content/services";
import { FaqList } from "@/components/FaqList";
import { Rich } from "@/components/Rich";

/** Kind Words: rendered only when approved testimonials exist. */
export function KindWords() {
  if (!hasKindWords) return null;
  return (
    <section id="kind-words" className="kind-words pt-chapter" aria-labelledby="kind-title">
      <div className="wrap grid">
        <header className="kind-words__head">
          <p className="t-index muted">{kindWordsIntro.label}</p>
          <Rich as="h2" id="kind-title" className="t-section" text={kindWordsIntro.heading} />
        </header>
        <div className="kind-words__list">
          {approvedTestimonials.map((t, i) => {
            const service = publishedServices.find((s) => s.slug === t.service)?.name;
            return (
              <figure key={i} className="quote">
                <blockquote className="t-sub">
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption className="t-small muted">
                  {[t.attribution, service, t.neighborhood].filter(Boolean).join(" · ")}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * FAQ: the general questions here; each service's questions live on its own page
 * (EDITORIAL.md §3, "a page doesn't need to explain everything at once").
 */
export function Questions() {
  const general = publishedFaqGroups.filter((g) => g.id === "general");
  if (general.length === 0) return null;
  const elsewhere = publishedServices.filter((s) => s.faqGroup && publishedFaqGroups.some((g) => g.id === s.faqGroup));
  return (
    <section id="questions" className="questions pt-chapter" aria-labelledby="questions-title">
      <div className="wrap grid">
        <Rich as="h2" id="questions-title" className="t-section questions__title" text={faqIntro.heading} />
        <div className="questions__list">
          <FaqList groups={general} showGroupTitles={false} />
          {elsewhere.length > 0 && (
            <p className="t-small muted questions__more">
              Questions about a particular service are answered on its page:{" "}
              {elsewhere.map((s, i) => (
                <span key={s.slug}>
                  <Link href={`${serviceHref(s.slug)}#questions`} className="link">
                    {s.name}
                  </Link>
                  {i < elsewhere.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Service area as a Statement (pattern D). No address, ZIP code or map. */
export function ServiceArea() {
  return (
    <section className="area pt-breath" aria-labelledby="area-title">
      <div className="wrap grid">
        <div className="area__text">
          <Rich as="h2" id="area-title" className="t-sub area__title" text={serviceArea.heading} />
          <p className="measure area__copy">{serviceArea.copy}</p>
        </div>
      </div>
    </section>
  );
}

/** The one centered composition on the page (pattern I). */
export function Invitation() {
  return (
    <section className="invitation pt-silence pb-chapter" aria-labelledby="invitation-title">
      <div className="wrap invitation__inner">
        <Rich as="h2" id="invitation-title" className="t-section invitation__title" text={inquiryCopy.heading} />
        <p className="t-lead invitation__copy">{inquiryCopy.supporting}</p>
        <Link href="/inquire" className="btn btn--primary">
          {inquiryCopy.homeCta}
        </Link>
      </div>
    </section>
  );
}
