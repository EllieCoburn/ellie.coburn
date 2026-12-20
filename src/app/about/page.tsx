import type { Metadata } from "next";
import Link from "next/link";
import { seo } from "@/content/seo";
import { about } from "@/content/about";
import { Photo, getPhoto, hasPicture } from "@/components/Photo";
import { PhotoStrip, type StripPhoto } from "@/components/about/PhotoStrip";

export const metadata: Metadata = {
  title: seo.about.title,
  description: seo.about.description,
  alternates: { canonical: "/about" },
  openGraph: { title: seo.about.title, description: seo.about.description, url: "/about", images: [seo.ogImage] },
};

/**
 * About (DESIGN.md §7.6): Ellie's portrait, her full approved biography in her own
 * words (EDITORIAL_GUIDELINES.md §10), and her Education & Professional
 * Qualifications in four lists, then her family photographs and personal note.
 */
export default function AboutPage() {
  const portrait = hasPicture(about.photos.portrait) ? about.photos.portrait : null;
  // Only approved photographs reach the browser.
  const family: StripPhoto[] = about.photos.family.flatMap((id) => {
    const p = getPhoto(id);
    return p ? [{ id: p.id, src: p.src, alt: p.alt, width: p.width, height: p.height }] : [];
  });
  return (
    <>
      <section className="section about-page" aria-labelledby="about-title">
        <div className={`wrap about-page__grid${portrait ? " about-page__grid--photo" : ""}`}>
          {portrait && (
            <div className="about-page__media">
              <Photo id={portrait} priority ratio="4 / 5" sizes="(min-width: 1024px) 38vw, 100vw" />
            </div>
          )}
          <div className="about-page__body">
            <h1 id="about-title" className="t-page about-page__name">
              {about.heading}
            </h1>
            {about.bio.map((p, i) => (
              <p key={p} className={i === 0 ? "t-lead" : undefined}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="section tone-warm" aria-labelledby="qualifications-title">
        <div className="wrap about-quals">
          <h2 id="qualifications-title" className="t-subsection about-quals__title">
            {about.ctaLabel}
          </h2>
          <div className="about-quals__groups">
            {about.background.groups.map((g) => (
              <div key={g.title} className="about-quals__group">
                <h3 className="t-label about-quals__group-title">{g.title}</h3>
                <ul className="plain-list">
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-photos">
        <div className="wrap">
          {family.length > 0 && <PhotoStrip photos={family} label="Photographs of Ellie with family" />}
          <div className="about-personal">
            {about.personal.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="actions about-personal__actions">
              <Link href="/inquire" className="btn btn--primary">
                Inquire About Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
