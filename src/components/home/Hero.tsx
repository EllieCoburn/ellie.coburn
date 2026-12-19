import { hero } from "@/content/home";
import { Photo, hasPicture } from "@/components/Photo";

/**
 * Homepage hero (DESIGN.md §6.1): the statement, one line on what and where, one
 * action, and the hero photograph taking about 55% of the width. Without a photograph
 * (or placeholder) the statement stands alone; nothing is drawn in its place.
 */
export function Hero() {
  const photo = hasPicture("hero");
  return (
    <section className={`hero${photo ? " hero--photo" : ""}`} aria-labelledby="hero-title">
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
          </div>
        </div>
        {photo && (
          <div className="hero__media">
            <Photo id="hero" priority sizes="(min-width: 1024px) 55vw, 100vw" className="hero__photo" />
          </div>
        )}
      </div>
    </section>
  );
}
