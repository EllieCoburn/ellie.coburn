import { PortalNav } from "./PortalNav";
import { signOutAdmin } from "@/app/admin/actions";

const ITEMS = [
  { href: "/admin", label: "Families" },
  { href: "/admin/recovery-codes", label: "Recovery Codes" },
];

export function AdminHead({ title, meta, current }: { title: string; meta?: string; current: string }) {
  return (
    <>
      <div className="portal__head">
        <h1 className="t-page">{title}</h1>
        {meta && <p className="portal__meta">{meta}</p>}
      </div>
      <PortalNav label="Administration" items={ITEMS} current={current} signOut={signOutAdmin} />
    </>
  );
}
