import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, publishedServices, serviceHref } from "@/content/services";
import { publicPricing, investmentIntro } from "@/content/pricing";
import { faqGroup } from "@/content/faq";
import { seo } from "@/content/seo";
import { Photo, getPhoto } from "@/components/Photo";
import { Rich, rich } from "@/components/Rich";
import { inquiryCopy } from "@/content/home";
import { FaqList } from "@/components/FaqList";
import { Blocks } from "@/components/service/Blocks";
import { jsonLd, serviceSchema } from "@/lib/structured-data";
import { getActiveAnnouncement } from "@/lib/availability";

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

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const index = publishedServices.findIndex((s) => s.slug === service.slug);
  const next = publishedServices[(index + 1) % publishedServices.length];
  const related = service.related
    .map((r) => publishedServices.find((s) => s.slug === r))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const pricing = publicPricing(service.slug);
  const faq = service.faqGroup ? faqGroup(service.faqGroup) : undefined;
  const hasOpening = Boolean(getPhoto(service.photos.opening));
  const notice = getActiveAnnouncement({ service: service.slug });
  const inquireHref = `/inquire?service=${service.slug}`;

  return (
    <article className={`chapter chapter--${service.slug}`} data-accent={service.accent}>
      {/* B. Chapter opening */}
      <header className="wrap grid chapter-open">
        <p className={`chapter-open__numeral accent-${service.accent}`} aria-hidden="true">
          {service.number}
        </p>
        <h1 className="chapter-open__title">
          <span className="t-index chapter-open__name">
            <span className="sr-only">Chapter {service.number}: </span>
            {service.name}
          </span>
          <span className="t-section chapter-open__headline">{rich(service.headline)}</span>
        </h1>
      </header>

      {hasOpening ? (
        <>
          <div className="chapter-photo">
            <Photo id={service.photos.opening} priority sizes="100vw" className="chapter-photo__img" />
          </div>
          <div className="wrap grid pt-breath">
            <p className="t-lead chapter-intro__text">{rich(service.intro)}</p>
          </div>
        </>
      ) : (
        <div className={`band band--linen chapter-intro chapter-intro--${service.accent}`}>
          <div className="wrap grid">
            <p className="t-lead chapter-intro__text">{rich(service.intro)}</p>
          </div>
        </div>
      )}

      <Blocks service={service} />

      {/* Investment for this chapter (index row) */}
      {pricing && (
        <section className="pt-chapter" aria-labelledby="chapter-investment">
          <div className="wrap grid chapter-price">
            <h2 id="chapter-investment" className="t-index muted chapter-price__label">
              Investment
            </h2>
            <div className="chapter-price__body">
              {pricing.rates.length > 0 ? (
                <ul className="rows">
                  {pricing.rates.map((r) => (
                    <li key={r.label} className="chapter-price__rate">
                      <span>{r.label}</span>
                      <span className="tabular">{r.value}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="t-sub">{pricing.summary}</p>
              )}
              <p className="t-small muted measure chapter-price__note">{investmentIntro.expensesNote}</p>
            </div>
          </div>
        </section>
      )}

      {faq && faq.items.length > 0 && (
        <section id="questions" className="pt-breath" aria-labelledby="chapter-questions">
          <div className="wrap grid chapter-faq">
            <h2 id="chapter-questions" className="t-sub chapter-faq__title">
              Questions about {service.name.toLowerCase().replace("&", "and")}
            </h2>
            <div className="chapter-faq__list">
              <FaqList groups={[faq]} showGroupTitles={false} />
            </div>
          </div>
        </section>
      )}

      {/* I. The page's one invitation */}
      <section className="pt-silence invitation" aria-labelledby="chapter-invite">
        <div className="wrap invitation__inner">
          <Rich as="h2" id="chapter-invite" className="t-section invitation__title" text={inquiryCopy.heading} />
          {notice && <p className="t-small muted">{notice.message}</p>}
          <Link href={inquireHref} className="btn btn--primary">
            {service.ctaLabel}
          </Link>
        </div>
      </section>

      {/* Related chapters and the next chapter */}
      <nav className="pt-chapter pb-chapter" aria-label="More services">
        <div className="wrap grid chapter-nav">
          {related.length > 0 && (
            <div className="chapter-nav__related">
              <h2 className="t-index muted">Often paired with</h2>
              <ul className="rows chapter-nav__list">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={serviceHref(r.slug)} className="chapter-nav__link">
                      <span className="num">{r.number}</span>
                      <span className="chapter-nav__name">{r.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/#services" className="link link-arrow t-small chapter-nav__all">
                All services
              </Link>
            </div>
          )}
          <Link href={serviceHref(next.slug)} className="chapter-next">
            <span className="t-index muted">Next chapter</span>
            <span className={`chapter-next__num accent-${next.accent}`}>{next.number}</span>
            <Rich as="span" className="t-service chapter-next__name" text={next.name} />
          </Link>
        </div>
      </nav>

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(serviceSchema(service))} />
    </article>
  );
}
