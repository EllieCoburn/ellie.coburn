import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { seo } from "@/content/seo";
import { investmentCopy, prepaidTable, publicBlocks, ratesCopy } from "@/content/pricing";

export const metadata: Metadata = {
  title: seo.investment.title,
  description: seo.investment.description,
  alternates: { canonical: "/investment" },
  openGraph: {
    title: seo.investment.title,
    description: seo.investment.description,
    url: "/investment",
    images: [seo.ogImage],
  },
};

/**
 * Investment: support blocks, prepaid hours and how an estimate works. Every figure is
 * computed from src/content/pricing.ts at build time; nothing unpublished is rendered.
 * With no published block the page doesn't exist (404), so the header link and
 * sitemap entry are gated on hasPublishedRates() too.
 */
export default function InvestmentPage() {
  const blocks = publicBlocks();
  if (blocks.length === 0) notFound();
  const rows = prepaidTable();
  const c = investmentCopy;

  return (
    <>
      <header className="section invest-intro">
        <div className="wrap">
          <h1 className="t-page">{c.heading}</h1>
          <p className="t-lead invest-intro__lead">{c.lead}</p>
        </div>
      </header>

      <section className="section invest-blocks" aria-labelledby="blocks-title">
        <div className="wrap invest-grid">
          <h2 id="blocks-title" className="t-subsection invest-grid__head">
            {c.blocksHeading}
          </h2>
          <ul className="invest-blocks__list">
            {blocks.map((b) => (
              <li key={b.id} className="block">
                <h3 className="t-card block__name">{b.name}</h3>
                <p className="block__rate">
                  <span className="block__amount tabular">{b.amount}</span>
                  <span className="block__unit">per hour</span>
                </p>
                <p className="block__minimum">{b.minimum}</p>
                <p className="muted">{b.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {rows.length > 0 && (
        <section className="section tone-warm invest-prepaid" aria-labelledby="prepaid-title">
          <div className="wrap invest-grid">
            <div className="invest-grid__head">
              <h2 id="prepaid-title" className="t-subsection">
                {c.prepaidHeading}
              </h2>
              <p className="invest-prepaid__text">{c.prepaidText}</p>
            </div>
            <div className="invest-table-wrap">
              <table className="invest-table">
                <caption className="sr-only">Prepaid support blocks: total cost and hourly rate</caption>
                <thead>
                  <tr>
                    <th scope="col">Prepaid hours</th>
                    {rows[0].cells.map((cell) => (
                      <th scope="col" key={cell.block}>
                        {cell.block}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.hours}>
                      <th scope="row">
                        <span className="invest-table__hours tabular">{r.hours} hours</span>
                        <span className="invest-table__discount">{r.discount}</span>
                      </th>
                      {r.cells.map((cell) => (
                        <td key={cell.block}>
                          <span className="invest-table__total tabular">{cell.total}</span>
                          <span className="invest-table__hourly tabular">{cell.hourly}</span>
                          <span className="invest-table__saving tabular">You save {cell.saving}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <section className="section invest-estimate" aria-labelledby="estimate-title">
        <div className="wrap invest-grid">
          <h2 id="estimate-title" className="t-subsection invest-grid__head">
            {c.estimateHeading}
          </h2>
          <div className="invest-estimate__body">
            <p>{c.estimateText}</p>
            <p className="small muted">{ratesCopy.expensesNote}</p>
            <div className="actions">
              <Link href="/inquire" className="btn btn--primary">
                {ratesCopy.ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
