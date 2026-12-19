import Link from "next/link";
import { investmentSummary, type PublicBlock } from "@/content/pricing";
import { Arrow } from "@/components/Arrow";

/**
 * The Investment summary on the homepage and service pages (DESIGN.md §7.5): each
 * applicable hourly rate with its minimum, set as ordinary text, then one sentence about
 * prepaid arrangements and a link to /investment. Server component: pricing.ts is
 * server-only. Never shows discounts, package totals or savings
 * (EDITORIAL_GUIDELINES.md §13). With no applicable rate, the estimate paragraph.
 */
export function InvestmentSummary({ blocks, text }: { blocks: PublicBlock[]; text: string }) {
  if (blocks.length === 0) return <p>{investmentSummary.estimateText}</p>;
  return (
    <>
      <ul className="invest-list">
        {blocks.map((b) => (
          <li key={b.id}>
            <span className="invest-list__name">{b.name}</span>
            <span className="invest-list__rate">
              {b.rate}, {b.minimum}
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
