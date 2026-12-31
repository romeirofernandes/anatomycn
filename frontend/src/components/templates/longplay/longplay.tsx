import { Dock } from "@/components/templates/longplay/dock";
import { Episodes } from "@/components/templates/longplay/episodes";
import { Footer } from "@/components/templates/longplay/footer";
import { Header } from "@/components/templates/longplay/header";
import { Hero } from "@/components/templates/longplay/hero";
import { Hosts } from "@/components/templates/longplay/hosts";
import { Letter } from "@/components/templates/longplay/letter";
import { Membership } from "@/components/templates/longplay/membership";
import { Quote } from "@/components/templates/longplay/quote";
import { Tapings } from "@/components/templates/longplay/tapings";

export function LongplayPage() {
  return (
    <div className="longplay">
      <Header />
      <main>
        <Hero />
        <Episodes />
        <Quote />
        <Hosts />
        <Tapings />
        <Membership />
        <Letter />
      </main>
      <Footer />
      <Dock />
    </div>
  );
}
