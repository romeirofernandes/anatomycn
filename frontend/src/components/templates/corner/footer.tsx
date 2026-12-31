"use client";

import { Awning } from "@/components/templates/corner/awning";
import { useShopTime } from "@/components/templates/corner/clock";
import "@/components/templates/corner/corner.css";

const NAME = "Corner";
const LINKS = [
  { label: "This week’s coffee", href: "#coffees" },
  { label: "Build a box", href: "#box" },
  { label: "Delivery days", href: "#delivery" },
  { label: "Opening hours", href: "#visit" },
  { label: "Questions", href: "#questions" },
];
const CONTACT = [
  { label: "hello@corner.example", href: "mailto:hello@corner.example" },
  { label: "01632 960 114", href: "tel:+441632960114" },
];

export function CornerFooter() {
  const year = useShopTime().date.getUTCFullYear();

  return (
    <footer className="corner bg-(--corner-green)" data-on="colour">
      <Awning />
      <div className="corner-wrap flex flex-wrap items-end justify-between gap-x-16 gap-y-10 pb-12 pt-10 md:pt-14">
        <div>
          <p className="corner-sign" data-size="huge">
            {NAME}
          </p>
          <p className="mt-6">Grocer and coffee roaster, Aldermouth. © {year} Corner Provisions Ltd.</p>
        </div>
        <div className="flex flex-wrap gap-x-14 gap-y-6 text-xl font-semibold">
          <nav aria-label="Footer">
            <ul>
              {LINKS.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} className="inline-block py-1.5 decoration-2 underline-offset-[0.2em] hover:underline">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ul>
            {CONTACT.map(({ label, href }) => (
              <li key={href}>
                <a href={href} className="corner-link inline-block py-1.5">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
