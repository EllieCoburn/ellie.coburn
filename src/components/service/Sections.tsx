import type { Service, ServiceSection } from "@/content/types";
import { anchorId } from "@/content/services";
import { Photo, getPhoto } from "@/components/Photo";

/**
 * Renders a service page's sections (DESIGN.md §7). Layout follows the content: a
 * heading never gets a column to itself, and lists fill the width they're given.
 */
export function Sections({ service }: { service: Service }) {
  return (
    <>
      {service.sections.map((section) => (
        <Section key={section.id} section={section} />
      ))}
    </>
  );
}

function Section({ section }: { section: ServiceSection }) {
  switch (section.type) {
    case "groups":
      return (
        <section id={section.id} className="section sgroups" aria-labelledby={`${section.id}-title`}>
          <div className="wrap">
            <header className="section-head section-head--compact">
              <h2 id={`${section.id}-title`} className="t-subsection">
                {section.heading}
              </h2>
              {section.intro && <p className="section-head__intro">{section.intro}</p>}
            </header>
            <div className={`sgroups__grid sgroups__grid--${Math.min(section.categories.length, 3)}`}>
              {section.categories.map((c) => (
                <div key={c.title} id={anchorId(c.title)} className="sgroup">
                  <h3 className="t-card sgroup__title">{c.title}</h3>
                  {c.description && <p className="sgroup__desc">{c.description}</p>}
                  {c.items && c.items.length > 0 && (
                    <ul className="check-list">
                      {c.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "feature": {
      const hasPhoto = Boolean(getPhoto(section.photo));
      return (
        <section
          id={section.id}
          className={`section tone-warm sfeature${hasPhoto ? " sfeature--photo" : ""}`}
          aria-labelledby={`${section.id}-title`}
        >
          <div className="wrap sfeature__grid">
            <div className="sfeature__text">
              <h2 id={`${section.id}-title`} className="t-subsection">
                {section.heading}
              </h2>
              {section.text.map((p, i) => (
                <p key={p} className={i === 0 ? "t-lead-sm" : undefined}>
                  {p}
                </p>
              ))}
              {section.note && <p className="small muted">{section.note}</p>}
            </div>
            {section.items && section.items.length > 0 && (
              <ul className="check-list check-list--columns sfeature__items">
                {section.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            )}
            {hasPhoto && (
              <div className="sfeature__media">
                <Photo id={section.photo} ratio="4 / 5" sizes="(min-width: 1024px) 30vw, 100vw" />
              </div>
            )}
          </div>
        </section>
      );
    }

    case "approach":
      return (
        <section id={section.id} className="section sapproach" aria-labelledby={`${section.id}-title`}>
          <div className="wrap">
            <header className="section-head section-head--compact">
              <h2 id={`${section.id}-title`} className="t-subsection">
                {section.heading}
              </h2>
              {section.intro && <p className="section-head__intro">{section.intro}</p>}
            </header>
            <dl className="sapproach__grid">
              {section.items.map((m) => (
                <div key={m.title} className="sapproach__item">
                  <dt className="t-card">{m.title}</dt>
                  <dd>{m.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      );

    case "list":
      return (
        <section id={section.id} className="section slist" aria-labelledby={`${section.id}-title`}>
          <div className="wrap slist__grid">
            <header className="slist__head">
              <h2 id={`${section.id}-title`} className="t-subsection">
                {section.heading}
              </h2>
              {section.intro && <p className="section-head__intro">{section.intro}</p>}
            </header>
            <ul className="check-list check-list--columns slist__items">
              {section.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        </section>
      );
  }
}
