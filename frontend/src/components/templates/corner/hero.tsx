"use client";

import * as React from "react";
import { ShopFront } from "@/components/anatomy/shop-front/shop-front";
import { Awning } from "@/components/templates/corner/awning";
import { statusAt, useShopTime } from "@/components/templates/corner/clock";
import "@/components/templates/corner/corner.css";

const HEADLINE = ["Groceries on", "the corner,", "coffee in", "the post"];
const INTRO = "We’re a small grocer in Aldermouth with a coffee roaster in the back room. Come in for bread and butter beans, or have a box sent anywhere in the UK.";
const ACTIONS = [
  { label: "Build a box", href: "#box" },
  { label: "See this week’s coffee", href: "#coffees" },
];

export function CornerHero() {
  const { open, until, day } = statusAt(useShopTime());

  return (
    <section id="top" aria-labelledby="corner-hero-title" className="corner relative overflow-clip bg-(--corner-sky)">
      <Awning />
      <div className="corner-wrap relative z-10 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="pt-10 lg:pb-44 lg:pt-11">
          <h1 id="corner-hero-title" className="corner-sign text-[clamp(2.8rem,14.6vw,8rem)] lg:text-[clamp(4rem,7.5vw,8.25rem)]">
            {HEADLINE.map((line, i) => (
              <span key={line} className="corner-arrive block whitespace-nowrap" style={{ "--corner-step": i } as React.CSSProperties}>
                {line}{" "}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[32rem] text-xl">{INTRO}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href={ACTIONS[0].href} className="corner-press rounded-full bg-(--corner-tomato) px-8 py-4 text-2xl font-bold text-(--corner-white) hover:bg-(--corner-tomato-deep)">
              {ACTIONS[0].label}
            </a>
            <a href={ACTIONS[1].href} className="corner-link py-2 text-xl font-bold">
              {ACTIONS[1].label}
            </a>
          </div>
        </div>
        <div className="relative -mx-[18%] mt-2 lg:mx-0 lg:mt-0">
          <ShopFront
            className="lg:absolute! lg:-right-[31%] lg:-bottom-3 lg:w-[164%]!"
            name="Corner"
            line="Coffee and groceries"
            open={open ? "Open" : `Back ${until}`}
            closed="Closed"
            board={open ? `Open until ${until} today` : `Back at ${until} ${day}`}
            accent="#d42f1c"
          />
        </div>
      </div>
      <div className="corner bg-(--corner-green) lg:absolute lg:inset-x-0 lg:bottom-0" data-on="colour">
        <p className="corner-wrap py-7 text-2xl font-bold leading-tight lg:text-[1.75rem]">
          {open ? `Open now, until ${until}.` : `Closed now. Back at ${until} ${day}.`}
          <span className="block font-medium">Corner of Fennel Street and Dock Road.</span>
        </p>
      </div>
    </section>
  );
}
