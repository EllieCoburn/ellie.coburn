import Link from "next/link";
import { publishedServices, serviceHref } from "@/content/services";
import { Photo, hasPicture } from "@/components/Photo";
import { Arrow } from "@/components/Arrow";

/**
 * The photographic service gallery (DESIGN.md §6.2): each entry is one photograph, the
 * service name and a small arrow, and the whole entry is one link. Four columns from
 * 1024px, two below. Every detail lives on the service's own page. Without
 * photographs the entries become a compact typographic index (name and arrow).
 */
export function ServiceGallery({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const withPictures = publishedServices.every((s) => hasPicture(s.photos.card));
  const Name = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className={`gallery${withPictures ? " gallery--photos" : ""}`}>
      {publishedServices.map((s) => (
        <li key={s.slug} className="gallery__item">
          <Link href={serviceHref(s.slug)} className="gallery__link">
            {withPictures && (
              <Photo
                id={s.photos.card}
                decorative
                ratio="4 / 5"
                sizes="(min-width: 1024px) 23vw, 46vw"
                className="gallery__photo"
              />
            )}
            <Name className="gallery__name">
              <span className="gallery__label">{s.name}</span>
              <Arrow />
            </Name>
          </Link>
        </li>
      ))}
    </ul>
  );
}
