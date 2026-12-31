"use client";

import * as React from "react";
import { useReducedMotion, useScroll, useSpring, type MotionValue } from "motion/react";

/**
 * How far an element has travelled up the screen, 0 to 1, a little smoothed so a notched
 * wheel doesn't step. It's a motion value: read it with useTransform and nothing renders
 * again while the page scrolls. Under reduced motion it follows the page exactly.
 */
export function useProgress(
  target: React.RefObject<HTMLElement | null>,
  offset: NonNullable<Parameters<typeof useScroll>[0]>["offset"] = ["start end", "end start"],
): MotionValue<number> {
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset });
  const smooth = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.4 });
  return still ? scrollYProgress : smooth;
}
