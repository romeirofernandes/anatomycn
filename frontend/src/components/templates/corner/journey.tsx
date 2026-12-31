"use client";

import * as React from "react";
import { useReducedMotion, type MotionValue } from "motion/react";
import { Block, Cylinder, Figure, OnFace } from "@/components/anatomy/figure-kit/figure-kit";
import { ParcelBox } from "@/components/templates/corner/parcel-box";
import { BOX_SHADOW, boxAt, SLAB_VIEW } from "@/components/templates/corner/parcel-shape";

const TUESDAY = 1;

/** The share of the scroll each part of the trip takes: to the shop, packing, then the road. */
const TO_SHOP = 0.16;
const PACKED = 0.62;
const THERE = 0.94;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Which day the box is on, a part of a day while it hops to the next. */
function dayOf(progress: number, days: number) {
  if (progress < TO_SHOP) return { day: ease(clamp(progress / TO_SHOP)), hop: clamp(progress / TO_SHOP) };
  const road = clamp((progress - PACKED) / (THERE - PACKED)) * days;
  const leg = Math.min(Math.floor(road), Math.max(0, days - 1));
  return { day: TUESDAY + leg + ease(clamp(road - leg)), hop: clamp(road - leg) };
}

/** What stands on a day's slab: a pillar box where the post leaves, the front door where it lands. */
export const DaySlab = React.memo(function DaySlab({ posts, lands }: { posts: boolean; lands: boolean }) {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <Figure view={SLAB_VIEW} frame={frame} label="" accent="#cc2e1a" className="corner-slab">
      <Block x={0} y={0} w={10} d={10} r={0.3} z={-0.8} h={0.8} bevel={0.1} paint="grey" />
      <OnFace face="top" at={[0, 0, 0]}>
        <path d="M0 3.4H10M0 6.8H10M5 0V3.4M2.6 3.4V6.8M7.4 3.4V6.8M5 6.8V10" className="corner-joints" style={{ strokeWidth: 0.05 }} />
      </OnFace>
      <g className="corner-slab-thing" data-here={posts || undefined}>
        <Cylinder x={2} y={2.2} radius={1.1} h={0.6} bevel={0.05} paint="black" />
        <Cylinder x={2} y={2.2} radius={1} z={0.6} h={4} bevel={0} paint="accent" />
        <Cylinder x={2} y={2.2} radius={1.2} z={4.6} h={0.4} bevel={0.1} paint="accent" />
        <Cylinder x={2} y={2.2} radius={1} z={5} h={0.45} bevel={0.4} paint="accent" />
        <OnFace face="left" at={[1.4, 3.15, 4.1]}>
          <rect x={0.1} width={1} height={0.2} rx={0.05} fill="#1b0b08" />
          <rect x={0.22} y={0.65} width={0.76} height={0.95} rx={0.05} fill="#fbfaf7" />
        </OnFace>
      </g>
      <g className="corner-slab-thing" data-here={lands || undefined}>
        <Block x={1.2} y={1} w={5} d={0.7} r={0.04} h={8.2} bevel={0.06} paint="white" />
        <Block x={0.95} y={0.9} w={5.5} d={1} r={0.04} z={7.9} h={0.45} bevel={0.06} paint="white" />
        <OnFace face="left" at={[1.85, 1.7, 7.4]} data-paint="accent">
          <rect width={3.7} height={7.4} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.06} />
          <path d="M0.55 0.6H3.15V2.9H0.55ZM0.55 4.3H3.15V6.7H0.55Z" fill="none" stroke="var(--right)" strokeWidth={0.12} />
          <rect x={1.2} y={3.45} width={1.3} height={0.34} rx={0.06} fill="#e6c88a" />
          <circle cx={3.3} cy={4} r={0.17} fill="#e6c88a" />
        </OnFace>
        <Block x={1.4} y={1.7} w={4.6} d={0.9} r={0.05} h={0.3} bevel={0.05} paint="white" />
      </g>
    </Figure>
  );
});

/**
 * The box, sent down the week by the scroll. It measures the slabs it goes between, so the
 * week can run across the page or down it.
 */
export function Traveller({ week, progress, days }: { week: React.RefObject<HTMLOListElement | null>; progress: MotionValue<number>; days: number }) {
  const box = React.useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const shown = React.useRef(1 + days);

  React.useLayoutEffect(() => {
    let stops: { x: number; y: number; w: number }[] = [];
    const paths = [...(box.current?.querySelectorAll<SVGPathElement>("[data-shape]") ?? [])];
    let packed = NaN;
    const draw = () => {
      const now = still ? 1 : progress.get();
      const { hop, day } = dayOf(now, shown.current);
      const from = stops[Math.min(4, Math.floor(day))];
      const to = stops[Math.min(4, Math.ceil(day))];
      if (!box.current || !from || !to) return;
      const by = day - Math.floor(day);
      const up = Math.sin(Math.PI * hop) * from.w * 0.2;
      box.current.style.width = `${from.w}px`;
      box.current.style.transform = `translate(${from.x + (to.x - from.x) * by}px, ${from.y + (to.y - from.y) * by}px)`;
      box.current.style.setProperty("--corner-up", `${-up}px`);
      const next = clamp((now - TO_SHOP) / (PACKED - 0.06 - TO_SHOP));
      if (next === packed) return;
      packed = next;
      const shapes = boxAt(packed);
      paths.forEach((path) => path.setAttribute("d", shapes[path.dataset.shape ?? ""]));
    };
    const measure = () => {
      const list = week.current;
      if (!list) return;
      const base = list.getBoundingClientRect();
      stops = [...list.querySelectorAll(".corner-slab")].map((slab) => {
        const { left, top, width } = slab.getBoundingClientRect();
        return { x: left - base.left, y: top - base.top, w: width };
      });
      draw();
    };
    // another place is another day to stop on, so the box walks there
    let frame = 0;
    const walk = () => {
      const left = days - shown.current;
      shown.current = still || Math.abs(left) < 0.004 ? days : shown.current + left * 0.16;
      draw();
      if (shown.current !== days) frame = requestAnimationFrame(walk);
    };
    measure();
    walk();
    const fit = new ResizeObserver(measure);
    if (week.current) fit.observe(week.current);
    const stop = progress.on("change", draw);
    return () => {
      cancelAnimationFrame(frame);
      fit.disconnect();
      stop();
    };
  }, [week, progress, days, still]);

  return (
    <div ref={box} aria-hidden="true" className="corner-traveller">
      <svg viewBox="0 0 640 480">
        <path d={BOX_SHADOW} fill="#12352a" opacity="0.2" />
      </svg>
      <ParcelBox packed={1} className="corner-traveller-box" />
    </div>
  );
}
