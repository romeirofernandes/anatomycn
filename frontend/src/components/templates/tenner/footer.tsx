import { Wordmark } from "@/components/templates/tenner/wordmark";
import "@/components/templates/tenner/tenner.css";

const PHONE = { shown: "0117 496 0147", href: "tel:+441174960147" };
const HOURS = "Ring us if you’re stuck. Somebody in our Bristol office picks up, 7am to 7pm, Monday to Saturday.";
const LINKS = [
  { label: "Payouts", href: "#payouts" },
  { label: "Invoices", href: "#invoices" },
  { label: "Price", href: "#price" },
  { label: "Questions", href: "#questions" },
  { label: "hello@tenner.example", href: "mailto:hello@tenner.example" },
];
const LEGAL = "Tenner Payments Ltd, 31 Cooper’s Yard, Bristol. Your money is held in a separate account until it reaches you.";

export function Footer() {
  return (
    <footer className="tenner bg-(--tenner-green) text-white [--tenner-focus:var(--tenner-butter)]">
      <div className="mx-auto w-full max-w-[84rem] px-5 pt-16 pb-10 md:px-10 md:pt-24">
        <p className="max-w-[30rem] text-xl text-pretty">{HOURS}</p>
        <a
          href={PHONE.href}
          className="mt-4 block w-fit text-[clamp(2.5rem,13.2vw,12rem)] leading-[1.05] font-[660] tracking-[-0.055em] whitespace-nowrap text-(--tenner-butter)"
        >
          {PHONE.shown}
        </a>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-12 gap-y-8 md:mt-24">
          <Wordmark />
          <nav aria-label="Footer" className="-mx-3 flex flex-wrap gap-x-1">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className="px-3 py-2.5 text-base font-medium decoration-2 underline-offset-8 hover:underline">
                {link.label}
              </a>
            ))}
          </nav>
        </div>
        <p className="mt-8 max-w-[44rem] text-base text-pretty text-(--tenner-green-quiet)">{LEGAL}</p>
      </div>
    </footer>
  );
}
