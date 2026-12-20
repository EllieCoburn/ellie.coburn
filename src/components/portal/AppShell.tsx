import Link from "next/link";
import type { ReactNode } from "react";
import { NavLinks, type NavLink } from "./NavLinks";

/**
 * The private areas' frame (DESIGN.md §17): the wordmark with the area's name, a row
 * of section links, and a quiet footer. No marketing navigation.
 */
export function AppShell({ area, home, links, aside, children, footer }: { area: string; home: string; links?: NavLink[]; aside?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="app">
      <a href="#content" className="skip">
        Skip to content
      </a>
      <header className="app-bar">
        <div className="wrap app-bar__row" style={{ maxWidth: 1120 }}>
          <Link href={home} className="app-bar__brand">
            <span className="app-bar__wordmark">Ellie Coburn</span>
            <span className="app-bar__area">{area}</span>
          </Link>
          {aside ? <div className="app-bar__aside">{aside}</div> : null}
        </div>
        {links?.length ? (
          <div className="wrap" style={{ maxWidth: 1120 }}>
            <NavLinks links={links} label={area} />
          </div>
        ) : null}
      </header>
      <main id="content" tabIndex={-1} className="app-main">
        {children}
      </main>
      <footer className="app-foot">
        <div className="wrap">{footer ?? <span>Ellie Coburn · In Service of Family Life</span>}</div>
      </footer>
    </div>
  );
}
