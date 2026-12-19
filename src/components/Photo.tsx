import Image from "next/image";
import { getPhoto } from "@/content/photography";

/**
 * Renders an approved photograph from the manifest, or nothing. Callers check
 * `getPhoto(id)` first to choose their typographic composition when it returns null
 * (DESIGN.md §7.4). Never shows a placeholder box.
 */
export function Photo({
  id,
  sizes,
  priority = false,
  className = "",
  ratio,
}: {
  id: string | undefined;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Force a crop, e.g. "4 / 5". Defaults to the photograph's own ratio. */
  ratio?: string;
}) {
  const photo = getPhoto(id);
  if (!photo) return null;
  return (
    <figure
      className={`photo ${className}`}
      style={{ aspectRatio: ratio ?? `${photo.width} / ${photo.height}` }}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        priority={priority}
        style={{ objectPosition: photo.focal ?? "50% 50%" }}
      />
    </figure>
  );
}

export { getPhoto };
