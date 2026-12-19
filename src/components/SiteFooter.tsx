import Link from "next/link";
import { site } from "@/content/site";
import { publishedServices, serviceHref } from "@/content/services";
import { publicContact } from "@/content/contact";
import { hasKindWords } from "@/content/testimonials";
import { Lockup } from "./Lockup";

/** DESIGN.md §8.3. */
export function SiteFooter() {
  const c = publicContact();
  const year = new Date().getFullYear();
  const years = site.copyrightStartYear && site.copyrightStartYear < year ? `${site.copyrightStartYear}\u2013${year}` : `${year}`;

  return (
    <footer className="footer on-dark">
      <div className="wrap">
        <p className="t-section footer__closing">{site.closingLine}</p>

        <div className="grid footer__grid">
          <div className="footer__brand">
            <Lockup size="footer" href={null} />
            <p className="t-small footer__place">{site.location}</p>
          </div>

          <nav className="footer__col" aria-labelledby="footer-services">
            <h2 id="footer-services" className="t-index footer__heading">
              Services
            </h2>
            <ul>
              {publishedServices.map((s) => (
                <li key={s.slug}>
                  <Link href={serviceHref(s.slug)} className="footer__link">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer__col" aria-labelledby="footer-info">
            <h2 id="footer-info" className="t-index footer__heading">
              Information
            </h2>
            <ul>
              <li>
                <Link href="/#about" className="footer__link">About</Link>
              </li>
              <li>
                <Link href="/#signature" className="footer__link">Signature Offerings</Link>
              </li>
              <li>
                <Link href="/#investment" className="footer__link">Investment</Link>
              </li>
              {hasKindWords && (
                <li>
                  <Link href="/#kind-words" className="footer__link">Kind Words</Link>
                </li>
              )}
              <li>
                <Link href="/#questions" className="footer__link">FAQ</Link>
              </li>
            </ul>
          </nav>

          <nav className="footer__col" aria-labelledby="footer-connect">
            <h2 id="footer-connect" className="t-index footer__heading">
              Connect
            </h2>
            <ul>
              <li>
                <Link href="/inquire" className="footer__link">Inquire</Link>
              </li>
              {c.emailHref && (
                <li>
                  <a href={c.emailHref} className="footer__link">Email</a>
                </li>
              )}
              {c.smsHref && (
                <li>
                  <a href={c.smsHref} className="footer__link">Text</a>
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

        <div className="footer__base t-small">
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
      </div>
    </footer>
  );
}
