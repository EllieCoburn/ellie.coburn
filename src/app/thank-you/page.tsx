import type { Metadata } from "next";
import Link from "next/link";
import { seo } from "@/content/seo";
import { inquiryCopy } from "@/content/home";
import { Rich } from "@/components/Rich";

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
    <section className="wrap grid thanks pb-chapter">
      <div className="thanks__text">
        <Rich as="h1" className="t-hero thanks__title" text={s.heading} />
        <p className="t-lead thanks__body">{s.body}</p>
        <p className="t-small muted">{s.note}</p>
        <p className="thanks__sign t-sub">
          <em>Warmly, Ellie</em>
        </p>
        <Link href="/" className="link link-arrow">
          Back to the beginning
        </Link>
      </div>
    </section>
  );
}
