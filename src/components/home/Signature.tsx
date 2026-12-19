import Link from "next/link";
import { publishedOfferings, signatureIntro } from "@/content/signature-offerings";
import { publishedServices } from "@/content/services";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import type { SignatureOffering } from "@/content/types";

function serviceNames(o: SignatureOffering) {
  return o.services
    .map((slug) => publishedServices.find((s) => s.slug === slug)?.name)
    .filter(Boolean)
    .join(" · ");
}

/**
 * Signature Offerings: the featured few as full index entries (pattern E with a ledger
 * of inclusions), the rest in an expandable index. No cards, no tiers (DESIGN.md §16).
 * Each has its own inquiry link that preselects the offering.
 */
export function Signature() {
  const featured = publishedOfferings.filter((o) => o.featured);
  const more = publishedOfferings.filter((o) => !o.featured);

  return (
    <section id="signature" className="signature pt-chapter pb-chapter" aria-labelledby="signature-title">
      <div className="wrap">
        <header className="grid signature__head">
          <Rich as="h2" id="signature-title" className="t-section signature__title" text={signatureIntro.heading} />
          <div className="signature__intro">
            <p className="t-lead">{signatureIntro.copy}</p>
            <p className="t-small muted">{signatureIntro.note}</p>
          </div>
        </header>

        <ol className="rows offerings">
          {featured.map((o, i) => (
            <li key={o.id} className="offering">
              <div className="grid offering__grid">
                <span className="num offering__num">{String(i + 1).padStart(2, "0")}</span>
                <div className="offering__main">
                  <h3 className="t-sub offering__name">{o.name}</h3>
                  <p className="offering__summary">{o.summary}</p>
                  <p className="t-small muted offering__services">{serviceNames(o)}</p>
                </div>
                {o.inclusions.length > 0 && (
                  <div className="offering__inclusions">
                    <p className="t-index muted">Things we might include</p>
                    <ul className="offering__list t-small">
                      {o.inclusions.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {getPhoto(o.photo) && (
                  <div className="offering__media">
                    <Photo id={o.photo} ratio="4 / 5" sizes="(min-width: 1024px) 18vw, 100vw" />
                  </div>
                )}
                <Link href={`/inquire?offering=${o.id}`} className="link link-arrow t-small offering__cta">
                  Ask about {o.name}
                </Link>
              </div>
            </li>
          ))}
        </ol>

        {more.length > 0 && (
          <details className="more-offerings">
            <summary className="more-offerings__summary">
              <span className="t-sub">
                {more.length === 1 ? "One more offering" : `${more.length} more offerings`}
              </span>
              <span className="toggle" aria-hidden="true" />
            </summary>
            <ol className="rows more-offerings__list">
              {more.map((o, i) => (
                <li key={o.id} className="grid more-offering">
                  <span className="num">{String(featured.length + i + 1).padStart(2, "0")}</span>
                  <h3 className="t-lead more-offering__name">{o.name}</h3>
                  <p className="t-small more-offering__summary">
                    {o.summary}
                    {o.inclusions.length > 0 && <span className="muted"> {o.inclusions.join(", ")}.</span>}
                  </p>
                  <Link href={`/inquire?offering=${o.id}`} className="link link-arrow t-small more-offering__cta">
                    <span className="sr-only">{o.name}: </span>Ask about this
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </section>
  );
}
