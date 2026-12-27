"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Screw,
  Shadow,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type TheSafeDialProps = FigureBaseProps & {
  /** three numbers from 0 to 99, however you like to separate them */
  combination?: string;
  /** engraved in the steel */
  brand?: string;
  /** the flag in the window while the bolt is out */
  locked?: string;
  /** and once it has drawn back */
  unlocked?: string;
};

/*
  A Sargent and Greenleaf group 2 lock, front-reading dial in its ring: 92 mm
  over the ring, 80 mm over the dial. It is mounted on a block sawn out of a safe
  door, 159 mm wide, 110 tall and 40 thick. One unit is 10 mm.
*/
const W = 15.9;
const FOOT = 0.36;
const H = 11;
const TOP = FOOT + H;
const MID = FOOT + H / 2;

/** the door from the back: inner sheet, fire filling, hard plate, face plate */
const SHEET = 0.35;
const FILL = { y: SHEET, d: 2.42, in: 0.1 };
const HARD = { y: FILL.y + FILL.d, d: 0.2, in: 0.04 };
const FACE = { y: HARD.y + HARD.d, d: 0.98 };
const D = FACE.y + FACE.d;

const RING = { x: 5.62, r: 4.6, front: D + 0.5 };
const DIAL = 4;
const SKIRT = { r: 1.56, front: RING.front + 0.12 };
const KNOB = { r: 1.34, front: SKIRT.front + 0.86, bevel: 0.12 };
const PUSH = 0.16;

const COLUMN = { x: 10.95, w: 4.2 };
const SCREW = 0.82;
const WINDOW = { w: 3.8, h: 1.5, depth: 0.16 };
const FLAG_GAP = 0.14;

const BOLT = { y: FILL.y + FILL.d / 2, r: 0.82, wall: W - FILL.in, drawn: 0.3, thrown: 2.5 };

const VIEW = viewOf([...cornersOf(0, 0, 0, W, D, TOP), ...cornersOf(W, BOLT.y - BOLT.r, MID - BOLT.r, BOLT.thrown, BOLT.r * 2, BOLT.r * 2)], 26);

const f2 = (value: number) => value.toFixed(2);
const degrees = (value: number) => (value * Math.PI) / 180;

/* ————— round bars lying on their side: along x is the bolt, along y the knob ————— */

function barOf(axis: "x" | "y", [x, y, z]: Point3, r: number, long: number) {
  const at = (t: number, far: boolean) => {
    const [c, s] = [Math.cos(t) * r, Math.sin(t) * r];
    const on = far ? long : 0;
    return iso(axis === "x" ? [x + on, y + c, z + s] : [x + c, y + on, z + s], VIEW);
  };
  const centre = iso([x, y, z], VIEW);
  const end = iso(axis === "x" ? [x + long, y, z] : [x, y + long, z], VIEW);
  const way: Flat = [end[0] - centre[0], end[1] - centre[1]];
  const cross = (p: Flat) => (p[0] - centre[0]) * way[1] - (p[1] - centre[1]) * way[0];
  // the two lines where the round turns away from the reader
  const edge = Math.atan2(cross(at(Math.PI / 2, false)), cross(at(0, false)));
  const middle = at(edge + Math.PI / 2, false);
  const ahead = (middle[0] - centre[0]) * way[0] + (middle[1] - centre[1]) * way[1] > 0;
  const half = (from: number, far: boolean) => Array.from({ length: 33 }, (_, i) => at(from + (i / 32) * Math.PI, far));
  const [one, two] = [at(edge, false), at(edge + Math.PI, false)];
  const [high, low] = one[1] < two[1] ? [one, two] : [two, one];
  const length = Math.hypot(...way);
  const across: Flat = [-way[1] / length, way[0] / length];
  const span = (low[0] - high[0]) * across[0] + (low[1] - high[1]) * across[1];
  return {
    d: pathOf([...half(edge, ahead), ...half(edge + Math.PI, !ahead)], true),
    shade: { x1: high[0], y1: high[1], x2: high[0] + across[0] * span, y2: high[1] + across[1] * span },
  };
}

const BOLT_BAR = barOf("x", [BOLT.wall - 1, BOLT.y, MID], BOLT.r - 0.001, 1);
/** where a bolt can be seen at all: from the wall it comes out of, onward */
const BOLT_CLIP = barOf("x", [BOLT.wall, BOLT.y, MID], BOLT.r, 4).d;
const BOLT_BODY = barOf("x", [BOLT.wall - 3, BOLT.y, MID], BOLT.r, 2.88);
const BOLT_NOSE = barOf("x", [BOLT.wall - 0.12, BOLT.y, MID], BOLT.r - 0.1, 0.12);
/** the whole bolt in lines, and what of it shows; both a hair wide of the round, so no line is cut in half */
const BOLT_LINE = barOf("x", [BOLT.wall - 3, BOLT.y, MID], BOLT.r, 3).d;
const BOLT_LINE_CLIP = barOf("x", [BOLT.wall + 0.07, BOLT.y, MID], BOLT.r + 0.05, 4).d;
/** where the bolt leaves its sleeve: the half of the hole it does not cover */
const BOLT_MOUTH = `M${BOLT.r * 0.6325} ${-BOLT.r * 0.7746}A${BOLT.r} ${BOLT.r} 0 0 0 ${-BOLT.r * 0.6325} ${BOLT.r * 0.7746}`;
const KNOB_LINE_CLIP = barOf("y", [RING.x, SKIRT.front, MID], KNOB.r + 0.06, KNOB.front - SKIRT.front + 0.4).d;
const KNOB_CLIP = barOf("y", [RING.x, SKIRT.front, MID], KNOB.r + 0.02, KNOB.front - SKIRT.front + 0.4).d;

/** a round part standing out of the plate; its front is drawn by whoever uses it */
function Drum({ r, back, front, paint = "black" }: { r: number; back: number; front: number; paint?: Paint }) {
  const id = React.useId();
  const { d, shade } = React.useMemo(() => barOf("y", [RING.x, back, MID], r, front - back), [r, back, front]);
  return (
    <g data-paint={paint}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" {...shade}>
        <stop offset="0" style={{ stopColor: "var(--left)" }} />
        <stop offset="0.24" style={{ stopColor: "color-mix(in oklab, var(--top) 70%, var(--rim))" }} />
        <stop offset="0.55" style={{ stopColor: "var(--left)" }} />
        <stop offset="1" style={{ stopColor: "var(--right)" }} />
      </linearGradient>
      <path d={d} fill={`url(#${id})`} />
    </g>
  );
}

const POLISHED = [
  ["0", "var(--left)"],
  ["0.2", "var(--rim)"],
  ["0.44", "var(--top)"],
  ["0.78", "var(--right)"],
  ["1", "color-mix(in oklab, var(--right) 60%, var(--seam))"],
] as const;

/* ————— the dial's face ————— */

const marks = (keep: (n: number) => boolean, from: number, to: number) =>
  Array.from({ length: 100 }, (_, n) => {
    if (!keep(n)) return "";
    const [s, c] = [Math.sin(degrees(n * 3.6)), -Math.cos(degrees(n * 3.6))];
    return `M${(s * from).toFixed(3)} ${(c * from).toFixed(3)}L${(s * to).toFixed(3)} ${(c * to).toFixed(3)}`;
  }).join("");
const EDGE = DIAL - 0.12;
const ONES = marks((n) => n % 5 !== 0, EDGE, EDGE - 0.24);
const EVENS = marks((n) => n % 2 === 0 && n % 10 !== 0, EDGE, EDGE - 0.26);
const FIVES = marks((n) => n % 10 === 5, EDGE, EDGE - 0.36);
const TENS = marks((n) => n % 10 === 0, EDGE, EDGE - 0.44);

/* ————— the knob's grip: flutes milled along its side ————— */

const FLUTES = 36;
const CAP = (() => {
  const points = Array.from({ length: FLUTES * 4 }, (_, i) => {
    const r = i % 4 < 2 ? KNOB.r - 0.02 : KNOB.r - 0.11;
    const a = ((i - 0.5) / (FLUTES * 4)) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`;
  });
  return `M${points.join("L")}Z`;
})();
/** the flutes a reader can see with the knob at `turned`, `shift` flutes along */
const flutesAt = (turned: number, shift: number, every = 1, rim = 0.06) => {
  let d = "";
  for (let i = 0; i < FLUTES; i += every) {
    const a = degrees(-turned) - ((i + shift) / FLUTES) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    if (c * 0.612 + s * 0.5 < rim) continue;
    const from = iso([RING.x + c * KNOB.r, SKIRT.front + 0.06, MID + s * KNOB.r], VIEW);
    const to = iso([RING.x + c * KNOB.r, KNOB.front, MID + s * KNOB.r], VIEW);
    d += `M${f2(from[0])} ${f2(from[1])}L${f2(to[0])} ${f2(to[1])}`;
  }
  return d;
};

/* ————— the loop, in seconds ————— */

const SHUT = 0.6;
const THROW = 0.42;
const SCRAMBLE = 0.95;
const FIRST = SHUT + SCRAMBLE + 0.3;
const PAUSE = 0.24;
const HOLD = 2.7;
/** a weighted disc: leans into the turn, then is brought to a stop on the mark */
const heavy = (t: number) => (t < 0.4 ? (t / 0.4) ** 2 * 0.34 : 1 - ((1 - t) / 0.6) ** 2.6 * 0.66);

const FALLBACK = [32, 68, 14];
const numbersOf = (combination: string) => {
  const found = (combination.match(/\d{1,2}/g) ?? []).map(Number);
  return FALLBACK.map((number, i) => found[i] ?? number);
};
/** clockwise degrees from one number to the next, and at least `least` of them */
const turnTo = (from: number, to: number, least: number) => {
  let turn = (((from - to) * 3.6) % 360 + 360) % 360;
  while (turn < least) turn += 360;
  return turn;
};
const secondsFor = (turn: number) => 0.5 + turn / 640;

export function TheSafeDial({
  combination = "32-68-14",
  brand = "Acme",
  locked = "Locked",
  unlocked = "Unlocked",
  accent = "#1f8a5b",
  playing = true,
  outline = false,
  ...rest
}: TheSafeDialProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const face = React.useRef<SVGGElement>(null);
  const cap = React.useRef<SVGGElement>(null);
  const knob = React.useRef<SVGGElement>(null);
  const cuts = React.useRef<SVGPathElement>(null);
  const lights = React.useRef<SVGPathElement>(null);
  const bolt = React.useRef<SVGGElement>(null);
  const flag = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  const shown = React.useRef(NaN);
  const flipped = React.useRef(false);
  const id = React.useId();
  const parts = useParts();

  const [a, b, c] = numbersOf(combination) as [number, number, number];
  // it is spun off to 0 when the bolt goes home, then right, left, right
  const away = turnTo(0, c, 200);
  const right = turnTo(0, a, 300);
  const left = turnTo(b, a, 200);
  const last = turnTo(b, c, 100);
  const second = FIRST + secondsFor(right) + PAUSE;
  const third = second + secondsFor(left) + PAUSE;
  const free = third + secondsFor(last) + 0.22;
  const duration = free + THROW + HOLD;

  const jump = useTimeline({
    frame,
    duration,
    still: free + THROW + 0.5,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const flip = parts.at("flip");
      const out = during(now, SHUT, THROW, ease.out) * (1 - during(now, free, THROW, ease.inOut));
      const thrown = Math.min(1.03, Math.max(-0.03, mix(out, 1 - out, flip)));

      const hand = parts.at("dial");
      const turned =
        -c * 3.6 -
        away * during(now, SHUT, SCRAMBLE, heavy) +
        right * during(now, FIRST, secondsFor(right), heavy) -
        left * during(now, second, secondsFor(left), heavy) +
        last * during(now, third, secondsFor(last), heavy) +
        flip * 360 +
        hand * 8;
      if (turned !== shown.current) {
        shown.current = turned;
        const spin = `rotate(${f2(turned % 360)})`;
        face.current?.setAttribute("transform", spin);
        cap.current?.setAttribute("transform", spin);
        cuts.current?.setAttribute("d", outline ? flutesAt(turned, 0, 2, 0.3) : flutesAt(turned, 0));
        lights.current?.setAttribute("d", flutesAt(turned, 0.24));
      }
      place(knob.current, VIEW, [0, -PUSH * hand, 0]);

      // a finger on the bolt pushes it against its spring, or coaxes it out
      const give = parts.at("bolt") * mix(0.3, -0.34, Math.min(1, Math.max(0, thrown)));
      place(bolt.current, VIEW, [mix(BOLT.drawn, BOLT.thrown, thrown) + give, 0, 0]);
      const peek = parts.at("flag") * mix(0.34, -0.34, Math.min(1, Math.max(0, thrown)));
      flag.current?.setAttribute("transform", `translate(0 ${((thrown - 1) * (WINDOW.h + FLAG_GAP) + peek).toFixed(3)})`);
    },
  });

  React.useEffect(() => {
    if (!playing || !flipped.current) return;
    flipped.current = false;
    parts.to("flip", 0, FEEL.heavy);
  }, [playing, parts]);

  const again = () => {
    if (!playing) {
      flipped.current = !flipped.current;
      parts.to("flip", flipped.current ? 1 : 0, [46, 13]);
      return;
    }
    // while it is being dialled the knob only gives; open, it locks and starts over
    if (clock.current > free + THROW || clock.current < SHUT) jump(SHUT);
  };

  // in lines the layers are flush, so each joint is one line
  const [fill, hard] = outline ? [0, 0] : [FILL.in, HARD.in];
  const spoken = `A combination dial${brand.trim() ? ` by ${brand}` : ""} turning to ${a}, ${b}, ${c}: ${locked}, then ${unlocked}`;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={spoken}>
      <defs>
        <clipPath id={`${id}bolt`}>
          <path d={outline ? BOLT_LINE_CLIP : BOLT_CLIP} />
        </clipPath>
        <clipPath id={`${id}knob`}>
          <path d={outline ? KNOB_LINE_CLIP : KNOB_CLIP} />
        </clipPath>
        {/* brushed steel: the grain runs across, so the light gathers in upright bands */}
        <linearGradient id={`${id}brush`} x1="0" y1="0" x2="1" y2="0.12">
          <stop offset="0" stopColor="#fff" stopOpacity={0.1} />
          <stop offset="0.2" stopColor="#fff" stopOpacity={0.42} />
          <stop offset="0.42" stopColor="#fff" stopOpacity={0.04} />
          <stop offset="0.66" stopColor="#20242c" stopOpacity={0.05} />
          <stop offset="0.82" stopColor="#fff" stopOpacity={0.34} />
          <stop offset="1" stopColor="#20242c" stopOpacity={0.09} />
        </linearGradient>
        <radialGradient id={`${id}cast`}>
          <stop offset="0.8" stopColor="#0c0e12" stopOpacity={0.5} />
          <stop offset="0.9" stopColor="#0c0e12" stopOpacity={0.2} />
          <stop offset="1" stopColor="#0c0e12" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}satin`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.15} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0.03} />
          <stop offset="1" stopColor="#000" stopOpacity={0.24} />
        </linearGradient>
        <linearGradient id={`${id}dish`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#0c0d0e" />
          <stop offset="1" stopColor="#4a4c52" />
        </linearGradient>
        <linearGradient id={`${id}lip`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#8d9097" />
          <stop offset="0.5" stopColor="#3a3c41" />
          <stop offset="1" stopColor="#17181a" />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={0.2} />
      {[1.3, W - 3.1].map((x) => (
        <Block key={x} x={x} y={0.25} w={1.8} d={D - 0.4} r={0.12} h={FOOT + 0.05} bevel={0.04} paint="rubber" />
      ))}

      {/* the door, sawn through: each layer in its own material */}
      <Block x={0} y={0} w={W} d={SHEET} r={outline ? 0 : 0.03} z={FOOT} h={H} bevel={0.03} paint="steel" />
      <Block x={fill} y={FILL.y} w={W - fill * 2} d={FILL.d} r={outline ? 0 : 0.02} z={FOOT + fill} h={H - fill * 2} bevel={0.02} paint="charcoal" />
      <Block x={hard} y={HARD.y} w={W - hard * 2} d={HARD.d} r={outline ? 0 : 0.02} z={FOOT + hard} h={H - hard * 2} bevel={0.02} paint="brass" />
      <Block x={0} y={FACE.y} w={W} d={FACE.d} r={outline ? 0 : 0.06} z={FOOT} h={H} bevel={0.06} paint="steel" />

      {/* the bolt, through its sleeve */}
      <g {...parts.hover("bolt", FEEL.heavy)} onClick={again} style={{ cursor: "pointer" }}>
        <OnFace face="right" at={[BOLT.wall, BOLT.y, MID]} data-paint="steel">
          <circle r={BOLT.r + 0.27} data-shade="" fill="var(--seam)" opacity={0.6} />
          <circle r={BOLT.r + (outline ? 0.17 : 0.22)} fill="var(--left)" />
          <circle r={BOLT.r + 0.05} data-shade="" fill="#08090a" />
        </OnFace>
        <g clipPath={`url(#${id}bolt)`}>
          <g ref={bolt} data-paint="steel">
            <linearGradient id={`${id}bar`} gradientUnits="userSpaceOnUse" {...BOLT_BAR.shade}>
              {POLISHED.map(([offset, stopColor]) => (
                <stop key={offset} offset={offset} style={{ stopColor }} />
              ))}
            </linearGradient>
            {outline ? <path d={BOLT_LINE} fill="var(--left)" /> : null}
            <path d={BOLT_BODY.d} fill={`url(#${id}bar)`} data-shade="" />
            <path d={BOLT_NOSE.d} fill={`url(#${id}bar)`} data-shade="" />
            <OnFace face="right" at={[BOLT.wall - 0.12, BOLT.y, MID]} data-shade="">
              <circle r={BOLT.r} fill="var(--top)" />
            </OnFace>
            <OnFace face="right" at={[BOLT.wall, BOLT.y, MID]}>
              <circle r={outline ? BOLT.r : BOLT.r - 0.1} fill="var(--left)" />
              <circle r={0.13} fill="var(--seam)" opacity={outline ? 1 : 0.7} />
            </OnFace>
          </g>
        </g>
        {outline ? (
          <OnFace face="right" at={[BOLT.wall, BOLT.y, MID]}>
            <path d={BOLT_MOUTH} fill="none" />
          </OnFace>
        ) : null}
        <path d={BOLT_CLIP} fill="transparent" />
      </g>

      {/* the face plate */}
      <OnFace face="left" at={[0, D, TOP]} data-paint="steel">
        <rect x={0.06} y={0.06} width={W - 0.12} height={H - 0.12} fill={`url(#${id}brush)`} data-shade="" />
        {[24, 71, 112, 50].map((turn, i) => (
          <Screw key={turn} x={i % 2 ? W - SCREW : SCREW} y={i > 1 ? H - SCREW : SCREW} r={0.24} turn={turn} />
        ))}
        <circle cx={RING.x + 0.42} cy={H / 2 + 0.42} r={RING.r * 1.1} fill={`url(#${id}cast)`} data-shade="" />
        <Words x={COLUMN.x} y={2.25} width={COLUMN.w} size={1.16} weight={720} stretch={104} finish={outline ? "print" : "engrave"}>
          {brand}
        </Words>
        <g {...parts.hover("flag", FEEL.loose)}>
          <rect x={COLUMN.x} y={H / 2 - WINDOW.h / 2 - 0.2} width={COLUMN.w} height={WINDOW.h + 0.4} rx={0.3} data-paint="black" fill="var(--left)" />
          <rect
            x={COLUMN.x + 0.03}
            y={H / 2 - WINDOW.h / 2 - 0.17}
            width={COLUMN.w - 0.06}
            height={WINDOW.h + 0.34}
            rx={0.27}
            data-paint="black"
            fill="none"
            stroke="var(--rim)"
            strokeWidth={0.05}
            data-shade=""
          />
          <Recess face="left" x={COLUMN.x + 0.2} y={H / 2 - WINDOW.h / 2} w={WINDOW.w} h={WINDOW.h} r={0.12} depth={WINDOW.depth} paint="black" floor="black">
            {/* one plate behind the window, two words on it; the bolt carries it up and down */}
            <g ref={flag}>
              <g data-paint="paper">
                <rect x={-0.4} width={WINDOW.w + 0.8} height={WINDOW.h + FLAG_GAP} fill="var(--left)" data-shade="" />
                <Words x={0.42} y={WINDOW.h / 2 + 0.1} width={WINDOW.w - WINDOW.depth - 0.84} size={0.88} weight={700} stretch={92} align="middle">
                  {locked}
                </Words>
              </g>
              <g data-paint="accent" transform={`translate(0 ${WINDOW.h + FLAG_GAP})`}>
                <rect x={-0.4} width={WINDOW.w + 0.8} height={WINDOW.h + 0.6} fill="var(--left)" data-shade="" />
                <Words x={0.42} y={WINDOW.h / 2 + 0.1} width={WINDOW.w - WINDOW.depth - 0.84} size={0.88} weight={700} stretch={92} align="middle">
                  {unlocked}
                </Words>
              </g>
            </g>
          </Recess>
          <rect x={COLUMN.x} y={H / 2 - WINDOW.h / 2 - 0.2} width={COLUMN.w} height={WINDOW.h + 0.4} fill="transparent" />
        </g>
      </OnFace>

      {/* the ring, and the dial turning flush inside it */}
      <g {...parts.press("dial", again, FEEL.solid)}>
        <Drum r={RING.r} back={D} front={RING.front} />
        <OnFace face="left" at={[RING.x, RING.front, MID]} data-paint="black">
          <circle r={RING.r} fill={`url(#${id}lip)`} />
          <circle r={RING.r - 0.1} data-shade="" fill="var(--left)" />
          <circle r={RING.r - 0.1} data-shade="" fill={`url(#${id}satin)`} />
          <path d={`M0 ${-DIAL - 0.1}L-0.17 ${-DIAL - 0.44}H0.17Z`} fill="var(--print)" />
          <circle r={DIAL + 0.05} data-shade="" fill="var(--seam)" />
          <circle r={DIAL} fill="var(--right)" />
          <circle r={DIAL} fill={`url(#${id}satin)`} data-shade="" />
          <circle r={DIAL - 0.03} data-shade="" fill="none" stroke={`url(#${id}lip)`} strokeWidth={0.05} />
          <circle cx={0.3} cy={0.3} r={SKIRT.r * 1.3} fill={`url(#${id}cast)`} data-shade="" />
          <g ref={face}>
            <path d={outline ? EVENS : ONES} stroke="var(--print)" strokeWidth={0.045} />
            <path data-shade="" d={FIVES} stroke="var(--print)" strokeWidth={0.06} />
            <path d={TENS} stroke="var(--print)" strokeWidth={0.09} />
            {Array.from({ length: 10 }, (_, i) => (
              <text
                key={i}
                transform={`rotate(${i * 36}) translate(0 ${-DIAL + (outline ? 0.88 : 0.98)})`}
                dy="0.35em"
                textAnchor="middle"
                style={{ fontSize: outline ? 0.66 : 0.76, fontWeight: 640, fontStretch: "104%" }}
              >
                {i * 10}
              </text>
            ))}
          </g>
        </OnFace>

        {/* too thin a step for two lines */}
        {outline ? null : <Drum r={SKIRT.r} back={RING.front} front={SKIRT.front} />}
        <OnFace face="left" at={[RING.x, SKIRT.front, MID]} data-paint="black">
          <circle r={SKIRT.r} fill={`url(#${id}lip)`} />
          <circle r={SKIRT.r - 0.06} data-shade="" fill="var(--right)" />
        </OnFace>
        <g clipPath={`url(#${id}knob)`}>
          <g ref={knob}>
            <Drum r={KNOB.r} back={SKIRT.front} front={KNOB.front} paint="charcoal" />
            <g data-paint="black" fill="none">
              <path ref={cuts} stroke="var(--seam)" strokeWidth={2} />
              <path ref={lights} data-shade="" stroke="var(--rim)" strokeWidth={0.8} opacity={0.7} />
            </g>
            <OnFace face="left" at={[RING.x, KNOB.front, MID]} data-paint="black">
              <circle r={KNOB.r} fill="var(--seam)" />
              <g ref={cap}>
                <path data-shade="" d={CAP} fill="var(--top)" />
              </g>
              <circle r={KNOB.r - KNOB.bevel} data-shade="" fill={`url(#${id}lip)`} />
              <circle r={KNOB.r - KNOB.bevel - 0.09} data-shade="" fill="var(--left)" />
              <circle r={KNOB.r - 0.52} fill={`url(#${id}dish)`} />
            </OnFace>
          </g>
        </g>
      </g>
    </Figure>
  );
}
