"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

export interface IndexRow {
  slug: string;
  name: string;
  shortLine: string;
  href: string;
  /** Server-rendered approved photograph, or null. */
  photo: ReactNode | null;
}

/**
 * Pattern E (DESIGN.md §6.2): rows of name and one line, separated by hairlines. When any
 * service has an approved photograph, a panel beside the rows shows the photograph of the
 * focused/hovered row on desktop; every row still shows its name and line directly, so
 * nothing depends on hover. Without photographs the rows simply run the width of the page.
 */
export function ServiceIndex({ rows }: { rows: IndexRow[] }) {
  const [active, setActive] = useState(0);
  const hasPanel = rows.some((r) => r.photo);

  return (
    <div className={`sindex${hasPanel ? " sindex--panel" : ""}`}>
      <ul className="sindex__rows rows">
        {rows.map((r, i) => (
          <li key={r.slug} className={i === active ? "is-active" : undefined}>
            <Link
              href={r.href}
              className="sindex__link"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="sindex__name">{r.name}</span>
              <span className="sindex__line">{r.shortLine}</span>
              <span className="sindex__arrow" aria-hidden="true">
                &rarr;
              </span>
            </Link>
            {r.photo && <div className="sindex__inline">{r.photo}</div>}
          </li>
        ))}
      </ul>

      {hasPanel && (
        <div className="sindex__panel" aria-hidden="true">
          <div className="sindex__sticky">
            {rows.map((r, i) => (
              <div key={r.slug} className={`sindex__plate${i === active ? " is-active" : ""}`}>
                {r.photo}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
