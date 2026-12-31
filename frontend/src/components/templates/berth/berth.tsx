import { Deploy } from "@/components/templates/berth/deploy";
import { Footer } from "@/components/templates/berth/footer";
import { Header } from "@/components/templates/berth/header";
import { Hero } from "@/components/templates/berth/hero";
import { Postgres } from "@/components/templates/berth/postgres";
import { Pricing } from "@/components/templates/berth/pricing";
import { Questions } from "@/components/templates/berth/questions";
import { Regions } from "@/components/templates/berth/regions";

export function Berth() {
  return (
    <>
      <Header />
      <main id="content">
        <Hero />
        <Deploy />
        <Postgres />
        <Regions />
        <Pricing />
        <Questions />
      </main>
      <Footer />
    </>
  );
}
