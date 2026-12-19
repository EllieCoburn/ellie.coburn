import { approvedTestimonials, hasKindWords, kindWordsIntro } from "@/content/testimonials";
import { publishedServices } from "@/content/services";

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
