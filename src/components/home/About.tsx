import { about } from "@/content/about";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich, rich } from "@/components/Rich";

/**
 * About. With an approved portrait: portrait beside the biography. Without one: a
 * two-column text spread with the pull sentence in the margin (DESIGN.md §7.4, pattern H).
 * The background opens below as a disclosure, so the homepage stays short.
 */
export function About() {
  const hasPortrait = Boolean(getPhoto(about.photos.portrait));
  const [lead, ...rest] = about.bio;
  const body = rest.filter((p) => p !== about.pullSentence);

  return (
    <section id="about" className="about pt-breath" aria-labelledby="about-title">
      <div className="wrap grid about__grid">
        <header className="about__head">
          <p className="t-index muted">{about.label}</p>
          <Rich as="h2" id="about-title" className="t-section" text={about.headline} />
        </header>

        {hasPortrait && (
          <div className="about__portrait">
            <Photo id={about.photos.portrait} ratio="4 / 5" sizes="(min-width: 1024px) 34vw, 100vw" />
          </div>
        )}

        <div className="about__body">
          <p className="t-lead">{lead}</p>
          <div className="prose about__prose">
            {body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        <aside className="about__margin">
          <p className="t-sub about__pull">
            <em>{about.pullSentence}</em>
          </p>
          <Photo id={about.photos.detail} ratio="4 / 5" className="about__detail" sizes="(min-width: 1024px) 20vw, 60vw" />
        </aside>

        <details className="about__more">
          <summary className="about__summary">
            <span className="link link-arrow">{about.ctaLabel}</span>
          </summary>
          <div className="about__background">
            <Rich as="h3" className="t-sub" text={about.background.heading} />
            <p className="t-lead measure-lead about__background-lead">{rich(about.background.lead)}</p>
            <div className="ledger ledger--3">
              {about.background.groups.map((g) => (
                <div key={g.title} className="ledger__col">
                  <h4 className="ledger__title">{g.title}</h4>
                  <ul className="ledger__list">
                    {g.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
