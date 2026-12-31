"use client";

import { useBasket } from "@/components/templates/corner/use-basket";
import { Stepper } from "@/components/templates/corner/stepper";
import { COFFEES, money } from "@/components/templates/corner/stock";
import "@/components/templates/corner/corner.css";

const TITLE = "This week’s coffee";
const NOTE = "Five coffees, roasted on Tuesday morning in 250 g bags. Whole beans, or tell us how you brew and we’ll grind them.";

export function CornerCoffees() {
  const { countOf, setCount } = useBasket();

  return (
    <section id="coffees" aria-labelledby="corner-coffees-title" className="corner bg-(--corner-white) py-20 md:py-28">
      <div className="corner-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <h2 id="corner-coffees-title" className="corner-sign max-w-[9ch]" data-size="big">
            {TITLE}
          </h2>
          <p className="max-w-[27rem] text-xl">{NOTE}</p>
        </div>
        <ul className="mt-12 grid gap-2 md:mt-16">
          {COFFEES.map(({ id, name, from, tastes, price }) => {
            const count = countOf(id);
            return (
              <li
                key={id}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 rounded-[1.75rem] px-5 py-5 transition-colors duration-150 md:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_6rem_10rem] ${
                  count ? "bg-(--corner-green) text-(--corner-white)" : "bg-(--corner-sky-pale)"
                }`}
                data-on={count ? "colour" : undefined}
              >
                <h3 className="col-span-2 text-[2.25rem] font-extrabold leading-none tracking-[-0.03em] md:text-[3.25rem] lg:col-span-1">{name}</h3>
                <p className="col-span-2 leading-snug lg:col-span-1">
                  <span className="block text-xl font-semibold">{tastes}</span>
                  {from}
                </p>
                <p className="text-[1.75rem] font-extrabold tabular-nums lg:text-right">{money(price)}</p>
                <Stepper name={`${name}, 250 g`} count={count} onChange={(next) => setCount(id, next)} />
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-xl">
          Loose bags post for £3.50, or free once you’ve spent £30.{" "}
          <a href="#basket" className="corner-link font-bold">
            Go to your basket
          </a>
        </p>
      </div>
    </section>
  );
}
