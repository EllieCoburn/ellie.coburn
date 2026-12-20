import type { Metadata } from "next";
import { seo } from "@/content/seo";
import { terms } from "@/content/legal";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: seo.terms.title,
  description: seo.terms.description,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <LegalPage {...terms} />;
}
