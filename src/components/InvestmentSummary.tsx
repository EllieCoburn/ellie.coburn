import Link from "next/link";
import { investmentSummary, type PublicRate } from "@/content/pricing";
import { Arrow } from "@/components/Arrow";

/**
 * The Investment summary on service pages (DESIGN.md §7.5): each applicable starting
 * rate with its minimum, set as ordinary text, then one sentence about
 * prepaid arrangements and a link to /investment. Server component: pricing.ts is
 * server-only. Never shows discounts, package totals or savings
 * (EDITORIAL_GUIDELINES.md §13). With no applicable rate, the estimate paragraph.
 */
export function InvestmentSummary({ rates, text }: { rates: PublicRate[]; text: string }) {
  if (rates.length === 0) return <p>{investmentSummary.estimateText}</p>;
  return (
    <>
      <ul className="invest-list">
        {rates.map((r) => (
          <li key={r.id}>
            <span className="invest-list__name">{r.name}</span>
            <span className="invest-list__rate">
              {r.minimum ? `${r.rate}, ${r.minimum}` : r.rate}
            </span>
          </li>
        ))}
      </ul>
      <p>{text}</p>
      <Link href="/investment" className="link link--arrow">
        {investmentSummary.detailsLabel}
        <Arrow />
      </Link>
    </>
  );
}
