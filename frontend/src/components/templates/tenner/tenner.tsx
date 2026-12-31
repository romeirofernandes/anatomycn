import { Box } from "@/components/templates/tenner/box";
import { Customer } from "@/components/templates/tenner/customer";
import { Faq } from "@/components/templates/tenner/faq";
import { Footer } from "@/components/templates/tenner/footer";
import { Header } from "@/components/templates/tenner/header";
import { Hero } from "@/components/templates/tenner/hero";
import { Invoices } from "@/components/templates/tenner/invoices";
import { Payouts } from "@/components/templates/tenner/payouts";
import { Pricing } from "@/components/templates/tenner/pricing";

export function Tenner() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Payouts />
        <Invoices />
        <Pricing />
        <Box />
        <Customer />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
