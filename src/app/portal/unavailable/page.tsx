import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Family Portal | Ellie Coburn" };

/** Shown while the portal's database or session secret isn't configured. */
export default function PortalUnavailable() {
  return (
    <section className="wrap simple-page">
      <div className="simple-page__text">
        <h1 className="t-page">Family Portal</h1>
        <p className="t-lead">The family portal isn&rsquo;t available at the moment.</p>
        <p>
          For anything about an invoice or a payment, please <Link href="/inquire" className="link">contact me</Link> directly.
        </p>
      </div>
    </section>
  );
}
