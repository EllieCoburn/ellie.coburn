"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

export interface IndexRow {
  slug: string;
  number: string;
  name: string;
  shortLine: string;
  plateLine: string;
  accent: string;
  href: string;
  /** Server-rendered approved photograph, or null for the typographic plate. */
  photo: ReactNode | null;
}

/**
 * Pattern E with a companion panel (DESIGN.md §6.2). Every row shows its number, name
 * and line directly; the panel only echoes the focused/hovered row, so nothing depends
 * on hover. On small screens the panel is hidden and photographs sit inline.
 */
export function ServiceIndex({ rows }: { rows: IndexRow[] }) {
  const [active, setActive] = useState(0);
  const current = rows[active];

  return (
    <div className="sindex">
      <ol className="sindex__rows rows">
        {rows.map((r, i) => (
          <li key={r.slug} className={i === active ? "is-active" : undefined}>
            <Link
              href={r.href}
              className="sindex__link"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="num">{r.number}</span>
              <span className="sindex__name">{r.name}</span>
              <span className="sindex__line">{r.shortLine}</span>
              <span className="sindex__arrow" aria-hidden="true">
                &rarr;
              </span>
            </Link>
            {r.photo && <div className="sindex__inline">{r.photo}</div>}
          </li>
        ))}
      </ol>

      <div className="sindex__panel" aria-hidden="true">
        <div className="sindex__sticky">
          {rows.map((r, i) => (
            <div key={r.slug} className={`sindex__plate${i === active ? " is-active" : ""}`} data-accent={r.accent}>
              {r.photo ?? (
                <div className="plate">
                  <span className={`plate__num accent-${r.accent}`}>{r.number}</span>
                  <p className="t-sub plate__line">
                    <em>{r.plateLine}</em>
                  </p>
                </div>
              )}
            </div>
          ))}
          <p className="t-small muted sindex__caption">
            {current.number} &middot; {current.name}
          </p>
        </div>
      </div>
    </div>
  );
}
