import { Deploy } from "@/components/templates/berth/deploy";
import { Faq } from "@/components/templates/berth/faq";
import { Footer } from "@/components/templates/berth/footer";
import { Header } from "@/components/templates/berth/header";
import { Hero } from "@/components/templates/berth/hero";
import { Postgres } from "@/components/templates/berth/postgres";
import { Pricing } from "@/components/templates/berth/pricing";
import { Regions } from "@/components/templates/berth/regions";
import { Releases } from "@/components/templates/berth/releases";

export function Berth() {
  return (
    <>
      <Header />
      <main id="content">
        <Hero />
        <Deploy />
        <Releases />
        <Regions />
        <Pricing />
        <Postgres />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
