import { servicesIndex } from "@/content/home";
import { publishedServices, serviceHref } from "@/content/services";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { ServiceIndex, type IndexRow } from "./ServiceIndex";

export function Services() {
  const rows: IndexRow[] = publishedServices.map((s) => ({
    slug: s.slug,
    number: s.number,
    name: s.name,
    shortLine: s.shortLine,
    plateLine: s.plateLine,
    accent: s.accent,
    href: serviceHref(s.slug),
    photo: getPhoto(s.photos.index) ? <Photo id={s.photos.index} ratio="4 / 5" sizes="(min-width: 1024px) 30vw, 100vw" /> : null,
  }));

  return (
    <section id="services" className="services pt-chapter pb-chapter" aria-labelledby="services-title">
      <div className="wrap">
        <header className="grid services__head">
          <div className="services__heading">
            <p className="t-index muted">{servicesIndex.label}</p>
            <Rich as="h2" id="services-title" className="t-section" text={servicesIndex.heading} />
          </div>
          <p className="t-lead services__intro">{servicesIndex.intro}</p>
        </header>
        <ServiceIndex rows={rows} />
      </div>
    </section>
  );
}
