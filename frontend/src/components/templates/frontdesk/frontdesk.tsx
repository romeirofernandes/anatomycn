import { Chat } from "@/components/templates/frontdesk/chat";
import { Faq } from "@/components/templates/frontdesk/faq";
import { Footer } from "@/components/templates/frontdesk/footer";
import { Handover } from "@/components/templates/frontdesk/handover";
import { Header } from "@/components/templates/frontdesk/header";
import { Hero } from "@/components/templates/frontdesk/hero";
import { Limits } from "@/components/templates/frontdesk/limits";
import { Phone } from "@/components/templates/frontdesk/phone";
import { Pricing } from "@/components/templates/frontdesk/pricing";
import { Transcript } from "@/components/templates/frontdesk/transcript";

export function Frontdesk() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Phone />
        <Transcript />
        <Chat />
        <Handover />
        <Pricing />
        <Limits />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
