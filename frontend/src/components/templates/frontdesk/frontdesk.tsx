import { Channels } from "@/components/templates/frontdesk/channels";
import { Faq } from "@/components/templates/frontdesk/faq";
import { Footer } from "@/components/templates/frontdesk/footer";
import { Handover } from "@/components/templates/frontdesk/handover";
import { Header } from "@/components/templates/frontdesk/header";
import { Hero } from "@/components/templates/frontdesk/hero";
import { Limits } from "@/components/templates/frontdesk/limits";
import { Pricing } from "@/components/templates/frontdesk/pricing";

export function Frontdesk() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Channels />
        <Handover />
        <Limits />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
