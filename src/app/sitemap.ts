import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { publishedServices, serviceHref } from "@/content/services";
import { hasPublishedRates } from "@/content/pricing";

/** Published pages only. Unpublished services and /thank-you are never listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    ...publishedServices.map((s) => ({
      url: `${site.url}${serviceHref(s.slug)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...(hasPublishedRates()
      ? [{ url: `${site.url}/investment`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 }]
      : []),
    { url: `${site.url}/questions`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/inquire`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    { url: `${site.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
