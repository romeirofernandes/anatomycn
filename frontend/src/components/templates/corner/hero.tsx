"use client";

import * as React from "react";
import { useReducedMotion, useSpring } from "motion/react";
import { clockFace, statusAt, useShopTime } from "@/components/templates/corner/clock";
import { DAWN, DUSK, lightAt, NIGHTFALL } from "@/components/templates/corner/day";
import { DaySlider } from "@/components/templates/corner/day-slider";
import { KeptShop } from "@/components/templates/corner/kept-shop";
import { StreetBefore, StreetBehind, StreetGlow, StreetGround, StreetShadows } from "@/components/templates/corner/street";
import { streetShadows } from "@/components/templates/corner/street-plan";
import "@/components/templates/corner/corner.css";

const TITLE = ["Groceries on the corner,", "coffee in the post"];
const INTRO = "A small grocer in Aldermouth with a coffee roaster out the back.";
const MAIN = { label: "Build a box", href: "#box" };
const OTHER = { label: "See this week’s coffee", href: "#coffees" };

const NOON = lightAt(13) as React.CSSProperties;
const STARS = [[6, 9], [14, 24], [21, 7], [33, 4], [47, 6], [61, 3.5], [70, 8], [83, 30], [94, 12], [97, 34]];

/** Where the street meets the shelves: the edge of an awning. */
function Scallops() {
  const id = React.useId();
  return (
    <svg aria-hidden="true" className="absolute inset-x-0 -bottom-px z-10 h-5 w-full">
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
  const now = useShopTime();
  const calm = useReducedMotion();
  const [picked, setPicked] = React.useState<number | null>(null);
  const hour = picked ?? now.hour;
  const { open, until, day } = statusAt({ ...now, hour });

  const scene = React.useRef<HTMLDivElement>(null);
  const shadows = React.useRef<SVGPathElement>(null);
  // the page opens at first light, and the day runs on to the time it really is
  const sun = useSpring(DAWN, { stiffness: 70, damping: 20, mass: 0.9 });

  React.useLayoutEffect(() => {
    const lit = [...(scene.current?.querySelectorAll<HTMLElement>("[data-lit-by-day]") ?? [])];
    const paint = (time: number) => {
      const light = Object.entries(lightAt(time));
      // only on what uses it: set on the whole street, every block in it would be worked out again
      lit.forEach((el) => light.forEach(([name, value]) => el.style.setProperty(name, value)));
      scene.current?.setAttribute("data-dark", String(time > NIGHTFALL));
      shadows.current?.setAttribute("d", streetShadows(time));
    };
    paint(sun.get());
    return sun.on("change", paint);
  }, [sun]);

  React.useEffect(() => {
    const to = Math.min(DUSK, Math.max(DAWN, hour));
    if (calm) sun.jump(to);
    else sun.set(to);
  }, [hour, calm, sun]);

  return (
    <section id="top" aria-labelledby="corner-hero-title" className="corner corner-hero bg-(--corner-white)">
      <div ref={scene} className="corner-scene">
        <div className="corner-picture" aria-hidden="true">
          <div className="corner-sky" data-lit-by-day="" style={NOON}>
            {STARS.map(([x, y]) => (
              <i key={x} className="corner-star" style={{ left: `${x}%`, top: `${y}%` }} />
            ))}
            <i className="corner-sun" />
          </div>
          <div className="corner-stand">
            <StreetGround />
          </div>
          <div className="corner-stand" data-lit-by-day="" style={NOON}>
            <StreetShadows ref={shadows} />
          </div>
          <div className="corner-stand">
            <StreetBehind />
          </div>
          <div className="corner-stand">
            <KeptShop open={open} board={open ? `Open until ${until} today` : `Back at ${until}`} />
          </div>
          <div className="corner-stand pointer-events-none">
            <StreetBefore />
          </div>
          <div className="corner-tint" data-lit-by-day="" style={NOON} />
          <i className="corner-moon" data-lit-by-day="" style={NOON} />
          <div className="corner-stand corner-glow pointer-events-none" data-lit-by-day="" style={NOON}>
            <StreetGlow open={open} />
          </div>
        </div>
        <div className="corner-wrap corner-words relative z-10 text-center">
          <h1 id="corner-hero-title" className="corner-h1">
            {TITLE[0]} <br className="max-sm:hidden" />
            {TITLE[1]}
          </h1>
          <p className="corner-lead mx-auto mt-4 max-w-[19rem] text-balance sm:max-w-none">{INTRO}</p>
        </div>
        <Scallops />
      </div>
      <div className="corner-wrap grid items-center gap-x-12 gap-y-5 pt-3 pb-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <DaySlider hour={hour} today={now} picked={picked !== null} onPick={setPicked}>
          {picked === null ? "It’s" : "At"} {clockFace(hour)}, <span className="max-sm:hidden">we’re </span>
          {open ? "open" : "shut"} until {until}
          {open || day === "today" ? null : <span className="max-sm:hidden"> {day}</span>}
        </DaySlider>
        <div className="flex gap-3">
          <a href={MAIN.href} data-kind="main" className="corner-button corner-press max-sm:px-4!">
            {MAIN.label}
          </a>
          <a href={OTHER.href} className="corner-button corner-press max-sm:flex-1 max-sm:px-3!">
            <span className="sm:hidden">This week’s coffee</span>
            <span className="max-sm:hidden">{OTHER.label}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
