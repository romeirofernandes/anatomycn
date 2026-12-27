"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  place,
  Screw,
  Shadow,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, ringOf } from "@/components/anatomy/iso-kit";

export type OdometerProps = FigureBaseProps & {
  /** where the count ends: digits get a wheel each, anything else holds still between them */
  value?: string;
  from?: string;
  /** engraved on the plate */
  label?: string;
};

/* a cast bench counter of the Veeder-Root kind: 125 mm across the case, 55 mm
   deep, with 13 mm figures. One unit is about 11 mm */
const W = 11.4;
const D = 5;
const FLOOR = 0.42;
const TOP = 6.1;
const CASE = { x: 0, y: 0, w: W, d: D, r: 0.75 };
const FOOT = { x: -0.95, y: -0.2, w: W + 1.9, d: D + 0.5, r: 0.55 };
const LID = 0.13;
const KEY = { x: 8.6, y: 2.5, radius: 1.02 };
const COLLAR = TOP + LID + 0.34;
const CAP = COLLAR + 0.78;
const TRAVEL = 0.56;
const KNOB = { y: 2.35, z: 2.95, r: 1.28, out: 1.15 };

const VIEW = viewOf(
  [
    ...cornersOf(FOOT.x, FOOT.y, 0, FOOT.w, FOOT.d, FLOOR),
    ...cornersOf(0, 0, 0, W, D, TOP),
    ...cornersOf(KEY.x - 1, KEY.y - 1, CAP, 2, 2, 0.6),
    ...cornersOf(W, KNOB.y - KNOB.r, KNOB.z - KNOB.r, KNOB.out + 0.3, KNOB.r * 2, KNOB.r * 2),
  ],
  26,
);

/* ————— the wheels ————— */

const RADIUS = 2.5;
const STEP = Math.PI / 5;
const SINK = 0.8165; // how far up the front a thing moves for each unit it goes in
const HALF = 1.04; // half the height of the opening
const WINDOW_Y = 2.2;
const GAP = 0.085;
const ROOM = 8.14;

/** a point on a wheel `angle` above the reading line, in the plane of the front */
const onWheel = (angle: number): [number, number] => {
  const deep = RADIUS * (1 - Math.cos(angle));
  return [deep, -RADIUS * Math.sin(angle) - SINK * deep];
};
const ARC = Array.from({ length: 17 }, (_, i) => onWheel(-0.86 + (i / 16) * 1.6));
const edge = (x: number) => ARC.map(([dx, y]) => `${(x + dx).toFixed(3)} ${y.toFixed(3)}`);
const rimOf = (width: number) => `M${edge(0).join("L")}L${edge(width).reverse().join("L")}Z`;

type Slot = { char: string; place: number; x: number; width: number };

function slotsOf(value: string) {
  const chars = Array.from(value).slice(0, 9);
  if (!chars.length) chars.push(" ", " ", " ");
  let place = chars.filter((char) => /\d/.test(char)).length;
  const wide = chars.map((char) => (/[.,:'’\s]/.test(char) && value.trim() ? 0.42 : 1));
  const units = wide.reduce((sum, one) => sum + one, 0);
  const pitch = Math.min(1.52, (ROOM - GAP * (chars.length - 1)) / units);
  const total = pitch * units + GAP * (chars.length - 1);
  let x = (W - total) / 2;
  const slots = chars.map((char, i): Slot => {
    const width = pitch * wide[i]!;
    const slot = { char, place: /\d/.test(char) ? --place : -1, x, width };
    x += width + GAP;
    return slot;
  });
  return { slots, pitch, total, left: (W - total) / 2 };
}

const numberOf = (text: string, wheels: number) => Number(text.replace(/\D/g, "").slice(-wheels) || 0);
const digitAt = (count: number, wheel: number) => ((Math.floor(count / 10 ** wheel) % 10) + 10) % 10;

/** A wheel stands still until every wheel to its right goes from 9 to 0, then turns with them. */
const carried = (count: number, wheel: number) => {
  const size = 10 ** wheel;
  const whole = Math.floor(count / size);
  return whole + Math.max(0, count - whole * size - (size - 1));
};

/* ————— the loop ————— */

const RESET = 0.25;
const ZEROED = 1.4;
const TAP = 1.75;
const HOLD = 2.3;
const RUN = 2.38;
const LANDED = 4.8;
const LOOP = 8;
const sine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** Quick through the hundreds, then slower and slower, so the last few can be counted. */
const runUp = (now: number, distance: number) => {
  const t = Math.min(1, Math.max(0, (now - RUN) / (LANDED - RUN)));
  return distance + 1 - (distance + 1) ** (1 - t ** 1.7);
};

/* ————— the knob, drawn in the plane of the end of the case ————— */

const RIDGES = 44;
const LINE_RIDGES = 26;
const AWAY = Math.atan2(-SINK, -1);
function ridges(turn: number, out: number, count = RIDGES, rim = 0.06) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + turn;
    if (Math.cos(angle - AWAY) < rim) continue;
    const [x, y] = [Math.cos(angle) * KNOB.r, Math.sin(angle) * KNOB.r];
    d += `M${x.toFixed(3)} ${y.toFixed(3)}l${(-out).toFixed(3)} ${(-SINK * out).toFixed(3)}`;
  }
  return d;
}

/** The wall of a round bar that comes out of the end of the case, its near end at 0,0. */
function barrel(radius: number, out: number) {
  const [ax, ay] = [Math.cos(AWAY + Math.PI / 2) * radius, Math.sin(AWAY + Math.PI / 2) * radius];
  return `M${ax} ${ay}l${-out} ${-SINK * out}A${radius} ${radius} 0 0 0 ${-ax - out} ${-ay - SINK * out}L${-ax} ${-ay}Z`;
}

function KeyShape(props: React.ComponentPropsWithoutRef<"path">) {
  const view = useView();
  const { x, y, radius } = KEY;
  const { fill } = extrude(ringOf({ x: x - radius, y: y - radius, w: radius * 2, d: radius * 2, r: radius }, 12), COLLAR, CAP + 0.56 - COLLAR, view);
  return <path d={fill} fill="transparent" {...props} />;
}

export function Odometer({
  value = "12,480",
  from = "11,962",
  label = "Teams on board",
  accent = "#c93a28",
  playing = true,
  outline = false,
  ...rest
}: OdometerProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const cap = React.useRef<SVGGElement>(null);
  const dial = React.useRef<SVGGElement>(null);
  const grip = React.useRef<SVGPathElement>(null);
  const wheels = React.useRef<(SVGGElement | null)[]>([]);
  const blurs = React.useRef<(SVGPathElement | null)[]>([]);
  // what the hand has added since the last reset, and what a reset found on the wheels
  const tally = React.useRef({ added: 0, round: 0, found: null as number | null, last: 0, shown: 0 });
  const parts = useParts();
  const id = React.useId();

  const { slots, pitch, total, left } = slotsOf(value);
  const count = slots.filter((slot) => slot.place >= 0).length;
  const end = numberOf(value, count);
  const start = numberOf(from, count);
  const way = end < start ? -1 : 1;
  const distance = Math.abs(end - start);
  const tapped = Math.min(1, distance);

  const counted = (now: number) => {
    if (now < RESET || now >= LANDED) return end;
    return start + way * (tapped * during(now, TAP + 0.03, 0.17, sine) + runUp(now, distance - tapped));
  };

  const wheelAt = (now: number, wheel: number, speed: number, extra: number) => {
    if (now >= RESET && now < ZEROED) {
      // the shaft picks each wheel up in turn, and they all come round together
      const was = digitAt(tally.current.found ?? end + tally.current.added, wheel);
      const steps = (digitAt(start, wheel) - was + 10) % 10;
      return was + Math.max(0, during(now, RESET, ZEROED - RESET, sine) * 10 - (10 - steps));
    }
    const raw = counted(now);
    // slow enough to see, each figure clicks into place and waits
    const whole = Math.floor(raw);
    const part = raw - whole;
    const click = sine(Math.min(1, Math.max(0, (part - 0.2) / 0.6)));
    return carried(whole + mix(click, part, Math.min(1, speed / 14)) + extra, wheel);
  };

  const jump = useTimeline({
    frame,
    duration: LOOP,
    still: 5.4,
    playing,
    parts,
    draw: (now) => {
      const hand = tally.current;
      if (now >= ZEROED && hand.last < ZEROED && (hand.added || hand.found !== null)) {
        hand.added = 0;
        hand.found = null;
        hand.round++;
      }
      hand.last = now;
      const extra = parts.at(`added${hand.round}`);
      const speed = Math.abs(counted(Math.min(now + 0.02, LOOP)) - counted(now)) / 0.02;
      const settled = now < RESET || now >= LANDED;
      hand.shown = counted(now) + hand.added;

      slots.forEach(({ place: wheel }, i) => {
        const digits = wheels.current[i];
        if (!digits || wheel < 0) return;
        // a thumb on the glass finds a little play in the last wheel
        const play = wheel === 0 ? parts.at("window") * 0.13 : 0;
        const at = wheelAt(now, wheel, speed, extra) + play;
        const rate = settled
          ? 0
          : now < ZEROED
            ? now > RESET + 0.02 && now < ZEROED - 0.02
              ? Math.abs(wheelAt(now + 0.01, wheel, 99, 0) - wheelAt(now - 0.01, wheel, 99, 0)) / 0.02
              : 0
            : speed / 10 ** wheel;
        const blur = Math.min(1, Math.max(0, (rate - 13) / 26));
        for (let digit = 0; digit < 10; digit++) {
          const face = digits.children[digit] as SVGTextElement;
          const off = (((at - digit) % 10) + 15) % 10 - 5;
          if (Math.abs(off) > 1.4) {
            if (face.style.display !== "none") face.style.display = "none";
            continue;
          }
          const angle = off * STEP;
          const [x, y] = onWheel(angle);
          const tall = Math.max(0.02, Math.cos(angle) + SINK * Math.sin(angle));
          face.style.display = "";
          // in lines a figure at rest stands alone, without the edges of the ones above and below
          if (outline) face.style.opacity = String(Math.min(1, Math.max(0, (1 - Math.abs(off)) * 4)));
          face.setAttribute("transform", `matrix(1 0 ${(-Math.sin(angle)).toFixed(4)} ${tall.toFixed(4)} ${x.toFixed(4)} ${y.toFixed(4)})`);
        }
        digits.style.opacity = String(outline ? 1 : 1 - blur * 0.8);
        const smear = blurs.current[i];
        if (smear) smear.style.opacity = String(blur);
      });

      const stroke = Math.max(
        parts.at("key"),
        during(now, TAP, 0.11, ease.out) - during(now, TAP + 0.2, 0.24, ease.out),
        during(now, HOLD, 0.13, ease.out) - during(now, LANDED - 0.3, 0.34, ease.out),
      );
      place(cap.current, VIEW, [0, 0, -TRAVEL * stroke]);

      const turn = during(now, RESET, ZEROED - RESET, sine) * Math.PI * 2 + parts.at("knob") * 0.3;
      dial.current?.setAttribute("transform", `rotate(${((turn * 180) / Math.PI).toFixed(2)})`);
      grip.current?.setAttribute("d", outline ? ridges(turn, KNOB.out - 0.14, LINE_RIDGES, 0.25) : ridges(turn, KNOB.out - 0.14));
    },
  });

  const key = parts.press("key");
  const add = () => {
    key.onPointerDown();
    const hand = tally.current;
    // the wheels are locked to the shaft while they are being reset
    if (hand.last >= RESET && hand.last < ZEROED) return;
    hand.added++;
    parts.to(`added${hand.round}`, hand.added, FEEL.solid);
  };
  const reset = () => {
    const hand = tally.current;
    if (hand.last >= RESET && hand.last < ZEROED) return;
    hand.found = Math.round(hand.shown);
    jump(RESET);
  };

  // a letter as wide as M sets the size for all of them, so none looks like small print
  const size = Math.min(1.8, pitch * (/[mw%@&]/i.test(value) ? 0.98 : 1.3));
  const open = { x: left - 0.3, w: total + 0.52 };
  const lip = 0.32;
  const bezel = { x: open.x - lip, y: WINDOW_Y - HALF - lip, w: open.w + lip * 2, h: (HALF + lip) * 2 };
  const plate = { x: 1.05, y: 4.12, w: W - 2.1, h: 1.12 };
  const spoken = `A mechanical counter rolling up to ${value.trim() || "a blank"} from ${from.trim() || "zero"}${label.trim() ? `: ${label}` : ""}`;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={spoken}>
      <defs>
        <linearGradient id={`${id}drum`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={-HALF} y2={HALF}>
          <stop offset="0" stopColor="#151619" />
          <stop offset="0.36" stopColor="#36383d" />
          <stop offset="0.6" stopColor="#26282b" />
          <stop offset="1" stopColor="#0a0a0b" />
        </linearGradient>
        <linearGradient id={`${id}shade`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={-HALF} y2={HALF}>
          <stop offset="0" stopColor="#000" stopOpacity={0.72} />
          <stop offset="0.24" stopColor="#000" stopOpacity={0} />
          <stop offset="0.72" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.8} />
        </linearGradient>
        {/* what figures going by too fast to read leave: ink where their strokes are */}
        <linearGradient id={`${id}smear`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.12" stopColor="#efeeea" stopOpacity={0} />
          <stop offset="0.27" stopColor="#efeeea" stopOpacity={0.5} />
          <stop offset="0.48" stopColor="#efeeea" stopOpacity={0.27} />
          <stop offset="0.68" stopColor="#efeeea" stopOpacity={0.52} />
          <stop offset="0.86" stopColor="#efeeea" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`${id}open`}>
          <rect x={open.x} y={-HALF} width={open.w} height={HALF * 2} rx={0.1} />
        </clipPath>
        <clipPath id={`${id}bezel`}>
          <rect x={bezel.x} y={bezel.y} width={bezel.w} height={bezel.h} rx={0.3} />
        </clipPath>
        <clipPath id={`${id}end`}>
          <rect x={CASE.r} y={0} width={D - CASE.r * 2} height={TOP - FLOOR - 0.1} />
        </clipPath>
      </defs>

      <Shadow {...FOOT} />
      <Block {...FOOT} h={FLOOR} bevel={0.1} paint="charcoal" />
      <OnFace face="top" at={[0, 0, FLOOR]}>
        <Screw x={W + 0.5} y={0.62} r={0.24} turn={18} />
        <Screw x={W + 0.5} y={D - 0.52} r={0.24} turn={71} />
      </OnFace>
      <Block {...CASE} z={FLOOR} h={TOP - FLOOR} bevel={0.42} paint="charcoal" seat />

      {/* the front: the window, and the plate under it */}
      <OnFace face="left" at={[0, D, TOP]} data-paint="steel">
        <linearGradient id={`${id}plate`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" style={{ stopColor: "var(--top)" }} />
          <stop offset="1" style={{ stopColor: "var(--left)" }} />
        </linearGradient>
        <rect x={bezel.x - 0.05} y={bezel.y + 0.03} width={bezel.w + 0.1} height={bezel.h + 0.08} rx={0.34} fill="#000" opacity={0.45} data-shade="" />
        {outline ? (
          <>
            <rect x={bezel.x} y={bezel.y} width={bezel.w} height={bezel.h} rx={0.3} fill="var(--left)" />
            {/* the mitres, from the round of the corner to the glass */}
            {[0, 1].flatMap((right) =>
              [0, 1].map((low) => (
                <path
                  key={`${right}${low}`}
                  d={`M${bezel.x + (right ? bezel.w - 0.09 : 0.09)} ${bezel.y + (low ? bezel.h - 0.09 : 0.09)}l${right ? -0.26 : 0.26} ${low ? -0.26 : 0.26}`}
                  fill="none"
                />
              )),
            )}
          </>
        ) : null}
        <g clipPath={`url(#${id}bezel)`} data-shade="">
          <rect x={bezel.x} y={bezel.y} width={bezel.w} height={bezel.h} fill="var(--left)" />
          <path d={`M${bezel.x} ${bezel.y}h${bezel.w}l${-lip} ${lip}h${-open.w}Z`} fill="color-mix(in oklab, var(--left) 60%, var(--right))" />
          <path d={`M${bezel.x} ${bezel.y}l${lip} ${lip}v${HALF * 2}l${-lip} ${lip}Z`} fill="var(--right)" />
          <path d={`M${bezel.x} ${bezel.y + bezel.h}h${bezel.w}l${-lip} ${-lip}h${-open.w}Z`} fill="var(--rim)" />
          <rect x={bezel.x + 0.025} y={bezel.y + 0.025} width={bezel.w - 0.05} height={bezel.h - 0.05} rx={0.28} fill="none" stroke="var(--rim)" strokeWidth={0.05} />
        </g>
        <g transform={`translate(0 ${WINDOW_Y})`} {...parts.hover("window", FEEL.loose)}>
          <g clipPath={`url(#${id}open)`}>
            <rect x={open.x} y={-HALF} width={open.w} height={HALF * 2} fill="#060607" data-shade="" />
            {slots.map(({ char, place: wheel, x, width }, i) => (
              <g key={`${i}${wheel < 0}`} transform={`translate(${x} 0)`}>
                {/* in lines one edge does for two wheels */}
                <path d={rimOf(outline ? width + (i < slots.length - 1 ? GAP : 1) : width)} fill={`url(#${id}drum)`} />
                {wheel >= 0 ? (
                  <g ref={(el) => { wheels.current[i] = el; }} style={{ fontSize: size }}>
                    {Array.from({ length: 10 }, (_, digit) => (
                      <text key={digit} x={width / 2} dy="0.36em" textAnchor="middle" style={{ fill: "#f1f0ec", fontWeight: 640, fontStretch: "104%" }}>
                        {digit}
                      </text>
                    ))}
                  </g>
                ) : (
                  <Words x={outline && /[.,]/.test(char) ? 0.17 : 0} width={width} size={size} y={0} align="middle" weight={640} stretch={100} style={{ fill: "#f1f0ec" }}>
                    {char}
                  </Words>
                )}
                {wheel >= 0 && <path ref={(el) => { blurs.current[i] = el; }} d={rimOf(width)} fill={`url(#${id}smear)`} data-shade="" style={{ opacity: 0 }} />}
                <path data-shade="" d={`M${edge(0.02).join("L")}`} fill="none" stroke="#8b8e95" strokeWidth={0.035} opacity={0.55} />
              </g>
            ))}
            <rect x={open.x} y={-HALF} width={open.w} height={HALF * 2} fill={`url(#${id}shade)`} data-shade="" />
            <path d={`M${open.x} ${-HALF}h0.14v${HALF * 2 - 0.12}l-0.14 0.12Z`} fill="var(--seam)" data-shade="" />
          </g>
          <rect x={open.x} y={-HALF} width={open.w} height={HALF * 2} rx={0.1} fill="none" stroke="var(--seam)" strokeWidth={0.05} />
        </g>

        <rect x={plate.x - 0.02} y={plate.y + 0.02} width={plate.w + 0.04} height={plate.h + 0.07} rx={0.16} fill="#000" opacity={0.5} data-shade="" />
        <rect {...{ x: plate.x, y: plate.y, width: plate.w, height: plate.h }} rx={0.14} fill={`url(#${id}plate)`} />
        <rect x={plate.x + 0.02} y={plate.y + 0.02} width={plate.w - 0.04} height={plate.h - 0.04} rx={0.12} fill="none" stroke="var(--rim)" strokeWidth={0.04} data-shade="" />
        <Screw x={plate.x + 0.5} y={plate.y + plate.h / 2} r={0.17} turn={32} />
        <Screw x={plate.x + plate.w - 0.5} y={plate.y + plate.h / 2} r={0.17} turn={-14} />
        <Words x={plate.x + 1.15} y={plate.y + plate.h / 2} width={plate.w - 2.3} size={0.82} weight={650} stretch={110} align="middle" finish={outline ? "print" : "engrave"}>
          {label}
        </Words>
      </OnFace>

      {/* the end: the reset knob */}
      <OnFace face="right" at={[W, D, TOP]} data-paint="charcoal">
        <Words x={D - KNOB.y - 1.2} y={1.08} width={2.4} size={0.46} weight={640} stretch={112} align="middle" style={{ letterSpacing: "0.06em" }}>
          RESET
        </Words>
        <g clipPath={`url(#${id}end)`} data-shade="">
          <ellipse cx={D - KNOB.y + 0.35} cy={TOP - KNOB.z + 0.75} rx={1.35} ry={1.5} fill="#000" opacity={0.4} style={{ filter: "blur(4px)" }} />
        </g>
      </OnFace>
      <g {...parts.hover("knob", FEEL.heavy)} onClick={reset} style={{ cursor: "pointer" }}>
        <OnFace face="right" at={[W + KNOB.out, KNOB.y, KNOB.z]} data-paint="steel">
        <linearGradient id={`${id}bar`} gradientUnits="userSpaceOnUse" x1={0.63 * KNOB.r} y1={-0.775 * KNOB.r} x2={-0.63 * KNOB.r} y2={0.775 * KNOB.r}>
          <stop offset="0" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.24" style={{ stopColor: "var(--rim)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.82" style={{ stopColor: "var(--right)" }} />
          <stop offset="1" style={{ stopColor: "var(--seam)" }} />
        </linearGradient>
        <linearGradient id={`${id}disc`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 60%, var(--top))" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--left) 45%, var(--right))" }} />
        </linearGradient>
          <path d={barrel(0.72, KNOB.out)} fill="var(--seam)" data-shade="" />
          <path d={barrel(KNOB.r, KNOB.out - 0.14)} fill={`url(#${id}bar)`} />
          <path ref={grip} stroke="var(--seam)" strokeWidth={0.055} opacity={outline ? 1 : 0.72} fill="none" />
          <circle r={KNOB.r} fill="var(--rim)" />
          <circle r={KNOB.r - 0.035} fill="var(--right)" data-shade="" />
          <circle r={KNOB.r - 0.14} fill={`url(#${id}disc)`} data-shade="" />
          <g ref={dial}>
            <path d={`M0 ${-KNOB.r + 0.28}V${-0.5}`} stroke="var(--seam)" strokeWidth={0.13} strokeLinecap="round" />
          </g>
          <Screw x={0} y={0} r={0.24} turn={40} />
        </OnFace>
      </g>

      {/* the top: a cover plate on four screws, and the key in its collar */}
      <Block x={0.62} y={0.62} w={W - 1.24} d={D - 1.24} r={0.32} z={TOP} h={LID} bevel={0.04} paint="charcoal" seat />
      <OnFace face="top" at={[0, 0, TOP + LID]}>
        {[1.12, W - 1.12].map((x) => [1.12, D - 1.12].map((y) => <Screw key={`${x}${y}`} x={x} y={y} r={0.18} turn={(x * 7 + y * 31) % 90} />))}
      </OnFace>
      <Cylinder x={KEY.x} y={KEY.y} radius={1.12} z={TOP + LID} h={0.34} bevel={0.1} paint="steel" seat />
      <Cylinder x={KEY.x} y={KEY.y} radius={0.74} z={COLLAR - 0.01} h={outline ? 0 : 0.02} bevel={0} paint="black" />
      <Cylinder x={KEY.x} y={KEY.y} radius={0.5} z={COLLAR} h={0.8} bevel={0} paint="steel" />
      <g ref={cap}>
        <Cylinder {...KEY} z={CAP} h={0.56} bevel={0.2} paint="accent" />
      </g>
      <KeyShape {...key} onPointerDown={add} />
    </Figure>
  );
}
