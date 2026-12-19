import type { LegalSection } from "@/content/legal";

/** Privacy and Terms: section titles beside a readable body column. */
export function LegalPage({
  heading,
  intro,
  updated,
  sections,
}: {
  heading: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <article className="wrap legal">
      <header className="legal__head">
        <h1 className="t-page">{heading}</h1>
        <p className="t-lead legal__intro">{intro}</p>
        <p className="small muted">Last updated {updated}</p>
      </header>
      <div className="legal__body">
        {sections.map((s) => (
          <section key={s.heading} className="legal__section">
            <h2 className="legal__title">{s.heading}</h2>
            <div className="prose legal__text">
              {s.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {s.items && (
                <ul className="legal__items">
                  {s.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
