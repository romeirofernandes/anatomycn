"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  during,
  ease,
  faceMatrix,
  fade,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  type Paint,
  place,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, translateAlong, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type HeadsetProps = FigureBaseProps & {
  /** what the caller says */
  caller?: string;
  /** what they hear back, set over one or two lines */
  answer?: string;
  /** how the call ends */
  status?: string;
  /** on the disc in the ear cup */
  brand?: string;
};

/*
  A wireless office headset of the over-ear kind, 174 mm wide with 78 mm cups and
  a 140 mm boom, hung on a charging stand 188 x 154 mm that has a 136 x 59 mm
  display. The wearer would look down and to the left. One unit is 10 mm.
*/
const MID = 9.6;
const CUP = { z: 7.8, r: 3.9 };
const FORK = { x: 7.15, lo: 4.12, hi: 4.56, half: 0.36 };
const ARCH = { a: FORK.x, b: 6.7, z: CUP.z + 5.5 };
const BASE = { x: 0.2, y: -4.4, w: 18.8, d: 15.2, r: 1.1, z: 0.2, h: 1.3 };
const DECK = BASE.z + BASE.h;
const DESK = { x0: 0.75, x1: 18.45, front: 10.25, back: 4.55, lip: 0.75, slope: 6.9, tilt: 40 };
const GLASS = { x: 0.5, y: 0.5, w: 13.5, h: 5.9, r: 0.35 };
const KEY = { x: 15.85, y: 3.45, r: 1.12, travel: 0.2 };
const BOOM = { x: MID - 8.75, up: 62, down: -1 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const EYE: Point3 = [Math.sqrt(0.375), Math.sqrt(0.375), 0.5];
const add = (a: Point3, b: Point3, by = 1): Point3 => [a[0] + b[0] * by, a[1] + b[1] * by, a[2] + b[2] * by];
const cross = (a: Point3, b: Point3): Point3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** the boom at an angle over the horizon: a slight droop, and a tip that turns in to the mouth */
const SPINE: Point3[] = [[0, 0, 0], [0, 5.6, 0.25], [0.1, 10.2, 0.2], [0.9, 12.9, -0.4]];
const FOAM: [Point3, Point3] = [[0.84, 12.75, -0.35], [1.4, 13.9, -0.75]];
const boomAt = ([x, along, up]: Point3, degrees: number): Point3 => {
  const [c, s] = [Math.cos(radians(degrees)), Math.sin(radians(degrees))];
  return [BOOM.x + x, along * c - up * s, CUP.z + along * s + up * c];
};

const VIEW = viewOf(
  [
    ...cornersOf(BASE.x + 0.4, BASE.y + 0.4, 0, BASE.w - 0.8, BASE.d - 0.8, DECK),
    [MID - 1, -1.5, ARCH.z + ARCH.b + 0.3],
    ...[BOOM.up + 3, BOOM.down - 5].map((turn) => boomAt([1.7, 14.4, -0.9], turn)),
  ],
  26,
);
const at = (point: Point3) => iso(point, VIEW);
const trace = (points: Point3[], closed = false) => pathOf(points.map(at), closed);
/** screen units to one world unit straight across */
const PX = (at([1, -1, 0])[0] - at([0, 0, 0])[0]) / Math.SQRT2;

function hullOf(points: Flat[]) {
  const all = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (from: Flat[]) => {
    const line: Flat[] = [];
    for (const p of from) {
      while (line.length > 1) {
        const [a, b] = [line.at(-2)!, line.at(-1)!];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        line.pop();
      }
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return pathOf([...half(all), ...half(all.reverse())], true);
}

const toneOf = ([nx, ny, nz]: Point3) => {
  const [up, left, right] = [Math.max(0, nz) ** 2, Math.max(0, ny) ** 2, Math.max(0, nx) ** 2];
  const dark = Math.max(0, -nz) ** 2 + Math.max(0, -ny) ** 2 * 0.6 + Math.max(0, -nx) ** 2 * 0.3;
  const share = (value: number, of: number) => Math.round((value / (of || 1)) * 1000) / 10;
  const flat = `color-mix(in oklab, var(--left) ${share(left, left + right)}%, var(--right))`;
  const lit = `color-mix(in oklab, var(--top) ${share(up, up + left + right)}%, ${flat})`;
  return `color-mix(in oklab, ${lit} ${share(up + left + right, up + left + right + dark)}%, color-mix(in oklab, var(--right) 78%, var(--seam)))`;
};

/* ————— round parts, on an axis of their own ————— */

type Lathe = { center: Point3; axis: Point3 };
const skin = ({ center, axis }: Lathe, s: number, r: number, angle: number): Point3 => {
  const side: Point3 = Math.abs(axis[0]) > 0.5 ? [0, -1, 0] : [1, 0, 0];
  return add(add(add(center, axis, s), side, Math.cos(angle) * r), cross(side, axis), Math.sin(angle) * r);
};
const ringAt = (on: Lathe, s: number, r: number, steps = 48) => Array.from({ length: steps }, (_, i) => at(skin(on, s, r, (i / steps) * Math.PI * 2)));

/** the light across a round part, whose skin leans `tilt` toward its near end */
function lightOf(on: Lathe, r: number, tilt: number) {
  const o = at(on.center);
  const a = at(add(on.center, on.axis));
  const length = Math.hypot(a[0] - o[0], a[1] - o[1]);
  const q: Flat = [-(a[1] - o[1]) / length, (a[0] - o[0]) / length];
  const across = (angle: number) => {
    const p = at(skin(on, 0, r, angle));
    return (p[0] - o[0]) * q[0] + (p[1] - o[1]) * q[1];
  };
  const [c, s] = [across(0), across(Math.PI / 2)];
  const peak = Math.atan2(s, c);
  const reach = Math.hypot(c, s);
  const normal = (angle: number) => skin({ center: [0, 0, 0], axis: on.axis }, 0, 1, angle);
  const way = dot(normal(peak + Math.PI / 2), EYE) > 0 ? 1 : -1;
  const stops = Array.from({ length: 7 }, (_, i) => {
    const turn = (i / 6) * Math.PI;
    const n = normal(peak + way * turn).map((value, k) => value * Math.cos(tilt) + on.axis[k]! * Math.sin(tilt)) as Point3;
    return { at: Math.round((1 - Math.cos(turn)) * 500) / 10, tone: toneOf(n) };
  });
  return { x1: o[0] + q[0] * reach, y1: o[1] + q[1] * reach, x2: o[0] - q[0] * reach, y2: o[1] - q[1] * reach, stops };
}

/**
 * A round part from `from` to `to`, either end rolled over. `roll` is the end
 * the reader sees, `tail` the one turned away.
 */
const Turned = React.memo(function Turned({ on, from, to, r, roll = 0.08, tail = 0, paint, end = true }: { on: Lathe; from: number; to: number; r: number; roll?: number; tail?: number; paint: Paint; end?: boolean }) {
  const id = React.useId();
  const outline = useOutline();
  const { behind, levels } = React.useMemo(() => {
    const count = roll > 0.6 ? 11 : roll > 0.3 ? 8 : roll > 0.15 ? 4 : 3;
    return {
      behind: tail ? [0, 0.25, 0.5, 0.75, 1].flatMap((t) => ringAt(on, from + tail * (1 - Math.sin((t * Math.PI) / 2)), r - tail * (1 - Math.cos((t * Math.PI) / 2)))) : ringAt(on, from, r),
      levels: Array.from({ length: count }, (_, i) => {
        const angle = ((i / (count - 1)) * Math.PI) / 2;
        const radius = r - roll * (1 - Math.cos(angle));
        return { points: ringAt(on, to - roll + roll * Math.sin(angle), radius), light: lightOf(on, radius, angle) };
      }),
    };
  }, [on, from, to, r, roll, tail]);
  const wall = hullOf([...behind, ...levels.flatMap(({ points }) => points)]);
  const face = pathOf(levels.at(-1)!.points, true);
  if (outline)
    return (
      <g data-paint={paint}>
        <path d={wall} />
        {end ? <path d={roll > 0.3 ? face : pathOf(ringAt(on, to, r), true)} /> : null}
      </g>
    );
  return (
    <g data-paint={paint}>
      {levels.map(({ light: { stops, ...line } }, i) => (
        <linearGradient key={i} id={`${id}${i}`} gradientUnits="userSpaceOnUse" {...line}>
          {stops.map((stop, k) => (
            <stop key={k} offset={`${stop.at}%`} style={{ stopColor: stop.tone }} />
          ))}
        </linearGradient>
      ))}
      <path d={wall} fill={`url(#${id}0)`} />
      {levels.slice(1).map((_, i) => (
        <path key={i} d={hullOf(levels.slice(i + 1).flatMap((one) => one.points))} fill={`url(#${id}${i + 1})`} />
      ))}
      <path d={face} style={{ fill: toneOf(on.axis) }} />
    </g>
  );
});

/* ————— swept parts: a rounded strip bent along a line ————— */

type Rail = { p: Point3; n: Point3 }[];
const chunks = (count: number, size: number) => Array.from({ length: Math.ceil(count / size) }, (_, i) => [i * size, Math.min(count, (i + 1) * size)] as const);

/**
 * A strip swept along `rail`. `side` points out of the edge the reader sees, the
 * strip is `half` wide each way along it, and `lo` to `hi` thick along the rail's
 * own normal. Its outer face, inner face and edge are each lit as they turn. A
 * lined band is drawn in two goes, `only` its inner face and then the rest.
 */
const Ribbon = React.memo(function Ribbon({ rail, side, half, lo, hi, bevel = 0.12, paint, only, soft = false }: { rail: Rail; side: Point3; half: number; lo: number; hi: number; bevel?: number; paint: Paint; only?: "inner" | "outer"; soft?: boolean }) {
  const outline = useOutline();
  const art = React.useMemo(() => {
    const spot = (i: number, o: number, w: number) => add(add(rail[i]!.p, rail[i]!.n, o), side, w);
    // round the section: outer face, over the rolled edge, down the side, under to the inner face
    const turn = (part: number): [number, number] => [Math.cos(part), Math.sin(part)];
    const roll = [0, 30, 60, 90].map(radians);
    const upper = roll.map((a) => [hi - bevel + bevel * turn(a)[0], half - bevel + bevel * turn(a)[1]] as Flat);
    const lower = [...roll].reverse().map((a) => [lo + bevel - bevel * turn(a)[0], half - bevel + bevel * turn(a)[1]] as Flat);
    const section: { a: Flat; b: Flat; lean: Flat }[] = [
      { a: [hi, -half], b: upper[0]!, lean: [1, 0] },
      ...[15, 45, 75].map((angle, i) => ({ a: upper[i]!, b: upper[i + 1]!, lean: turn(radians(angle)) as Flat })),
      ...[75, 45, 15].map((angle, i) => ({ a: lower[i]!, b: lower[i + 1]!, lean: [-turn(radians(angle))[0], turn(radians(angle))[1]] as Flat })),
      { a: lower[3]!, b: [lo, -half], lean: [-1, 0] },
    ];
    const strips = section.flatMap(({ a, b, lean }) =>
      // the wide outer face shows its steps soonest, so it gets the most
      chunks(rail.length - 1, lean[0] === 1 ? 1 : 6).flatMap(([from, to]) => {
        const n = [0, 1, 2].map((k) => ((rail[from]!.n[k]! + rail[to]!.n[k]!) / 2) * lean[0] + side[k]! * lean[1]) as Point3;
        if (dot(n, EYE) <= 0) return [];
        const run = Array.from({ length: to - from + 1 }, (_, i) => from + i);
        return [{ d: trace([...run.map((i) => spot(i, ...a)), ...run.reverse().map((i) => spot(i, ...b))], true), tone: toneOf(n), inner: lean[0] < 0 }];
      }),
    );
    const all = rail.map((_, i) => i);
    const band = (o0: number, o1: number) => trace([...all.map((i) => spot(i, o0, half)), ...[...all].reverse().map((i) => spot(i, o1, half))], true);
    // in lines, each face is one shape, cut where it turns out of sight
    const seen = (o: number, sign: number) => {
      const run = all.filter((i) => dot(rail[i]!.n, EYE) * sign > 0);
      return run.length > 1 ? trace([...run.map((i) => spot(i, o, half)), ...[...run].reverse().map((i) => spot(i, o, -half))], true) : "";
    };
    return { strips, edge: band(lo + bevel, hi - bevel), whole: band(lo, hi), outer: seen(hi, 1), inner: seen(lo, -1), rim: trace(all.map((i) => spot(i, hi - bevel * 0.3, half - bevel * 0.3))) };
  }, [rail, side, half, lo, hi, bevel]);
  if (outline)
    return (
      <g data-paint={paint}>
        {art.inner && only !== "outer" ? <path d={art.inner} /> : null}
        {art.outer && only !== "inner" ? <path d={art.outer} /> : null}
        {only === "inner" ? null : <path d={art.whole} />}
      </g>
    );
  return (
    <g data-paint={paint}>
      {art.strips
        .filter(({ inner }) => !only || inner === (only === "inner"))
        .map(({ d, tone }, i) => (
          <path key={i} d={d} strokeWidth={0.6} strokeLinejoin="round" style={{ fill: tone, stroke: tone }} />
        ))}
      {only === "inner" ? null : (
        <>
          <path d={art.edge} strokeWidth={0.4} style={{ fill: toneOf(side), stroke: toneOf(side) }} />
          {soft ? null : <path className="figure-rim" d={art.rim} style={{ opacity: 0.55 }} />}
        </>
      )}
    </g>
  );
});

const TO_LEFT: Point3 = [0, 1, 0];
const TO_RIGHT: Point3 = [1, 0, 0];
const arch = (from: number, to: number, steps: number): Rail =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const angle = radians(mix(from, to, i / steps));
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    // a touch squarer than an ellipse, as a sprung band is
    const [px, pz] = [Math.sign(c) * Math.abs(c) ** 0.9, s ** 0.9];
    const n: Flat = [px ** 1 / ARCH.a, pz / ARCH.b];
    const size = Math.hypot(...n);
    return { p: [MID - ARCH.a * px, 0, ARCH.z + ARCH.b * pz], n: [-n[0] / size, 0, n[1] / size] };
  });
const SHELL = arch(1, 179, 84);
const PAD = arch(15, 165, 48);
const forkOf = (x: number): Rail =>
  Array.from({ length: 33 }, (_, i) => {
    const angle = radians(mix(-4, 184, i / 32));
    return { p: [x, 0, CUP.z], n: [0, Math.cos(angle), Math.sin(angle)] };
  });
const FORKS = [forkOf(MID - FORK.x), forkOf(MID + FORK.x)] as const;

/* ————— the cups ————— */

const HEAD: Lathe = { center: [MID, 0, CUP.z], axis: TO_RIGHT };
const PINS = [-1, 1].map((side): Lathe => ({ center: [MID + side * FORK.x, FORK.hi - 0.06, CUP.z], axis: TO_LEFT }));
const discAt = (s: number, r: number) => pathOf(ringAt(HEAD, s, r, 60), true);
const OPENING = discAt(-4.24, 2.3);
const DRIVER = discAt(-4.95, 2.25);

/** the arm that carries a cup: a fork over it, and the slide it hangs from */
const Fork = React.memo(function Fork({ side }: { side: 0 | 1 }) {
  const outline = useOutline();
  const x = MID + (side ? 1 : -1) * FORK.x;
  return (
    <>
      <Ribbon rail={FORKS[side]} side={TO_RIGHT} half={FORK.half} lo={FORK.lo} hi={FORK.hi} bevel={0.08} paint="steel" only={outline ? "outer" : undefined} />
      <Turned on={PINS[side]!} from={0} to={0.26} r={0.46} roll={0.08} paint="charcoal" />
      <Block x={x - 0.14} y={-0.62} w={0.28} d={1.24} r={0.1} z={CUP.z + FORK.hi} h={1.1} bevel={0} paint="steel" />
      <Block x={x - 0.34} y={-0.85} w={0.68} d={1.7} r={0.2} z={CUP.z + FORK.hi - 0.12} h={0.42} bevel={0.08} paint="steel" />
    </>
  );
});

const FarCup = React.memo(function FarCup() {
  const id = React.useId();
  return (
    <>
      <Turned on={HEAD} from={-6.75} to={-5.9} r={CUP.r} roll={0.12} paint="white" end={false} />
      <Turned on={HEAD} from={-6} to={-4.2} r={3.72} roll={0.95} tail={0.4} paint="charcoal" end={false} />
      <g data-paint="charcoal">
        <clipPath id={id}>
          <path d={OPENING} />
        </clipPath>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#08080a" />
          <stop offset="1" stopColor="#232427" />
        </linearGradient>
        <path d={OPENING} fill={`url(#${id}w)`} />
        <g clipPath={`url(#${id})`} data-shade="">
          <path d={DRIVER} fill="#2b2c30" />
        </g>
      </g>
    </>
  );
});

const DISC = { s: 8.78, r: 1.78 };
const RING = { in: 2.2, out: 2.62 };

function NearCup({ brand, light, bloom }: { brand: string; light: React.Ref<SVGGElement>; bloom: React.Ref<SVGGElement> }) {
  const id = React.useId();
  const outline = useOutline();
  const face = 8.72;
  return (
    <>
      <Turned on={HEAD} from={7.3} to={face} r={CUP.r} roll={0.62} paint="white" />
      <g transform={faceMatrix("right", [MID + face, 0, CUP.z], VIEW)} data-paint="white">
        <g ref={bloom} data-shade="">
          <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={3.3}>
            <stop offset="0.6" style={{ stopColor: "var(--accent)", stopOpacity: 0.5 }} />
            <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
          </radialGradient>
          <circle r={3.28} fill={`url(#${id})`} />
        </g>
        <circle r={RING.out} fill="#1b1c1f" />
        <g ref={light} data-shade="">
          <circle r={RING.out - 0.04} fill="var(--accent)" />
          <circle r={(RING.in + RING.out) / 2} fill="none" stroke="#ffffff" strokeWidth={0.12} opacity={0.5} />
        </g>
        {outline ? null : <circle r={RING.in} fill="var(--right)" />}
        <circle data-shade="" r={RING.in} fill="none" stroke="var(--seam)" strokeWidth={0.05} />
      </g>
      <Turned on={HEAD} from={face} to={DISC.s + 0.1} r={DISC.r} roll={0.08} paint="steel" end={!outline} />
      <g transform={faceMatrix("right", [MID + DISC.s + 0.1, 0, CUP.z], VIEW)} data-paint="steel">
        <Words x={-1.42} width={2.84} size={1.08} weight={740} stretch={108} align="middle">
          {brand}
        </Words>
      </g>
    </>
  );
}

/** A cup tips about the two pins it hangs on. Small angles only: its depth goes along for the ride. */
function tip(side: -1 | 1, degrees: number) {
  if (Math.abs(degrees) < 0.01) return "translate(0 0)";
  const pivot: Point3 = [MID + side * FORK.x, 0, CUP.z];
  const o = at(pivot);
  const to = (by: Point3): Flat => {
    const p = at(add(pivot, by));
    return [p[0] - o[0], p[1] - o[1]];
  };
  const [y, z] = [to([0, 1, 0]), to([0, 0, 1])];
  const lean = to([Math.sin(radians(degrees)), 0, Math.cos(radians(degrees))]);
  // z has no sideways part on screen, so this solves by hand
  const [c, d] = [lean[0] / z[1], lean[1] / z[1]];
  const [a, b] = [(y[0] - c * y[1]) / y[0], (y[1] - d * y[1]) / y[0]];
  return `matrix(${[a, b, c, d].map((v) => v.toFixed(5)).join(" ")} ${(o[0] - a * o[0] - c * o[1]).toFixed(2)} ${(o[1] - b * o[0] - d * o[1]).toFixed(2)})`;
}

/* ————— the display: a wedge with its face leaning back ————— */

const TILT = radians(DESK.tilt);
const DOWN: Point3 = [0, Math.cos(TILT), -Math.sin(TILT)];
const OUT: Point3 = [0, Math.sin(TILT), Math.cos(TILT)];
const FOOT: Point3 = [DESK.x0, DESK.front, DECK + DESK.lip];
const HEAD_LEFT = add(FOOT, DOWN, -DESK.slope);
const onSlope = (x: number, y: number, out = 0) => add(add(add(HEAD_LEFT, [1, 0, 0], x), DOWN, y), OUT, out);
const slopeMatrix = (out = 0) => {
  const [o, a, b] = [onSlope(0, 0, out), onSlope(1, 0, out), onSlope(0, 1, out)].map(at) as [Flat, Flat, Flat];
  return `matrix(${[a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], ...o].map((value) => value.toFixed(4)).join(" ")})`;
};

/** the wedge's section, its corners rounded, from the bottom of the front up and over to the back */
const SECTION = (() => {
  const corners: { p: Flat; r: number }[] = [
    { p: [DESK.front, DECK], r: 0 },
    { p: [DESK.front, FOOT[2]], r: 0.3 },
    { p: [HEAD_LEFT[1], HEAD_LEFT[2]], r: 0.3 },
    { p: [DESK.back - 0.25, HEAD_LEFT[2] - 0.1], r: 0.3 },
    { p: [DESK.back - 0.25, DECK], r: 0 },
  ];
  return corners.flatMap(({ p, r }, i): Flat[] => {
    if (!r) return [p];
    const toward = (q: Flat): Flat => {
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const by = Math.min(r, length * 0.45);
      return [p[0] + ((q[0] - p[0]) / length) * by, p[1] + ((q[1] - p[1]) / length) * by];
    };
    const [a, b] = [toward(corners[i - 1]!.p), toward(corners[i + 1]!.p)];
    return Array.from({ length: 7 }, (_, k) => {
      const t = k / 6;
      return [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * p[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * p[1] + t * t * b[1]];
    });
  });
})();
const WEDGE = (() => {
  const cut = (x: number, by = 0): Point3[] => {
    const [cy, cz] = [(DESK.front + DESK.back) / 2 - 0.8, DECK + 1.6];
    return SECTION.map(([y, z]) => [x, y - Math.sign(y - cy) * by * 0.8, z <= DECK + 0.01 ? z : z - Math.max(0, Math.sign(z - cz)) * by * 0.8]);
  };
  const [near, end] = [cut(DESK.x1 - 0.12), cut(DESK.x1, 0.1)];
  const far = cut(DESK.x0);
  const strips = SECTION.slice(1).flatMap(([y1, z1], i) => {
    const [y0, z0] = SECTION[i]!;
    const length = Math.hypot(y1 - y0, z1 - z0);
    const n: Point3 = [0, (z1 - z0) / length, -(y1 - y0) / length];
    if (length < 1e-6 || dot(n, EYE) <= 0) return [];
    return [{ d: trace([far[i]!, near[i]!, near[i + 1]!, far[i + 1]!], true), roll: trace([near[i]!, end[i]!, end[i + 1]!, near[i + 1]!], true), tone: toneOf(n) }];
  });
  return { strips, end: trace(end, true), body: hullOf([...far, ...cut(DESK.x1)].map(at)), side: trace(cut(DESK.x1), true), front: trace([onSlope(0, DESK.slope - 0.02), onSlope(DESK.x1 - DESK.x0, DESK.slope - 0.02)]), rim: trace(near) };
})();

const Wedge = React.memo(function Wedge() {
  const outline = useOutline();
  if (outline)
    return (
      <g data-paint="charcoal">
        <path d={WEDGE.body} />
        <path d={WEDGE.side} />
        <path d={WEDGE.front} fill="none" />
      </g>
    );
  return (
    <g data-paint="charcoal">
      {WEDGE.strips.map(({ d, roll, tone }, i) => (
        <React.Fragment key={i}>
          <path d={d} strokeWidth={0.5} style={{ fill: tone, stroke: tone }} />
          <path d={roll} strokeWidth={0.5} style={{ fill: `color-mix(in oklab, ${tone} 55%, var(--rim))`, stroke: `color-mix(in oklab, ${tone} 55%, var(--rim))` }} />
        </React.Fragment>
      ))}
      <path d={WEDGE.end} fill="var(--right)" />
    </g>
  );
});

/* ————— what is said ————— */

type Voice = { words: number[]; beats: { at: number; length: number; loud: number }[]; length: number };
const noise = (i: number) => {
  const value = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

/** One beat to a syllable, a short gap between words, a breath after a stop. */
function voiceOf(words: string[]): Voice {
  const beats: Voice["beats"] = [];
  const starts: number[] = [];
  let now = 0;
  words.forEach((word, w) => {
    starts.push(now);
    const count = Math.min(5, word.match(/[aeiouy]+/gi)?.length ?? 1);
    for (let i = 0; i < count; i++) {
      const loud = (word.length < 4 ? 0.55 : i === 0 ? 1 : 0.66) * (0.78 + noise(beats.length + w) * 0.24);
      const length = 0.15 + Math.min(0.08, word.length * 0.01);
      beats.push({ at: now, length, loud });
      now += length;
    }
    now += /[.!?]$/.test(word) ? 0.3 : /[,;:]$/.test(word) ? 0.2 : 0.05;
  });
  const last = beats.at(-1);
  const end = last ? last.at + last.length : 0;
  // nobody talks for longer than the loop has room for
  const pace = Math.min(1.15, 2.7 / (end || 1));
  return {
    words: starts.map((one) => one * pace),
    beats: beats.map((one) => ({ at: one.at * pace, length: one.length * pace, loud: one.loud })),
    length: end * pace,
  };
}

/** How loud it is: a syllable opens fast and trails off. */
const levelAt = (voice: Voice, now: number) =>
  voice.beats.reduce((most, { at: from, length, loud }) => {
    const t = (now - from) / length;
    if (t <= 0 || t > 2.2) return most;
    return Math.max(most, loud * (t < 0.3 ? Math.sin((t / 0.3) * (Math.PI / 2)) : Math.exp(-(t - 0.3) * 2.1)));
  }, 0);

const EDGE = 0.7;
const ROOM = GLASS.w - EDGE * 2;
const ROWS = { top: 1.02, big: 2.95, one: 2.95, two: [2.38, 3.64], foot: 5.02 };
const SAID = 1.18;
const ASKED = { size: 0.84, big: 1.18 };

/** Runs `fit` once the letters can be measured, and again when the font arrives. */
function useFit(fit: () => void, on: unknown) {
  const latest = React.useRef(fit);
  React.useLayoutEffect(() => {
    latest.current = fit;
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && latest.current());
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
}

function inTwo(words: string[]) {
  if (words.join(" ").length <= 20) return [words];
  let best = [words];
  let least = Infinity;
  for (let i = 1; i < words.length; i++) {
    const [a, b] = [words.slice(0, i), words.slice(i)];
    // a touch longer above than below reads best
    const longest = Math.max(a.join(" ").length, b.join(" ").length + 0.5);
    if (longest < least) [best, least] = [[a, b], longest];
  }
  return best;
}

const Answer = React.memo(function Answer({ words, hold }: { words: string[]; hold: (i: number, el: SVGTSpanElement | null) => void }) {
  const group = React.useRef<SVGGElement>(null);
  const lines = React.useMemo(() => inTwo(words), [words]);
  useFit(() => {
    const all = [...(group.current?.querySelectorAll("text") ?? [])];
    all.forEach((one) => (one.style.fontSize = "100px"));
    const longest = Math.max(...all.map((one) => one.getComputedTextLength() / 100), 0.01);
    all.forEach((one) => (one.style.fontSize = `${Math.min(SAID, ROOM / longest)}px`));
  }, lines);
  let count = 0;
  return (
    <g ref={group} data-finish="glow" style={{ color: "var(--print)" }}>
      {lines.map((line, row) => (
        <text key={row} x={EDGE} y={lines.length > 1 ? ROWS.two[row] : ROWS.one} dy="0.35em" style={{ fontSize: SAID, fontWeight: 620 }}>
          {line.map((word, i) => {
            const n = count++;
            return (
              <tspan key={i} ref={(el) => hold(n, el)}>
                {i ? ` ${word}` : word}
              </tspan>
            );
          })}
        </text>
      ))}
    </g>
  );
});

/* ————— the loop ————— */

const CLEAR = 0.3;
const RINGS = [0.95, 1.5];
const SWING = { start: 1.85, length: 0.85 };
const ANSWER = SWING.start + 0.62;
const TALK = ANSWER + 0.42;
const HOLD = 3.1;
const BARS = 9;
const METER = { x: EDGE + ROOM - 2.92, step: 0.36, half: 0.5 };
const METER_SHAPE = [0.45, 0.7, 0.9, 0.75, 1, 0.8, 0.92, 0.66, 0.42];

/** a stroke that reads as a round bar: dark edge, body, and the light along its upper left */
const TUBE = [
  { width: 1, tone: "color-mix(in oklab, var(--right) 60%, var(--seam))", by: 0 },
  { width: 0.8, tone: "var(--right)", by: 0.04 },
  { width: 0.56, tone: "var(--left)", by: 0.1 },
  { width: 0.3, tone: "var(--top)", by: 0.17 },
  { width: 0.1, tone: "var(--rim)", by: 0.22 },
];
/* foam has no shine: the same bar in many soft steps */
const FOAM_STEPS = Array.from({ length: 12 }, (_, i) => ({ width: 1 - i * 0.076, by: i * 0.017, lit: i / 11 }));
const SLEEVE = 0.62;
const WIRE = 0.42;
const PUFF = 1.3;

const bend = (points: Point3[]) => {
  const [a, b, c, d] = points.map(at) as [Flat, Flat, Flat, Flat];
  return `M${a.map((v) => v.toFixed(2))}C${b.map((v) => v.toFixed(2))} ${c.map((v) => v.toFixed(2))} ${d.map((v) => v.toFixed(2))}`;
};
const boomPaths = (degrees: number) => {
  const turned = (points: Point3[]) => points.map((p) => boomAt(p, degrees));
  const line = (points: Point3[]) => `M${turned(points).map((p) => at(p).map((v) => v.toFixed(2)).join(" ")).join("L")}`;
  return { wire: bend(turned(SPINE)), sleeve: line([[0, 1, 0.03], [0, 6.2, 0.2]]), foam: line(FOAM) };
};

export function Headset({
  caller = "Where is my order?",
  answer = "It ships today and lands on Friday.",
  status = "Solved",
  brand = "Acme",
  accent = "#22c07a",
  playing = true,
  outline = false,
  ...rest
}: HeadsetProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const boom = React.useRef<SVGGElement>(null);
  const grab = React.useRef<SVGPathElement>(null);
  const hung = React.useRef<(SVGGElement | null)[]>([]);
  const cups = React.useRef<(SVGGElement | null)[]>([]);
  const light = React.useRef<SVGGElement>(null);
  const bloom = React.useRef<SVGGElement>(null);
  const asked = React.useRef<SVGGElement>(null);
  const grow = React.useRef(1);
  const said = React.useRef<(SVGTSpanElement | null)[]>([]);
  const bars = React.useRef<(SVGLineElement | null)[]>([]);
  const meter = React.useRef<SVGGElement>(null);
  const result = React.useRef<SVGGElement>(null);
  const key = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  /** how far the last call had got when the next one was asked for */
  const left = React.useRef(Infinity);
  const parts = useParts();

  const words = React.useMemo(() => answer.trim().split(/\s+/).filter(Boolean), [answer]);
  const voice = React.useMemo(() => voiceOf(words), [words]);
  const done = TALK + voice.length;
  const duration = done + HOLD;
  const hold = React.useCallback((i: number, el: SVGTSpanElement | null) => {
    said.current[i] = el;
  }, []);

  useFit(() => {
    const text = asked.current?.querySelector("text");
    if (!text) return;
    const length = text.getComputedTextLength();
    grow.current = length > 0 ? Math.min(ASKED.big / ASKED.size, Math.max(1, ROOM / length)) : 1;
  }, caller);

  /** everything a call changes, at a moment of it */
  const callAt = (now: number) => ({
    light: RINGS.reduce((most, from) => Math.max(most, during(now, from, 0.12, ease.out) * (1 - during(now, from + 0.3, 0.2, ease.out))), during(now, SWING.start, 0.2, ease.out)),
    asked: during(now, RINGS[0]! + 0.08, 0.3, ease.out),
    small: during(now, ANSWER, 0.5),
    down: during(now, SWING.start, SWING.length, ease.settle),
    spoken: now - TALK,
    meter: during(now, ANSWER, 0.3, ease.out) - during(now, done + 0.12, 0.35, ease.out),
    result: during(now, done + 0.12, 0.35, ease.out),
  });

  const jump = useTimeline({
    frame,
    duration,
    still: done + 1,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      if (now >= RINGS[0]!) left.current = Infinity;
      const closing = now < RINGS[0]!;
      const call = callAt(closing ? Math.min(left.current, duration) : now);
      const gone = closing ? during(now, 0, CLEAR, ease.out) : 0;
      const stays = 1 - gone;

      fade(light.current, call.light * stays);
      fade(bloom.current, call.light * stays * 0.7);

      // a buzz: quick, small, and gone
      const buzz = RINGS.reduce((sum, from) => {
        const t = (now - from) / 0.36;
        return t > 0 && t < 1 ? sum + Math.sin(t * Math.PI) * Math.sin(t * 46) : sum;
      }, 0);
      const shake = translateAlong(VIEW, [buzz * 0.085, 0, Math.abs(buzz) * 0.035]);
      hung.current.forEach((el) => el?.setAttribute("transform", shake || "translate(0 0)"));

      const down = call.down * (closing ? 1 - during(now, 0.1, 0.7) : 1);
      const rest = mix(BOOM.up, BOOM.down, down);
      const turn = rest + parts.at("boom") * mix(-13, 17, Math.min(1, Math.max(0, down)));
      const d = boomPaths(turn);
      boom.current?.querySelectorAll<SVGPathElement>("[data-line]").forEach((el) => el.setAttribute("d", d[el.dataset.line as keyof typeof d]));
      grab.current?.setAttribute("d", boomPaths(rest).wire);
      const [far, near] = [tip(-1, parts.at("far") * 5), tip(1, parts.at("near") * -6)];
      [far, far, near, near].forEach((lean, i) => cups.current[i]?.setAttribute("transform", lean));

      const k = mix(grow.current, 1, call.small);
      const y = mix(ROWS.big, ROWS.top, call.small) + (1 - call.asked) * 0.35;
      asked.current?.setAttribute("transform", `translate(${EDGE} ${y.toFixed(3)}) scale(${k.toFixed(4)})`);
      if (asked.current) asked.current.style.opacity = String(call.asked * stays * mix(1, 0.74, outline ? 0 : call.small));

      words.forEach((_, i) => {
        const el = said.current[i];
        if (el) el.style.fillOpacity = String(during(call.spoken, voice.words[i]!, 0.16, ease.out) * stays);
      });
      fade(meter.current, call.meter * stays, outline);
      const live = !closing && now < done + 0.4 ? now - TALK : -1;
      bars.current.forEach((el, i) => {
        // the middle hears it first
        const loud = live > 0 ? levelAt(voice, live - Math.abs(i - 4) * 0.018) * METER_SHAPE[i]! * (0.8 + 0.3 * Math.sin(live * 19 + i * 2.1)) : 0;
        const half = Math.min(METER.half, 0.05 + loud * 0.5).toFixed(3);
        el?.setAttribute("y1", String(ROWS.foot - Number(half)));
        el?.setAttribute("y2", String(ROWS.foot + Number(half)));
      });
      result.current?.setAttribute("transform", `translate(0 ${((1 - call.result) * 0.25).toFixed(3)})`);
      fade(result.current, call.result * stays, outline);

      place(key.current, VIEW, add([0, 0, 0], OUT, -KEY.travel * parts.at("key")));
    },
  });
  const next = () => {
    if (clock.current < RINGS[0]!) return;
    left.current = clock.current;
    jump(0);
  };

  const spokenLabel = [caller, answer, status].map((one) => one.trim()).filter(Boolean).join(". ");

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A headset${brand.trim() ? ` from ${brand.trim()}` : ""} on its stand, taking a call: ${spokenLabel}`}>
      <Shadow x={BASE.x} y={BASE.y} w={BASE.w} d={BASE.d} r={BASE.r} />
      <Block x={BASE.x + 0.35} y={BASE.y + 0.35} w={BASE.w - 0.7} d={BASE.d - 0.7} r={0.9} z={0} h={0.3} bevel={0} paint="rubber" />
      <Block {...BASE} bevel={0.22} paint="charcoal" />
      <Cast x={DESK.x0 + 0.2} y={DESK.back - 1.2} w={DESK.x1 - DESK.x0 + 0.3} d={3} r={0.4} z={DECK} />
      <Cast x={MID + 4.6} y={-2.6} w={4} d={5.6} r={1.8} z={DECK} />

      {/* the boom is on the far side of the far cup */}
      <g ref={(el) => void (hung.current[0] = el)}>
        <g {...parts.hover("boom", FEEL.loose)}>
          <path ref={grab} fill="none" stroke="transparent" strokeWidth={34} strokeLinecap="round" />
          <g ref={boom} style={{ pointerEvents: "none" }}>
            <Boom />
          </g>
        </g>
      </g>

      <g ref={(el) => void (hung.current[1] = el)}>
        <g {...parts.hover("far", FEEL.loose)}>
          <path d={FAR_HIT} fill="transparent" />
          <g ref={(el) => void (cups.current[0] = el)}>
            <Turned on={HEAD} from={-8.72} to={-7.3} r={CUP.r} roll={0.1} tail={0.6} paint="white" end={false} />
          </g>
          <Fork side={0} />
          <g ref={(el) => void (cups.current[1] = el)}>
            <FarCup />
          </g>
        </g>
      </g>

      <Post />

      <g ref={(el) => void (hung.current[2] = el)}>
        <Ribbon rail={SHELL} side={TO_LEFT} half={1.55} lo={-0.2} hi={0.2} bevel={0.13} paint="white" only="inner" />
        <Ribbon rail={PAD} side={TO_LEFT} half={1.42} lo={-0.86} hi={-0.12} bevel={0.3} paint="charcoal" only="inner" />
        <Ribbon rail={PAD} side={TO_LEFT} half={1.42} lo={-0.86} hi={-0.12} bevel={0.3} paint="charcoal" only="outer" soft />
        <Ribbon rail={SHELL} side={TO_LEFT} half={1.55} lo={-0.2} hi={0.2} bevel={0.13} paint="white" only="outer" />
      </g>

      <g ref={(el) => void (hung.current[3] = el)}>
        <g {...parts.hover("near", FEEL.loose)}>
          <path d={NEAR_HIT} fill="transparent" />
          <g ref={(el) => void (cups.current[2] = el)}>
            <Turned on={HEAD} from={4.2} to={6} r={3.72} roll={0.2} tail={0.95} paint="charcoal" end={false} />
            <Turned on={HEAD} from={5.95} to={7} r={CUP.r} roll={0.1} tail={0.12} paint="white" end={false} />
          </g>
          <Fork side={1} />
          <g ref={(el) => void (cups.current[3] = el)}>
            <NearCup brand={brand.trim()} light={light} bloom={bloom} />
          </g>
        </g>
      </g>

      <Wedge />
      <g transform={slopeMatrix(0.01)} data-paint="glass">
        <rect data-shade="" x={GLASS.x - 0.06} y={GLASS.y - 0.06} width={GLASS.w + 0.12} height={GLASS.h + 0.12} rx={GLASS.r + 0.06} fill="#060607" />
        <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} rx={GLASS.r} fill="var(--left)" />
        <g transform={`translate(${GLASS.x} ${GLASS.y})`}>
          <g ref={asked}>
            <Words width={ROOM} size={ASKED.size} exact weight={560} finish="glow">
              {caller}
            </Words>
          </g>
          <Answer words={words} hold={hold} />
          <g ref={meter} stroke="var(--print)" strokeWidth={0.15} strokeLinecap="round">
            {METER_SHAPE.slice(0, BARS).map((_, i) => (
              <line key={i} ref={(el) => void (bars.current[i] = el)} x1={METER.x + i * METER.step} x2={METER.x + i * METER.step} fill="none" />
            ))}
          </g>
          <g ref={result}>
            {status.trim() ? <circle cx={EDGE + 0.24} cy={ROWS.foot} r={0.24} fill="var(--accent)" /> : null}
            <Words x={EDGE + 0.82} y={ROWS.foot} width={7.6} size={ASKED.size} exact weight={640} finish="glow">
              {status}
            </Words>
          </g>
        </g>
        <path data-shade="" d={`M${GLASS.x + 10} ${GLASS.y}H${GLASS.x + GLASS.w - GLASS.r}Q${GLASS.x + GLASS.w} ${GLASS.y} ${GLASS.x + GLASS.w} ${GLASS.y + GLASS.r}V${GLASS.y + GLASS.h - GLASS.r}Q${GLASS.x + GLASS.w} ${GLASS.y + GLASS.h} ${GLASS.x + GLASS.w - GLASS.r} ${GLASS.y + GLASS.h}H${GLASS.x + 6.6}Z`} fill="#ffffff" opacity={0.045} style={{ pointerEvents: "none" }} />
        <circle data-shade="" cx={KEY.x} cy={KEY.y} r={KEY.r + 0.16} fill="#0a0a0b" />
      </g>
      <g {...parts.press("key", next)}>
        <path d={KEY_HIT} fill="transparent" />
        <g ref={key}>
          <Turned on={BUTTON} from={-0.02} to={0.36} r={KEY.r} roll={0.12} paint="white" />
          <g transform={slopeMatrix(0.36)} data-paint="white">
            <path d={HANDSET} transform={`translate(${KEY.x} ${KEY.y})`} style={{ fill: "var(--print)", stroke: "none" }} data-ink="" />
          </g>
        </g>
      </g>
    </Figure>
  );
}

function Boom() {
  if (useOutline())
    return (
      <>
        <g>
          <path data-line="wire" data-tube="edge" fill="none" style={{ strokeWidth: WIRE * PX }} />
          <path data-line="wire" data-tube="core" fill="none" style={{ strokeWidth: WIRE * PX - 2.2 }} />
        </g>
        {(["sleeve", "foam"] as const).map((name) =>
          (["edge", "core"] as const).map((kind) => (
            <path key={name + kind} data-line={name} data-tube={kind} fill="none" style={{ strokeLinecap: "round", strokeWidth: (name === "foam" ? PUFF : SLEEVE) * PX - (kind === "core" ? 2.2 : 0) }} />
          )),
        )}
      </>
    );
  const bar = (name: string, width: number) =>
    TUBE.map((one, i) => (
      <path key={name + i} data-line={name} stroke={one.tone} strokeWidth={one.width * width * PX} transform={`translate(${-one.by * width * PX * 0.75} ${-one.by * width * PX})`} />
    ));
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g data-paint="charcoal">{bar("wire", WIRE)}</g>
      <g data-paint="white">{bar("sleeve", SLEEVE)}</g>
      <g data-paint="black">
        {FOAM_STEPS.map(({ width, by, lit }, i) => (
          <path key={i} data-line="foam" stroke={`color-mix(in oklab, #66686f ${Math.round(lit * 100)}%, #2b2c31)`} strokeWidth={width * PUFF * PX} transform={`translate(${(-by * PUFF * PX * 0.9).toFixed(2)} ${(-by * PUFF * PX * 1.2).toFixed(2)})`} />
        ))}
      </g>
    </g>
  );
}

/** what the band hangs on */
const Post = React.memo(function Post() {
  const top = ARCH.z + ARCH.b - 0.92;
  return (
    <>
      <Block x={MID - 1.5} y={-1.1} w={3} d={2.2} r={0.5} z={DECK} h={0.3} bevel={0} paint="steel" seat />
      <Block x={MID - 0.75} y={-0.4} w={1.5} d={0.8} r={0.38} z={DECK + 0.3} h={top - DECK - 0.7} bevel={0} paint="steel" />
      <Block x={MID - 1.7} y={-1.6} w={3.4} d={3.2} r={0.5} z={top - 0.5} h={0.5} bevel={0.16} paint="charcoal" />
    </>
  );
});

const BUTTON: Lathe = { center: onSlope(KEY.x, KEY.y), axis: OUT };
const KEY_HIT = hullOf([...ringAt(BUTTON, 0, KEY.r + 0.15), ...ringAt(BUTTON, 0.4, KEY.r)]);
const FAR_HIT = hullOf([...ringAt(HEAD, -8.7, CUP.r), ...ringAt(HEAD, -4.2, CUP.r - 0.5)]);
const NEAR_HIT = hullOf([...ringAt(HEAD, 4.4, CUP.r - 0.4), ...ringAt(HEAD, 8.8, CUP.r)]);
/** a telephone receiver, tipped the way it is on every phone */
const HANDSET =
  "M-0.5 -0.44C-0.4 -0.56 -0.27 -0.56 -0.19 -0.45L-0.08 -0.28C-0.02 -0.19 -0.04 -0.1 -0.12 -0.03L-0.19 0.03C-0.12 0.17 -0.03 0.26 0.1 0.33L0.17 0.25C0.24 0.18 0.33 0.16 0.42 0.22L0.55 0.32C0.66 0.4 0.66 0.52 0.55 0.61C0.42 0.72 0.26 0.72 0.08 0.63C-0.22 0.48 -0.42 0.24 -0.55 -0.05C-0.62 -0.21 -0.6 -0.33 -0.5 -0.44Z";
