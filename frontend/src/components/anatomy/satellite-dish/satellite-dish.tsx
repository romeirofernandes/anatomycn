"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  during,
  ease,
  type Feel,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  mix,
  OnFace,
  type Paint,
  Recess,
  Screw,
  Seam,
  Shadow,
  Tube,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type SatelliteDishProps = FigureBaseProps & {
  /** up to four messages, printed as they arrive */
  messages?: string[];
  /** what the readout says once they are all in */
  status?: string;
  /** on the front of the cabin */
  name?: string;
};

/*
  A desk model, 1:20, of a 2.1 m ground-station antenna with a prime-focus feed,
  on a fork mount beside its equipment cabin. The dish is 106 mm across and the
  slab 175 mm wide. One unit is 14 mm.
*/
const SLAB = { x: 0, y: 0, w: 12.5, d: 7.7, r: 0.35, h: 0.6 };
const G = SLAB.h;
const CABIN = { x: 0.8, y: 3.55, w: 7.3, d: 3.4, r: 0.16, z: G + 0.16, h: 4.2 };
const ROOF = CABIN.z + CABIN.h;
const WALL = CABIN.x + CABIN.w;
const FRONT = CABIN.y + CABIN.d;
const GLASS = { x: 0.45, y: 0.94, w: 6.4, h: 2.84 };
const DOOR = { y: FRONT - 0.42, w: 1.26, top: ROOF - 0.55, h: 3.3 };

const MAST = { x: 10.35, y: 3.1 };
const DECK = 4.72;
const PIVOT: Point3 = [MAST.x, MAST.y, 6.7];
/* the bowl: a paraboloid of radius R whose rays meet at F. LIFT is how far it stands off its pivot */
const R = 3.8;
const F = 2.75;
const DEEP = R ** 2 / (4 * F);
const LIFT = 0.95;
const LIP = { r: R + 0.09, t: 0.2 };

/* where it points, in degrees: round from +x, and up from level */
type Aim = readonly [turn: number, tilt: number];
const HOME: Aim = [113, 36];
const HUNT: Aim[] = [[86, 47], [123, 31]];

const LOOK: Point3 = [Math.sqrt(3 / 8), Math.sqrt(3 / 8), 0.5];
const UP: Point3 = [0, 0, 1];
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Point3, b: Point3): Point3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const along = (o: Point3, ...steps: [Point3, number][]): Point3 =>
  steps.reduce<Point3>((at, [way, by]) => [at[0] + way[0] * by, at[1] + way[1] * by, at[2] + way[2] * by], o);

/** Three directions at right angles: `a` is where a round part points, `p` is level and `q` is up its face. */
type Axes = { a: Point3; p: Point3; q: Point3 };
const aimed = ([turn, tilt]: Aim): Axes => {
  const [t, e] = [radians(turn), radians(tilt)];
  const a: Point3 = [Math.cos(t) * Math.cos(e), Math.sin(t) * Math.cos(e), Math.sin(e)];
  const p: Point3 = [-Math.sin(t), Math.cos(t), 0];
  return { a, p, q: cross(a, p) };
};
/** a point of a round part: `s` along it, `r` out, `angle` round */
const spot = (o: Point3, { a, p, q }: Axes, s: number, r: number, angle: number) =>
  along(o, [a, s], [p, Math.cos(angle) * r], [q, Math.sin(angle) * r]);
const TURN = Array.from({ length: 64 }, (_, i) => (i / 64) * Math.PI * 2);

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, SLAB.w, SLAB.d, G),
    ...[HOME, ...HUNT].flatMap((aim) => TURN.filter((_, i) => i % 4 === 0).map((angle) => spot(PIVOT, aimed(aim), LIFT + DEEP, LIP.r, angle))),
  ],
  26,
);
const ORIGIN = iso([0, 0, 0], VIEW);
const AXES = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Point3[]).map((axis) => {
  const [x, y] = iso(axis, VIEW);
  return [x - ORIGIN[0], y - ORIGIN[1]] as Flat;
});
/** a direction on screen */
const flat = (a: Point3): Flat => [
  a[0] * AXES[0]![0] + a[1] * AXES[1]![0] + a[2] * AXES[2]![0],
  a[0] * AXES[0]![1] + a[1] * AXES[1]![1] + a[2] * AXES[2]![1],
];
const at = (point: Point3) => iso(point, VIEW);
const trace = (points: Point3[], closed = false) => pathOf(points.map(at), closed);
const matrixOf = (o: Point3, u: Point3, v: Point3) =>
  `matrix(${[...flat(u), ...flat(v), ...at(o)].map((value) => value.toFixed(3)).join(" ")})`;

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

/* ————— light ————— */

/** the kit's light on a surface facing `n` */
const toneOf = ([nx, ny, nz]: Point3) => {
  const [up, left, right] = [Math.max(0, nz) ** 2, Math.max(0, ny) ** 2, Math.max(0, nx) ** 2];
  const dark = Math.max(0, -nz) ** 2 + Math.max(0, -ny) ** 2 * 0.6 + Math.max(0, -nx) ** 2 * 0.3;
  const share = (value: number, of: number) => Math.round((value / (of || 1)) * 1000) / 10;
  const side = `color-mix(in oklab, var(--left) ${share(left, left + right)}%, var(--right))`;
  const lit = `color-mix(in oklab, var(--top) ${share(up, up + left + right)}%, ${side})`;
  return `color-mix(in oklab, ${lit} ${share(up + left + right, up + left + right + dark)}%, color-mix(in oklab, var(--right) 72%, var(--seam)))`;
};

const SUN: Point3 = (() => {
  const way: Point3 = [-0.3, 0.34, 0.89];
  const size = Math.hypot(...way);
  return [way[0] / size, way[1] / size, way[2] / size];
})();
/** inside the bowl every tone is close to white, so it needs a finer scale than the kit's three */
const bowlTone = (n: Point3) => {
  const lit = Math.min(1, Math.max(0, (dot(n, SUN) - 0.38) / 0.6));
  return lit > 0.55
    ? `color-mix(in oklab, var(--rim) ${Math.round(((lit - 0.55) / 0.45) * 100)}%, var(--left))`
    : `color-mix(in oklab, var(--left) ${Math.round((lit / 0.55) * 100)}%, color-mix(in oklab, var(--right) 88%, var(--seam)))`;
};

const SHARES = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => i / 8);
const paintStops = (line: Element | null, [x1, y1]: Flat, [x2, y2]: Flat, tones: string[]) => {
  if (!line) return;
  for (const [name, value] of Object.entries({ x1, y1, x2, y2 })) line.setAttribute(name, value.toFixed(2));
  [...line.children].forEach((stop, i) => ((stop as SVGStopElement).style.stopColor = tones[i]!));
};
const Ramp = ({ id, paint, even = false, ref }: { id: string; paint: Paint; even?: boolean; ref?: React.Ref<SVGLinearGradientElement> }) => (
  <linearGradient id={id} ref={ref} data-paint={paint} gradientUnits="userSpaceOnUse">
    {SHARES.map((share) => (
      <stop key={share} offset={even ? share : (1 - Math.cos(share * Math.PI)) / 2} />
    ))}
  </linearGradient>
);

/** The skin of a round part, from one edge the reader sees to the other: where each edge is, and the tones between. */
function skinOf(o: Point3, axes: Axes, r: number, tone = (out: Point3) => toneOf(out)) {
  const { p, q } = axes;
  const near = Math.atan2(dot(LOOK, q), dot(LOOK, p));
  const [from, to] = [spot(o, axes, 0, r, near - Math.PI / 2), spot(o, axes, 0, r, near + Math.PI / 2)];
  const tones = SHARES.map((share) => {
    const angle = near + (share - 0.5) * Math.PI;
    return tone([0, 1, 2].map((k) => p[k]! * Math.cos(angle) + q[k]! * Math.sin(angle)) as Point3);
  });
  // across the axis only, or the tones would lean
  const [ax, ay] = flat(axes.a);
  const size = Math.hypot(ax, ay) || 1;
  const over: Flat = [-ay / size, ax / size];
  const [c, one, two] = [at(o), at(from), at(to)];
  const reach = (p1: Flat) => (p1[0] - c[0]) * over[0] + (p1[1] - c[1]) * over[1];
  const end = (p1: Flat): Flat => [c[0] + over[0] * reach(p1), c[1] + over[1] * reach(p1)];
  return { from: end(one), to: end(two), tones };
}

/* ————— round parts that point anywhere ————— */

/** One turned step, from `a` to `b` along the axis. */
type Step = { a: number; b: number; r: number; to?: number; paint: Paint };
type Solid = { set: (o: Point3, axes: Axes) => void };

/** Something turned on a lathe. It always shows its far end `b` to the reader, so steps go far to near. */
function Lathe({ ref, steps }: { ref: React.Ref<Solid>; steps: Step[] }) {
  const id = React.useId();
  const root = React.useRef<SVGGElement>(null);
  const paints = React.useMemo(() => [...new Set(steps.map((step) => step.paint))], [steps]);
  React.useImperativeHandle(
    ref,
    () => ({
      set(o, axes) {
        const walls = root.current?.querySelectorAll<SVGPathElement>("[data-wall]");
        const ends = root.current?.querySelectorAll<SVGPathElement>("[data-end]");
        if (!walls || !ends) return;
        const end = toneOf(axes.a);
        steps.forEach((step, i) => {
          const ring = (s: number, r: number) => TURN.filter((_, k) => k % 2 === 0).map((angle) => at(spot(o, axes, s, r, angle)));
          const last = ring(step.b, step.to ?? step.r);
          walls[i]!.setAttribute("d", step.b > step.a ? hullOf([...ring(step.a, step.r), ...last]) : "");
          ends[i]!.setAttribute("d", pathOf(last, true));
          ends[i]!.style.fill = end;
        });
        const skin = skinOf(o, axes, Math.max(...steps.map((step) => step.r)));
        root.current?.querySelectorAll("linearGradient").forEach((line) => paintStops(line, skin.from, skin.to, skin.tones));
      },
    }),
    [steps],
  );
  return (
    <g ref={root}>
      {paints.map((paint) => (
        <Ramp key={paint} id={`${id}${paint}`} paint={paint} />
      ))}
      {steps.map((step, i) => (
        <g key={i} data-paint={step.paint}>
          <path data-wall="" fill={`url(#${id}${step.paint})`} />
          <path data-end="" />
        </g>
      ))}
    </g>
  );
}

/** A plate cut to a convex outline, in the turning part's own directions: its edges, then the face the reader sees. */
type Prism = { set: (o: Point3, u: Point3, v: Point3, n: Point3) => void };
function Plate({ ref, shape, half, paint }: { ref: React.Ref<Prism>; shape: Flat[]; half: number; paint: Paint }) {
  const root = React.useRef<SVGGElement>(null);
  React.useImperativeHandle(
    ref,
    () => ({
      set(o, u, v, n) {
        const [edge, face, rim] = root.current?.querySelectorAll("path") ?? [];
        if (!edge || !face || !rim) return;
        const way = dot(n, LOOK) > 0 ? 1 : -1;
        const side = (by: number) => shape.map(([x, y]) => along(o, [u, x], [v, y], [n, by * way]));
        const near = side(half);
        edge.setAttribute("d", hullOf([...side(-half), ...near].map(at)));
        face.setAttribute("d", trace(near, true));
        // light catches the top of a plate, not all of it
        rim.setAttribute("d", trace(near.slice(2)));
        edge.style.fill = toneOf(along([0, 0, 0], [u, dot(u, LOOK) > 0 ? 0.62 : -0.62], [v, 0.78]));
        face.style.fill = toneOf([n[0] * way, n[1] * way, n[2] * way]);
      },
    }),
    [shape, half],
  );
  return (
    <g ref={root} data-paint={paint}>
      <path />
      <path />
      <path className="figure-rim" />
    </g>
  );
}

const ARM: Flat[] = [
  [-0.62, 0],
  [0.62, 0],
  ...Array.from({ length: 13 }, (_, i): Flat => {
    const angle = (i / 12) * Math.PI;
    return [Math.cos(angle) * 0.44, PIVOT[2] - DECK + Math.sin(angle) * 0.44];
  }),
];
const BEAM: Flat[] = [[-0.5, 0], [0.5, 0], [0.5, 0.42], [-0.5, 0.42]];

const HUB: Step[] = [
  { a: -0.95, b: -0.42, r: 0.5, paint: "charcoal" },
  { a: -0.42, b: 0.42, r: 0.62, paint: "grey" },
  { a: 0.42, b: LIFT + 0.05, r: 0.62, to: 1.25, paint: "white" },
];
const HUB_LINES: Step[] = [
  { a: -0.95, b: 0.42, r: 0.56, paint: "grey" },
  { a: 0.42, b: LIFT + 0.05, r: 0.62, to: 1.25, paint: "white" },
];
const PIN: Step[] = [
  { a: 0, b: 0.07, r: 0.34, paint: "steel" },
  { a: 0.07, b: 0.3, r: 0.25, paint: "steel" },
];
const PIN_LINES: Step[] = [{ a: 0, b: 0.24, r: 0.27, paint: "steel" }];

/* the feed: a horn that looks back into the bowl, its receiver, and the cap */
const FEED: Step[] = [
  { a: F - 0.42, b: F - 0.12, r: 0.6, to: 0.5, paint: "steel" },
  { a: F - 0.12, b: F + 0.05, r: 0.4, paint: "charcoal" },
  { a: F + 0.05, b: F + 0.5, r: 0.46, paint: "white" },
  { a: F + 0.5, b: F + 0.56, r: 0.41, paint: "charcoal" },
  { a: F + 0.56, b: F + 0.84, r: 0.46, paint: "accent" },
  { a: F + 0.84, b: F + 0.9, r: 0.46, to: 0.43, paint: "accent" },
  { a: F + 0.9, b: F + 0.93, r: 0.43, to: 0.36, paint: "accent" },
];
const FEED_LINES: Step[] = [
  { a: F - 0.42, b: F - 0.12, r: 0.6, to: 0.5, paint: "steel" },
  { a: F - 0.12, b: F + 0.93, r: 0.46, paint: "white" },
];
const STRUTS = [90, 210, 330].map(radians);
const TIP = F + 0.95;

/* ————— the bowl ————— */

const PETALS = 12;
const SPLIT = R * 0.6;
const PLUG = 0.6;
const BULGE = [0, 0.3, 0.5, 0.66, 0.8, 0.91, 1];

type Bowl = { set: (axes: Axes) => void };
/** A true paraboloid. What shows through its mouth is always exactly the mouth, so the inside is one disc and its seams are cut to it. */
const Dish = React.memo(function Dish({ ref }: { ref: React.Ref<Bowl> }) {
  const outline = useOutline();
  const id = React.useId();
  const root = React.useRef<SVGGElement>(null);
  const petals = outline ? PETALS / 2 : PETALS;
  React.useImperativeHandle(
    ref,
    () => ({
      set(axes) {
        const get = (name: string) => root.current?.querySelector(`[data-is="${name}"]`) ?? null;
        const { a, p, q } = axes;
        const o = along(PIVOT, [a, LIFT]);
        const mouth = along(o, [a, DEEP]);
        const ring = (s: number, r: number) => TURN.map((angle) => at(spot(o, axes, s, r, angle)));
        get("back")?.setAttribute("d", hullOf(BULGE.flatMap((part) => ring(DEEP * part * part, R * part))));
        get("lip")?.setAttribute("d", hullOf([...ring(DEEP - LIP.t, LIP.r), ...ring(DEEP, LIP.r)]));
        const plane = matrixOf(mouth, p, q);
        root.current?.querySelectorAll("[data-mouth]").forEach((el) => el.setAttribute("transform", plane));

        // the skin leans back from the rim by the slope of the bowl there
        const lean = Math.atan(R / (2 * F));
        const outside = skinOf(along(o, [a, DEEP]), axes, R, (n) => toneOf(along([0, 0, 0], [n, Math.cos(Math.PI / 2 - lean)], [a, -Math.cos(lean)])));
        paintStops(get("outside"), outside.from, outside.to, outside.tones);
        const edge = skinOf(mouth, axes, LIP.r);
        paintStops(get("edge"), edge.from, edge.to, edge.tones);

        // tones along the line toward the light, each read off the bowl where the eye lands on it
        const [lx, ly, lz] = [dot(LOOK, p), dot(LOOK, q), dot(LOOK, a)];
        const [gx, gy] = [dot(SUN, p), dot(SUN, q)];
        const size = Math.hypot(gx, gy) || 1;
        const [ux, uy] = [gx / size, gy / size];
        const tones = SHARES.map((share) => {
          const by = (1 - share * 2) * R * 0.998;
          const [x, y] = [ux * by, uy * by];
          const [A, B, C] = [lx * lx + ly * ly, 4 * F * lz - 2 * (x * lx + y * ly), x * x + y * y - 4 * F * DEEP];
          const t = A < 1e-6 ? -C / B : (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
          const [nx, ny] = [-(x - lx * t) / (2 * F), -(y - ly * t) / (2 * F)];
          const long = Math.hypot(nx, ny, 1);
          return bowlTone(along([0, 0, 0], [p, nx / long], [q, ny / long], [a, 1 / long]));
        });
        paintStops(get("inside"), [ux * R, uy * R], [-ux * R, -uy * R], tones);

        // a rib of a paraboloid is a parabola from any side, which is what a quadratic curve draws
        const [A, P, Q] = [flat(a), flat(p), flat(q)];
        const [vx, vy] = at(o);
        const point = (r: number, c: number, s: number, k = 0): Flat => [
          vx + (P[0] * c + Q[0] * s) * (r + k) + (A[0] * (r * r + 2 * r * k)) / (4 * F),
          vy + (P[1] * c + Q[1] * s) * (r + k) + (A[1] * (r * r + 2 * r * k)) / (4 * F),
        ];
        const pair = ([x, y]: Flat) => `${x.toFixed(1)} ${y.toFixed(1)}`;
        const ribs = Array.from({ length: petals }, (_, i) => {
          const angle = ((i + (outline ? 0 : 0.5)) / petals) * Math.PI * 2;
          const [c, s] = [Math.cos(angle), Math.sin(angle)];
          // on the side that folds out of sight only a scrap of it would show
          if (outline && lz < 0.66 && (c * lx + s * ly) / Math.hypot(lx, ly) > 0.8) return "";
          return `M${pair(point(PLUG, c, s))}Q${pair(point(PLUG, c, s, (R - PLUG) / 2))} ${pair(point(R, c, s))}`;
        }).join("");
        root.current?.querySelectorAll("[data-ribs]").forEach((el) => el.setAttribute("d", ribs));
        const hoop = (r: number) => matrixOf(along(o, [a, (r * r) / (4 * F)]), p, q);
        root.current?.querySelectorAll("[data-split]").forEach((el) => el.setAttribute("transform", hoop(SPLIT)));
        get("plug")?.setAttribute("transform", hoop(PLUG));
      },
    }),
    [petals, outline],
  );
  return (
    <g ref={root} data-paint="white">
      <Ramp id={`${id}outside`} paint="white" ref={(el) => void el?.setAttribute("data-is", "outside")} />
      <Ramp id={`${id}edge`} paint="white" ref={(el) => void el?.setAttribute("data-is", "edge")} />
      <Ramp id={`${id}inside`} paint="white" even ref={(el) => void el?.setAttribute("data-is", "inside")} />
      <clipPath id={`${id}clip`}>
        <circle data-mouth="" r={R} />
      </clipPath>
      <path data-is="back" fill={`url(#${id}outside)`} />
      <path data-is="lip" className="figure-edge" fill={`url(#${id}edge)`} />
      <circle data-mouth="" data-shade="" r={LIP.r} fill="var(--rim)" />
      <circle data-mouth="" r={outline ? LIP.r : R} fill={`url(#${id}inside)`} />
      <circle data-mouth="" data-shade="" r={R} fill="none" stroke="var(--seam)" strokeWidth={0.9} vectorEffect="non-scaling-stroke" opacity={0.5} />
      <g clipPath={`url(#${id}clip)`} fill="none">
        <path data-ribs="" data-shade="" stroke="var(--rim)" strokeWidth={0.8} opacity={0.75} transform="translate(0.9 0.9)" />
        <path data-ribs="" stroke="var(--seam)" strokeWidth={0.9} opacity={outline ? 1 : 0.42} />
        <circle data-split="" r={SPLIT} stroke="var(--seam)" strokeWidth={0.9} vectorEffect="non-scaling-stroke" opacity={outline ? 1 : 0.42} />
        <circle data-is="plug" r={PLUG} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
      </g>
    </g>
  );
});

/* ————— the cable from the mount to the cabin ————— */

const PLUGGED: [Point3, Point3] = [[MAST.x - 0.1, MAST.y + 0.62, 2.55], [WALL + 0.12, CABIN.y + 0.8, 2.75]];
const cable = (sway: number): Flat[] => {
  const [from, to] = PLUGGED;
  return ([from, [from[0] - 0.1 + sway * 0.9, from[1] + 0.5 + sway * 1.1, from[2] - 2], [to[0] + 0.9 + sway * 0.9, to[1] + 0.3 + sway * 1.1, to[2] - 1.9], to] as Point3[]).map(at);
};
const curve = ([a, b, c, d]: Flat[]) => `M${a}C${b} ${c} ${d}`;
const pointOn = ([a, b, c, d]: Flat[], t: number): Flat => {
  const k = 1 - t;
  return [0, 1].map((i) => k ** 3 * a![i]! + 3 * k * k * t * b![i]! + 3 * k * t * t * c![i]! + t ** 3 * d![i]!) as Flat;
};
/** a length of a curve, as points, for the light that runs along it */
const stretch = (curveAt: (t: number) => Flat, from: number, to: number) => {
  const [a, b] = [Math.max(0, from), Math.min(1, to)];
  return b <= a ? "" : pathOf(Array.from({ length: 9 }, (_, i) => curveAt(mix(a, b, i / 8))));
};

/** one wave, a unit across; in lines only the front of it, so no two of them cross */
const WAVE = "M1 0A1 1 0 1 1 -1 0A1 1 0 1 1 1 0Z";
const CREST = "M0.42 -0.9075A1 1 0 0 1 0.42 0.9075";

/* ————— the loop ————— */

const MOVES = [
  { at: 0.2, long: 0.95 },
  { at: 1.25, long: 0.9 },
  { at: 2.2, long: 0.8 },
];
const LOCK = 3;
const RINGS = 3;
/* within one message, in seconds: its rings reach the feed, a light runs down the strut and the cable, the line prints */
const FLIGHT = 0.8;
const DOWN = 0.2;
const RUN = 0.38;
const PRINT = 0.34;
const HOLD = 3;
const CLEAR = 0.5;
const BARS = 5;

const LINE = "#eef1f4";
const GOOD = "#4fd88b";
const INSET = 0.46;
const HEAD = 0.5;
const stepOf = (count: number) => (count > 3 ? 0.44 : 0.55);

/** Every message at one size: the longest decides. */
const Log = React.memo(function Log({ lines, id }: { lines: string[]; id: string }) {
  const group = React.useRef<SVGGElement>(null);
  const room = GLASS.w - INSET * 2 - 0.7;
  const step = stepOf(lines.length);
  const size = step * 0.88;
  React.useLayoutEffect(() => {
    const fit = () => {
      const all = [...(group.current?.querySelectorAll("text") ?? [])];
      all.forEach((one) => (one.style.fontSize = "100px"));
      const longest = Math.max(...all.map((one) => one.getComputedTextLength() / 100), 0.01);
      all.forEach((one) => (one.style.fontSize = `${Math.min(size, room / longest)}px`));
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [lines, room, size]);
  return (
    <g ref={group}>
      {lines.map((line, i) => {
        const y = HEAD + i * step;
        return (
          <g key={i} clipPath={`url(#${id}line${i})`}>
            <text x={INSET} y={y} dy="0.35em" style={{ fontSize: size, fontWeight: 540, fontStretch: "100%", fill: LINE }}>
              {line}
            </text>
          </g>
        );
      })}
    </g>
  );
});

const LOOKING: Feel = [90, 13];

export function SatelliteDish({
  messages = ["payment.received", "order.shipped", "invoice.paid"],
  status = "All delivered",
  name = "Acme",
  accent = "#e8582c",
  playing = true,
  outline = false,
  ...rest
}: SatelliteDishProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const bowl = React.useRef<Bowl>(null);
  const solids = React.useRef<Record<string, Solid | null>>({});
  const plates = React.useRef<Record<string, Prism | null>>({});
  const struts = React.useRef<(SVGGElement | null)[]>([]);
  const strutLight = React.useRef<SVGPathElement>(null);
  const cables = React.useRef<(SVGPathElement | null)[]>([]);
  const light = React.useRef<SVGPathElement>(null);
  const bead = React.useRef<SVGCircleElement>(null);
  const rings = React.useRef<(SVGPathElement | null)[]>([]);
  const shutters = React.useRef<(SVGRectElement | null)[]>([]);
  const ticks = React.useRef<(SVGGElement | null)[]>([]);
  const says = React.useRef<SVGGElement>(null);
  const bars = React.useRef<(SVGRectElement | null)[]>([]);
  const door = React.useRef<SVGGElement>(null);
  const jamb = React.useRef<SVGPathElement>(null);
  const posed = React.useRef("");
  const clock = React.useRef(0);
  // how much had come in when somebody pressed it
  const cut = React.useRef(Infinity);
  const id = React.useId();
  const parts = useParts();

  const spoken = messages.map((one) => one.trim()).filter(Boolean).slice(0, 4).join("\n");
  const list = React.useMemo(() => (spoken ? spoken.split("\n") : []), [spoken]);
  const count = list.length;
  const gap = count > 1 ? Math.min(0.75, 1.5 / (count - 1)) : 0;
  const sent = (i: number) => LOCK + 0.1 + i * gap;
  const printed = (i: number) => sent(i) + FLIGHT + DOWN + RUN;
  const done = printed(Math.max(0, count - 1)) + (count ? PRINT + 0.12 : 0);
  const off = done + HOLD;
  const duration = off + CLEAR;

  const jump = useTimeline({
    frame,
    duration,
    still: done + 0.8,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      if (now < off) cut.current = Infinity;

      // it hunts, finds it, and the brake takes up the slack
      let [turn, tilt] = HOME;
      const stops = [HOME, ...HUNT, HOME];
      MOVES.forEach((move, i) => {
        const part = during(now, move.at, move.long, crossing);
        turn += (stops[i + 1]![0] - stops[i]![0]) * part;
        tilt += (stops[i + 1]![1] - stops[i]![1]) * part;
      });
      const away = Math.hypot(turn - HOME[0], tilt - HOME[1]);
      const since = now - LOCK;
      const slack = since > 0 && since < 1.2 ? Math.exp(-6 * since) * Math.sin(since * 15) : 0;
      const pose: Aim = [turn + slack * 1.5 - parts.at("look-x") * 11, tilt + slack * 1.1 - parts.at("look-y") * 9];
      const axes = aimed(pose);
      const { a, p, q } = axes;
      const o = along(PIVOT, [a, LIFT]);

      const key = `${outline}${pose.map((value) => value.toFixed(2)).join()}`;
      if (key !== posed.current) {
        posed.current = key;
        bowl.current?.set(axes);
        const out: Point3 = [Math.cos(radians(pose[0])), Math.sin(radians(pose[0])), 0];
        // `p` runs level across the mount; the arm on the reader's side is the near one
        const near: Point3 = dot(p, LOOK) > 0 ? p : [-p[0], -p[1], 0];
        const deck: Point3 = [MAST.x, MAST.y, DECK];
        plates.current.far?.set(along(deck, [near, -0.86]), out, UP, near);
        plates.current.beam?.set(deck, near, UP, out);
        plates.current.near?.set(along(deck, [near, 0.86]), out, UP, near);
        solids.current.hub?.set(PIVOT, axes);
        solids.current.pin?.set(along(PIVOT, [near, 0.98]), { a: near, p: out, q: UP });
        solids.current.feed?.set(o, axes);
        struts.current.forEach((el, i) => {
          const d = trace([spot(o, axes, DEEP + 0.02, R + 0.02, STRUTS[i]!), spot(o, axes, F + 0.18, 0.44, STRUTS[i]!)]);
          el?.querySelectorAll("path").forEach((line) => line.setAttribute("d", d));
        });
      }

      // the signal: rings that close in on the feed, then a light down the strut and along the cable
      const sway = parts.at("cable");
      const hung = cable(sway);
      cables.current.forEach((el) => el?.setAttribute("d", curve(hung)));
      let [strut, wire] = [-1, -1];
      const facing = (Math.atan2(-dot(LOOK, q), -dot(LOOK, p)) * 180) / Math.PI;
      for (let i = 0; i < count; i++) {
        const from = sent(i);
        for (let k = 0; k < RINGS; k++) {
          const el = rings.current[i * RINGS + k];
          if (!el) continue;
          const t = (now - from - (k - RINGS + 1) * 0.16) / FLIGHT;
          const live = t > 0 && t < 1;
          el.style.display = live ? "" : "none";
          if (!live) continue;
          const s = mix(TIP + 4.4, TIP, t);
          el.setAttribute("transform", `${matrixOf(along(o, [a, s]), p, q)} rotate(${facing.toFixed(1)}) scale(${mix(2, 0.44, t).toFixed(3)})`);
          // in lines it is gone before it would cross the feed
          el.style.opacity = String(Math.max(0, Math.min(1, t * 4, ((outline ? 0.86 : 1) - t) * 6)));
        }
        const at0 = (now - from - FLIGHT) / DOWN;
        if (at0 > 0 && at0 < 1.4) strut = at0;
        const at1 = (now - from - FLIGHT - DOWN) / RUN;
        if (at1 > 0 && at1 < 1.3) wire = at1;
      }
      const [top, foot] = [at(spot(o, axes, F + 0.18, 0.44, STRUTS[2]!)), at(spot(o, axes, DEEP + 0.02, R + 0.02, STRUTS[2]!))];
      strutLight.current?.setAttribute("d", strut < 0 ? "" : stretch((t) => [mix(top[0], foot[0], t), mix(top[1], foot[1], t)], strut - 0.4, strut));
      light.current?.setAttribute("d", wire < 0 ? "" : stretch((t) => pointOn(hung, t), wire - 0.3, wire));
      if (bead.current) {
        const seen = wire > 0.04 && wire < 0.96;
        const [x, y] = pointOn(hung, Math.min(1, Math.max(0, wire)));
        bead.current.style.display = seen ? "" : "none";
        bead.current.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      }

      // the readout prints a letter at a time, and clears all at once
      const gone = during(now, off, 0.3, ease.out);
      const read = Math.min(now, cut.current);
      list.forEach((line, i) => {
        const length = Math.max(1, line.length);
        const letters = Math.ceil(during(read, printed(i), PRINT, ease.linear) * length) / length;
        shutters.current[i]?.setAttribute("width", ((GLASS.w - 0.9) * letters * (1 - Math.round(gone))).toFixed(3));
        const el = ticks.current[i];
        if (el) el.style.opacity = String(during(read, printed(i) + PRINT, 0.12, ease.out) * (1 - gone));
      });
      const arrived = during(read, done, 0.2, ease.out) * (1 - gone);
      if (says.current) says.current.style.opacity = String(arrived);
      const strength = 0.8 + 4.2 * Math.exp(-((away / 11) ** 2));
      bars.current.forEach((el, i) => {
        if (el) el.style.opacity = String(Math.min(1, Math.max(outline ? 0 : 0.2, strength - i)));
      });

      // the door swings out on the hinge at its far edge
      const angle = radians(Math.min(1.1, Math.max(0, parts.at("door"))) * 34);
      const hinge: Point3 = [WALL + 0.03, DOOR.y - DOOR.w, DOOR.top];
      const across: Point3 = [-Math.sin(angle), -Math.cos(angle), 0];
      const corner = along(hinge, [across, -DOOR.w]);
      door.current?.setAttribute("transform", matrixOf(corner, across, [0, 0, -1]));
      // seen this thin, the marks on it would close up into a blot of ink
      const fine = door.current?.querySelector<SVGGElement>("[data-fine]");
      if (fine) fine.style.display = outline && angle > 0.25 ? "none" : "";
      if (jamb.current) {
        const inward: Point3 = [-Math.cos(angle) * 0.12, Math.sin(angle) * 0.12, 0];
        const back = along(corner, [inward, 1]);
        jamb.current.setAttribute("d", angle < 0.03 || outline ? "" : trace([corner, back, [back[0], back[1], back[2] - DOOR.h], [corner[0], corner[1], corner[2] - DOOR.h]], true));
      }
    },
  });

  const again = () => {
    if (clock.current >= off || clock.current < LOCK) return;
    cut.current = clock.current;
    jump(off);
  };
  const look = (event: React.PointerEvent<SVGGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    parts.to("look-x", ((event.clientX - box.left) / box.width) * 2 - 1, LOOKING);
    parts.to("look-y", ((event.clientY - box.top) / box.height) * 2 - 1, LOOKING);
  };
  const ahead = () => {
    parts.to("look-x", 0, LOOKING);
    parts.to("look-y", 0, LOOKING);
  };

  const label = [name, ...list, status].filter((one) => one.trim()).join(", ");
  const lineStep = stepOf(count);
  const foot = GLASS.h - 0.42;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A satellite dish receiving messages: ${label}`}>
      <defs>
        {list.map((_, i) => (
          <clipPath key={i} id={`${id}line${i}`}>
            <rect ref={(el) => void (shutters.current[i] = el)} x={INSET - 0.05} y={HEAD + (i - 0.5) * lineStep} height={lineStep} />
          </clipPath>
        ))}
      </defs>

      <Shadow {...SLAB} />
      <Ground />

      {/* the cabin */}
      <Cast x={CABIN.x - 0.05} y={CABIN.y + 0.1} w={CABIN.w + 0.5} d={CABIN.d + 0.15} z={G} />
      <Cabin name={name} />
      <OnFace face="left" at={[CABIN.x, FRONT, ROOF]} data-paint="white">
        <Recess face="left" {...GLASS} r={0.16} depth={0.1} floor="glass">
          <Log lines={list} id={id} />
          {list.map((_, i) => (
            <g key={i} ref={(el) => void (ticks.current[i] = el)}>
              <path
                d={`M${GLASS.w - INSET - 0.3} ${HEAD + i * lineStep}l0.1 0.1l0.2 -0.22`}
                fill="none"
                stroke={GOOD}
                strokeWidth={0.075}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}
          <g ref={says} data-finish="glow">
            <Words x={INSET} y={foot} width={GLASS.w - INSET * 2 - 1.3} size={0.54} weight={680} stretch={106} style={outline ? undefined : { fill: GOOD }}>
              {status}
            </Words>
          </g>
          {Array.from({ length: BARS }, (_, i) => (
            <rect
              key={i}
              ref={(el) => void (bars.current[i] = el)}
              x={GLASS.w - INSET - (BARS - i) * 0.17 + 0.07}
              y={foot + 0.2 - (0.12 + i * 0.08)}
              width={0.1}
              height={0.12 + i * 0.08}
              rx={0.03}
              fill={LINE}
              data-lit=""
            />
          ))}
          <Glare w={GLASS.w} h={GLASS.h} from={0.7} />
        </Recess>
      </OnFace>
      <g {...parts.hover("door", FEEL.heavy)}>
        <OnFace face="right" at={[WALL, DOOR.y, DOOR.top]} data-paint="white">
          <Recess face="right" w={DOOR.w} h={DOOR.h} r={0.05} depth={0.3} floor="black">
            {/* the racks inside */}
            <g data-paint="charcoal" data-shade="">
              {[0, 1, 2, 3].map((i) => (
                <React.Fragment key={i}>
                  <rect x={0.34} y={0.42 + i * 0.68} width={1.2} height={0.5} rx={0.04} fill="var(--left)" />
                  <circle cx={0.52} cy={0.67 + i * 0.68} r={0.05} fill={GOOD} />
                </React.Fragment>
              ))}
            </g>
          </Recess>
        </OnFace>
        <path ref={jamb} data-paint="white" fill="var(--left)" />
        <g ref={door} data-paint="white">
          <Leaf />
        </g>
        <path d={trace([[WALL, DOOR.y, DOOR.top], [WALL, DOOR.y - DOOR.w, DOOR.top], [WALL, DOOR.y - DOOR.w, DOOR.top - DOOR.h], [WALL, DOOR.y, DOOR.top - DOOR.h]], true)} fill="transparent" />
      </g>

      {/* the mount */}
      <Mast />
      <g {...parts.hover("cable", FEEL.loose)}>
        <path d={curve(cable(0))} fill="none" stroke="transparent" strokeWidth={26} />
        {outline ? (
          <Tube ref={(el) => void (cables.current[0] = el)} core={(el) => void (cables.current[1] = el)} width={5.4} />
        ) : (
          <g data-paint="charcoal" fill="none" strokeLinecap="round">
            <path ref={(el) => void (cables.current[0] = el)} stroke="var(--seam)" strokeWidth={5.4} />
            <path ref={(el) => void (cables.current[1] = el)} stroke="var(--left)" strokeWidth={4} />
            <path ref={(el) => void (cables.current[2] = el)} stroke="var(--rim)" strokeWidth={1.1} transform="translate(-0.8 -0.7)" />
          </g>
        )}
        {outline ? (
          <circle ref={bead} r={4.4} />
        ) : (
          <path ref={light} data-paint="accent" fill="none" stroke="var(--top)" strokeWidth={3.4} strokeLinecap="round" />
        )}
      </g>
      <Glands />

      <g onPointerEnter={look} onPointerMove={look} onPointerLeave={ahead} onClick={again} style={{ cursor: "pointer" }} data-hot="press">
        <path d={REACH} fill="transparent" />
        <g style={{ pointerEvents: "none" }}>
          <Plate ref={(el) => void (plates.current.far = el)} shape={ARM} half={0.12} paint="charcoal" />
          <Plate ref={(el) => void (plates.current.beam = el)} shape={BEAM_WIDE} half={0.5} paint="charcoal" />
          <Lathe ref={(el) => void (solids.current.hub = el)} steps={outline ? HUB_LINES : HUB} />
          <Plate ref={(el) => void (plates.current.near = el)} shape={ARM} half={0.12} paint="charcoal" />
          <Lathe ref={(el) => void (solids.current.pin = el)} steps={outline ? PIN_LINES : PIN} />
          <Dish ref={bowl} />
          {STRUTS.map((_, i) => (
            <g key={i} ref={(el) => void (struts.current[i] = el)} data-paint="steel" fill="none" strokeLinecap="round">
              {outline ? (
                <Tube width={3.6} />
              ) : (
                <>
                  <path stroke="var(--seam)" strokeWidth={3.4} />
                  <path stroke="var(--right)" strokeWidth={2.2} />
                  <path stroke="var(--rim)" strokeWidth={0.8} transform="translate(-0.4 -0.5)" />
                </>
              )}
            </g>
          ))}
          <path ref={strutLight} data-shade="" data-paint="accent" fill="none" stroke="var(--left)" strokeWidth={2.8} strokeLinecap="round" />
          <Lathe ref={(el) => void (solids.current.feed = el)} steps={outline ? FEED_LINES : FEED} />
        </g>
      </g>

      <g data-paint="accent" fill="none" style={{ pointerEvents: "none" }}>
        {Array.from({ length: count * RINGS }, (_, i) => (
          <path key={i} ref={(el) => void (rings.current[i] = el)} d={outline ? CREST : WAVE} fill="none" stroke="var(--left)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </Figure>
  );
}

/** a slew drive's curve: no jolt at either end */
const crossing = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const BEAM_WIDE: Flat[] = BEAM.map(([x, y]) => [x * 1.5, y]);
/** where a pointer finds the dish: it stays put while the dish moves */
const REACH = hullOf(
  [0, 0.6, 1].flatMap((part) => TURN.filter((_, i) => i % 4 === 0).map((angle) => at(spot(PIVOT, aimed(HOME), LIFT + DEEP * part ** 2 - (part ? 0 : 1.4), R * part + 0.1, angle)))),
);

/** The slab: cast concrete, with a joint between what the cabin stands on and what the mount does. */
const Ground = React.memo(function Ground() {
  return (
    <>
      <Block {...SLAB} bevel={0.08} paint="grey" />
      <OnFace face="top" at={[0, 0, G]} data-paint="grey">
        {[[0.5, 0.5], [SLAB.w - 0.5, 0.5], [SLAB.w - 0.5, SLAB.d - 0.5]].map(([x, y], i) => (
          <Screw key={i} x={x!} y={y!} r={0.15} turn={20 + i * 40} />
        ))}
      </OnFace>
    </>
  );
});

const Cabin = React.memo(function Cabin({ name }: { name: string }) {
  const outline = useOutline();
  const over = 0.12;
  return (
    <>
      {outline ? null : <Block x={CABIN.x + 0.1} y={CABIN.y + 0.1} w={CABIN.w - 0.2} d={CABIN.d - 0.2} r={0.1} z={G} h={0.18} bevel={0} paint="charcoal" />}
      <Block {...CABIN} {...(outline ? { z: G, h: ROOF - G } : {})} bevel={0} />
      <OnFace face="left" at={[CABIN.x, FRONT, ROOF]} data-paint="white">
        <Words x={GLASS.x + 0.04} y={0.53} width={4.6} size={0.62} weight={740} stretch={110}>
          {name}
        </Words>
        {Array.from({ length: outline ? 4 : 6 }, (_, i) => (
          <Recess key={i} face="left" x={GLASS.x + GLASS.w - (outline ? 0.16 + i * 0.28 : 0.14 + i * 0.2)} y={0.34} w={0.1} h={0.4} r={0.05} depth={0.05} floor="black" />
        ))}
      </OnFace>
      <Block x={CABIN.x - over} y={CABIN.y - over} w={CABIN.w + over * 2} d={CABIN.d + over * 2} r={0.2} z={ROOF} h={0.24} bevel={0.06} paint="grey" />
      <Block x={CABIN.x + 1} y={CABIN.y + 0.75} w={2} d={1.7} r={0.14} z={ROOF + 0.24} h={0.5} bevel={0.06} seat />
      <OnFace face="top" at={[CABIN.x + 1, CABIN.y + 0.75, ROOF + 0.74]} data-paint="charcoal">
        <circle cx={1} cy={0.85} r={0.6} fill="var(--left)" />
        <circle cx={1} cy={0.85} r={0.38} fill="none" stroke="var(--rim)" strokeWidth={0.04} data-shade="" />
        <circle cx={1} cy={0.85} r={0.16} fill="var(--top)" />
        <path d="M1 0.25V1.45M0.4 0.85H1.6" stroke="var(--rim)" strokeWidth={0.04} data-shade="" />
      </OnFace>
    </>
  );
});

/** the door's own face: a panel, a vent and a handle */
const Leaf = React.memo(function Leaf() {
  const outline = useOutline();
  return (
    <>
      <rect width={DOOR.w} height={DOOR.h} rx={0.05} fill="color-mix(in oklab, var(--right) 86%, var(--left))" stroke="var(--seam)" strokeWidth={0.035} />
      <g data-fine="">
      {Array.from({ length: outline ? 3 : 5 }, (_, i) => (
        <rect key={i} x={0.28} y={0.36 + i * (outline ? 0.24 : 0.15)} width={DOOR.w - 0.56} height={outline ? 0.02 : 0.06} rx={0.03} fill="var(--seam)" />
      ))}
      <rect x={0.14} y={1.55} width={0.13} height={0.46} rx={0.06} fill="var(--seam)" />
      </g>
    </>
  );
});

const Mast = React.memo(function Mast() {
  const { x, y } = MAST;
  const outline = useOutline();
  return (
    <>
      <Cast x={x - 1.35} y={y - 1.2} w={3.4} d={2.9} r={1.4} z={G} />
      <Cylinder x={x} y={y} radius={1.3} z={G} h={0.2} bevel={0} paint="steel" seat />
      <OnFace face="top" at={[x, y, G + 0.2]} data-paint="steel">
        {Array.from({ length: 8 }, (_, i) => radians(i * 45 + 22)).map((angle) => (
          <circle key={angle} cx={Math.cos(angle) * 1.04} cy={Math.sin(angle) * 1.04} r={0.1} fill="var(--right)" stroke="var(--seam)" strokeWidth={0.03} data-shade={outline ? "" : undefined} />
        ))}
      </OnFace>
      <Cylinder x={x} y={y} radius={0.62} z={G + 0.2} h={DECK - G - 0.9} bevel={0} seat />
      <Seam x={x - 0.62} y={y - 0.62} w={1.24} d={1.24} r={0.62} z={3.4} />
      <Cylinder x={x} y={y} radius={0.95} z={DECK - 0.7} h={outline ? 0.7 : 0.42} bevel={0} paint="grey" />
      {outline ? null : <Cylinder x={x} y={y} radius={0.95} z={DECK - 0.24} h={0.24} bevel={0.05} paint="charcoal" />}
    </>
  );
});

/** where the cable is made fast at either end */
const Glands = React.memo(function Glands() {
  const [a, b] = PLUGGED;
  return (
    <>
      <Block x={a[0] - 0.42} y={a[1] - 0.2} w={0.66} d={0.4} r={0.08} z={a[2] - 0.12} h={0.75} bevel={0.05} paint="grey" />
      <Block x={WALL} y={b[1] - 0.24} w={0.26} d={0.48} r={0.06} z={b[2] - 0.08} h={0.42} bevel={0} paint="grey" />
    </>
  );
});
