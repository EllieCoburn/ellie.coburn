import Link from "next/link";
import { site } from "@/content/site";

/** The wordmark and descriptor (DESIGN.md §2). */
export function Lockup({
  size = "header",
  href = "/",
  hideDescriptorOnSmall = false,
}: {
  size?: "header" | "footer";
  href?: string | null;
  hideDescriptorOnSmall?: boolean;
}) {
  const inner = (
    <>
      <span className="lockup__name">{site.name}</span>
      <span className={`lockup__descriptor${hideDescriptorOnSmall ? " lockup__descriptor--wide" : ""}`}>
        {site.descriptor}
      </span>
    </>
  );
  const className = `lockup lockup--${size}`;
  if (!href) return <span className={className}>{inner}</span>;
  return (
    <Link href={href} className={className} aria-label={`${site.name}, ${site.descriptor}. Home`}>
      {inner}
    </Link>
  );
}
