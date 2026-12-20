import { site, serviceArea } from "@/content/site";
import { publishedServices, serviceHref } from "@/content/services";
import { publicContact } from "@/content/contact";
import type { Service } from "@/content/types";
import { plain } from "@/components/Rich";

/**
 * Schema.org data. Only verified, published facts: no address, ratings, reviews,
 * prices or credentials beyond what Ellie has supplied.
 */
export function personSchema() {
  const c = publicContact();
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${site.url}/#ellie`,
    name: site.name,
    description: site.professionalIdentity,
    honorificSuffix: "M.Ed., PCD(DONA)",
    jobTitle: "Postpartum doula, early childhood educator, and family care professional",
    url: site.url,
    homeLocation: { "@type": "City", name: site.city, address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: site.region, addressCountry: site.country } },
    knowsAbout: publishedServices.map((s) => s.title ?? s.name),
    ...(c.email ? { email: c.email } : {}),
    ...(c.telHref ? { telephone: c.telHref.slice(4) } : {}),
    ...(c.instagramUrl ? { sameAs: [c.instagramUrl] } : {}),
  };
}

export function serviceSchema(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title ?? service.name,
    serviceType: plain(service.seo.title.split("|")[0].replace(/ in San Diego/i, "").trim()),
    description: service.seo.description,
    url: `${site.url}${serviceHref(service.slug)}`,
    provider: { "@id": `${site.url}/#ellie` },
    areaServed: { "@type": "City", name: serviceArea.areaServed },
  };
}

export function servicesListSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: publishedServices.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: serviceSchema(s),
    })),
  };
}

/** Serialize for a <script type="application/ld+json"> tag safely. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
