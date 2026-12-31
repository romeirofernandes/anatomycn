"use client";

import { ShoppingBasket03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useBasket } from "@/components/templates/corner/use-basket";
import "@/components/templates/corner/corner.css";

const NAME = "Corner";
const LINKS = [
  { label: "Coffee", href: "#coffees" },
  { label: "Build a box", href: "#box" },
  { label: "Delivery", href: "#delivery" },
  { label: "Visit", href: "#visit" },
];

export function CornerHeader() {
  const { count } = useBasket();

  return (
    <header className="corner bg-(--corner-green)" data-on="colour">
      <a href="#corner-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:rounded-full focus:bg-(--corner-white) focus:px-5 focus:py-3 focus:text-(--corner-ink)">
        Skip to the shop
      </a>
      <div className="corner-wrap flex flex-wrap items-center justify-between gap-x-3 py-4 md:py-5">
        <a href="#top" className="corner-sign text-[2.5rem] md:text-[3.25rem]">
          {NAME}
        </a>
        <nav aria-label="Main" className="order-last -mx-2 w-[calc(100%+1rem)] lg:order-none lg:mx-0 lg:w-auto">
          <ul className="flex justify-between sm:justify-start sm:gap-4">
            {LINKS.map(({ label, href }) => (
              <li key={href}>
                <a href={href} className="block whitespace-nowrap px-2 py-3 font-semibold decoration-2 underline-offset-[0.3em] hover:underline lg:px-3 lg:text-xl">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#basket" className="corner-press flex h-12 items-center gap-2.5 rounded-full bg-(--corner-white) pl-4 pr-5 text-xl font-bold text-(--corner-ink) hover:bg-(--corner-sky)">
          <HugeiconsIcon icon={ShoppingBasket03Icon} size={24} strokeWidth={2.2} aria-hidden="true" />
          Basket
          <span className="min-w-[1ch] tabular-nums">{count}</span>
        </a>
      </div>
    </header>
  );
}
