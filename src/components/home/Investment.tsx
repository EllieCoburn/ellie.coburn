import Link from "next/link";
import { investmentIntro, publicPricing } from "@/content/pricing";
import { publishedServices, serviceHref } from "@/content/services";
import { Rich } from "@/components/Rich";

/**
 * Investment as index rows on linen (pattern E). Only published rates appear; until
 * then each row shows its summary line. Server component: pricing.ts is server-only.
 */
export function Investment() {
  return (
    <section id="investment" className="band band--linen investment" aria-labelledby="investment-title">
      <div className="wrap grid">
        <header className="investment__head">
          <p className="t-index muted">{investmentIntro.label}</p>
          <Rich as="h2" id="investment-title" className="t-section" text={investmentIntro.heading} />
        </header>
        <div className="investment__intro prose">
          {investmentIntro.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <ol className="rows investment__rows">
          {publishedServices.map((s) => {
            const p = publicPricing(s.slug);
            return (
              <li key={s.slug} className="investment__row">
                <span className="num">{s.number}</span>
                <Link href={serviceHref(s.slug)} className="investment__name">
                  {s.name}
                </Link>
                <div className="investment__detail">
                  {p && p.rates.length > 0 ? (
                    <ul>
                      {p.rates.map((r) => (
                        <li key={r.label}>
                          {r.label}: <span className="tabular">{r.value}</span>
                          {r.detail && <span className="muted"> ({r.detail})</span>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>{p?.summary}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="investment__foot">
          <p className="t-small muted measure">{investmentIntro.expensesNote}</p>
          <Link href="/inquire" className="link link-arrow investment__cta">
            {investmentIntro.ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
