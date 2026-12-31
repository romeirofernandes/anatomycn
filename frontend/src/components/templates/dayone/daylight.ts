"use client";

import * as React from "react";
import { mix, motionValue, useMotionValueEvent, useScroll } from "motion/react";

/*
  What the page shares while it scrolls. They are motion values, so whatever reads
  them repaints alone and nothing renders again.
*/

/** the colour of the page: early light at the top, late light where the footer begins */
export const ground = motionValue("#e9effa");

/** the hour the timetable has been scrolled to, or "" away from it */
export const hour = motionValue("");

const HOURS = ["#e9effa", "#f3f5f9", "#f8f6f4", "#fbf5ec", "#fcf3e7"];
const blends = HOURS.slice(1).map((to, i) => mix(HOURS[i]!, to));

/** warms the ground as `main` goes by, and is done by the time what follows it comes into view */
export function useDaylight(main: React.RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target: main, offset: ["start start", "end end"] });
  const warm = (progress: number) => {
    const at = Math.min(Math.max(progress, 0), 0.9999) * blends.length;
    ground.set(blends[Math.floor(at)]!(at % 1));
  };
  useMotionValueEvent(scrollYProgress, "change", warm);
  React.useEffect(() => () => ground.set(HOURS[0]!), []);
}
