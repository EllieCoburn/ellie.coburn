import type { Metadata } from "next";
import "@/styles/portal.css";

/** Portal administration: Ellie only. Never indexed or cached. */
export const metadata: Metadata = {
  title: "Portal Administration | Ellie Coburn",
  robots: { index: false, follow: false, nocache: true },
};
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
