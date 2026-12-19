import { Hero } from "@/components/home/Hero";
import { ServicesSection } from "@/components/home/ServicesSection";
import { AboutEllie } from "@/components/home/AboutEllie";
import { KindWords } from "@/components/home/KindWords";
import { HomeInquiry } from "@/components/home/HomeInquiry";
import { jsonLd, servicesListSchema } from "@/lib/structured-data";

/*
 * Homepage (DESIGN.md §6): an editorial introduction in five sections, hero → services
 * gallery → about Ellie → [kind words] → inquiries and availability. Everything else
 * is one click away: service detail on each service page, the biography on /about,
 * fees on /investment, arrangements on /services, questions on /questions and the
 * process on /inquire.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <ServicesSection />
      <AboutEllie />
      <KindWords />
      <HomeInquiry />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(servicesListSchema())} />
    </>
  );
}
