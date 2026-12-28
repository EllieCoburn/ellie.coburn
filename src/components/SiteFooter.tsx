import Link from "next/link";
import { site } from "@/content/site";
import { publishedServices, serviceHref } from "@/content/services";
import { publicContact } from "@/content/contact";
import { hasPublishedRates } from "@/content/pricing";
import { hasKindWords } from "@/content/testimonials";
import { Lockup } from "./Lockup";

/** DESIGN.md §9.3: the one dark surface that appears on every page. */
export function SiteFooter() {
  const c = publicContact();
  const year = new Date().getFullYear();
  const years = site.copyrightStartYear && site.copyrightStartYear < year ? `${site.copyrightStartYear}\u2013${year}` : `${year}`;

  return (
    <footer className="footer on-dark">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Lockup size="footer" href={null} />
          <p className="footer__place">{site.location}</p>
        </div>

        <nav className="footer__col" aria-labelledby="footer-services">
          <h2 id="footer-services" className="footer__heading">
            Services
          </h2>
          <ul>
            {publishedServices.map((s) => (
              <li key={s.slug}>
                <Link href={serviceHref(s.slug)} className="footer__link">
                  {s.navName ?? s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer__col" aria-labelledby="footer-info">
          <h2 id="footer-info" className="footer__heading">
            Information
          </h2>
          <ul>
            <li>
              <Link href="/about" className="footer__link">About Ellie</Link>
            </li>
            {hasPublishedRates() && (
              <li>
                <Link href="/investment" className="footer__link">Investment</Link>
              </li>
            )}
            {hasKindWords && (
              <li>
                <Link href="/#kind-words" className="footer__link">Kind Words</Link>
              </li>
            )}
            <li>
              <Link href="/questions" className="footer__link">Questions</Link>
            </li>
            {/* Shown once the portal has its database and secret (PORTAL.md, Setup). */}
            {(process.env.DATABASE_URL || process.env.LIVE_DATABASE_URL) && process.env.AUTH_SECRET ? (
              <li>
                <Link href="/portal" className="footer__link" prefetch={false}>Family Portal</Link>
              </li>
            ) : null}
          </ul>
        </nav>

        <nav className="footer__col" aria-labelledby="footer-connect">
          <h2 id="footer-connect" className="footer__heading">
            Contact
          </h2>
          <ul>
            <li>
              <Link href="/inquire" className="footer__link">Service Inquiries</Link>
            </li>
            {c.emailHref && (
              <li>
                <a href={c.emailHref} className="footer__link">{c.email}</a>
              </li>
            )}
            {c.telHref && (
              <li>
                <a href={c.telHref} className="footer__link">{c.phoneDisplay}</a>
              </li>
            )}
            {c.instagramUrl && (
              <li>
                <a href={c.instagramUrl} className="footer__link" rel="me noopener">
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>

      <div className="wrap footer__base">
        <p>
          © {years} {site.name}
        </p>
        <ul>
          <li>
            <Link href="/privacy" className="footer__link">Privacy</Link>
          </li>
          <li>
            <Link href="/terms" className="footer__link">Terms</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
