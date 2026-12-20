import { PortalNav } from "./PortalNav";
import { signOut } from "@/app/portal/actions";

const ITEMS = [
  { href: "/portal", label: "Overview" },
  { href: "/portal/invoices", label: "Invoices" },
  { href: "/portal/arrangements", label: "Arrangements" },
  { href: "/portal/payments", label: "Payments" },
];

/** Title, family name and section links at the top of every portal page. */
export function FamilyHead({ title, familyName, current }: { title: string; familyName: string; current: string }) {
  return (
    <>
      <div className="portal__head">
        <h1 className="t-page">{title}</h1>
        <p className="portal__meta">{familyName}</p>
      </div>
      <PortalNav label="Family portal" items={ITEMS} current={current} signOut={signOut} />
    </>
  );
}
