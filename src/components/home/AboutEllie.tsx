import Link from "next/link";
import { about } from "@/content/about";
import { aboutIntro } from "@/content/home";
import { Photo, hasPicture } from "@/components/Photo";
import { Arrow } from "@/components/Arrow";

/**
 * Homepage About (DESIGN.md §6.3): the approved portrait, Ellie's name and designation,
 * the opening paragraph of her biography (her wording), and a link to the full
 * biography and qualifications on /about. Without the portrait the text stands alone.
 */
export function AboutEllie() {
  const portrait = hasPicture(about.photos.portrait) ? about.photos.portrait : null;
  return (
    <section id="about" className="section tone-warm about-home" aria-labelledby="about-title">
      <div className={`wrap about-home__grid${portrait ? " about-home__grid--photo" : ""}`}>
        {portrait && (
          <div className="about-home__media">
            <Photo id={portrait} ratio="4 / 5" sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw" />
          </div>
        )}
        <div className="about-home__body">
          <h2 id="about-title" className="t-section about-home__name">
            {about.heading}
          </h2>
          <p className="t-lead">{about.bio[0]}</p>
          <Link href={aboutIntro.href} className="link link--onward about-home__link">
            {aboutIntro.linkLabel}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
