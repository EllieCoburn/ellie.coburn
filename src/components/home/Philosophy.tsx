import { philosophy } from "@/content/about";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich } from "@/components/Rich";

/** Pattern G on deep olive: the page's one reflective moment (DESIGN.md §6.2). */
export function Philosophy() {
  const hasPhoto = Boolean(getPhoto(philosophy.photo));
  const [first, ...rest] = philosophy.paragraphs;
  return (
    <section className="band band--deep-olive on-dark philosophy" aria-labelledby="philosophy-title">
      <div className="wrap grid">
        <Rich as="h2" id="philosophy-title" className="t-section philosophy__title" text={philosophy.heading} />
        <div className="philosophy__text">
          <p className="t-lead">{first}</p>
          <div className="prose">
            {rest.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        {hasPhoto && (
          <div className="philosophy__media">
            <Photo id={philosophy.photo} ratio="4 / 5" sizes="(min-width: 1024px) 22vw, 70vw" />
          </div>
        )}
      </div>
    </section>
  );
}
