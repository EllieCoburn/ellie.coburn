import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
      <section className="wrap simple-page">
        <div className="simple-page__text">
          <h1 className="t-page">Page not found.</h1>
          <p className="t-lead">
            The page may have moved, or the address may contain a typo.
          </p>
          <Link href="/" className="btn btn--secondary">
            Return to the Homepage
          </Link>
        </div>
      </section>
    </SiteChrome>
  );
}
