"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";

export interface NavService {
  name: string;
  summary: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
}

/**
 * Header with the Services menu (desktop) and the full-height menu (mobile).
 * DESIGN.md §9. Receives only published content as props so no unpublished service can
 * reach the browser bundle.
 */
export function SiteHeader({
  lockup,
  items,
  services,
  smsHref,
}: {
  lockup: React.ReactNode;
  /** Items after "Services" (Investment, when rates are published). */
  items: NavItem[];
  services: NavService[];
  smsHref: string | null;
}) {
  const pathname = usePathname();
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrollState, setScrollState] = useState<"top" | "hidden" | "pinned">("top");

  const submenuId = useId();
  const panelId = useId();
  const mobileServicesId = useId();
  const submenuRef = useRef<HTMLDivElement>(null);
  const submenuButtonRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const closeAll = useCallback(() => {
    setSubmenuOpen(false);
    setMenuOpen(false);
  }, []);

  // Close menus on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSubmenuOpen(false);
    setMenuOpen(false);
  }

  // Header hides on scroll down and returns, frosted, on scroll up (DESIGN.md §8.1).
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 120) setScrollState("top");
        else if (y > last + 4) setScrollState("hidden");
        else if (y < last - 8) setScrollState("pinned");
        last = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Submenu: close on Escape, outside click, or focus leaving.
  useEffect(() => {
    if (!submenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSubmenuOpen(false);
        submenuButtonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!submenuRef.current?.contains(t) && !submenuButtonRef.current?.contains(t)) setSubmenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [submenuOpen]);

  // Mobile menu: lock scroll while open, trap focus, Escape closes, restore focus.
  useEffect(() => {
    if (!menuOpen) return;
    const toggle = toggleRef.current;
    // The panel starts at the header's real bottom edge.
    const bottom = headerRef.current?.getBoundingClientRect().bottom;
    if (panelRef.current && bottom != null) panelRef.current.style.top = `${Math.max(0, bottom)}px`;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = [
        toggle,
        ...panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ].filter(Boolean) as HTMLElement[];
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      toggle?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  const onSubmenuBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && (submenuRef.current?.contains(next) || submenuButtonRef.current?.contains(next))) return;
    setSubmenuOpen(false);
  };

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]) && !href.includes("#"));
  const servicesCurrent = pathname.startsWith("/services");

  return (
    <header
      ref={headerRef}
      className={`header header--${scrollState}${menuOpen ? " header--menu-open" : ""}`}
      data-submenu={submenuOpen ? "open" : undefined}
    >
      <div className="wrap header__inner">
        {lockup}

        <nav className="nav" aria-label="Main">
          <ul className="nav__list">
            <li>
              <Link href="/about" className="nav__link" aria-current={pathname === "/about" ? "page" : undefined} onClick={closeAll}>
                About
              </Link>
            </li>
            <li className="nav__services">
              <button
                ref={submenuButtonRef}
                type="button"
                className="nav__link nav__button"
                aria-expanded={submenuOpen}
                aria-controls={submenuId}
                aria-current={servicesCurrent ? "page" : undefined}
                onClick={() => setSubmenuOpen((o) => !o)}
                onBlur={onSubmenuBlur}
              >
                Services
                <span className="nav__caret" aria-hidden="true">
                  <svg width="10" height="10" viewBox="0 0 10 10" focusable="false">
                    <path d={submenuOpen ? "M1 6.5 5 2.5l4 4" : "M1 3.5l4 4 4-4"} fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </span>
              </button>
            </li>
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="nav__link"
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  onClick={closeAll}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/inquire"
                className="btn btn--small btn--secondary nav__contact"
                aria-current={pathname === "/inquire" ? "page" : undefined}
              >
                Inquire
              </Link>
            </li>
          </ul>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls={panelId}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Desktop Services submenu */}
      <div
        ref={submenuRef}
        id={submenuId}
        className="submenu"
        hidden={!submenuOpen}
        onBlur={onSubmenuBlur}
      >
        <div className="wrap submenu__inner">
          <ul className="submenu__list">
            {services.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="submenu__link" onClick={closeAll} aria-current={pathname === s.href ? "page" : undefined}>
                  <span className="submenu__name">{s.name}</span>
                  <span className="submenu__line">{s.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="submenu__more">
            <Link href="/services#arrangements" className="link" onClick={closeAll}>
              Ways to Work Together
            </Link>
            <Link href="/services" className="link" onClick={closeAll}>
              All Services
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div ref={panelRef} id={panelId} className="mobile-panel" hidden={!menuOpen}>
        <nav aria-label="Menu" className="wrap mobile-panel__inner">
          <ul className="mobile-panel__list">
            <li>
              <Link href="/about" className="mobile-panel__link" onClick={closeAll}>
                About
              </Link>
            </li>
            <li>
              <button
                type="button"
                className="mobile-panel__link mobile-panel__disclosure"
                aria-expanded={mobileServicesOpen}
                aria-controls={mobileServicesId}
                onClick={() => setMobileServicesOpen((o) => !o)}
              >
                Services
                <span aria-hidden="true" className="mobile-panel__sign">{mobileServicesOpen ? "\u2212" : "+"}</span>
              </button>
              <ul id={mobileServicesId} className="mobile-panel__services" hidden={!mobileServicesOpen}>
                {services.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} onClick={closeAll} aria-current={pathname === s.href ? "page" : undefined}>
                      {s.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/services" onClick={closeAll}>
                    All Services
                  </Link>
                </li>
                <li>
                  <Link href="/services#arrangements" onClick={closeAll}>
                    Ways to Work Together
                  </Link>
                </li>
              </ul>
            </li>
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="mobile-panel__link" onClick={closeAll}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mobile-panel__actions">
            <Link href="/inquire" className="btn btn--primary" onClick={closeAll}>
              Inquire
            </Link>
            {smsHref && (
              <a href={smsHref} className="link">
                Text Ellie
              </a>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
