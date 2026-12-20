import type { Metadata } from "next";
import "@/styles/portal.css";

/** The family portal: private, signed-in, never indexed or cached. */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};
export const dynamic = "force-dynamic";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
