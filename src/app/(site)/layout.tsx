import { SiteChrome } from "@/components/SiteChrome";

/** Re-render hourly so the availability notice and the copyright year stay current. */
export const revalidate = 3600;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
