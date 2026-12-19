import { about } from "@/content/about";
import { Photo, getPhoto } from "@/components/Photo";

/**
 * About (DESIGN.md §6, pattern 3). Two columns: the approved portrait on the left;
 * name and designation in the wordmark style, the biography and an
 * "Education & Professional Qualifications" disclosure on the right. Without an approved
 * portrait the text takes the full width; nothing is drawn in its place.
 */
export function AboutEllie() {
  const portrait = getPhoto(about.photos.portrait) ? about.photos.portrait : null;
  return (
    <section id="about" className="section tone-warm about" aria-labelledby="about-title">
      <div className={`wrap about__grid${portrait ? " about__grid--photo" : ""}`}>
        {portrait && (
          <div className="about__media">
            <Photo id={portrait} ratio="4 / 5" sizes="(min-width: 1024px) 38vw, 100vw" className="about__photo" />
          </div>
        )}
        <div className="about__body">
          <h2 id="about-title" className="about__name">
            {about.heading}
          </h2>
          {about.bio.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <details className="disclosure about__more">
            <summary className="disclosure__summary">
              {about.ctaLabel}
              <span className="toggle" aria-hidden="true" />
            </summary>
            <div className="about__background">
              {about.background.groups.map((g) => (
                <div key={g.title} className="about__group">
                  <h3 className="about__group-title">{g.title}</h3>
                  <ul className="plain-list">
                    {g.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
