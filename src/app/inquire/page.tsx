import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/content/seo";
import { howItWorks, inquiryCopy } from "@/content/home";
import { publishedServices } from "@/content/services";
import { publishedOfferings } from "@/content/signature-offerings";
import { publicContact } from "@/content/contact";
import { getActiveAnnouncement } from "@/lib/availability";
import { ExpiryGuard } from "@/components/ExpiryGuard";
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
  const notice = getActiveAnnouncement({});
  // Only published names and ids reach the browser.
  const formProps = {
    services: publishedServices.map((s) => ({ slug: s.slug, name: s.name })),
    offerings: publishedOfferings.map((o) => ({ id: o.id, name: o.name })),
    contact,
    submitLabel: inquiryCopy.submit,
    reservationNote: inquiryCopy.reservationNote,
    privacyNote: inquiryCopy.privacyNote,
    urgentNote: inquiryCopy.urgentNote,
  };
  const direct = [
    contact.emailHref && { href: contact.emailHref, label: "Email Ellie" },
    contact.smsHref && { href: contact.smsHref, label: "Text Ellie" },
    contact.telHref && { href: contact.telHref, label: "Call Ellie" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <div className="wrap inquire">
      <header className="inquire__head">
        <h1 className="t-page">{inquiryCopy.heading}</h1>
        {notice && (
          <ExpiryGuard startDate={notice.startDate} endDate={notice.endDate}>
            <p className="inquire__availability">{notice.message}</p>
          </ExpiryGuard>
        )}
        <p className="t-lead inquire__supporting">{inquiryCopy.supporting}</p>
        <h2 id="how-it-works" className="t-card inquire__how">
          {howItWorks.heading}
        </h2>
        <ol className="inquire__steps">
          {howItWorks.steps.map((s) => (
            <li key={s.title}>
              <strong>{s.title}.</strong> {s.text}
            </li>
          ))}
        </ol>
        {direct.length > 0 && (
          <ul className="inquire__direct">
            {direct.map((d) => (
              <li key={d.href}>
                <a href={d.href} className="link">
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
