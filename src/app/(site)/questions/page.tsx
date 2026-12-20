import type { Metadata } from "next";
import Link from "next/link";
import { seo } from "@/content/seo";
import { faqIntro, publishedFaqGroups } from "@/content/faq";
import { publishedServices, serviceHref } from "@/content/services";
import { FaqList } from "@/components/FaqList";

export const metadata: Metadata = {
  title: seo.questions.title,
  description: seo.questions.description,
  alternates: { canonical: "/questions" },
  openGraph: { title: seo.questions.title, description: seo.questions.description, url: "/questions", images: [seo.ogImage] },
};

/**
 * General questions (DESIGN.md §7.8). Each service's own questions stay on its page;
 * this page links to them.
 */
export default function QuestionsPage() {
  const general = publishedFaqGroups.filter((g) => g.id === "general");
  const elsewhere = publishedServices.filter((s) => s.faqGroup && publishedFaqGroups.some((g) => g.id === s.faqGroup));
  return (
    <section className="section questions" aria-labelledby="questions-title">
      <div className="wrap questions__grid">
        <div className="questions__head">
          <h1 id="questions-title" className="t-page">
            {faqIntro.heading}
          </h1>
          {elsewhere.length > 0 && (
            <p className="questions__more">
              Questions about a particular service are answered on its page:{" "}
              {elsewhere.map((s, i) => (
                <span key={s.slug}>
                  <Link href={`${serviceHref(s.slug)}#questions`} className="link">
                    {s.name}
                  </Link>
                  {i < elsewhere.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
          )}
        </div>
        <div className="questions__list">
          <FaqList groups={general} showGroupTitles={false} />
        </div>
      </div>
    </section>
  );
}
