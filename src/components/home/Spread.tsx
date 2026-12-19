import Link from "next/link";
import { hero } from "@/content/home";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich } from "@/components/Rich";

/**
 * The homepage opening (DESIGN.md §6.2 A). The title runs across the page; the supporting
 * line and the actions sit beneath it in two columns. With an approved hero photograph,
 * the text takes the left columns and the photograph bleeds off the right edge.
 */
export function Spread() {
  const hasPhoto = Boolean(getPhoto("hero"));
  return (
    <section className={`spread${hasPhoto ? " spread--photo" : ""}`} aria-labelledby="spread-title">
      <div className="wrap grid spread__grid">
        <Rich as="h1" id="spread-title" className="t-hero spread__title" text={hero.statement} />
        {/* A word joiner after hyphens keeps "grown-ups" together when the line wraps. */}
        <p className="t-lead spread__supporting">{hero.supporting.replace(/(\w)-(\w)/g, "$1-\u2060$2")}</p>
        <div className="spread__side">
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
        {hasPhoto && (
          <div className="spread__media">
            <Photo id="hero" ratio="4 / 5" priority sizes="(min-width: 1024px) 38vw, 100vw" />
          </div>
        )}
      </div>
    </section>
  );
}
