import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { anchorId, getService, publishedServices, serviceHref } from "@/content/services";
import { ratesForService, investmentSummary } from "@/content/pricing";
import { InvestmentSummary } from "@/components/InvestmentSummary";
import { faqGroup } from "@/content/faq";
import { seo } from "@/content/seo";
import { Photo, getPhoto } from "@/components/Photo";
import { Arrow } from "@/components/Arrow";
import { FaqList } from "@/components/FaqList";
import { ExpiryGuard } from "@/components/ExpiryGuard";
import { Sections } from "@/components/service/Sections";
import { jsonLd, serviceSchema } from "@/lib/structured-data";
import { getActiveAnnouncement } from "@/lib/availability";
import { getServiceStockRow } from "@/content/photography";
import { PhotoStrip } from "@/components/about/PhotoStrip";

/** Only published services are generated; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedServices.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  const url = serviceHref(service.slug);
  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: url },
    openGraph: { title: service.seo.title, description: service.seo.description, url, images: [seo.ogImage] },
    twitter: { title: service.seo.title, description: service.seo.description },
  };
}

/**
 * Service page (DESIGN.md §7): introduction with an index of what's included, the
 * service's sections, scope notes, questions, Investment with the inquiry action, and
 * related services.
 */
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const related = service.related
    .map((r) => publishedServices.find((s) => s.slug === r))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const faq = service.faqGroup ? faqGroup(service.faqGroup) : undefined;
  const opening = getPhoto(service.photos.opening) ? service.photos.opening : null;
  const notice = getActiveAnnouncement({ service: service.slug });
  const inquireHref = `/inquire?service=${service.slug}`;
  const [lead, ...rest] = service.intro;
  // Preview-only photograph row (DESIGN.md §7.9); empty on production.
  const row = getServiceStockRow(service.slug);

  // The "What's included" index: every category and feature on the page, as anchors.
  const index = service.sections.flatMap((sec) =>
    sec.type === "groups"
      ? sec.categories.map((c) => ({ label: c.title, href: `#${anchorId(c.title)}` }))
      : [{ label: sec.heading, href: `#${sec.id}` }],
  );

  return (
    <article className={`service service--${service.slug}`}>
      <header className="section service-intro">
        <div className={`wrap service-intro__grid${opening ? " service-intro__grid--photo" : ""}`}>
          <div className="service-intro__text">
            <p className="crumb">
              <Link href="/services" className="crumb__link">
                Services
              </Link>
            </p>
            <h1 className="t-page">{service.title ?? service.name}</h1>
            {service.subtitle && <p className="service-intro__subtitle">{service.subtitle}</p>}
            <p className="t-lead service-intro__lead">{lead}</p>
            {rest.map((p) => (
              <p key={p} className="service-intro__body">
                {p}
              </p>
            ))}
            <div className="actions">
              <Link href={inquireHref} className="btn btn--primary">
                {service.ctaLabel}
              </Link>
            </div>
          </div>
          {opening ? (
            <div className="service-intro__media">
              <Photo id={opening} priority ratio="4 / 3" sizes="(min-width: 1024px) 45vw, 100vw" />
            </div>
          ) : (
            index.length > 1 && (
              <nav className="service-index" aria-labelledby="service-index-title">
                <h2 id="service-index-title" className="t-label">
                  What&rsquo;s Included
                </h2>
                <ul>
                  {index.map((i) => (
                    <li key={i.href}>
                      <a href={i.href} className="service-index__link">
                        {i.label}
                        <Arrow />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )
          )}
        </div>
      </header>

      {row.length > 0 && (
        <section className="section service-photos">
          <div className="wrap">
            <PhotoStrip photos={row} label={`Photographs: ${service.name}`} />
          </div>
        </section>
      )}

      <Sections service={service} />

      {service.notes && service.notes.length > 0 && (
        <section className="section snotes" aria-labelledby="notes-title">
          <div className="wrap snotes__grid">
            <h2 id="notes-title" className="t-subsection">
              Scope of Service
            </h2>
            <dl className={`snotes__list snotes__list--${Math.min(service.notes.length, 3)}`}>
              {service.notes.map((n) => (
                <div key={n.title} className="snote">
                  <dt>{n.title}</dt>
                  <dd>{n.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {faq && faq.items.length > 0 && (
        <section id="questions" className="section squestions" aria-labelledby="questions-title">
          <div className="wrap questions__grid">
            <div className="questions__head">
              <h2 id="questions-title" className="t-subsection">
                Questions
              </h2>
            </div>
            <div className="questions__list">
              <FaqList groups={[faq]} showGroupTitles={false} />
            </div>
          </div>
        </section>
      )}

      <section className="section tone-stone sinquire" aria-labelledby="inquire-title">
        <div className="wrap sinquire__grid">
          <div className="sinquire__rates">
            <h2 className="t-subsection">{investmentSummary.heading}</h2>
            {ratesForService(service.slug).length === 0 ? (
              <p>{service.investmentText ?? investmentSummary.estimateText}</p>
            ) : (
              <>
                <InvestmentSummary
                  rates={ratesForService(service.slug)}
                  text={service.investmentText ?? investmentSummary.serviceText}
                />
                <p className="small muted">{investmentSummary.expensesNote}</p>
              </>
            )}
          </div>
          <div className="sinquire__action">
            <h2 id="inquire-title" className="t-subsection">
              Availability and Inquiries
            </h2>
            {notice && (
              <ExpiryGuard startDate={notice.startDate} endDate={notice.endDate}>
                <p className="muted">{notice.message}.</p>
              </ExpiryGuard>
            )}
            <Link href={inquireHref} className="btn btn--primary">
              {service.ctaLabel}
            </Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <nav className="section srelated" aria-labelledby="related-title">
          <div className="wrap">
            <header className="section-head section-head--compact">
              <h2 id="related-title" className="t-subsection">
                Related Services
              </h2>
              <Link href="/services" className="link">
                All Services
              </Link>
            </header>
            <ul className="srelated__grid">
              {related.map((r) => (
                <li key={r.slug} className="svc svc--compact">
                  <h3 className="t-card svc__name">
                    <Link href={serviceHref(r.slug)} className="svc__link">
                      {r.name}
                    </Link>
                  </h3>
                  <p className="svc__summary">{r.summary}</p>
                  <span className="svc__more" aria-hidden="true">
                    View Details
                    <Arrow />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(serviceSchema(service))} />
    </article>
  );
}
