import { Fragment, type ElementType, type ReactNode } from "react";

/**
 * Renders text where *asterisks* mark an italic phrase (EDITORIAL.md / DESIGN.md §4.3).
 *   <Rich as="h2" className="t-section" text="Care for *you*, too." />
 */
export function rich(text: string): ReactNode {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return parts.map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? (
      <em key={i}>{part.slice(1, -1)}</em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Plain text with the italic markers removed (for metadata and aria labels). */
export function plain(text: string) {
  return text.replace(/\*/g, "");
}

export function Rich({
  as: Tag = "span",
  text,
  className,
  id,
}: {
  as?: ElementType;
  text: string;
  className?: string;
  id?: string;
}) {
  return (
    <Tag className={className} id={id}>
      {rich(text)}
    </Tag>
  );
}
