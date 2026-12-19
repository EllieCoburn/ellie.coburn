import Link from "next/link";
import { hero } from "@/content/home";
import { publishedServices, serviceHref } from "@/content/services";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich } from "@/components/Rich";

/**
 * Pattern A, the homepage opening (DESIGN.md §6.2). Title page on the left; on the right
 * either the approved hero photograph bleeding off the edge or the contents page.
 */
export function Spread() {
  const hasPhoto = Boolean(getPhoto("hero"));
  return (
    <section className="spread" aria-labelledby="spread-title">
      <div className="wrap grid spread__grid">
        <div className="spread__text">
          <p className="t-index muted">{hero.label}</p>
          <Rich as="h1" id="spread-title" className="t-hero spread__title" text={hero.statement} />
          <p className="t-lead spread__supporting">{hero.supporting}</p>
          <p className="t-small muted spread__line">{hero.serviceLine}</p>
          <div className="actions actions--stack spread__actions">
            <a href={hero.primaryCta.href} className="btn btn--primary">
              {hero.primaryCta.label}
            </a>
            <Link href={hero.secondaryCta.href} className="link link-arrow">
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>

        {hasPhoto ? (
          <div className="spread__media">
            <Photo id="hero" ratio="4 / 5" priority sizes="(min-width: 1024px) 38vw, 100vw" />
          </div>
        ) : (
          <nav className="spread__contents" aria-labelledby="contents-label">
            <p id="contents-label" className="t-index muted">
              {hero.contentsLabel}
            </p>
            <ol className="contents rows">
              {publishedServices.map((s) => (
                <li key={s.slug}>
                  <Link href={serviceHref(s.slug)} className="contents__link">
                    <span className="num">{s.number}</span>
                    <span className="contents__name">{s.name}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </section>
  );
}
