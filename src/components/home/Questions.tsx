import Link from "next/link";
import { faqIntro, publishedFaqGroups } from "@/content/faq";
import { approvedTestimonials, hasKindWords, kindWordsIntro } from "@/content/testimonials";
import { publishedServices, serviceHref } from "@/content/services";
import { FaqList } from "@/components/FaqList";

/** Kind Words: rendered only when approved testimonials exist. */
export function KindWords() {
  if (!hasKindWords) return null;
  return (
    <section id="kind-words" className="section kind-words" aria-labelledby="kind-title">
      <div className="wrap">
        <header className="section-head">
          <h2 id="kind-title" className="t-section">
            {kindWordsIntro.heading}
          </h2>
        </header>
        <div className="kind-words__list">
          {approvedTestimonials.map((t, i) => {
            const service = publishedServices.find((s) => s.slug === t.service)?.name;
            return (
              <figure key={i} className="quote">
                <blockquote>
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption>{[t.attribution, service, t.neighborhood].filter(Boolean).join(" · ")}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** General questions; each service's questions live on its own page. */
export function Questions() {
  const general = publishedFaqGroups.filter((g) => g.id === "general");
  if (general.length === 0) return null;
  const elsewhere = publishedServices.filter((s) => s.faqGroup && publishedFaqGroups.some((g) => g.id === s.faqGroup));
  return (
    <section id="questions" className="section questions" aria-labelledby="questions-title">
      <div className="wrap questions__grid">
        <div className="questions__head">
          <h2 id="questions-title" className="t-section">
            {faqIntro.heading}
          </h2>
          {elsewhere.length > 0 && (
            <p className="questions__more">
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
        <div className="questions__list">
          <FaqList groups={general} showGroupTitles={false} />
        </div>
      </div>
    </section>
  );
}
