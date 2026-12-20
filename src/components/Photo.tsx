import Image from "next/image";
import { SHOW_PHOTO_PLACEHOLDERS, getPhoto, getStockPreview, hasPicture, photos } from "@/content/photography";

/**
 * Renders an approved photograph from the manifest, or nothing. Callers check
 * `getPhoto(id)` first to choose their typographic composition when it returns null
 * (DESIGN.md §11). While SHOW_PHOTO_PLACEHOLDERS is on, an empty slot shows a plain
 * tonal placeholder instead; callers use `hasPicture(id)` to choose the photographic
 * composition in that case.
 */
export function Photo({
  id,
  sizes,
  priority = false,
  className = "",
  ratio,
  decorative = false,
}: {
  id: string | undefined;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Force a crop, e.g. "4 / 5". Defaults to the photograph's own ratio. */
  ratio?: string;
  /** Empty alt text, for a photograph inside a link already named by its text. */
  decorative?: boolean;
}) {
  // Preview deployments only: a stock photograph in an empty slot (photography.ts).
  const photo = getPhoto(id) ?? getStockPreview(id);
  if (!photo) {
    // Temporary placeholder (photography.ts, SHOW_PHOTO_PLACEHOLDERS): a plain tonal
    // block at the slot's ratio, hidden from assistive technology.
    const index = photos.findIndex((x) => x.id === id);
    if (!SHOW_PHOTO_PLACEHOLDERS || index < 0) return null;
    const slot = photos[index];
    return (
      <div
        className={`photo photo--placeholder ${className}`}
        data-tone={((index + (index >> 1)) % 4) + 1}
        style={{ aspectRatio: ratio ?? `${slot.width} / ${slot.height}` }}
        aria-hidden="true"
      />
    );
  }
  return (
    <figure
      className={`photo ${className}`}
      style={{ aspectRatio: ratio ?? `${photo.width} / ${photo.height}` }}
    >
      <Image
        src={photo.src}
        alt={decorative ? "" : photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        priority={priority}
        style={{ objectPosition: photo.focal ?? "50% 50%" }}
      />
    </figure>
  );
}

export { getPhoto, hasPicture };
