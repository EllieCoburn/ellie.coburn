import Link from "next/link";
import { servicesIntro } from "@/content/home";
import { publishedServices, serviceHref } from "@/content/services";
import { Photo, getPhoto } from "@/components/Photo";
import { Arrow } from "@/components/Arrow";

/**
 * The eight services (DESIGN.md §6, pattern 2): four by two on wide screens. Each entry is
 * a photograph (when approved), the name, one useful sentence and a few concrete
 * examples. The whole entry is one link. Without photographs the entries stay
 * typographic; nothing is drawn in place of a missing image.
 */
export function ServiceCollection() {
  const withPhotos = publishedServices.some((s) => getPhoto(s.photos.card));
  return (
    <section id="services" className="section collection" aria-labelledby="services-title">
      <div className="wrap">
        <header className="section-head">
          <h2 id="services-title" className="t-section">
            {servicesIntro.heading}
          </h2>
          <p className="section-head__intro">{servicesIntro.intro}</p>
        </header>
        <ul className={`collection__grid${withPhotos ? " collection__grid--photos" : ""}`}>
          {publishedServices.map((s) => (
            <li key={s.slug} className="svc">
              {getPhoto(s.photos.card) && (
                <Photo id={s.photos.card} ratio="4 / 5" sizes="(min-width: 1200px) 23vw, (min-width: 640px) 46vw, 100vw" className="svc__photo" />
              )}
              <h3 className="t-service svc__name">
                <Link href={serviceHref(s.slug)} className="svc__link">
                  {s.name}
                </Link>
              </h3>
              <p className="svc__summary">{s.summary}</p>
              <ul className="svc__highlights">
                {s.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <span className="svc__more" aria-hidden="true">
                {servicesIntro.linkLabel}
                <Arrow />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
