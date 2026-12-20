import type { Metadata } from "next";
import { seo } from "@/content/seo";
import { servicesIntro } from "@/content/home";
import { ServiceGallery } from "@/components/home/ServiceGallery";
import { jsonLd, servicesListSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: seo.services.title,
  description: seo.services.description,
  alternates: { canonical: "/services" },
  openGraph: { title: seo.services.title, description: seo.services.description, url: "/services", images: [seo.ogImage] },
};

/**
 * All services (DESIGN.md §7.7): the page title, one line and the photographic gallery.
 */
export default function ServicesPage() {
  return (
    <>
      <section className="section services-page" aria-labelledby="services-title">
        <div className="wrap">
          <header className="services-page__head">
            <h1 id="services-title" className="t-page">
              {servicesIntro.heading}
            </h1>
            <p className="t-lead services-page__intro">{servicesIntro.intro}</p>
          </header>
          <ServiceGallery headingLevel={2} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(servicesListSchema())} />
    </>
  );
}
