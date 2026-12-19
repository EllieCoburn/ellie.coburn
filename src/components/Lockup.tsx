import Link from "next/link";
import { site } from "@/content/site";

/**
 * The wordmark (DESIGN.md §2). In the header it stands alone, because the hero carries
 * the descriptor; in the footer the descriptor sits beneath it.
 */
export function Lockup({ size = "header", href = "/" }: { size?: "header" | "footer"; href?: string | null }) {
  const inner = (
    <>
      <span className="lockup__name">{site.name}</span>
      {size === "footer" && <span className="lockup__descriptor">{site.descriptor}</span>}
    </>
  );
  const className = `lockup lockup--${size}`;
  if (!href) return <span className={className}>{inner}</span>;
  return (
    <Link href={href} className={className} aria-label={`${site.name}, home`}>
      {inner}
    </Link>
  );
}
