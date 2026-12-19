import { Spread } from "@/components/home/Spread";
import { Opening } from "@/components/home/Opening";
import { About } from "@/components/home/About";
import { Services } from "@/components/home/Services";
import { Philosophy } from "@/components/home/Philosophy";
import { Signature } from "@/components/home/Signature";
import { Investment } from "@/components/home/Investment";
import { Invitation, KindWords, Questions, ServiceArea } from "@/components/home/Closing";
import { jsonLd, servicesListSchema } from "@/lib/structured-data";

/*
 * Homepage composition (DESIGN.md §6.2, §5.2):
 *   A Spread → D Opening statement (chapter) → H About (breath) → E Service index
 *   (chapter) → G Philosophy band → E Signature (chapter) → E Investment on linen →
 *   [Kind Words] → FAQ (chapter) → D Service area (breath) → I Invitation (silence).
 */
export default function Home() {
  return (
    <>
      <Spread />
      <Opening />
      <About />
      <Services />
      <Philosophy />
      <Signature />
      <Investment />
      <KindWords />
      <Questions />
      <ServiceArea />
      <Invitation />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(servicesListSchema())} />
    </>
  );
}
