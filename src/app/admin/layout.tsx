import type { Metadata } from "next";
import "@/styles/portal.css";

export const metadata: Metadata = {
  title: { default: "Administration | Ellie Coburn", template: "%s | Administration" },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}
