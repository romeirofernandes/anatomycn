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
  Lamp,
  mix,
  OnFace,
  place,
  Screw,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type TheEscalatorProps = FigureBaseProps & {
  /** up to three, the first one lowest */
  steps?: string[];
  /** the board over the top landing; empty takes it down */
  sign?: string;
};

const STEPS = ["Idea", "Beta", "Launch"];

/* a glass-sided shop escalator after the Schindler 9300: 30 degrees, a 1000 mm
   step, 406 mm from step to step, handrail 860 mm over the nosings, 1400 mm
   across. One unit is 100 mm. It climbs toward low y, so y = 0 is the top end */
const W = 14;
const IN = 2;
const OUT = 12;
const PITCH = 4.06;
const RAIL_H = 8.6;
const DECK = 0.9;
const GROUND = -1.6;
const TRUSS = 4.9;

/* the track: level, a one metre bend, 30 degrees, another bend, level */
const BEND = 10;
const SLOPE = 12.6;
const [SIN, COS] = [0.5, Math.sqrt(0.75)];
const ARC = (BEND * Math.PI) / 6;
const DROP = BEND * (1 - COS);
const RISE = DROP * 2 + SLOPE * SIN;
const TOP_COMB = 5;
const Q1 = 9;
const Q2 = Q1 + ARC;
const Q3 = Q2 + SLOPE;
const Q4 = Q3 + ARC;
const Y2 = Q1 + BEND * SIN;
const Y3 = Y2 + SLOPE * COS;
const Y4 = Y3 + BEND * SIN;
const LOW_COMB = Y4 + 4.5;
const END = LOW_COMB + 5.2;

/** where a point `q` along the track is, as [y, z] */
const track = (q: number): Plane => {
  if (q <= Q1) return [q, RISE];
  if (q <= Q2) return [Q1 + BEND * Math.sin((q - Q1) / BEND), RISE - BEND * (1 - Math.cos((q - Q1) / BEND))];
  if (q <= Q3) return [Y2 + (q - Q2) * COS, RISE - DROP - (q - Q2) * SIN];
  if (q <= Q4) return [Y4 - BEND * Math.sin((Q4 - q) / BEND), BEND * (1 - Math.cos((Q4 - q) / BEND))];
  return [Y4 + q - Q4, 0];
};
/** the nosing line's height at `y` */
const line = (y: number) => {
  if (y <= Q1) return RISE;
  if (y <= Y2) return RISE - BEND + Math.sqrt(BEND ** 2 - (y - Q1) ** 2);
  if (y <= Y3) return RISE - DROP - ((y - Y2) * SIN) / COS;
  if (y <= Y4) return BEND - Math.sqrt(BEND ** 2 - (Y4 - y) ** 2);
  return 0;
};

const SIGN = { x: 2.1, w: 9.8, z: RISE + 8.3, h: 2.7 };
const VIEW = viewOf(
  [
    ...cornersOf(0, END - 6, GROUND, W, 6, 1.6),
    ...cornersOf(0, 0.6, RISE, W, 2, RAIL_H),
    ...cornersOf(SIGN.x, 0.4, SIGN.z, SIGN.w, 0.5, SIGN.h),
    ...cornersOf(0, LOW_COMB, 0, W, 4, RAIL_H),
  ],
  24,
);

const shape = (points: Point3[], closed = true) => pathOf(points.map((p) => iso(p, VIEW)), closed);
/** the ys between two ends, close enough together for the bends */
const along = (from: number, to: number) => {
  const inside = [Q1, Y2, Y3, Y4, ...Array.from({ length: 7 }, (_, i) => [Q1 + (i + 1) * 0.62, Y3 + (i + 1) * 0.62]).flat()];
  return [from, ...inside.filter((y) => y > from && y < to).sort((a, b) => a - b), to];
};
/** a band in the plane x, between two heights that follow the track */
const band = (x: number, from: number, to: number, high: number, low: number | ((y: number) => number)) => {
  const ys = along(from, to);
  const under = typeof low === "number" ? (y: number) => line(y) + low : low;
  return shape([...ys.map((y): Point3 => [x, y, line(y) + high]), ...ys.reverse().map((y): Point3 => [x, y, under(y)])]);
};
/** a level strip that follows the track */
const strip = (x0: number, x1: number, from: number, to: number, high: number) => {
  const ys = along(from, to);
  return shape([...ys.map((y): Point3 => [x0, y, line(y) + high]), ...ys.reverse().map((y): Point3 => [x1, y, line(y) + high])]);
};
const follow = (x: number, from: number, to: number, high: number) => shape(along(from, to).map((y): Point3 => [x, y, line(y) + high]), false);

/* ——— the balustrade ——— */
const SKIRT = { from: 2.2, to: LOW_COMB + 2.9 };
const RAIL = { w: 0.84, t: 0.46, r: 3.4 };
const TURN = { top: 4.3, low: LOW_COMB + 1.15 };

/** the outside of the handrail, from the lower inlet over the top to the upper one */
const OUTSIDE: Plane[] = (() => {
  const half = (y: number, z: number, from: number, to: number) =>
    Array.from({ length: 25 }, (_, i): Plane => {
      const a = mix(from, to, i / 24);
      return [y + RAIL.r * Math.cos(a), z + RAIL.r * Math.sin(a)];
    });
  return [
    ...half(TURN.low, RAIL_H - RAIL.r, -Math.PI / 2, Math.PI / 2),
    ...along(TURN.top, TURN.low).reverse().slice(1, -1).map((y): Plane => [y, line(y) + RAIL_H]),
    ...half(TURN.top, RISE + RAIL_H - RAIL.r, Math.PI / 2, (Math.PI * 3) / 2),
  ];
})();
const NORMALS = OUTSIDE.map((_, i): Plane => {
  const [ay, az] = OUTSIDE[Math.max(0, i - 1)]!;
  const [by, bz] = OUTSIDE[Math.min(OUTSIDE.length - 1, i + 1)]!;
  const length = Math.hypot(by - ay, bz - az);
  return [(bz - az) / length, -(by - ay) / length];
});
const INSIDE = OUTSIDE.map(([y, z], i): Plane => [y - NORMALS[i]![0] * RAIL.t, z - NORMALS[i]![1] * RAIL.t]);

/** the parts of a swept ribbon that face the reader */
const swept = (curve: Plane[], side: 1 | -1, x0: number, x1: number) => {
  const runs: Plane[][] = [];
  let run: Plane[] = [];
  curve.forEach((point, i) => {
    const [ny, nz] = NORMALS[i]!;
    if (side * (ny * 0.612 + nz * 0.5) > 0) run.push(point);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  });
  if (run.length) runs.push(run);
  return runs
    .filter((one) => one.length > 1)
    .map((one) => shape([...one.map(([y, z]): Point3 => [x0, y, z]), ...one.slice().reverse().map(([y, z]): Point3 => [x1, y, z])]))
    .join("");
};
const railOf = (x: number) => {
  const [x0, x1] = [x - RAIL.w / 2, x + RAIL.w / 2];
  const flat = (points: Plane[], at: number) => points.map(([y, z]): Point3 => [at, y, z]);
  return {
    inner: swept(INSIDE, -1, x0, x1),
    outer: swept(OUTSIDE, 1, x0, x1),
    side: shape([...flat(OUTSIDE, x1), ...flat(INSIDE, x1).reverse()]),
    edge: shape(flat(OUTSIDE, x1), false),
    channel: shape(flat(INSIDE.slice(4, -4), x), false),
    hit: shape(flat(OUTSIDE.slice(20, -20), x), false),
    glass: shape([...flat(INSIDE, x), ...along(TURN.top, TURN.low).map((y): Point3 => [x, y, line(y) + DECK])]),
  };
};
const FAR_X = 1;
const NEAR_X = W - 1;
const FAR = railOf(FAR_X);
const NEAR = railOf(NEAR_X);

/* the glass meets edge to edge, square to the slope where there is one, and the
   cladding under it breaks at the same places */
const JOINTS = [Q1 + 1, Y2 + 5.1, Y3 + 0.2, Y4 + 1.6];
const lean = (y: number) => (y > Y2 && y < Y3 + 1 ? SIN / COS : y > Q1 && y < Y4 ? 0.2 : 0);
const joint = (x: number, y: number) => {
  let [ty, tz] = [y, line(y) + DECK];
  // up the glass until it meets the rail
  while (tz < line(ty) + RAIL_H - RAIL.t) [ty, tz] = [ty + lean(y) * 0.05, tz + 0.05];
  return [[x, y, line(y) + DECK], [x, ty, tz]] as [Point3, Point3];
};
const PANELS = [...JOINTS, 0].map((_, i) => {
  const near = i < JOINTS.length ? joint(NEAR_X, JOINTS[i]!) : ([[NEAR_X, END + 2, 0], [NEAR_X, END + 2, 12]] as [Point3, Point3]);
  const far = i ? joint(NEAR_X, JOINTS[i - 1]!) : ([[NEAR_X, -2, RISE], [NEAR_X, -2, RISE + 12]] as [Point3, Point3]);
  // long past both ends: the glass itself does the trimming
  const reach = ([[x, y0, z0], [, y1, z1]]: [Point3, Point3]): [Point3, Point3] => [[x, y0 - (y1 - y0) * 0.6, z0 - (z1 - z0) * 0.6], [x, y1 + (y1 - y0) * 0.6, z1 + (z1 - z0) * 0.6]];
  const [a, b] = reach(far);
  const [c, d] = reach(near);
  const y = i === 0 ? 4.6 : i === JOINTS.length ? Y4 + 4.4 : (JOINTS[i - 1]! + JOINTS[i]!) / 2 + 1;
  const streak = (from: number, wide: number) =>
    shape([[NEAR_X, y + from, line(y) - 3], [NEAR_X, y + from + wide, line(y) - 3], [NEAR_X, y + from + wide - 4.6, line(y) + 12], [NEAR_X, y + from - 4.6, line(y) + 12]]);
  return { clip: shape([a, b, d, c]), streaks: streak(0.4, 1.5) + streak(2.3, 0.45) };
});

/* ——— the body ——— */
const under = (y: number) => Math.max(GROUND, line(y) - TRUSS);
const LIFT_OFF = (() => {
  let y = Y4;
  while (line(y) - TRUSS < GROUND) y -= 0.02;
  return y;
})();
const SIDE = (() => {
  const ys = along(0, END);
  const low = [...along(0, LIFT_OFF), END];
  return shape([...ys.map((y): Point3 => [W, y, line(y)]), ...low.reverse().map((y): Point3 => [W, y, under(y)])]);
})();
const deckEnd = (x: number) => shape([[x, SKIRT.to, 0], [x + 2, SKIRT.to, 0], [x + 2, SKIRT.to, DECK], [x, SKIRT.to, DECK]]);
const FOOTING = shape([[W, LIFT_OFF, GROUND], [W, END, GROUND], [W, END, GROUND + 0.28], [W, LIFT_OFF - 0.48, GROUND + 0.28]]);

/** a break in the cladding, carried on down from the glass */
const seam = (y: number, below = false): Point3[] => {
  let [ty, tz] = [y, line(y) + DECK - 0.42];
  const step = () => void ([ty, tz] = [ty - lean(y) * 0.05, tz - 0.05]);
  // the line drawing has an edge under the deck, and the break starts at that
  while (below && tz > line(ty) - 0.1) step();
  const from: Point3 = [W, ty, tz];
  while (tz > under(ty)) step();
  return [from, [W, ty, tz]];
};

/* ——— the steps ——— */
const CLEAT = 0.3;
const CLEATS = Array.from({ length: Math.round((OUT - IN) / CLEAT) - 1 }, (_, i) => (i + 1) * ((OUT - IN) / Math.round((OUT - IN) / CLEAT)));
const cleats = (from: number, to: number) => CLEATS.map((x) => `M${x.toFixed(3)} ${from}V${to}`).join("");
/* a few of them in lines */
const FEW = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (i * (OUT - IN)) / 10);
const TREAD = cleats(0, PITCH);
const RISER_H = PITCH * SIN;
const RISER = cleats(0, RISER_H);
const YELLOW = "#f0bd22";
/** front edges at rest: the first is under the upper comb, the last ends under the lower */
const FIRST = TOP_COMB - 0.9;
const COUNT = 9;
const TEETH = CLEATS.map((x) => `M${x.toFixed(3)} 0v0.34`).join("");

/* ——— the cartons: 840 x 330 x 810 mm, one to a step, every other step ——— */
const BOX = { x: 2.75, w: 8.4, d: 3.3, h: 8.1 };
const SLOTS: Record<number, number[]> = { 0: [], 1: [4], 2: [5, 3], 3: [6, 4, 2] };
const TRAIN = 6;

const matrix = (o: Flat, u: Flat, v: Flat) =>
  `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]].map((n) => n.toFixed(3)).join(" ")})`;
/** the three faces of a carton rocked by `turn` on whichever lower edge it is standing on */
const rocked = (turn: number) => {
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  const foot = turn > 0 ? BOX.x + BOX.w : BOX.x;
  const at = (x: number, y: number, z: number) => iso([foot + (x - foot) * c + z * s, y, z * c - (x - foot) * s], VIEW);
  const { x, w, d, h } = BOX;
  return {
    top: matrix(at(x, -d, h), at(x + 1, -d, h), at(x, 1 - d, h)),
    left: matrix(at(x, 0, h), at(x + 1, 0, h), at(x, 0, h - 1)),
    right: matrix(at(x + w, 0, h), at(x + w, -1, h), at(x + w, 0, h - 1)),
  };
};

const HOLD = 3.3;
const RUN = 4.9;
const DURATION = HOLD + RUN + 0.3;
/* a loaded motor: a second to get to speed, the same to stop */
const RAMP = 0.2;
const drive = (t: number) => {
  const top = 1 / (1 - RAMP);
  if (t < RAMP) return (top * t * t) / (2 * RAMP);
  if (t > 1 - RAMP) return 1 - (top * (1 - t) ** 2) / (2 * RAMP);
  return top * (t - RAMP / 2);
};
const share = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

/* marks printed on the handrail, which is how you see that it runs */
const MARK = (TRAIN * PITCH) / 4;
const MARKS = 7;

function Step({ tread, riser }: { tread: React.Ref<SVGGElement>; riser: React.Ref<SVGGElement> }) {
  const w = OUT - IN;
  if (useOutline())
    return (
      <g ref={tread} data-paint="steel">
        <OnFace face="left" at={[IN, 0, 0]}>
          <g ref={riser}>
            <rect width={w} height={RISER_H} fill="var(--left)" />
          </g>
        </OnFace>
        <OnFace face="top" at={[IN, -PITCH, 0]}>
          <rect width={w} height={PITCH} fill="var(--top)" />
          <path d={FEW.map((x) => `M${x} 0V${PITCH}`).join("")} fill="none" />
        </OnFace>
      </g>
    );
  return (
    <g ref={tread} data-paint="steel">
      <OnFace face="left" at={[IN, 0, 0]}>
        <g ref={riser}>
          <rect width={w} height={RISER_H} fill="color-mix(in oklab, var(--left) 62%, var(--right))" />
          <path d={RISER} stroke="var(--seam)" strokeWidth={0.1} opacity={0.62} />
          <rect y={RISER_H - 0.3} width={w} height={0.3} fill="#000" opacity={0.16} />
        </g>
      </OnFace>
      <OnFace face="top" at={[IN, -PITCH, 0]}>
        <rect width={w} height={PITCH} fill="var(--top)" />
        <path d={`M0 0H0.5V${PITCH - 0.42}H${w - 0.5}V0H${w}V${PITCH}H0Z`} fill={YELLOW} />
        <path d={TREAD} stroke="var(--seam)" strokeWidth={0.09} opacity={0.6} />
        <path d={`M0 ${PITCH - 0.03}H${w}`} stroke="#fff" strokeWidth={0.06} opacity={0.55} />
        <path d={`M0 0.03H${w}`} stroke="#000" strokeWidth={0.08} opacity={0.5} />
      </OnFace>
    </g>
  );
}

/** A floor plate with its comb, inside a top face. The comb is at y = 0 and the plate runs away from it. */
function Landing({ y, z, deep, turned }: { y: number; z: number; deep: number; turned?: boolean }) {
  const w = OUT - IN;
  if (useOutline())
    return (
      <OnFace face="top" at={[IN, y, z]} data-paint="steel">
        <g transform={turned ? "scale(1 -1)" : undefined}>
          <rect width={w} height={deep - 0.4} fill="var(--top)" />
          <path d={`M0 1.15H${w}${Array.from({ length: Math.floor((deep - 2) / 0.8) }, (_, i) => `M0.6 ${(2 + i * 0.8).toFixed(2)}H${w - 0.6}`).join("")}`} fill="none" />
        </g>
      </OnFace>
    );
  return (
    <OnFace face="top" at={[IN, y, z]} data-paint="steel">
      <g transform={turned ? "scale(1 -1)" : undefined}>
        <path d={TEETH} transform="translate(0 -0.3)" stroke="var(--rim)" strokeWidth={0.15} />
        <rect width={w} height={deep} fill="color-mix(in oklab, var(--top) 60%, var(--left))" />
        <rect width={w} height={1.15} fill="var(--top)" />
        <path d={TEETH} transform="translate(0 0.02)" stroke="var(--seam)" strokeWidth={0.07} opacity={0.6} />
        <path d={`M0 1.15H${w}`} stroke="var(--seam)" strokeWidth={0.07} />
        <path d={`M0 1.22H${w}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.8} />
        {[0.6, w / 2 - 0.5, w / 2 + 0.5, w - 0.6].map((x, i) => (
          <Screw key={x} x={x} y={0.76} r={0.11} turn={i * 31} />
        ))}
        {/* ribs, for grip */}
        <path
          d={Array.from({ length: Math.floor((deep - 2) / 0.32) }, (_, i) => `M0.6 ${(1.75 + i * 0.32).toFixed(2)}H${w - 0.6}`).join("")}
          stroke="var(--seam)"
          strokeWidth={0.055}
          opacity={0.4}
        />
      </g>
    </OnFace>
  );
}

function Rail({ of }: { of: ReturnType<typeof railOf> }) {
  return (
    <g data-paint="rubber">
      <path d={of.channel} data-shade="" data-paint="steel" fill="none" stroke="var(--left)" strokeWidth={2} />
      <path d={of.inner} fill="#0e0e0f" />
      <path d={of.outer} fill="var(--top)" />
      <path d={of.side} fill="var(--right)" />
      <path d={of.edge} data-shade="" fill="none" stroke="#6b6b70" strokeWidth={0.8} opacity={0.8} />
    </g>
  );
}

/** The brush-lined mouth the handrail goes in by. */
function Inlet({ x, y, z }: { x: number; y: number; z: number }) {
  return <Block x={x - 0.72} y={y} w={1.44} d={1.7} r={0.3} z={z + DECK} h={1.75} bevel={0.14} paint="black" seat />;
}

function Carton({ name, faces }: { name: string; faces: (el: SVGGElement | null, face: "top" | "left" | "right") => void }) {
  const { w, d, h } = BOX;
  const outline = useOutline();
  const rest = rocked(0);
  return (
    <g data-paint="cardboard">
      <g ref={(el) => faces(el, "right")} transform={rest.right}>
        <rect width={d} height={h} fill="var(--right)" />
        <path data-shade="" d={`M0.05 0.2H${d - 0.05}M0.05 ${h - 0.2}H${d - 0.05}`} stroke="var(--seam)" strokeWidth={0.05} opacity={0.4} />
        <rect x={d / 2 - 0.4} width={0.8} height={1.5} fill="color-mix(in oklab, var(--right) 55%, var(--rim))" />
      </g>
      <g ref={(el) => faces(el, "top")} transform={rest.top}>
        <rect width={w} height={d} fill="var(--top)" />
        <rect y={d / 2 - 0.4} width={w} height={0.8} fill="var(--rim)" opacity={outline ? 1 : 0.75} />
        <path data-shade="" d={`M0 ${d / 2}H${w}`} stroke="var(--seam)" strokeWidth={0.06} opacity={0.4} />
      </g>
      <g ref={(el) => faces(el, "left")} transform={rest.left}>
        <rect width={w} height={h} fill="var(--left)" />
        <path data-shade="" d={`M0.05 0.2H${w - 0.05}M0.05 ${h - 0.2}H${w - 0.05}`} stroke="var(--seam)" strokeWidth={0.05} opacity={0.32} />
        <path data-shade="" d={`M0 0H${w}`} stroke="var(--rim)" strokeWidth={0.1} />
        <path data-shade="" d={`M${w} 0V${h}`} stroke="var(--rim)" strokeWidth={0.07} opacity={0.6} />
        <Words x={0.6} y={1.68} width={6.4} size={2.15} weight={800} stretch={88}>
          {name}
        </Words>
        {/* this way up */}
        <path
          d="M0 1.5H1.3M0.32 1.2V0.2M0.98 1.2V0.2M0.06 0.5L0.32 0.16L0.58 0.5M0.72 0.5L0.98 0.16L1.24 0.5"
          transform="translate(0.7 4.15)"
          fill="none"
          stroke="var(--print)"
          strokeWidth={0.14}
          opacity={outline ? 1 : 0.82}
        />
      </g>
    </g>
  );
}

function Ground() {
  const view = useView();
  const plan = (x: number, y: number, w: number, d: number) => extrude(ringOf({ x, y, w, d, r: 0.4 }), GROUND, 0, view).top;
  return (
    <>
      <path className="figure-shadow" d={plan(0.5, 1, W - 1, END - 1)} transform="translate(-4 8)" />
      <path className="figure-shadow" data-close="" d={plan(0, LIFT_OFF, W, END - LIFT_OFF)} transform="translate(0 3)" />
      <path className="figure-shadow" data-close="" d={plan(1.6, 1.4, W - 3.2, 2.4)} transform="translate(0 2)" />
    </>
  );
}

export function TheEscalator({ steps = STEPS, sign = "Level 2", accent = "#cf3a2e", playing = true, outline = false, ...rest }: TheEscalatorProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const treads = React.useRef<(SVGGElement | null)[]>([]);
  const risers = React.useRef<(SVGGElement | null)[]>([]);
  const boxes = React.useRef<(SVGGElement | null)[]>([]);
  const faces = React.useRef<Record<string, SVGGElement | null>>({});
  const marks = React.useRef<(SVGGElement | null)[]>([]);
  const streaks = React.useRef<(SVGGElement | null)[]>([]);
  const button = React.useRef<SVGGElement>(null);
  const stem = React.useRef<SVGPathElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  const id = React.useId();
  const parts = useParts();

  const names = steps.slice(0, 3);
  const slots = SLOTS[names.length]!;

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: 0,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const travel = TRAIN * during(now, HOLD, RUN, drive);
      // a hand on the rail takes up the slack in the drive, and everything on it inches along
      const slack = 0.12 * parts.at("rail");
      const moved = travel + slack;
      const part = moved - Math.floor(moved);
      for (let i = 0; i < COUNT; i++) {
        const [y, z] = track(FIRST + (i - part + 1) * PITCH);
        place(treads.current[i], VIEW, [0, y, z - 0.1]);
        const low = track(FIRST + (i - part + 2) * PITCH)[1];
        risers.current[i]?.setAttribute("transform", `scale(1 ${Math.max(0.001, (z - low) / RISER_H).toFixed(3)})`);
      }

      for (let k = 0; k < names.length * 2; k++) {
        const i = k % names.length;
        const box = boxes.current[k];
        if (!box) continue;
        const q = FIRST + (slots[i]! + (k >= names.length ? TRAIN : 0) - travel) * PITCH;
        // set down on the level steps at the foot, picked up again at the comb
        const [into, away] = [share(q, FIRST + 8 * PITCH, 33.2), share(q, 7.4, 5.5)];
        const seen = Math.min(share(into, 0, 0.16), 1 - share(away, 0.1, 1));
        box.style.display = seen > 0 ? "" : "none";
        fade(box, seen, outline);
        const [y, z] = track(q - slack * PITCH);
        place(box, VIEW, [0, outline ? y : y - 0.1, z - 0.1 + 1.5 * (1 - into) ** 2 + 0.6 * away ** 2]);
        const at = rocked(parts.at(`box-${i}`) * 0.06);
        for (const face of ["top", "left", "right"] as const) faces.current[`${k}${face}`]?.setAttribute("transform", at[face]);
      }

      for (let i = 0; i < MARKS; i++) {
        const turn = (moved * PITCH) / MARK;
        const q = 4 + (i + 1 - (turn - Math.floor(turn))) * MARK;
        const mark = marks.current[i];
        if (!mark) continue;
        const [y, z] = track(q);
        place(mark, VIEW, [0, y, z]);
        mark.style.opacity = String(0.85 * Math.min(share(q, 4, 5), share(q, 38.2, 37.2)));
      }
      PANELS.forEach((_, i) => {
        const on = parts.at(`glass-${i}`);
        const streak = streaks.current[i];
        if (!streak) return;
        place(streak, VIEW, [0, -2.6 * on, 0]);
        streak.style.opacity = String(0.55 + 0.45 * Math.min(1, Math.max(0, on)));
      });

      const push = Math.max(parts.at("button"), during(now, HOLD - 0.14, 0.1, ease.out) - during(now, HOLD + 0.06, 0.24, ease.out));
      const out = 0.55 - 0.36 * push;
      button.current?.setAttribute("transform", `translate(${out} ${out * 0.8165})`);
      stem.current?.setAttribute("d", `M0 0L${out} ${out * 0.8165}`);
      if (lamp.current) lamp.current.style.opacity = String(during(now, HOLD, 0.12, ease.out) - during(now, HOLD + RUN, 0.12, ease.out));
    },
  });
  // one that is already running carries on
  const again = () => {
    if (clock.current < HOLD || clock.current > HOLD + RUN) jump(HOLD);
  };

  const spoken = names.filter(Boolean).join(", then ");
  const label = `An escalator${spoken ? ` carrying cartons up: ${spoken}` : ""}${sign ? `. The sign at the top says ${sign}` : ""}.`;
  const order = [...names.keys()].reverse();

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={label}>
      <defs>
        <clipPath id={`${id}g`}>
          <path d={NEAR.glass} />
        </clipPath>
        {PANELS.map((panel, i) => (
          <clipPath key={i} id={`${id}p${i}`} clipPath={`url(#${id}g)`}>
            <path d={panel.clip} />
          </clipPath>
        ))}
      </defs>
      <Ground />

      {/* the pier the top end rests on */}
      <Block x={1.6} y={1.4} w={W - 3.2} d={2.4} r={0.1} z={GROUND} h={RISE - TRUSS - GROUND + 1} bevel={0} paint="grey" />

      {/* the far side */}
      <g data-paint="steel">
        <path d={shape([[0, 0, RISE], [W, 0, RISE], [W, TOP_COMB, RISE], [0, TOP_COMB, RISE]])} fill="var(--left)" />
        <path d={strip(0, IN, SKIRT.from, SKIRT.to, DECK)} fill="var(--top)" />
        <path d={band(IN, TOP_COMB, SKIRT.to, DECK, -2.6)} fill="var(--right)" />
        <path d={follow(IN, TOP_COMB, SKIRT.to, DECK - 0.05)} data-shade="" fill="none" stroke="var(--rim)" strokeWidth={0.9} />
      </g>
      <path data-shade="" d={FAR.glass} fill="#a9c3c4" opacity={0.16} />
      <Inlet x={FAR_X} y={TURN.low - 1.7} z={0} />
      <Rail of={FAR} />
      <Inlet x={FAR_X} y={TURN.top} z={RISE} />

      {Array.from({ length: COUNT }, (_, n) => COUNT - 1 - n).map((i) => (
        <Step key={i} tread={(el) => void (treads.current[i] = el)} riser={(el) => void (risers.current[i] = el)} />
      ))}
      <Landing y={TOP_COMB} z={RISE} deep={TOP_COMB} turned />
      <path data-paint="steel" d={shape([[OUT, 0, RISE], [W, 0, RISE], [W, SKIRT.from, RISE], [OUT, SKIRT.from, RISE]])} fill="var(--left)" />
      <path data-paint="steel" d={shape([[IN, LOW_COMB + 1, 0], [W, LOW_COMB + 1, 0], [W, END, 0], [0, END, 0], [0, SKIRT.to, 0], [IN, SKIRT.to, 0]])} fill="var(--top)" />
      <Landing y={LOW_COMB} z={0} deep={END - LOW_COMB - 0.3} />
      <path data-paint="steel" d={deckEnd(0)} fill="var(--left)" />

      {sign ? (
        <>
          {[SIGN.x + 0.9, SIGN.x + SIGN.w - 0.9].map((x) => (
            <React.Fragment key={x}>
              {outline ? null : <Cylinder x={x} y={0.65} radius={0.42} z={RISE} h={0.14} bevel={0} paint="steel" />}
              <Cylinder x={x} y={0.65} radius={0.17} z={RISE + 0.14} h={SIGN.z - RISE} bevel={0} paint="steel" />
            </React.Fragment>
          ))}
          <Upright x={SIGN.x} z={SIGN.z} w={SIGN.w} h={SIGN.h} r={0.22} back={0.4} front={0.9} bevel={0.05} paint="charcoal" />
          <OnFace face="left" at={[SIGN.x, 0.9, SIGN.z + SIGN.h]} data-paint="charcoal">
            <path d="M0.7 1.95L1.95 0.75M1.02 0.72H1.98V1.68" fill="none" stroke="var(--print)" strokeWidth={0.24} />
            <Words x={2.6} y={SIGN.h / 2} width={SIGN.w - 3.2} size={1.65} weight={650} stretch={100}>
              {sign}
            </Words>
          </OnFace>
        </>
      ) : null}

      {/* the last load up is furthest away */}
      {[...order, ...order.map((i) => i + names.length)].map((k) => (
        <g key={k} ref={(el) => void (boxes.current[k] = el)} data-hot="hover" onPointerEnter={() => parts.kick(`box-${k % names.length}`, 13, [150, 5])}>
          <Carton name={names[k % names.length]!} faces={(el, face) => void (faces.current[`${k}${face}`] = el)} />
        </g>
      ))}

      {/* the near side: cladding, deck, newels */}
      <g data-paint="white">
        <path d={SIDE} fill="var(--right)" />
        <path d={band(W, SKIRT.from, SKIRT.to, DECK, -0.1)} fill="var(--right)" />
        {JOINTS.map((y) => (
          <path key={y} className="figure-seam" d={shape(seam(y, outline), false)} fill="none" />
        ))}
        <path d={shape([[0, END, GROUND], [W, END, GROUND], [W, END, 0], [0, END, 0]])} fill="var(--left)" />
        <path data-shade="" d={FOOTING} fill="#1b1c1e" />
        <path d={shape([[0, END, GROUND], [W, END, GROUND], [W, END, GROUND + 0.28], [0, END, GROUND + 0.28]])} fill="#26272a" data-shade="" />
      </g>
      <g data-paint="steel">
        <path d={shape([[0, END, 0], [W, END, 0], [W, END, -0.3], [0, END, -0.3]])} fill="var(--left)" data-shade="" />
        <path data-shade="" d={band(W, SKIRT.to, END, 0, -0.3)} fill="var(--right)" />
        <path data-shade="" d={band(W, 0, SKIRT.from, 0, -0.3)} fill="var(--right)" />
        <path d={strip(OUT, W, SKIRT.from, SKIRT.to, DECK)} fill="var(--top)" />
        <path d={deckEnd(OUT)} fill="var(--left)" />
        <path data-shade="" d={band(W, SKIRT.from, SKIRT.to, DECK, DECK - 0.42)} fill="var(--right)" />
        <path data-shade="" d={follow(W, SKIRT.from, SKIRT.to, DECK)} fill="none" stroke="var(--rim)" strokeWidth={0.9} />
      </g>

      <path data-shade="" d={NEAR.glass} fill="#a9c3c4" opacity={0.14} />
      {PANELS.map((panel, i) => (
        <g key={i} clipPath={`url(#${id}p${i})`} {...parts.hover(`glass-${i}`, FEEL.heavy)}>
          <path d={NEAR.glass} fill="transparent" />
          <g ref={(el) => void (streaks.current[i] = el)}>
            <path data-shade="" d={panel.streaks} fill="#ffffff" opacity={0.22} />
          </g>
        </g>
      ))}
      {JOINTS.map((y) => (
        <g key={y} data-shade="" fill="none" style={{ pointerEvents: "none" }}>
          <path d={shape(joint(NEAR_X, y), false)} stroke="#5f7678" strokeWidth={1.3} opacity={0.75} />
          <path d={shape(joint(NEAR_X, y), false)} stroke="#ffffff" strokeWidth={0.7} opacity={0.7} transform="translate(1 0)" />
        </g>
      ))}
      <Inlet x={NEAR_X} y={TURN.low - 1.7} z={0} />
      <g {...parts.hover("rail", FEEL.heavy)}>
        <Rail of={NEAR} />
        {Array.from({ length: MARKS }, (_, i) => (
          <g key={i} ref={(el) => void (marks.current[i] = el)}>
            <OnFace face="top" at={[NEAR_X, 0, RAIL_H]}>
              <circle r={0.14} fill="#d8d8d6" />
            </OnFace>
          </g>
        ))}
        <path d={NEAR.hit} fill="none" stroke="transparent" strokeWidth={14} />
      </g>
      <Inlet x={NEAR_X} y={TURN.top} z={RISE} />

      {/* the start button, and the lamp that says it is running */}
      <OnFace face="right" at={[W, SKIRT.to - 0.6, 0.3]} data-paint="charcoal">
        <rect width={3.9} height={1.56} rx={0.2} fill="var(--right)" />
        <rect data-shade="" width={3.9} height={1.56} rx={0.2} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
        <Lamp x={2.95} y={0.78} r={0.21} color="#3ecf6e" ref={lamp} />
        <g {...parts.press("button")} onClick={again} data-paint="accent">
          <circle cx={1.15} cy={0.78} r={1.3} fill="transparent" />
          <g transform="translate(1.15 0.78)">
            <circle r={0.7} data-paint="steel" fill="var(--left)" />
            <circle data-shade="" r={0.6} fill="#111" />
            <path ref={stem} data-shade="" stroke="var(--right)" strokeWidth={1.08} strokeLinecap="round" />
            <g ref={button}>
              <circle r={0.54} fill="var(--left)" />
              <circle data-shade="" r={0.49} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
            </g>
          </g>
        </g>
      </OnFace>
    </Figure>
  );
}
