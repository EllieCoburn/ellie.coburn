import { AppShell } from "@/components/portal/AppShell";
import { requirePortal } from "@/server/auth/session";
import { canSeeBilling, canSeeCalendar } from "@/server/auth/core";
import { signOutPortal, switchFamily } from "../actions";

export default async function PortalAppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requirePortal();
  const links = [
    { href: "/portal", label: "Overview", exact: true },
    ...(canSeeCalendar(ctx.access) ? [{ href: "/portal/calendar", label: "Calendar" }] : []),
    ...(canSeeBilling(ctx.access) ? [{ href: "/portal/invoices", label: "Invoices" }] : []),
    { href: "/portal/account", label: "Account" },
  ];
  const aside = (
    <>
      {ctx.families.length > 1 ? (
        <form action={switchFamily} className="nowrap">
          <label className="sr-only" htmlFor="family-switch">
            Family
          </label>
          <select id="family-switch" name="familyId" defaultValue={ctx.familyId} className="field__input" style={{ minHeight: 40, padding: "6px 36px 6px 10px", fontSize: 15 }}>
            {ctx.families.map((f) => (
              <option key={f.familyId} value={f.familyId}>
                {f.familyName}
              </option>
            ))}
          </select>
          <button type="submit" className="link-button" style={{ marginLeft: 8 }}>
            Switch
          </button>
        </form>
      ) : null}
      <form action={signOutPortal}>
        <button type="submit" className="link-button">
          Sign Out
        </button>
      </form>
    </>
  );
  return (
    <AppShell area="Family Portal" home="/portal" links={links} aside={aside}>
      <div className="wrap">{children}</div>
    </AppShell>
  );
}
