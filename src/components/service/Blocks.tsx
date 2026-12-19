import type { Service, ServiceBlock, ServiceCategory } from "@/content/types";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich, rich } from "@/components/Rich";

type Interval = "breath" | "chapter";

/**
 * Renders a service page's block sequence (DESIGN.md §6.2, §15). Each block is a
 * pattern; the sequence differs per chapter in services.ts.
 */
export function Blocks({ service }: { service: Service }) {
  // Alternate intervals so no two consecutive gaps match (DESIGN.md §5.2). A band
  // carries its own padding, so the block after it starts a fresh alternation.
  const intervals: Interval[] = [];
  let previous: Interval = "breath";
  for (const block of service.blocks) {
    const interval: Interval = previous === "chapter" ? "breath" : "chapter";
    intervals.push(interval);
    previous = block.type === "band" ? "breath" : interval;
  }
  return (
    <>
      {service.blocks.map((block, i) => (
        <Block key={i} block={block} service={service} interval={intervals[i]} />
      ))}
    </>
  );
}

function Block({ block, service, interval }: { block: ServiceBlock; service: Service; interval: Interval }) {
  const pt = `pt-${interval}`;
  switch (block.type) {
    case "body":
      return (
        <section className={`sblock sbody ${pt}`} aria-label="Introduction">
          <div className="wrap grid">
            <div className="sbody__text prose">
              {service.body.map((p, i) => (
                <p key={p} className={i === service.body.length - 1 && p.length < 40 ? "t-sub sbody__coda" : undefined}>
                  {rich(p)}
                </p>
              ))}
            </div>
          </div>
        </section>
      );

    case "statement":
      return (
        <section className={`sblock statement ${pt}`}>
          <div className="wrap grid">
            <p className="t-sub statement__text">{rich(block.text)}</p>
          </div>
        </section>
      );

    case "ledger":
      return (
        <section className={`sblock ${pt}`} aria-label={block.heading ? undefined : "What's included"}>
          <div className="wrap">
            {block.heading && <Rich as="h2" className="t-service sblock__heading" text={block.heading} />}
            {block.note && <p className="t-small muted measure sblock__note">{block.note}</p>}
            <div className={`ledger ledger--${block.columns ?? 3} sblock__ledger`}>
              {block.categories.map((c) => (
                <Category key={c.title} c={c} />
              ))}
            </div>
          </div>
        </section>
      );

    case "chapters":
      return (
        <section className={`sblock ${pt}`}>
          <div className="wrap grid chapters__head">
            {block.heading && <Rich as="h2" className="t-service chapters__heading" text={block.heading} />}
            {block.note && <p className="t-small muted chapters__note">{block.note}</p>}
          </div>
          <div className="wrap">
            <ol className="rows chapters">
              {block.categories.map((c) => (
                <li key={c.title} className="grid chapter-row">
                  {c.number && <span className="num chapter-row__num">{c.number}</span>}
                  {/* h3 under a section heading; h2 when the block has none (no skipped levels). */}
                  {block.heading ? (
                    <h3 className="t-sub chapter-row__title">{c.title}</h3>
                  ) : (
                    <h2 className="t-sub chapter-row__title">{c.title}</h2>
                  )}
                  <div className="chapter-row__detail">
                    {c.description && <p>{c.description}</p>}
                    {c.items && c.items.length > 0 && (
                      <ul className="chapter-row__items t-small">
                        {c.items.map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case "band": {
      const dark = block.tone !== "linen";
      const hasPhoto = Boolean(getPhoto(block.photo));
      const [first, ...rest] = block.paragraphs;
      return (
        <section className={`sblock band band--${block.tone} sband${dark ? " on-dark" : ""}`}>
          <div className="wrap grid">
            <Rich as="h2" className="t-section sband__title" text={block.heading} />
            <div className="sband__text">
              <p className="t-lead">{rich(first)}</p>
              {rest.length > 0 && (
                <div className="prose sband__prose">
                  {rest.map((p) => (
                    <p key={p}>{rich(p)}</p>
                  ))}
                </div>
              )}
            </div>
            {hasPhoto && (
              <div className="sband__media">
                <Photo id={block.photo} ratio="4 / 5" sizes="(min-width: 1024px) 25vw, 100vw" />
              </div>
            )}
          </div>
        </section>
      );
    }

    case "moments":
      return (
        <section className={`sblock ${pt}`}>
          <div className="wrap grid moments__head">
            <Rich as="h2" className="t-service moments__heading" text={block.heading} />
            {block.intro && <p className="t-lead moments__intro">{rich(block.intro)}</p>}
          </div>
          <div className="wrap">
            <dl className="rows moments">
              {block.moments.map((m) => (
                <div key={m.title} className="grid moment">
                  <dt className="t-lead moment__title">{m.title}</dt>
                  <dd className="moment__text">{m.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      );

    case "flow":
      return (
        <section className={`sblock flow ${pt}`}>
          <div className="wrap grid">
            <Rich as="h2" className="t-index muted flow__heading" text={block.heading.replace(/\.$/, "")} />
            <ul className="t-sub flow__list">
              {block.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        </section>
      );

    case "notes":
      return (
        <section className={`sblock ${pt}`} aria-label={block.heading ? undefined : "Good to know"}>
          <div className="wrap grid notes">
            {block.heading && <Rich as="h2" className="t-sub notes__heading" text={block.heading} />}
            <dl className="notes__list">
              {block.notes.map((n) => (
                <div key={n.title} className="note">
                  <dt className="note__title">{n.title}</dt>
                  <dd className="t-small muted note__text">{n.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      );

    case "plate": {
      const photo = getPhoto(block.photo);
      if (photo) {
        return (
          <section className={`sblock ${pt}`}>
            <div className={`wrap grid splate splate--${block.side}`}>
              <div className="splate__media">
                <Photo id={block.photo} sizes="(min-width: 1024px) 55vw, 100vw" />
              </div>
              {(block.text || block.caption) && (
                <p className="t-small muted splate__caption">{block.text ?? block.caption}</p>
              )}
            </div>
          </section>
        );
      }
      // No approved photograph: the plate becomes a Statement (DESIGN.md §7.4).
      const text = block.text ?? block.caption;
      if (!text) return null;
      return (
        <section className={`sblock statement statement--${block.side} ${pt}`}>
          <div className="wrap grid">
            <p className="t-section statement__text">{rich(text)}</p>
          </div>
        </section>
      );
    }
  }
}

function Category({ c }: { c: ServiceCategory }) {
  return (
    <div className="ledger__col">
      <h3 className="ledger__title">
        {c.number && <span className="num ledger__num">{c.number}</span>}
        {c.title}
      </h3>
      {c.description && <p className="ledger__desc">{c.description}</p>}
      {c.items && (
        <ul className="ledger__list">
          {c.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
