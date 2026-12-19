import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/content/seo";
import { inquiryCopy } from "@/content/home";
import { publishedServices } from "@/content/services";
import { publishedOfferings } from "@/content/signature-offerings";
import { publicContact } from "@/content/contact";
import { Rich } from "@/components/Rich";
import { InquiryForm } from "@/components/inquiry/InquiryForm";
import { PrefilledInquiryForm } from "@/components/inquiry/PrefilledInquiryForm";

export const metadata: Metadata = {
  title: seo.inquire.title,
  description: seo.inquire.description,
  alternates: { canonical: "/inquire" },
  openGraph: { title: seo.inquire.title, description: seo.inquire.description, url: "/inquire" },
};

export default function InquirePage() {
  const contact = publicContact();
  // Only published names and ids reach the browser.
  const formProps = {
    services: publishedServices.map((s) => ({ slug: s.slug, name: s.name })),
    offerings: publishedOfferings.map((o) => ({ id: o.id, name: o.name })),
    contact,
    submitLabel: inquiryCopy.submit,
    reservationNote: inquiryCopy.reservationNote,
  };
  const direct = [
    contact.emailHref && { href: contact.emailHref, label: "Email Ellie" },
    contact.smsHref && { href: contact.smsHref, label: "Text Ellie" },
    contact.telHref && { href: contact.telHref, label: "Call Ellie" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <div className="wrap grid inquire pb-chapter">
      <header className="inquire__head">
        <Rich as="h1" className="t-section" text={inquiryCopy.heading} />
        <p className="t-lead inquire__supporting">{inquiryCopy.supporting}</p>
        {direct.length > 0 && (
          <ul className="inquire__direct">
            {direct.map((d) => (
              <li key={d.href}>
                <a href={d.href} className="link link-arrow">
                  {d.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>
      <div className="inquire__form">
        <Suspense fallback={<InquiryForm {...formProps} />}>
          <PrefilledInquiryForm {...formProps} />
        </Suspense>
      </div>
    </div>
  );
}
