import { servicesIntro } from "@/content/home";
import { ServiceGallery } from "./ServiceGallery";

/** Homepage Services (DESIGN.md §6.2): the heading and the photographic gallery only. */
export function ServicesSection() {
  return (
    <section id="services" className="section services-home" aria-labelledby="services-title">
      <div className="wrap">
        <h2 id="services-title" className="t-section services-home__title">
          {servicesIntro.heading}
        </h2>
        <ServiceGallery />
      </div>
    </section>
  );
}
