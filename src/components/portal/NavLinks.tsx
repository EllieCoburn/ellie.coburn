"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavLink {
  href: string;
  label: string;
  /** Match only the exact path (for the overview). */
  exact?: boolean;
}

/** Section navigation for the portal and the dashboard; marks the current section. */
export function NavLinks({ links, label, className = "app-nav" }: { links: NavLink[]; label: string; className?: string }) {
  const path = usePathname();
  return (
    <nav className={className} aria-label={label}>
      {links.map((l) => {
        const current = l.exact ? path === l.href : path === l.href || path.startsWith(`${l.href}/`);
        return (
          <Link key={l.href} href={l.href} aria-current={current ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
