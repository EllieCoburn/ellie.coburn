import { noteLabel, type ServiceNote } from "@/content/notes";
import type { ServiceSlug } from "@/content/types";
import { Photo, hasPicture } from "@/components/Photo";

/**
 * "A Note from Ellie" (DESIGN.md §7.10): a personal letter on a service page. Warm
 * band; on desktop the letter takes about 55% and a photograph about 45%. Without a
 * photograph the letter stands alone at a reading width. No card, rule, button,
 * quotation mark or icon.
 */
export function PersonalNote({ note, service }: { note: ServiceNote; service: ServiceSlug }) {
  // A photograph chosen for the note's subject (preview-only stock today), never
  // Ellie's portrait (Ellie, 2026-12-20).
  const photoId = `note-${service}`;
  const portrait = hasPicture(photoId) ? photoId : null;
  return (
    <section className="section tone-warm pnote" aria-labelledby="pnote-title">
      <div className={`wrap pnote__grid${portrait ? " pnote__grid--photo" : ""}`}>
        <div className="pnote__letter">
          <p className="pnote__label">{noteLabel}</p>
          <h2 id="pnote-title" className="t-section pnote__heading">
            {note.heading}
          </h2>
          <div className="pnote__body">
            {note.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="pnote__sign">{note.signature}</p>
        </div>
        {portrait && (
          <div className="pnote__media">
            <Photo id={portrait} ratio="4 / 5" sizes="(min-width: 1024px) 38vw, 44vw" />
          </div>
        )}
      </div>
    </section>
  );
}
