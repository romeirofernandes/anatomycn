"use client";

import { AddButton } from "@/components/templates/corner/stepper";
import { COFFEES, FREE_POST_FROM, money, POSTAGE, pounds } from "@/components/templates/corner/stock";
import { useBasket } from "@/components/templates/corner/use-basket";
import "@/components/templates/corner/corner.css";

const TITLE = "This week’s coffee";
const NOTE = `Five coffees, roasted on Tuesday morning and sold in 250 g bags. Postage is ${money(POSTAGE)}, or free from ${money(FREE_POST_FROM)}.`;

export function CornerCoffees() {
  const { countOf, setCount } = useBasket();

  return (
    <section id="coffees" aria-labelledby="corner-coffees-title" className="corner bg-(--corner-white) pt-16 pb-18 md:pt-24 md:pb-32">
      <div className="corner-wrap">
        <h2 id="corner-coffees-title" className="corner-h2">
          {TITLE}
        </h2>
        <p className="corner-lead mt-4 max-w-[36rem]">{NOTE}</p>
        <ul className="mt-10 md:mt-12">
          {COFFEES.map(({ id, name, from, tastes, brew, price }) => (
            <li
              key={id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 border-t border-(--corner-line) py-5 last:border-b md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_4rem_8rem] md:gap-x-8"
            >
              <div>
                <h3 className="corner-h3">{name}</h3>
                <p className="corner-small text-(--corner-muted)">{from}</p>
              </div>
              <div className="max-md:row-start-2">
                <p>{tastes}</p>
                <p className="corner-small text-(--corner-muted)">{brew}</p>
              </div>
              <p className="corner-label self-start tabular-nums max-md:text-right md:self-center md:text-right">{pounds(price)}</p>
              <div className="max-md:self-start">
                <AddButton name={`${name}, 250 g`} count={countOf(id)} onChange={(next) => setCount(id, next)} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
