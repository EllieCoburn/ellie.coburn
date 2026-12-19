import Link from "next/link";
import { hero } from "@/content/home";
import { Photo, getPhoto } from "@/components/Photo";

/**
 * Homepage hero (DESIGN.md §6, pattern 1): the statement, one line on what and where,
 * two actions, and a photograph of Ellie taking roughly 55% of the width. Uses the
 * "hero" slot when approved. Without it, a short
 * introduction to Ellie sits beside the statement (linking to About), and the services
 * follow immediately; nothing is left empty.
 */
export function Hero() {
  // The approved portrait appears in About; the hero uses only its own slot, so the
  // same photograph never appears twice on the page.
  const photoId = getPhoto("hero") ? "hero" : null;
  return (
    <section className={`hero${photoId ? " hero--photo" : ""}`} aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__text">
          <h1 id="hero-title" className="t-hero hero__title">
            {hero.statement}
          </h1>
          <p className="t-lead hero__supporting">{hero.supporting}</p>
          <div className="actions hero__actions">
            <a href={hero.primaryCta.href} className="btn btn--primary">
              {hero.primaryCta.label}
            </a>
            <Link href={hero.secondaryCta.href} className="btn btn--secondary">
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>
        {!photoId && (
          <aside className="hero__intro" aria-label="About Ellie">
            <p className="hero__intro-name">{hero.introduction.name}</p>
            <p>{hero.introduction.text}</p>
            <a href={hero.introduction.href} className="link">
              {hero.introduction.linkLabel}
            </a>
          </aside>
        )}
        {photoId && (
          <div className="hero__media">
            <Photo id={photoId} priority sizes="(min-width: 1024px) 55vw, 100vw" className="hero__photo" />
            <p className="hero__caption">{hero.caption}</p>
          </div>
        )}
      </div>
    </section>
  );
}
