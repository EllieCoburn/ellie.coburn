import { about } from "@/content/about";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich, rich } from "@/components/Rich";

/**
 * About. With an approved portrait: the portrait on the left, the biography beside it.
 * Without one: a two-column text spread with the pull sentence in the margin
 * (DESIGN.md §7.4, pattern H). The background opens below as a disclosure.
 */
export function About() {
  const hasPortrait = Boolean(getPhoto(about.photos.portrait));
  const [lead, ...rest] = about.bio;
  // With a portrait there's no margin, so the pull sentence stays in the text.
  const body = hasPortrait ? rest : rest.filter((p) => p !== about.pullSentence);

  return (
    <section
      id="about"
      className={`about pt-chapter${hasPortrait ? " about--portrait" : ""}`}
      aria-labelledby="about-title"
    >
      <div className="wrap grid about__grid">
        <header className="about__head">
          <Rich as="h2" id="about-title" className="t-section" text={about.headline} />
        </header>

        {hasPortrait && (
          <div className="about__portrait">
            <Photo id={about.photos.portrait} ratio="4 / 5" sizes="(min-width: 1024px) 40vw, 100vw" />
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

        {!hasPortrait && (
          <aside className="about__margin">
            <p className="t-sub about__pull">
              <em>{about.pullSentence}</em>
            </p>
          </aside>
        )}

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
