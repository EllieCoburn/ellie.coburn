import Link from "next/link";
import { arrangementsIntro } from "@/content/home";
import { featuredOfferings, moreOfferings } from "@/content/signature-offerings";
import { Photo, getPhoto } from "@/components/Photo";

/**
 * Ways to work together (DESIGN.md §6, pattern 4). Four featured arrangements in a row
 * on the green band, the rest behind a disclosure. Every "Inquire" link preselects its
 * arrangement in the inquiry form.
 */
export function Arrangements() {
  if (featuredOfferings.length === 0) return null;
  return (
    <section id="arrangements" className="section tone-green on-dark arrangements" aria-labelledby="arrangements-title">
      <div className="wrap">
        <header className="section-head">
          <h2 id="arrangements-title" className="t-section">
            {arrangementsIntro.heading}
          </h2>
          <p className="section-head__intro">{arrangementsIntro.intro}</p>
        </header>
        <ul className="arrangements__grid">
          {featuredOfferings.map((o) => (
            <li key={o.id} className="arrangement">
              {getPhoto(o.photo) && (
                <Photo id={o.photo} ratio="3 / 2" sizes="(min-width: 1024px) 23vw, (min-width: 768px) 46vw, 100vw" className="arrangement__photo" />
              )}
              <h3 className="t-card arrangement__name">{o.name}</h3>
              <p className="arrangement__summary">{o.summary}</p>
              <Link href={`/inquire?offering=${o.id}`} className="link arrangement__cta">
                {arrangementsIntro.ctaLabel}
                <span className="sr-only"> about {o.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        {moreOfferings.length > 0 && (
          <details className="disclosure arrangements__more">
            <summary className="disclosure__summary">
              {arrangementsIntro.moreLabel}
              <span className="toggle" aria-hidden="true" />
            </summary>
            <ul className="more-list">
              {moreOfferings.map((o) => (
                <li key={o.id} className="more-list__row">
                  <h3 className="more-list__name">{o.name}</h3>
                  <p className="more-list__summary">{o.summary}</p>
                  <Link href={`/inquire?offering=${o.id}`} className="link more-list__cta">
                    {arrangementsIntro.ctaLabel}
                    <span className="sr-only"> about {o.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
