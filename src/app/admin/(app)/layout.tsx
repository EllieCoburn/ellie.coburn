import { AppShell } from "@/components/portal/AppShell";
import { requireAdmin } from "@/server/auth/session";
import { deliveryMode } from "@/server/email/deliver";
import { signOut } from "../actions";

const LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/families", label: "Families" },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const mode = deliveryMode();
  const stripeTest = !process.env.STRIPE_SECRET_KEY ? "Online payments: not configured" : process.env.STRIPE_SECRET_KEY.startsWith("sk_live_") ? "Online payments: live" : "Online payments: test mode";
  const email = mode === "live" ? "Email: live" : mode === "redirect" ? "Email: redirected to a test inbox" : "Email: log only (nothing is sent)";
  return (
    <AppShell
      area="Administration"
      home="/admin"
      links={LINKS}
      aside={
        <form action={signOut}>
          <button type="submit" className="link-button">
            Sign Out
          </button>
        </form>
      }
      footer={
        <>
          <span>{email}</span>
          <span>{stripeTest}</span>
        </>
      }
    >
      <div className="wrap">{children}</div>
    </AppShell>
  );
}
