import { openingStatement } from "@/content/about";
import { Photo, getPhoto } from "@/components/Photo";
import { rich } from "@/components/Rich";

/** Pattern D (or C with an approved detail photograph). DESIGN.md §6.2. */
export function Opening() {
  const [first, ...rest] = openingStatement;
  const last = rest.pop();
  const hasPhoto = Boolean(getPhoto("opening-detail"));
  return (
    <section className={`opening pt-chapter${hasPhoto ? " opening--plate" : ""}`} aria-label="Introduction">
      <div className="wrap grid">
        {hasPhoto && (
          <div className="opening__media">
            <Photo id="opening-detail" ratio="4 / 5" sizes="(min-width: 1024px) 30vw, 100vw" />
          </div>
        )}
        <div className="opening__text">
          <p className="t-section opening__first">{rich(first)}</p>
          {rest.map((p) => (
            <p key={p} className="t-lead opening__body">
              {rich(p)}
            </p>
          ))}
          {last && <p className="t-sub opening__last">{rich(last)}</p>}
        </div>
      </div>
    </section>
  );
}
