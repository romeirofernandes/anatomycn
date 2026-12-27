"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  Lamp,
  LiveText,
  mix,
  OnFace,
  place,
  Recess,
  Screw,
  Seam,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, pathOf, ringOf, sideSeam, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type TheScannerProps = FigureBaseProps & {
  /** what is being checked, on the sticker across the case */
  item?: string;
  /** what the screen says while the belt runs */
  scanning?: string;
  /** what it says once the case is through */
  verdict?: string;
  /** the maker's name over the tunnel */
  brand?: string;
};

/*
  A cabinet X-ray of the Smiths HI-SCAN 5030 kind, on a low castor base: a
  475 x 300 mm tunnel, 640 mm of hood, a 22 inch screen. The case is a grooved
  aluminium cabin case, 480 x 340 x 185 mm. One unit is 110 mm.
*/
const W = 5.8;
const D = 6;
const FLOOR = 2.3;
const TOP = 6.75;
const BELT = 2.6;
const MOUTH = { y: 0.84, d: 4.32, top: 5.3 };
const IN = -3.7;
const OUT = 12.2;
const ROLLER = 0.3;
const RAIL = { d: 0.34, z: 1.88, h: 0.8 };
const LANE = { y: 0.96, d: 4.08 };
const CASE = { y: 1.45, w: 4.4, d: 3.1, h: 1.7, r: 0.42 };
const LID = BELT + CASE.h;

const MONITOR = { x: 0.52, z: 3.05, w: 4.76, h: 3.3, back: D + 0.22, front: D + 0.56 };
const SCREEN = { x: 0.2, y: 0.2, w: 4.36, h: 2.78, depth: 0.05 };
const BAR = 0.82;
const IMAGE = SCREEN.h - BAR;

const VIEW = viewOf(
  [
    ...cornersOf(IN - ROLLER, LANE.y - RAIL.d, RAIL.z, OUT - IN + ROLLER * 2, LANE.d + RAIL.d * 2, RAIL.h),
    ...cornersOf(0, 0, 0, W, D, TOP + 0.55),
  ],
  24,
);

/* ————— the run ————— */

const HOLD = 2.5;
const SWAP = 0.85;
const START = HOLD + SWAP;
const RUN = 2.9;
const DURATION = 8;
const FROM = IN + 0.15;
const REST = W + 1.72;

/* a belt under a motor: up to speed, steady, down again */
const RAMP = 0.2;
const drive = (t: number) => {
  const top = 1 / (1 - RAMP);
  if (t < RAMP) return (top * t * t) / (2 * RAMP);
  if (t > 1 - RAMP) return 1 - (top * (1 - t) ** 2) / (2 * RAMP);
  return top * (t - RAMP / 2);
};
const tailAt = (now: number) => mix(FROM, REST, during(now, START, RUN, drive));
const whenTail = (x: number) => {
  let [low, high] = [START, START + RUN];
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (tailAt(middle) < x) low = middle;
    else high = middle;
  }
  return low;
};

/* the X-ray plane stands in the middle of the tunnel */
const PLANE = 2.7;
const CLEAR = whenTail(PLANE) + 0.18;
const SCALE = 0.585;
/* the picture scrolls with the belt, and the last one scrolls away ahead of it */
const pictureAt = (now: number) => {
  const gone = during(now, START, 0.7, ease.in);
  if (now < START || now > START + RUN) return 0;
  const fresh = Math.min(0, (tailAt(now) - PLANE) * SCALE);
  return gone < 1 ? gone * SCREEN.w : fresh;
};

/* ————— the curtain: leaded rubber strips, hung from a bar ————— */

const STRIPS = 8;
const WIDE = MOUTH.d / STRIPS;
const GAP = 0.012;
const HANG = MOUTH.top - BELT - 0.06;
const OVER = MOUTH.top - LID;
/* the strips the case goes under */
const touched = (i: number) => i > 0 && i < STRIPS - 1;
const FRESH = 1.3;
const RELEASE = whenTail(W + FRESH);

type Profile = Flat[];
const STEPS = 9;

const bow = (reach: number, sag: number, t: number): Flat => [
  2 * t * (1 - t) * reach * 0.22 + t * t * reach,
  -(2 * t * (1 - t) * (OVER + sag) + t * t * OVER),
];
const lengthOf = (reach: number, sag: number) => {
  let sum = 0;
  let last = bow(reach, sag, 0);
  for (let i = 1; i <= 16; i++) {
    const next = bow(reach, sag, i / 16);
    sum += Math.hypot(next[0] - last[0], next[1] - last[1]);
    last = next;
  }
  return sum;
};
/* how far out a strip lies when all of it is on the lid */
const FURTHEST = (() => {
  let reach = 0.5;
  while (lengthOf(reach, 0) < HANG) reach += 0.01;
  return reach;
})();

/** Over the nose, along the lid, and down the front with whatever is left. */
const draped = (nose: number, tail: number): Profile => {
  const leaving = Math.max(0, Math.min(1, tail / FRESH));
  const reach = Math.min(nose, mix(FURTHEST, FRESH, leaving));
  const sag = leaving * 0.3;
  const left = Math.max(0, HANG - lengthOf(reach, sag));
  const drop = nose < FURTHEST ? left : 0;
  return Array.from({ length: STEPS }, (_, i): Flat => {
    if (i < STEPS - 2) return bow(reach, sag, i / (STEPS - 3));
    return [reach + 0.03, -OVER - (drop * (i - STEPS + 3)) / 2];
  });
};

/** Hanging free, the foot trailing the top a little. */
const hung = (angle: number): Profile => {
  const points: Profile = [[0, 0]];
  for (let i = 1; i < STEPS; i++) {
    const [x, z] = points[i - 1]!;
    const turn = angle * (0.7 + (0.6 * i) / STEPS);
    points.push([x + (Math.sin(turn) * HANG) / (STEPS - 1), z - (Math.cos(turn) * HANG) / (STEPS - 1)]);
  }
  return points;
};

const stripPaths = (i: number, profile: Profile, gap = GAP) => {
  const [a, b] = [MOUTH.y + i * WIDE + gap, MOUTH.y + (i + 1) * WIDE - gap];
  const edge = (y: number) => profile.map(([x, z]) => iso([W + 0.04 + x, y, MOUTH.top + z], VIEW));
  const near = edge(b);
  const far = edge(a);
  return { body: pathOf([...near, ...[...far].reverse()], true), rim: pathOf([...near, far.at(-1)!]) };
};

/* everything that has come out of the mouth, and what can be seen through it */
const through = (inset: number) => {
  const [y0, y1] = [MOUTH.y, MOUTH.y + MOUTH.d - inset];
  const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);
  const far = OUT + 4;
  return pathOf(
    [at(W, y1, MOUTH.top), at(W, y0, MOUTH.top), at(far, y0, MOUTH.top), at(far, y0, 0), at(far, y1, 0), at(W, y1, BELT - 0.4)],
    true,
  );
};
const THROUGH = through(0);
/* in lines the case must not peep out past the near strip */
const LINE_THROUGH = through(0.08);

/* the top and near side of whatever is still inside: no light gets in there */
const DARK = (() => {
  const [y0, y1] = [CASE.y - 0.02, CASE.y + CASE.d + 0.02];
  const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);
  return pathOf([at(W, y0, LID), at(W, y1, LID), at(W, y1, BELT), at(0, y1, BELT), at(0, y1, LID), at(0, y0, LID)], true);
})();

const hitOf = (i: number) => stripPaths(i, hung(0)).body;
const HITS = Array.from({ length: STRIPS }, (_, i) => hitOf(i));
const CASE_HIT = extrude(ringOf({ x: 0, y: CASE.y, w: CASE.w, d: CASE.d, r: CASE.r }), BELT, CASE.h, VIEW).fill;

const LAMP = iso([4.1, 1.75, TOP + 0.4], VIEW);
const GREEN = "#2fae6b";
const AMBER = "#ffad1f";
const hue = (color: string) => ({ "--accent": color }) as React.CSSProperties;

/* ————— pieces ————— */

function Ground() {
  const view = useView();
  const flat = (x: number, y: number, w: number, d: number) => extrude(ringOf({ x, y, w, d, r: 0.3 }), 0, 0, view).top;
  return (
    <>
      <path className="figure-shadow" d={flat(IN, LANE.y - 0.1, OUT - IN, LANE.d + 0.2)} style={{ opacity: "calc(var(--shadow-strength) * 0.7)" }} />
      <path className="figure-shadow" d={flat(0, 0, W, D)} transform="translate(-4 8)" />
      <path className="figure-shadow" data-close="" d={flat(0.2, 0.2, W - 0.4, D - 0.4)} transform="translate(0 2)" />
    </>
  );
}

/* how far apart the ribs on the belt are; in lines, every second one */
const RIBS = { solid: 0.4, line: 0.8 };

/** One end of the belt: a black loop round its roller, between two sheet-metal sides. */
function Deck({ from, to, ribs, end }: { from: number; to: number; ribs: React.Ref<SVGGElement>; end: "in" | "out" }) {
  const id = React.useId();
  const pitch = useOutline() ? RIBS.line : RIBS.solid;
  const length = to - from;
  const tip = end === "in" ? { x: from - ROLLER, w: length + ROLLER } : { x: from, w: length + ROLLER };
  const near = LANE.y + LANE.d;
  // in lines the far side stops level with the roller, or a sliver of it shows underneath
  const under = pitch === RIBS.line ? 0.16 : 0;
  const axle = end === "in" ? 0.05 : length - 0.05;
  return (
    <>
      <Block x={from} y={LANE.y - RAIL.d} w={length} d={RAIL.d} r={0.04} z={RAIL.z + under} h={RAIL.h - under} bevel={0} paint="grey" />
      <Block x={from + 0.3} y={LANE.y} w={length - 0.6} d={LANE.d} r={0.02} z={RAIL.z + 0.02} h={0.3} bevel={0} paint="grey" />
      <Upright x={tip.x} z={BELT - ROLLER * 2} w={tip.w} h={ROLLER * 2} r={ROLLER} back={LANE.y} front={near} bevel={0.03} paint="rubber" />
      <OnFace face="top" at={[from, LANE.y, BELT]} data-paint="rubber">
        <clipPath id={id}>
          <rect width={length} height={LANE.d} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <g ref={ribs}>
            <path
              d={Array.from({ length: Math.ceil(length / pitch) + 2 }, (_, i) => `M${(i - (pitch === RIBS.line ? 1.5 : 1)) * pitch} 0V${LANE.d}`).join("")}
              stroke="var(--rim)"
              strokeWidth={0.03}
              opacity={pitch === RIBS.line ? 1 : 0.55}
            />
          </g>
        </g>
      </OnFace>
      <Block x={from} y={near} w={length} d={RAIL.d} r={0.04} z={RAIL.z} h={RAIL.h} bevel={0} paint="grey" />
      <OnFace face="left" at={[from, near + RAIL.d, RAIL.z + RAIL.h]} data-paint="grey">
        <circle cx={axle + (end === "in" ? 0.42 : -0.42)} cy={0.4} r={0.2} fill="var(--seam)" />
        <circle cx={axle + (end === "in" ? 0.42 : -0.42)} cy={0.4} r={0.15} data-shade="" data-paint="steel" fill="var(--left)" />
        <circle cx={axle + (end === "in" ? 0.42 : -0.42)} cy={0.4} r={pitch === RIBS.line ? 0.08 : 0.05} fill="var(--seam)" />
        {end === "out"
          ? [0.7, 2.6, 4.5].map((x, i) => <Screw key={x} x={x} y={0.4} r={0.07} turn={i * 37} />)
          : null}
      </OnFace>
    </>
  );
}

const ventsOf = (count: number, pitch: number) => Array.from({ length: count }, (_, i) => `M${3.6 + i * pitch} 0.45V1.27`).join("");
const VENTS = ventsOf(9, 0.18);
const LINE_VENTS = ventsOf(6, 0.29);
const GROOVES = Array.from({ length: 11 }, (_, i) => 0.3 + i * 0.25);

/** A grooved aluminium cabin case on its back, its tail at x = 0. */
function Suitcase({ item }: { item: string }) {
  const { y, w, d, h, r } = CASE;
  const view = useView();
  const outline = useOutline();
  const mid = BELT + h * 0.5;
  const lines = (at: number) => (outline ? [0.35, 0.625, 2.475, 2.75] : GROOVES).map((g) => `M0.3 ${g + at}H${w - 0.3}`).join("");
  const ends = (at: number) => (outline ? [0.5, 0.9, 1.3, 1.7, 2.1, 2.5] : GROOVES.slice(1, -1)).map((g) => `M${g + at} 0.24V${h / 2 - 0.16}M${g + at} ${h / 2 + 0.16}V${h - 0.1}`).join("");
  return (
    <>
      <Block x={0} y={y} w={w} d={d} r={r} z={BELT} h={h} bevel={0.2} paint="steel" seat />
      {outline ? (
        <path d={sideSeam({ x: 0, y, w, d, r }, mid, view)} fill="none" />
      ) : (
        <>
          <Seam x={0} y={y} w={w} d={d} r={r} z={mid + 0.1} paint="steel" />
          <Seam x={0} y={y} w={w} d={d} r={r} z={mid - 0.1} paint="steel" />
        </>
      )}
      <OnFace face="top" at={[0, y, LID]} data-paint="steel">
        <path d={lines(0)} stroke="var(--right)" strokeWidth={0.05} strokeLinecap="round" opacity={outline ? 1 : 0.75} />
        <path data-shade="" d={lines(0.045)} stroke="var(--rim)" strokeWidth={0.035} strokeLinecap="round" />
        <rect data-shade="" x={0.37} y={0.94} width={w - 0.7} height={1.29} rx={0.1} fill="#000" opacity={0.22} />
        <g data-paint="accent">
          <rect x={0.35} y={0.9} width={w - 0.7} height={1.3} rx={0.1} fill="var(--top)" />
          <Words x={0.6} y={1.56} width={w - 1.2} size={0.78} weight={740} stretch={102} align="middle">
            {item}
          </Words>
        </g>
      </OnFace>
      <OnFace face="right" at={[w, y + d, LID]} data-paint="steel">
        <path d={ends(0)} stroke="var(--seam)" strokeWidth={0.04} opacity={outline ? 1 : 0.45} />
        <path data-shade="" d={ends(0.04)} stroke="var(--rim)" strokeWidth={0.03} opacity={0.4} />
        <g data-paint="black">
          <rect data-shade="" x={0.86} y={0.62} width={1.4} height={0.5} rx={0.14} fill="#000" opacity={0.25} />
          <rect x={0.84} y={0.56} width={1.42} height={0.48} rx={0.14} fill="var(--left)" />
          <rect x={1.06} y={0.7} width={0.98} height={0.2} rx={0.1} fill="var(--seam)" />
          <path data-shade="" d="M0.98 0.58H2.12" stroke="var(--rim)" strokeWidth={0.03} />
        </g>
      </OnFace>
      <OnFace face="left" at={[0, y + d, LID]} data-paint="steel">
        {[0.72, 3.12].map((x) => (
          <g key={x} transform={`translate(${x} 0.56)`}>
            <rect data-shade="" x={0.02} y={0.04} width={0.56} height={0.62} rx={0.06} fill="var(--seam)" opacity={0.5} />
            <rect width={0.56} height={0.62} rx={0.06} fill="var(--top)" />
            <rect data-shade="" x={0.1} y={0.12} width={0.36} height={0.3} rx={0.04} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.025} />
            <path d="M0.12 0.52H0.44" stroke="var(--seam)" strokeWidth={0.03} />
          </g>
        ))}
        <g data-paint="black">
          <rect data-shade="" x={1.56} y={0.72} width={1.28} height={0.42} rx={0.14} fill="#000" opacity={0.25} />
          <rect x={1.55} y={0.64} width={1.3} height={0.42} rx={0.14} fill="var(--top)" />
          <rect x={1.76} y={0.77} width={0.88} height={0.17} rx={0.08} fill="var(--seam)" />
          <path data-shade="" d="M1.68 0.66H2.72" stroke="var(--rim)" strokeWidth={0.03} />
        </g>
      </OnFace>
    </>
  );
}

/* What such a screen shows: orange for cloth and liquids, green for mixed, blue for metal. */
const ORGANIC = "#e58a2b";
const MIXED = "#3f9a5c";
const METAL = "#2559a8";

function Xray() {
  // in lines: the shell, and the four things in it that still read at this size
  if (useOutline())
    return (
      <g>
        <rect width={2.58} height={1.72} rx={0.24} />
        <path d="M2.58 0.62h0.14v0.48h-0.14" />
        <path d="M0.26 0.34h0.16l0.08 -0.12h0.28l0.08 0.12h0.2v0.5h-0.8Z" />
        <circle cx={0.65} cy={0.58} r={0.14} />
        <path d="M0.26 1.06H1.06V1.5H0.26Z" />
        <path d="M0.48 1.06L0.66 1.24L0.84 1.06" fill="none" />
        <rect x={1.36} y={0.22} width={0.94} height={0.58} rx={0.05} />
        <path d="M1.24 0.96H2.42" />
        <path d="M1.34 1.18h0.6q0.1 0.02 0.12 0.09h0.16v0.14h-0.16q-0.02 0.07 -0.12 0.09h-0.6Z" />
      </g>
    );
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* shell, frame and the rods of the pull handle */}
      <rect width={2.58} height={1.72} rx={0.24} fill={METAL} fillOpacity={0.1} stroke={METAL} strokeWidth={0.05} />
      <rect x={0.08} y={0.08} width={2.42} height={1.56} rx={0.18} stroke={METAL} strokeWidth={0.02} opacity={0.55} />
      <path d="M0.1 0.62H2.44M0.1 1.1H2.44" stroke={METAL} strokeWidth={0.035} opacity={0.32} />
      <path d="M2.58 0.64h0.1v0.44h-0.1" stroke={METAL} strokeWidth={0.05} />
      {/* a folded shirt */}
      <path d="M0.2 0.86H1.16V1.52H0.2Z" fill={ORGANIC} fillOpacity={0.3} stroke={ORGANIC} strokeWidth={0.02} strokeOpacity={0.6} />
      <path d="M0.5 0.86L0.68 1.04L0.86 0.86M0.68 1.04V1.52" stroke={ORGANIC} strokeWidth={0.03} opacity={0.8} />
      {/* a laptop: board, cells, hinge */}
      <rect x={1.24} y={0.2} width={1.1} height={0.76} rx={0.05} fill={MIXED} fillOpacity={0.42} stroke={MIXED} strokeWidth={0.03} />
      <path d="M1.32 0.66h0.28v0.22h-0.28ZM1.65 0.66h0.28v0.22h-0.28ZM1.98 0.66h0.28v0.22h-0.28Z" fill={ORGANIC} fillOpacity={0.75} />
      <path d="M1.36 0.32h0.42v0.22h-0.42ZM1.94 0.32h0.28v0.2h-0.28Z" fill={METAL} fillOpacity={0.6} />
      <path d="M1.34 0.2h0.2M2.04 0.2h0.2" stroke={METAL} strokeWidth={0.07} />
      {/* a camera */}
      <path d="M0.26 0.3h0.16l0.06 -0.08h0.24l0.06 0.08h0.18v0.42h-0.7Z" fill={METAL} fillOpacity={0.5} stroke={METAL} strokeWidth={0.03} />
      <circle cx={0.6} cy={0.5} r={0.15} fill={METAL} fillOpacity={0.55} stroke={METAL} strokeWidth={0.03} />
      <circle cx={0.6} cy={0.5} r={0.07} fill="#eef2f5" fillOpacity={0.5} />
      {/* a bottle on its side */}
      <path d="M1.3 1.2h0.52q0.07 0.02 0.09 0.08h0.1v0.12h-0.1q-0.02 0.06 -0.09 0.08h-0.52Z" fill={ORGANIC} fillOpacity={0.7} stroke={ORGANIC} strokeWidth={0.02} />
      {/* a key */}
      <g stroke={METAL} strokeWidth={0.05}>
        <circle cx={2.27} cy={1.16} r={0.08} />
        <path d="M2.27 1.24V1.52M2.27 1.44h-0.08M2.27 1.52h-0.08" />
      </g>
    </g>
  );
}

/* its shadow, the strip, the light it catches as it lies down, its cut edge */
const Strip = ({ into, light }: { into: (el: SVGGElement | null) => void; light: string }) => (
  <g ref={into} data-paint="charcoal">
    <path data-shade="" fill="#000" transform="translate(-1.5 3.5)" />
    <path fill="color-mix(in oklab, var(--right) 55%, var(--left))" />
    <path data-shade="" fill={`url(#${light})`} />
    <path data-shade="" fill="none" stroke="var(--rim)" strokeWidth={0.8} opacity={0.6} />
  </g>
);

export function TheScanner({
  item = "Release 2.4",
  scanning = "Scanning",
  verdict = "All clear",
  brand = "Acme",
  accent = "#d94f22",
  playing = true,
  outline = false,
  ...rest
}: TheScannerProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const waiting = React.useRef<SVGGElement>(null);
  const passed = React.useRef<SVGGElement>(null);
  const passedBody = React.useRef<SVGGElement>(null);
  const cast = React.useRef<SVGGElement>(null);
  const dark = React.useRef<SVGPathElement>(null);
  const ribsIn = React.useRef<SVGGElement>(null);
  const ribsOut = React.useRef<SVGGElement>(null);
  const strips = React.useRef<(SVGGElement | null)[]>([]);
  const fronts = React.useRef<(SVGGElement | null)[]>([]);
  const picture = React.useRef<SVGGElement>(null);
  const zoom = React.useRef<SVGGElement>(null);
  const glare = React.useRef<SVGGElement>(null);
  const good = React.useRef<SVGGElement>(null);
  const busy = React.useRef<SVGGElement>(null);
  const amber = React.useRef<SVGCircleElement>(null);
  const lens = React.useRef<SVGGElement>(null);
  const xrayOn = React.useRef<SVGGElement>(null);
  const start = React.useRef<SVGGElement>(null);
  const stop = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  const clip = React.useId();
  const glow = React.useId();
  const light = React.useId();
  const bag = React.useId();
  const parts = useParts();
  const [clear, setClear] = React.useState(true);
  const said = React.useRef(true);

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: 0,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const tail = tailAt(now);
      const running = now >= START && now < START + RUN;

      // one case at a time: the last is lifted off, the next is set down
      const lifted = during(now, HOLD, 0.4, ease.in);
      const landed = during(now, HOLD + 0.32, 0.45, ease.out);
      const inside = tail > 0.6;
      if (waiting.current) {
        waiting.current.style.display = now > HOLD + 0.32 && !inside ? "" : "none";
        fade(waiting.current, Math.min(1, landed * 1.6), outline);
        place(waiting.current, VIEW, [tail, 0, 1.1 * (1 - landed)]);
      }
      if (passed.current) {
        const resting = now < START;
        passed.current.style.display = (resting && lifted < 1) || inside ? "" : "none";
        fade(passed.current, resting ? 1 - lifted : 1, outline);
        const up = resting ? lifted * 0.9 : 0;
        const free = resting || now > START + RUN ? parts.at("case") * 0.24 * (1 - lifted) : 0;
        place(passed.current, VIEW, [resting ? REST : tail, 0, 0]);
        place(passedBody.current, VIEW, [0, 0, up + free]);
        if (cast.current) cast.current.style.opacity = String(1 - Math.min(0.6, up + free));
      }

      if (dark.current) dark.current.style.display = now >= START && inside && tail < W ? "" : "none";

      const pitch = outline ? RIBS.line : RIBS.solid;
      const turn = ((tail - FROM) % pitch + pitch) % pitch;
      ribsIn.current?.setAttribute("transform", `translate(${turn} 0)`);
      ribsOut.current?.setAttribute("transform", `translate(${turn} 0)`);

      // under the strips it is behind them; once they let go it is in front
      const nose = tail + CASE.w - W;
      const over = now >= START && now < RELEASE;
      for (let i = 0; i < STRIPS; i++) {
        const late = i === 1 || i === STRIPS - 2 ? 0.12 : 0;
        const push = nose - late;
        const nudge = 0.26 * parts.at(`strip-${i}`) + 0.11 * (parts.at(`strip-${i - 1}`) + parts.at(`strip-${i + 1}`));
        let profile: Profile;
        if (touched(i) && over && push > 0) {
          profile = draped(push, tail - W);
        } else {
          const t = now - RELEASE - Math.abs(i - 3.5) * 0.02;
          const swing = touched(i) && t > 0 ? 0.8 * Math.exp(-3.4 * t) * Math.cos(8.5 * t) : 0;
          profile = hung(swing + nudge);
          if (touched(i) && t < 0.12 && now >= RELEASE) {
            const from = draped(9, FRESH);
            const share = Math.max(0, t / 0.12);
            profile = profile.map(([x, z], k): Flat => [mix(from[k]![0], x, share), mix(from[k]![1], z, share)]);
          }
        }
        // in lines two neighbours share one edge
        const { body, rim } = stripPaths(i, profile, outline ? 0 : GAP);
        const foot = profile[STEPS - 3]!;
        const lean = Math.max(0, Math.min(1, Math.atan2(foot[0], -foot[1]) / 1.1));
        const show = (el: SVGGElement | null | undefined, on: boolean) => {
          if (!el) return;
          el.style.display = on ? "" : "none";
          if (!on || el.dataset.at === body) return;
          el.dataset.at = body;
          const [shade, base, lit, edge] = el.children;
          shade!.setAttribute("d", body);
          (shade as SVGElement).style.opacity = String(lean * 0.3);
          base!.setAttribute("d", body);
          lit!.setAttribute("d", body);
          (lit as SVGElement).style.opacity = String(lean);
          edge!.setAttribute("d", rim);
        };
        const ahead = i === STRIPS - 1 || (touched(i) && over);
        show(strips.current[i], !ahead);
        show(fronts.current[i], ahead);
      }

      picture.current?.setAttribute("transform", `translate(${pictureAt(now)} 0)`);
      const near = 1 + 0.16 * parts.at("screen");
      zoom.current?.setAttribute("transform", `translate(${SCREEN.w / 2} ${IMAGE / 2}) scale(${near}) translate(-1.32 -0.86)`);
      glare.current?.setAttribute("transform", `translate(${-0.5 * parts.at("screen")} 0)`);

      const done = now < START || now >= CLEAR;
      if (done !== said.current) {
        said.current = done;
        setClear(done);
      }
      const pass = now < START ? 1 : during(now, CLEAR, 0.25, ease.out);
      if (good.current) good.current.style.opacity = String(pass);
      if (busy.current) busy.current.setAttribute("transform", `rotate(${(now - START) * 300})`);
      const warn = running && now < CLEAR;
      if (amber.current) amber.current.style.opacity = warn ? "1" : "0";
      lens.current?.style.setProperty("--accent", warn ? AMBER : GREEN);
      if (xrayOn.current) xrayOn.current.style.opacity = warn ? "1" : "0";

      const push = during(now, START - 0.14, 0.1, ease.out) - during(now, START + 0.06, 0.2, ease.out);
      place(start.current, VIEW, [0, -0.12 * Math.max(parts.at("start"), push), 0]);
      place(stop.current, VIEW, [0, -0.14 * parts.at("stop"), 0]);
    },
  });
  // a case already on its way carries on
  const again = () => {
    if (clock.current < HOLD || clock.current > START + RUN) jump(HOLD);
  };

  const glass: Point3 = [MONITOR.x + SCREEN.x, MONITOR.front - SCREEN.depth, MONITOR.z + MONITOR.h - SCREEN.y];
  const mouthRight = D - MOUTH.y - MOUTH.d;

  return (
    <Figure
      {...rest}
      outline={outline}
      frame={frame}
      view={VIEW}
      accent={accent}
      label={`An X-ray scanner checking a suitcase marked ${item}. The screen says ${verdict}. Made by ${brand}.`}
      layer={
        <LiveText
          face="left"
          at={[glass[0] + 0.92, glass[1], glass[2] - IMAGE - 0.04]}
          width={SCREEN.w - 1.16}
          height={BAR - 0.08}
          size={0.58}
          weight={680}
          stretch={104}
        >
          {clear ? verdict : scanning}
        </LiveText>
      }
    >
      <defs>
        <clipPath id={clip}>
          <path d={outline ? LINE_THROUGH : THROUGH} />
        </clipPath>
        <linearGradient id={light} x1="0" y1="0" x2="0.35" y2="1" data-paint="charcoal">
          <stop offset="0.1" style={{ stopColor: "var(--top)", stopOpacity: 0 }} />
          <stop offset="0.8" style={{ stopColor: "color-mix(in oklab, var(--top) 82%, var(--rim))" }} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#ffb020" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffb020" stopOpacity={0} />
        </radialGradient>
      </defs>

      <Ground />

      {/* the way in, mostly behind the hood */}
      <Deck from={IN} to={0.3} ribs={ribsIn} end="in" />
      <g ref={waiting} style={{ display: "none" }}>
        <Cast x={-0.05} y={CASE.y + 0.08} w={CASE.w + 0.1} d={CASE.d + 0.1} r={CASE.r} z={BELT} />
        {/* the outline rules stop at a <use> */}
        {outline ? <Suitcase item={item} /> : <use href={`#${bag}`} />}
      </g>

      {/* the cabinet on its castors */}
      {(
        [
          [0.45, D - 0.7],
          [W - 1.05, 0.5],
          [W - 1.05, D - 0.7],
        ] as const
      ).map(([x, y]) => (
        <React.Fragment key={`${x}${y}`}>
          <Upright x={x} z={0} w={0.6} h={0.6} r={0.3} back={y} front={y + 0.28} bevel={0.06} paint="rubber" />
          <OnFace face="left" at={[x + 0.3, y + 0.28, 0.3]} data-paint="steel">
            <circle r={0.11} fill="var(--left)" />
          </OnFace>
        </React.Fragment>
      ))}
      <Block x={0.12} y={0.12} w={W - 0.24} d={D - 0.24} r={0.1} z={0.5} h={FLOOR - 0.5} bevel={0} paint="grey" />
      <OnFace face="left" at={[0.12, D - 0.12, FLOOR]} data-paint="grey">
        {/* controls, on their own plate */}
        <rect data-shade="" x={0.42} y={0.36} width={2.62} height={1.06} rx={0.08} fill="var(--seam)" opacity={0.6} />
        <g data-paint="charcoal">
          <rect x={0.4} y={0.33} width={2.62} height={1.06} rx={0.08} fill="var(--left)" />
          <path data-shade="" d="M0.48 0.34H2.94" stroke="var(--rim)" strokeWidth={0.03} opacity={0.7} />
          <circle data-shade="" cx={0.98} cy={0.86} r={0.37} fill="var(--seam)" />
          <circle data-shade="" cx={1.94} cy={0.86} r={0.37} data-paint="brass" fill="#d9a514" />
          <Lamp x={2.65} y={0.68} r={0.075} color="#36c275" />
          <Lamp x={2.65} y={1.04} r={0.075} color="#ff4a36" ref={xrayOn} />
        </g>
        <path data-shade="" d={VENTS} stroke="var(--rim)" strokeWidth={0.09} strokeLinecap="round" transform="translate(0.03 0.02)" />
        <path d={outline ? LINE_VENTS : VENTS} stroke="var(--seam)" strokeWidth={0.09} strokeLinecap="round" />
      </OnFace>
      <g ref={stop} {...parts.press("stop")} style={hue("#c8372d")}>
        <Upright x={1.76} z={FLOOR - 1.16} w={0.6} h={0.6} r={0.3} back={D - 0.12} front={D + 0.12} bevel={0.09} paint="accent" />
      </g>
      <g ref={start} {...parts.press("start", again)} style={hue("#23935a")}>
        <Upright x={0.8} z={FLOOR - 1.16} w={0.6} h={0.6} r={0.3} back={D - 0.12} front={D + 0.08} bevel={0.05} paint="accent" />
      </g>

      {/* the hood */}
      <Block x={0} y={0} w={W} d={D} r={0.2} z={FLOOR} h={TOP - FLOOR} bevel={0.13} seat />
      <OnFace face="top" at={[0, 0, TOP]} data-paint="white">
        <rect x={0.55} y={0.55} width={W - 1.1} height={D - 1.1} rx={0.12} data-shade="" fill="none" stroke="var(--rim)" strokeWidth={0.05} transform="translate(0.04 0.04)" />
        <rect x={0.55} y={0.55} width={W - 1.1} height={D - 1.1} rx={0.12} fill="none" stroke="var(--seam)" strokeWidth={0.035} opacity={outline ? 1 : 0.65} />
        {[
          [0.85, 0.85, 12],
          [W - 0.85, 0.85, 40],
          [0.85, D - 0.85, 66],
          [W - 0.85, D - 0.85, 25],
        ].map(([x, y, turn]) => (
          <Screw key={turn} x={x!} y={y!} r={0.09} turn={turn} />
        ))}
      </OnFace>
      {/* the status lamp */}
      <Cylinder x={4.1} y={1.75} radius={0.38} z={TOP} h={0.12} bevel={0} paint="charcoal" seat />
      <circle data-shade="" ref={amber} cx={LAMP[0]} cy={LAMP[1]} r={34} fill={`url(#${glow})`} style={{ opacity: 0 }} />
      <g ref={lens} style={hue(GREEN)}>
        <Cylinder x={4.1} y={1.75} radius={0.29} z={TOP + 0.12} h={0.5} bevel={0.12} paint="accent" />
      </g>

      {/* the end with the tunnel in it */}
      <OnFace face="right" at={[W, D, TOP]} data-paint="white">
        <Words x={mouthRight} y={0.74} width={2.7} size={0.86} weight={780} stretch={112}>
          {brand}
        </Words>
        {/* the notice the law puts on every one of these */}
        <g transform={`translate(${D - MOUTH.y - 1.02} 0.3)`}>
          <rect width={1.02} height={0.84} rx={0.06} fill="#e9b91c" />
          <g fill="#1d1c18" transform={outline ? "translate(0.51 0.42) scale(1.12)" : "translate(0.51 0.42)"}>
            <circle r={outline ? 0.045 : 0.065} />
            {[0, 120, 240].map((angle) => (
              <path key={angle} transform={`rotate(${angle})`} d="M-0.055 -0.095L-0.155 -0.268A0.31 0.31 0 0 1 0.155 -0.268L0.055 -0.095A0.11 0.11 0 0 0 -0.055 -0.095Z" />
            ))}
          </g>
        </g>
        <g transform={`translate(${mouthRight} ${TOP - MOUTH.top})`} data-paint="charcoal">
          <rect x={-0.16} y={-0.16} width={MOUTH.d + 0.32} height={MOUTH.top - BELT + 0.5} rx={0.1} fill="var(--left)" />
          <path data-shade="" d={`M-0.08 -0.15H${MOUTH.d + 0.08}`} stroke="var(--rim)" strokeWidth={0.03} opacity={0.8} />
          <rect data-shade="" width={MOUTH.d} height={MOUTH.top - BELT + 0.2} fill="#08090a" />
        </g>
      </OnFace>

      {/* the screen, stood off the side of the hood */}
      <OnFace face="left" at={[MONITOR.x, D, MONITOR.z + MONITOR.h]}>
        <rect className="figure-cast" x={0.28} y={0.1} width={MONITOR.w - 0.1} height={MONITOR.h + 0.02} rx={0.2} style={{ filter: "none", opacity: 0.13 }} />
        <rect className="figure-cast" x={0.2} y={0.06} width={MONITOR.w - 0.1} height={MONITOR.h - 0.02} rx={0.2} style={{ filter: "none", opacity: 0.16 }} />
      </OnFace>
      <g {...parts.hover("screen")}>
        <Upright x={MONITOR.x} z={MONITOR.z} w={MONITOR.w} h={MONITOR.h} r={0.18} back={MONITOR.back} front={MONITOR.front} bevel={0.05} paint="charcoal" />
        <OnFace face="left" at={[MONITOR.x, MONITOR.front, MONITOR.z + MONITOR.h]}>
          <Recess face="left" x={SCREEN.x} y={SCREEN.y} w={SCREEN.w} h={SCREEN.h} r={0.06} depth={SCREEN.depth} paint="black" floor="glass">
            <rect width={SCREEN.w} height={IMAGE} fill="#eef2f5" />
            <g ref={picture}>
              <g ref={zoom}>
                <Xray />
              </g>
            </g>
            <rect y={IMAGE} width={SCREEN.w} height={BAR} fill="#1b1e23" />
            <g transform={`translate(0.52 ${IMAGE + BAR / 2})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle data-shade="" r={0.21} stroke="#ffffff" strokeOpacity={0.25} strokeWidth={0.07} />
              <g ref={busy}>
                <path fill="none" d={outline ? "M0 -0.21A0.21 0.21 0 1 1 -0.21 0" : "M0 -0.21A0.21 0.21 0 0 1 0.21 0"} stroke="#ffb020" strokeWidth={0.07} />
              </g>
            </g>
            <g ref={good}>
              <rect y={IMAGE} width={SCREEN.w} height={BAR} fill="#1c8350" />
              <g transform={`translate(0.52 ${IMAGE + BAR / 2})`}>
                <circle r={0.25} fill="#ffffff" />
                <path d="M-0.11 0.005L-0.03 0.085L0.12 -0.08" fill="none" stroke="#1c8350" strokeWidth={0.07} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
            <Glare w={SCREEN.w} h={SCREEN.h} from={0.7} ref={glare} />
          </Recess>
          {outline ? null : <Lamp x={MONITOR.w - 0.4} y={3.15} r={0.045} color="#36c275" />}
        </OnFace>
      </g>

      {/* the way out */}
      <Deck from={W} to={OUT} ribs={ribsOut} end="out" />
      <OnFace face="top" at={[W, LANE.y, BELT]}>
        <rect data-shade="" width={0.5} height={LANE.d} fill="#000" opacity={0.35} />
      </OnFace>

      {Array.from({ length: STRIPS }, (_, i) => (
        <Strip key={i} light={light} into={(el) => void (strips.current[i] = el)} />
      ))}
      {HITS.map((d, i) => (
        <path key={i} d={d} fill="transparent" {...parts.hover(`strip-${i}`, FEEL.loose)} />
      ))}
      <g clipPath={`url(#${clip})`}>
        <g ref={passed} {...parts.hover("case")}>
          <g ref={cast}>
            <Cast x={-0.05} y={CASE.y + 0.1} w={CASE.w + 0.15} d={CASE.d + 0.12} r={CASE.r} z={BELT} />
          </g>
          <g ref={passedBody}>
            <g id={bag}>
              <Suitcase item={item} />
            </g>
          </g>
          <path d={CASE_HIT} fill="transparent" />
        </g>
        <path data-shade="" ref={dark} d={DARK} fill="#08090a" opacity={0.66} style={{ pointerEvents: "none" }} />
      </g>
      <g style={{ pointerEvents: "none" }}>
        {Array.from({ length: STRIPS }, (_, i) => (
          <Strip key={i} light={light} into={(el) => void (fronts.current[i] = el)} />
        ))}
      </g>

      {/* the bar that clamps the strips */}
      <Block x={W} y={MOUTH.y - 0.04} w={0.12} d={MOUTH.d + 0.08} r={0.02} z={MOUTH.top - 0.1} h={0.26} bevel={0} paint="steel" />
      <OnFace face="right" at={[W + 0.12, MOUTH.y + MOUTH.d, MOUTH.top + 0.16]}>
        {Array.from({ length: STRIPS / 2 }, (_, i) => (
          <Screw key={i} x={WIDE * (i * 2 + 1)} y={0.13} r={0.055} turn={i * 31} />
        ))}
      </OnFace>
    </Figure>
  );
}
