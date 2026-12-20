import type { Metadata } from "next";
import "@/styles/portal.css";

export const metadata: Metadata = {
  title: { default: "Family Portal | Ellie Coburn", template: "%s | Family Portal" },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default function PortalRoot({ children }: { children: React.ReactNode }) {
  return children;
}
