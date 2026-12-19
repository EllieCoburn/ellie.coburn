import { Hero } from "@/components/home/Hero";
import { ServiceCollection } from "@/components/home/ServiceCollection";
import { AboutEllie } from "@/components/home/AboutEllie";
import { Arrangements } from "@/components/home/Arrangements";
import { KindWords, Questions } from "@/components/home/Questions";
import { HowItWorks } from "@/components/home/HowItWorks";
import { jsonLd, servicesListSchema } from "@/lib/structured-data";

/*
 * Homepage (DESIGN.md §6): hero → services → about → ways to work together →
 * [kind words] → questions → how it works, Investment and inquiry → footer.
 * Each section has one job; service detail lives on the service pages.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <ServiceCollection />
      <AboutEllie />
      <Arrangements />
      <KindWords />
      <Questions />
      <HowItWorks />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(servicesListSchema())} />
    </>
  );
}
