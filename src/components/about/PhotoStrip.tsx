import type React from "react";
import Image from "next/image";

export interface StripPhoto {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * A row of whole photographs (DESIGN.md §7.6): each shown in full at one shared height,
 * never cropped. On wide screens all of them fit; on narrower ones the row scrolls
 * sideways, snapping to each photograph. The row is focusable so it can be scrolled
 * from the keyboard.
 */
export function PhotoStrip({
  photos,
  label,
}: {
  photos: StripPhoto[];
  label: string;
}) {
  if (photos.length === 0) return null;
  // The row's total width in photograph heights: on wide screens the shared height is
  // set from it so every photograph fits whole.
  const ratio = photos.reduce((sum, p) => sum + p.width / p.height, 0);
  const style = {
    "--strip-ratio": ratio.toFixed(4),
    "--strip-n": photos.length,
  } as React.CSSProperties;
  return (
    <div className="photo-strip-frame" style={style}>
      <div
        className="photo-strip"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <ul className="photo-strip__list">
          {photos.map((p) => (
            <li
              key={p.id}
              className="photo-strip__item"
              style={{ aspectRatio: `${p.width} / ${p.height}` }}
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width: 1200px) 30vw, 70vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
