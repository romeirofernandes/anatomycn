"use client";

import * as React from "react";
import { ShopFront } from "@/components/anatomy/shop-front/shop-front";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { statusAt, useShopTime } from "@/components/templates/corner/clock";
import "@/components/templates/corner/corner.css";

const TITLE = "Groceries on the corner, coffee in the post";
const INTRO = "We’re a small grocer in Aldermouth with a coffee roaster in the back room. Come in for bread and butter beans, or have a box sent anywhere in the UK.";
const MAIN = { label: "Build a box", href: "#box" };
const OTHER = { label: "See this week’s coffee", href: "#coffees" };

/* a printed poster: plain sky for most of the list, so the dots only start past the words */
const SKY = "#e4f2fa";
const POSTER = [SKY, SKY, SKY, SKY, "#faf0dc", "#f9e0bf"];

/** Where the shop front meets the page. The only scalloped edge there is. */
function Scallops() {
  const id = React.useId();
  return (
    <svg aria-hidden="true" className="absolute inset-x-0 -bottom-px h-5 w-full">
      <defs>
        <pattern id={id} width="56" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 0A28 19 0 0 0 56 0V20H0Z" fill="var(--corner-white)" />
        </pattern>
      </defs>
      <rect width="100%" height="20" fill={`url(#${id})`} />
    </svg>
  );
}

export function CornerHero() {
  const { open, until, day } = statusAt(useShopTime());

  return (
    <section id="top" aria-labelledby="corner-hero-title" className="corner relative overflow-x-clip bg-(--corner-sky)">
      <TextureGradient className="absolute! inset-0" colors={POSTER} shape="linear" surface="halftone" angle={58} speed={0.4} />
      <div className="corner-wrap relative z-10 grid items-center gap-x-8 gap-y-4 pt-12 pb-12 lg:grid-cols-2 lg:pt-10 lg:pb-14">
        <div className="lg:pb-6">
          <h1 id="corner-hero-title" className="corner-h1">
            {TITLE}
          </h1>
          <p className="corner-lead mt-6 max-w-[31rem]">{INTRO}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={MAIN.href} data-kind="main" className="corner-button corner-press">
              {MAIN.label}
            </a>
            <a href={OTHER.href} data-on="sky" className="corner-button corner-press">
              {OTHER.label}
            </a>
          </div>
        </div>
        <div className="-mx-[6%] -mb-18 aspect-4/3 sm:mx-auto sm:w-full sm:max-w-[36rem] lg:-mr-[24%] lg:-mb-24 lg:-ml-[6%] lg:w-[130%] lg:max-w-none">
          <ShopFront
            name="Corner"
            line="Coffee and groceries"
            open={open ? "Open" : `Back ${until}`}
            closed="Closed"
            board={open ? `Open until ${until} today` : `Back at ${until} ${day}`}
            accent="#0b6b3a"
          />
        </div>
      </div>
      <Scallops />
    </section>
  );
}
