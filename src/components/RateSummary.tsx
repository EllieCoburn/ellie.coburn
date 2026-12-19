import Link from "next/link";
import { prepaidRange, ratesCopy, type PublicBlock } from "@/content/pricing";
import { Arrow } from "@/components/Arrow";

/**
 * A short rate list for the homepage and service pages, linking to /investment.
 * Server component: pricing.ts is server-only. With no published blocks it falls back
 * to the plain "rates vary" paragraph.
 */
export function RateSummary({ blocks }: { blocks: PublicBlock[] }) {
  if (blocks.length === 0) return <p>{ratesCopy.text}</p>;
  const range = prepaidRange();
  return (
    <>
      <ul className="rate-list">
        {blocks.map((b) => (
          <li key={b.id}>
            <span>
              {b.name}
              <span className="rate-list__detail">{b.minimum}</span>
            </span>
            <span className="tabular rate-list__value">{b.rate}</span>
          </li>
        ))}
      </ul>
      {range && <p>Prepaid support blocks of 20, 40, or 65 hours are discounted {range}.</p>}
      <Link href="/investment" className="link link--arrow">
        {ratesCopy.detailsLabel}
        <Arrow />
      </Link>
    </>
  );
}
