import { about } from "@/content/about";
import { Photo, getPhoto } from "@/components/Photo";

/**
 * About (DESIGN.md §6, pattern 3). A compact editorial spread: the heading and a short
 * list of facts on the left, the biography on the right, and the full background behind
 * a disclosure. The hero already shows the portrait, so a photograph appears here only
 * when a second, different one is approved.
 */
export function AboutEllie() {
  const [lead, ...rest] = about.bio;
  const photo = getPhoto(about.photos.atWork) ? about.photos.atWork : null;
  return (
    <section id="about" className="section tone-warm about" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <div className="about__side">
          <h2 id="about-title" className="t-section">
            {about.headline}
          </h2>
          {photo && <Photo id={photo} ratio="4 / 5" sizes="(min-width: 1024px) 28vw, 100vw" className="about__photo" />}
          <dl className="facts">
            {about.facts.map((f) => (
              <div key={f.label} className="facts__row">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="about__body">
          <p className="t-lead about__lead">{lead}</p>
          {rest.map((p) => (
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
                  <h3 className="t-label">{g.title}</h3>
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
