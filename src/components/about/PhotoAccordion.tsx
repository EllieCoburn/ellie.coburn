"use client";

import Image from "next/image";
import { useState } from "react";

export interface AccordionPhoto {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  focal: string;
}

/**
 * Side-by-side photograph accordion (DESIGN.md §7.6): the photographs sit in one row;
 * the open one takes most of the width and the others narrow to slivers. Hover, focus,
 * click or tap opens one. Each panel is a button, so it works from the keyboard and
 * announces which photograph is shown. Reduced motion makes the change instant.
 */
export function PhotoAccordion({ photos, label }: { photos: AccordionPhoto[]; label: string }) {
  const [open, setOpen] = useState(0);
  if (photos.length === 0) return null;
  return (
    <ul className="photo-accordion" aria-label={label}>
      {photos.map((p, i) => (
        <li key={p.id} className={`photo-accordion__item${i === open ? " is-open" : ""}`}>
          <button
            type="button"
            className="photo-accordion__button"
            aria-pressed={i === open}
            onClick={() => setOpen(i)}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
          >
            <Image
              src={p.src}
              alt={p.alt}
              width={p.width}
              height={p.height}
              sizes="(min-width: 1024px) 60vw, 70vw"
              style={{ objectPosition: p.focal }}
            />
          </button>
        </li>
      ))}
    </ul>
  );
}
