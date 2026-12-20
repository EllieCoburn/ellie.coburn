import type { Metadata } from "next";
import Link from "next/link";
import { seo } from "@/content/seo";
import { inquiryCopy } from "@/content/home";

/*
 * Reached only after the server confirmed delivery (InquiryForm pushes here on a
 * successful response). Not indexed.
 */
export const metadata: Metadata = {
  title: seo.thankYou.title,
  description: seo.thankYou.description,
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  const s = inquiryCopy.success;
  return (
    <section className="wrap simple-page">
      <div className="simple-page__text">
        <h1 className="t-page">{s.heading}</h1>
        <p className="t-lead">{s.body}</p>
        <p className="muted">{s.note}</p>
        <p>Warmly,<br />Ellie Coburn, M.Ed., PCD(DONA)</p>
        <Link href="/" className="btn btn--secondary">
          Return to the Homepage
        </Link>
      </div>
    </section>
  );
}
