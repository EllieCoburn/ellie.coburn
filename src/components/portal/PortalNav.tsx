import Link from "next/link";

/** Section links for the family portal or administration (DESIGN.md §17). */
export function PortalNav({
  label,
  items,
  current,
  signOut,
}: {
  label: string;
  items: { href: string; label: string }[];
  current: string;
  signOut: (formData: FormData) => Promise<void>;
}) {
  return (
    <nav className="portal-nav" aria-label={label}>
      <ul>
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} aria-current={i.href === current ? "page" : undefined}>
              {i.label}
            </Link>
          </li>
        ))}
        <li className="portal-nav__end">
          <form action={signOut}>
            <button type="submit">Sign Out</button>
          </form>
        </li>
      </ul>
    </nav>
  );
}
