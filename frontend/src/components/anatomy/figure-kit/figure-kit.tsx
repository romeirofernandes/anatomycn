"use client";

import * as React from "react";
import "@fontsource-variable/mona-sans/wdth.css";
import "./figure-kit.css";
import { TextMorph } from "torph/react";
import {
  extrude,
  fitProjection,
  insetPlan,
  iso,
  pathOf,
  ringOf,
  sideSeam,
  sideMatrix,
  topMatrix,
  towardViewer,
  translateAlong,
  type Flat,
  type Plane,
  type Point3,
  type Projection,
} from "@/components/anatomy/iso-kit";
import { asksForStillness, spring, useInView, type Spring } from "@/components/anatomy/react/live";

/*
  World axes: +x runs down and to the right of the screen, +y down and to the
  left, +z straight up. The reader sees three faces of anything:
    top    z = high side
    left   y = high side, text on it runs along +x
    right  x = high side, text on it runs along -y
*/

export const WIDTH = 640;
export const HEIGHT = 480;

export type FigureTheme = "dark" | "light";
export type Paint =
  | "white" | "beige" | "grey" | "charcoal" | "black" | "rubber"
  | "steel" | "brass" | "cardboard" | "paper" | "glass" | "accent";
export type Face = "top" | "left" | "right";

/** how words are put on a surface */
export type Finish = "print" | "engrave" | "emboss" | "glow";

/** what every figure takes; its own words come on top */
export type FigureBaseProps = {
  theme?: FigureTheme;
  /** any CSS colour, for the one part that is yours: a lamp, a key, a badge */
  accent?: string;
  /** false holds the figure where it is */
  playing?: boolean;
  /** draws it in lines alone, with whatever is behind a part hidden by it */
  outline?: boolean;
  className?: string;
};

const round = (value: number) => Math.round(value * 100) / 100;
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

/* ————————————————————————————— the camera ————————————————————————————— */

/** Fits the camera to everything the figure will ever cover, in motion included. */
export const viewOf = (extent: Point3[], pad = 40): Projection => fitProjection(extent, WIDTH, HEIGHT, { pad });

/** The eight corners of a box, for `viewOf`. */
export const cornersOf = (x: number, y: number, z: number, w: number, d: number, h: number): Point3[] =>
  [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k): Point3 => [x + w * i, y + d * j, z + h * k])));

const View = React.createContext<Projection | null>(null);
export function useView() {
  const view = React.useContext(View);
  if (!view) throw new Error("Draw inside <Figure>");
  return view;
}

const Outline = React.createContext(false);
/** true when the figure is drawn in lines alone, for a part that needs its own line drawing */
export const useOutline = () => React.useContext(Outline);

/* ————————————————————————————— the figure ————————————————————————————— */

export type FigureProps = FigureBaseProps & {
  view: Projection;
  /** says what the figure shows, words included */
  label: string;
  frame: React.RefObject<HTMLDivElement | null>;
  /** live words, laid over the drawing: <LiveText> only */
  layer?: React.ReactNode;
  children: React.ReactNode;
};

export function Figure({ view, label, theme = "light", accent, outline = false, className, frame, layer, children }: FigureProps) {
  return (
    <Outline.Provider value={outline}>
    <View.Provider value={view}>
      <div
        ref={frame}
        role="img"
        aria-label={label}
        className={className ? `figure ${className}` : "figure"}
        data-theme={theme}
        data-outline={outline ? "" : undefined}
        style={accent ? ({ "--accent": accent } as React.CSSProperties) : undefined}
      >
        <svg className="figure-svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" focusable="false">
          {children}
        </svg>
        {layer ? (
          <div className="figure-layer" aria-hidden="true">
            {layer}
          </div>
        ) : null}
      </div>
    </View.Provider>
    </Outline.Provider>
  );
}

/* ————————————————————————————— solids ————————————————————————————— */

export type SolidProps = {
  /** a rounded rectangle on the floor plan */
  x: number;
  y: number;
  w: number;
  d: number;
  r?: number;
  z?: number;
  h: number;
  /** how far the top edge rolls over; moulded parts have one, sheet metal barely does */
  bevel?: number;
  paint?: Paint;
  /** draws the dark line where it stands on what is under it */
  seat?: boolean;
};

type Tone = { at: number; lit: number };

/** The tones of a wall as it turns, from the outline it was pushed up from. */
function tonesOf(ring: Plane[], view: Projection) {
  const [vx, vy] = towardViewer(view);
  const spans: { a: number; b: number; lit: number; length: number }[] = [];
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length]!;
    const length = Math.hypot(bx - ax, by - ay);
    if (length < 1e-6) return;
    const nx = (by - ay) / length;
    const ny = -(bx - ax) / length;
    if (nx * vx + ny * vy <= 1e-9) return;
    const one = iso([ax, ay, 0], view)[0];
    const two = iso([bx, by, 0], view)[0];
    // 1 on a wall that faces left, 0 on one that faces right
    spans.push({ a: Math.min(one, two), b: Math.max(one, two), lit: clamp((ny - nx) / 2 + 0.5), length });
  });
  spans.sort((p, q) => p.a - q.a);
  const from = spans[0]?.a ?? 0;
  const to = spans.at(-1)?.b ?? 1;
  // a flat wall holds one tone from end to end; a step of a curve only passes through its own
  const step = Math.min(...spans.map((span) => span.length));
  const at = (x: number) => round(((x - from) / (to - from || 1)) * 100);
  const tones = spans.flatMap(({ a, b, lit, length }): Tone[] =>
    ring.length <= 4 || length > step * 2.5 ? [{ at: at(a), lit }, { at: at(b), lit }] : [{ at: at((a + b) / 2), lit }],
  );
  return { from, to, tones };
}

const wallTone = (lit: number) => `color-mix(in oklab, var(--left) ${round(lit * 100)}%, var(--right))`;

function Tones({ id, from, to, tones, lift = 0 }: { id: string; from: number; to: number; tones: Tone[]; lift?: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={from} x2={to} y1={0} y2={0}>
      {tones.map((tone, i) => (
        <stop
          key={i}
          offset={`${tone.at}%`}
          style={{ stopColor: lift ? `color-mix(in oklab, var(--top) ${lift * 100}%, ${wallTone(tone.lit)})` : wallTone(tone.lit) }}
        />
      ))}
    </linearGradient>
  );
}

/** A top is never one flat tone: it is a little brighter toward the light. */
function Sheen({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.7">
      <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--top) 88%, var(--rim))" }} />
      <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--top) 92%, var(--left))" }} />
    </linearGradient>
  );
}

const ROLL = [0.18, 0.36, 0.54, 0.7, 0.86, 1];

/**
 * A moulded block. The walls are one path under one gradient whose stops follow
 * the outline, so a corner turns smoothly and no seam shows between faces. The
 * top edge rolls over in thin bands, which is what stops it looking like a
 * cut-out: real parts have no perfectly sharp edges.
 */
export function Block(props: SolidProps) {
  return useOutline() ? <LineBlock {...props} /> : <SolidBlock {...props} />;
}

/** The same block in lines: its silhouette, its top, and the corner nearest the reader. */
function LineBlock({ x, y, w, d, r = 0.3, z = 0, h, paint = "white" }: SolidProps) {
  const view = useView();
  const { body, corner } = React.useMemo(() => {
    const round = Math.min(r, w / 2, d / 2);
    const in_ = round * (1 - Math.SQRT1_2);
    const near = (at: number) => iso([x + w - in_, y + d - in_, at], view);
    return {
      body: extrude(ringOf({ x, y, w, d, r }, r > 1.5 ? 14 : 8), z, h, view),
      // a wide curve has no corner to draw
      corner: round < Math.min(w, d) * 0.3 && round < 1 ? pathOf([near(z), near(z + h)]) : "",
    };
  }, [x, y, w, d, r, z, h, view]);
  return (
    <g data-paint={paint}>
      <path d={body.fill} fill="var(--left)" />
      <path d={body.top} fill="var(--top)" />
      {corner ? <path d={corner} fill="none" stroke="var(--seam)" /> : null}
    </g>
  );
}

function SolidBlock({ x, y, w, d, r = 0.3, z = 0, h, bevel = 0.14, paint = "white", seat = false }: SolidProps) {
  const view = useView();
  const id = React.useId();
  const { walls, bands, top, rim, base, tones } = React.useMemo(() => {
    const plan = { x, y, w, d, r };
    const roll = Math.min(bevel, h / 2, w / 2, d / 2);
    const steps = r > 1.5 ? 14 : 8;
    const at = (part: number) => {
      const angle = (part * Math.PI) / 2;
      const by = roll * (1 - Math.cos(angle));
      return { ring: ringOf(insetPlan(plan, by), steps), z: z + h - roll + roll * Math.sin(angle) };
    };
    const ring = ringOf(plan, steps);
    const body = extrude(ring, z, h - roll, view);
    const levels = roll > 0 ? ROLL.map((part) => at(part)) : [];
    const last = levels.at(-1) ?? { ring, z: z + h };
    const lid = extrude(last.ring, last.z, 0, view);
    const near = extrude(last.ring, last.z - 0.001, 0.001, view);
    return {
      walls: body.fill,
      base: sideSeam(plan, z, view, steps),
      // each band is drawn as everything from its level down, far to near, so they nest
      bands: levels.map((level) => extrude(level.ring, z + h - roll, level.z - (z + h - roll), view).fill),
      top: lid.top,
      rim: near.crease,
      tones: tonesOf(ring, view),
    };
  }, [x, y, w, d, r, z, h, bevel, view]);

  return (
    <g data-paint={paint}>
      <Tones id={`${id}w`} {...tones} />
      <Sheen id={`${id}t`} />
      <path d={walls} fill={`url(#${id}w)`} />
      {bands.map((band, i) => (
        <React.Fragment key={i}>
          <Tones id={`${id}b${i}`} {...tones} lift={ROLL[i]! ** 1.2 * 0.94} />
          <path d={band} fill={`url(#${id}b${i})`} />
        </React.Fragment>
      ))}
      <path d={top} fill={`url(#${id}t)`} />
      <path className="figure-rim" d={rim} />
      {seat ? <path className="figure-seat" d={base} /> : null}
    </g>
  );
}

export function Cylinder({ x, y, radius, ...rest }: { x: number; y: number; radius: number } & Omit<SolidProps, "x" | "y" | "w" | "d" | "r">) {
  return <Block x={x - radius} y={y - radius} w={radius * 2} d={radius * 2} r={radius} {...rest} />;
}

/** A parting line round a block's walls at height `z`: a cut, and the light on its lower lip. */
export function Seam({ x, y, w, d, r = 0.3, z, paint = "white" }: Omit<SolidProps, "h" | "bevel" | "seat"> & { z: number }) {
  const view = useView();
  const d1 = sideSeam({ x, y, w, d, r }, z, view);
  return (
    <g data-paint={paint}>
      <path className="figure-seam" d={d1} />
      <path className="figure-seam" data-lip="" d={d1} transform="translate(0 1.1)" />
    </g>
  );
}

/**
 * A block with its rounded face turned to the reader: a monitor, a sign, a
 * clock. `x`, `z`, `w`, `h` and `r` are the face, `front` and `back` are where
 * it starts and ends in depth, and `bevel` is the lip round the face.
 */
export function Upright(props: UprightProps) {
  return useOutline() ? <LineUpright {...props} /> : <SolidUpright {...props} />;
}

function LineUpright({ x, z, w, h, r = 0.8, front, back, paint = "white" }: UprightProps) {
  const view = useView();
  const { walls, face, corner } = React.useMemo(() => {
    const ring = ringOf({ x, y: z, w, d: h, r }, 12);
    const at = (y: number) => ring.map(([px, pz]) => iso([px, y, pz], view));
    const round = Math.min(r, w / 2, h / 2);
    const in_ = round * (1 - Math.SQRT1_2);
    const edge = (y: number) => iso([x + w - in_, y, z + h - in_], view);
    return {
      walls: hullOf([...at(front), ...at(back)]),
      face: pathOf(at(front), true),
      corner: round < Math.min(w, h) * 0.3 ? pathOf([edge(front), edge(back)]) : "",
    };
  }, [x, z, w, h, r, back, front, view]);
  return (
    <g data-paint={paint}>
      <path d={walls} fill="var(--top)" />
      {corner ? <path d={corner} fill="none" stroke="var(--seam)" /> : null}
      <path d={face} fill="var(--left)" />
    </g>
  );
}

/** The outline round a set of points. */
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

type UprightProps = {
  x: number;
  z: number;
  w: number;
  h: number;
  r?: number;
  front: number;
  back: number;
  bevel?: number;
  paint?: Paint;
};

function SolidUpright({
  x,
  z,
  w,
  h,
  r = 0.8,
  front,
  back,
  bevel = 0.16,
  paint = "white",
}: UprightProps) {
  const view = useView();
  const id = React.useId();
  const { walls, face, inner, rim, from, to, stops } = React.useMemo(() => {
    const ring = ringOf({ x, y: z, w, d: h, r }, 12);
    const project = (points: Plane[], y: number) => points.map(([px, pz]) => iso([px, y, pz], view));
    const near = project(ring, front);
    const far = project(ring, back);
    const [ox, oy] = iso([0, 0, 0], view);
    const [px, py] = iso([0, 1, 0], view);
    const length = Math.hypot(px - ox, py - oy);
    // across the direction it was pushed in, every strip of wall is one tone
    const across: Flat = [-(py - oy) / length, (px - ox) / length];
    const on = (p: Flat) => p[0] * across[0] + p[1] * across[1];
    const seen: { a: number; b: number; up: number; flat: boolean }[] = [];
    const points: Flat[] = [];
    const behind: Flat[] = [];
    ring.forEach(([ax, az], i) => {
      const j = (i + 1) % ring.length;
      const [bx, bz] = ring[j]!;
      const span = Math.hypot(bx - ax, bz - az);
      if (span < 1e-6) return;
      const nx = (bz - az) / span;
      const nz = -(bx - ax) / span;
      if (nx * 0.612 + nz * 0.5 <= 1e-6) return;
      const [up, side] = [Math.max(0, nz) ** 2, Math.max(0, nx) ** 2];
      seen.push({ a: on(near[i]!), b: on(near[j]!), up: up / (up + side), flat: span > 1 });
      if (!points.length) {
        points.push(near[i]!);
        behind.push(far[i]!);
      }
      points.push(near[j]!);
      behind.push(far[j]!);
    });
    const low = seen[0]!.a;
    const high = seen.at(-1)!.b;
    const share = (value: number) => round(((value - low) / (high - low)) * 100);
    return {
      walls: pathOf([...points, ...behind.reverse()], true),
      face: pathOf(near, true),
      inner: pathOf(project(ringOf(insetPlan({ x, y: z, w, d: h, r }, bevel), 12), front), true),
      rim: pathOf(points),
      from: [across[0] * low, across[1] * low],
      to: [across[0] * high, across[1] * high],
      stops: seen.flatMap(({ a, b, up, flat }) => (flat ? [{ at: share(a), up }, { at: share(b), up }] : [{ at: share((a + b) / 2), up }])),
    };
  }, [x, z, w, h, r, back, front, bevel, view]);

  return (
    <g data-paint={paint}>
      <linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}>
        {stops.map((stop, i) => (
          <stop key={i} offset={`${stop.at}%`} style={{ stopColor: `color-mix(in oklab, var(--top) ${round(stop.up * 100)}%, var(--right))` }} />
        ))}
      </linearGradient>
      {/* the lip: lit along the top, in shade underneath */}
      <linearGradient id={`${id}l`} x1="0.35" y1="0" x2="0.65" y2="1">
        <stop offset="0" style={{ stopColor: "var(--rim)" }} />
        <stop offset="0.45" style={{ stopColor: "color-mix(in oklab, var(--left) 80%, var(--top))" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--left) 55%, var(--right))" }} />
      </linearGradient>
      <linearGradient id={`${id}f`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 86%, var(--top))" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--left) 92%, var(--right))" }} />
      </linearGradient>
      <path d={walls} fill={`url(#${id}w)`} />
      <path d={face} fill={`url(#${id}l)`} />
      <path d={inner} fill={`url(#${id}f)`} />
      <path className="figure-rim" d={rim} style={{ opacity: 0.5 }} />
    </g>
  );
}

/** The ground: a tight shadow where it touches and a wide one for the room. One per object. */
export function Shadow({ x, y, w, d, r = 0.6 }: { x: number; y: number; w: number; d: number; r?: number }) {
  const view = useView();
  const { top } = extrude(ringOf({ x, y, w, d, r }), 0, 0, view);
  return (
    <>
      <path className="figure-shadow" d={top} transform="translate(-4 14)" />
      <path className="figure-shadow" data-close="" d={top} transform="translate(0 3)" />
    </>
  );
}

/** The shadow one part throws on the surface at height `z`. Clip it to that surface if it could spill. */
export function Cast({ x, y, w, d, r = 0.3, z }: { x: number; y: number; w: number; d: number; r?: number; z: number }) {
  const view = useView();
  return <path className="figure-cast" d={extrude(ringOf({ x, y, w, d, r }), z, 0, view).top} />;
}

/* ————————————————————————————— things on a face ————————————————————————————— */

/** Places flat artwork on a face. Inside it, one unit is one world unit and y runs down. */
export function faceMatrix(face: Face, [x, y, z]: Point3, view: Projection) {
  return face === "top" ? topMatrix([x, y], z, view) : sideMatrix([x, y], z, view, face);
}

/**
 * A group in a face's own plane. `at` is the corner the reader calls top left:
 * low x on `left`, high y on `right`, and low x, low y on `top`.
 */
export function OnFace({ face, at, children, ...rest }: { face: Face; at: Point3 } & React.ComponentPropsWithRef<"g">) {
  const view = useView();
  return (
    <g transform={faceMatrix(face, at, view)} {...rest}>
      {children}
    </g>
  );
}

/*
  Going into a face moves everything on it across the screen. This is that move,
  per unit of depth, in the face's own axes: it decides which two walls of a hole
  the reader can see.
*/
const INWARD: Record<Face, Flat> = { left: [1, -0.8165], right: [-1, -0.8165], top: [1.2247, 1.2247] };
const HOLE: Record<Face, { side: string; sill: string }> = {
  left: { side: "var(--right)", sill: "var(--top)" },
  right: { side: "var(--left)", sill: "var(--top)" },
  top: { side: "var(--right)", sill: "var(--left)" },
};

/**
 * A hole in a face, inside <OnFace face> of the same name: the two walls you can
 * see, and a floor. The walls are the paint around it, the floor is `floor`. Its
 * children are drawn on the floor and clipped to the opening.
 */
export function Recess({
  face,
  x = 0,
  y = 0,
  w,
  h,
  r = 0.2,
  depth = 0.2,
  paint = "white",
  floor = "glass",
  children,
}: {
  face: Face;
  x?: number;
  y?: number;
  w: number;
  h: number;
  r?: number;
  depth?: number;
  paint?: Paint;
  floor?: Paint;
  children?: React.ReactNode;
}) {
  const id = React.useId();
  const view = useView();
  const outline = useOutline();
  const unit = Math.hypot(...(iso([1, 0, 0], view).map((v, i) => v - iso([0, 0, 0], view)[i]!) as [number, number]));
  // in lines, a shallow hole is its opening: its far edge would run right along the near one
  if (outline && depth * unit < 5) depth = 0;
  const [dx, dy] = [INWARD[face][0] * depth, INWARD[face][1] * depth];
  // the upright wall you can see: on the side the floor moved away from
  const wall = dx > 0 ? `M0 0L${dx} ${dy}V${h + dy}L0 ${h}Z` : `M${w} 0L${w + dx} ${dy}V${h + dy}L${w} ${h}Z`;
  return (
    <g transform={`translate(${x} ${y})`} data-paint={paint}>
      <clipPath id={id}>
        <rect width={w} height={h} rx={r} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill={HOLE[face].sill} />
        <path d={wall} fill={HOLE[face].side} />
        <g transform={`translate(${dx} ${dy})`} data-paint={floor}>
          <rect width={w} height={h} rx={r} fill="var(--left)" />
          {children}
        </g>
      </g>
      <rect width={w} height={h} rx={r} fill="none" stroke="var(--seam)" strokeWidth={0.035} opacity={0.6} />
    </g>
  );
}

/**
 * A cable, hose or bar in lines: its two edges, with whatever is behind it hidden.
 * `width` is on screen, in the drawing's 640 units. For the outline only; use it
 * outside <OnFace>, in place of the thick strokes the solid drawing is made of.
 */
export function Tube({ d, width, ref, core }: { d?: string; width: number; ref?: React.Ref<SVGPathElement>; core?: React.Ref<SVGPathElement> }) {
  return (
    <g>
      <path ref={ref} d={d} data-tube="edge" fill="none" style={{ strokeWidth: width }} />
      <path ref={core} d={d} data-tube="core" fill="none" style={{ strokeWidth: Math.max(0.4, width - 2.2) }} />
    </g>
  );
}

/** A countersunk screw, inside <OnFace>. `turn` in degrees, so no two sit the same. */
export function Screw({ x, y, r = 0.2, turn = 20 }: { x: number; y: number; r?: number; turn?: number }) {
  if (useOutline())
    return (
      <g transform={`translate(${x} ${y})`} data-paint="steel">
        <circle r={r} fill="var(--left)" />
        <path d={`M${-r * 0.55} 0H${r * 0.55}`} transform={`rotate(${turn})`} fill="none" stroke="var(--seam)" />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.22} fill="var(--seam)" opacity={0.55} />
      <g data-paint="steel">
        <circle r={r} fill="var(--right)" />
        <circle r={r * 0.94} cx={-r * 0.05} cy={-r * 0.06} fill="var(--left)" />
        <path
          d={`M${-r * 0.6} 0H${r * 0.6}M0 ${-r * 0.6}V${r * 0.6}`}
          transform={`rotate(${turn})`}
          stroke="var(--seam)"
          strokeWidth={r * 0.26}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/**
 * An indicator lamp in its bezel, inside <OnFace>. Set `opacity` on the element
 * the ref gives you, 0 to 1, to light it.
 */
export function Lamp({ x, y, r = 0.16, color = "var(--accent)", ref }: { x: number; y: number; r?: number; color?: string; ref?: React.Ref<SVGGElement> }) {
  const id = React.useId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.45} fill="var(--seam)" data-shade="" />
      <circle r={r} fill={`color-mix(in oklab, ${color} 26%, #0b0b0c)`} />
      <g ref={ref}>
        {/* a gradient, not a blur: a blur here is measured in world units and would tint the whole panel */}
        <radialGradient id={id}>
          <stop offset="0.3" style={{ stopColor: color, stopOpacity: 0.5 }} />
          <stop offset="1" style={{ stopColor: color, stopOpacity: 0 }} />
        </radialGradient>
        <circle r={r * 2.8} fill={`url(#${id})`} data-shade="" />
        <circle r={r} fill={color} data-lit="" style={{ "--lit": color } as React.CSSProperties} />
        <circle r={r * 0.42} data-shade="" cx={-r * 0.2} cy={-r * 0.24} fill="#ffffff" opacity={0.85} />
      </g>
    </g>
  );
}

/** The reflection on glass: one soft diagonal, inside a <Recess>. */
export function Glare({ w, h, from = 0.52, ref }: { w: number; h: number; from?: number; ref?: React.Ref<SVGGElement> }) {
  const id = React.useId();
  return (
    <g ref={ref} data-shade="" style={{ pointerEvents: "none" }}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0" stopColor="#ffffff" stopOpacity={0.02} />
        <stop offset="1" stopColor="#ffffff" stopOpacity={0.13} />
      </linearGradient>
      <path d={`M${w * from} 0H${w * 1.3}V${h}H${w * from - h * 0.55}Z`} fill={`url(#${id})`} />
    </g>
  );
}

/**
 * Lettering is set from the size a figure asks for, then brought down the bigger
 * it is on screen: a maker's name is a mark on the object, not a headline. Small
 * print is left alone, it is already as small as it can be read.
 */
const lettering = (size: number, view: Projection) => {
  const [[ax, ay], [bx, by]] = [iso([0, 0, 0], view), iso([1, 0, 0], view)];
  const px = size * Math.hypot(bx - ax, by - ay);
  return size * (1 - 0.22 * clamp((px - 11) / 13));
};

export type WordsProps = {
  children: string;
  /** the box the words may use, in the plane's units; they shrink to fit it */
  x?: number;
  y?: number;
  width: number;
  /** cap height and all: the font size, in world units */
  size: number;
  align?: "start" | "middle" | "end";
  weight?: number;
  /** 75 to 125: Mona Sans gets wider, not bigger */
  stretch?: number;
  /** soft is the same ink, thinner */
  tone?: "ink" | "soft";
  /**
   * How it got there. Ink sits on the surface; engraved letters are cut into it
   * and catch light on their lower edge; embossed ones stand up and throw shade.
   */
  finish?: Finish;
  /** for lettering that is the size it is on the real thing: a calendar's day, a clock */
  exact?: boolean;
} & Omit<React.ComponentPropsWithoutRef<"text">, "children" | "x" | "y" | "width">;

/**
 * Words on a plane, inside <OnFace>. `y` is the middle of the line. Whatever
 * somebody types, the line never leaves its box: it is measured and set smaller.
 */
export function Words({
  children,
  x = 0,
  y = 0,
  width,
  size: asked,
  align = "start",
  weight = 600,
  stretch = 100,
  tone = "ink",
  finish = "print",
  exact = false,
  style,
  ...rest
}: WordsProps) {
  const view = useView();
  const size = exact ? asked : lettering(asked, view);
  const group = React.useRef<SVGGElement>(null);
  React.useLayoutEffect(() => {
    const fit = () => {
      const all = group.current?.querySelectorAll("text");
      // an echo is hidden in outline, and has no length
      const el = [...(all ?? [])].find((one) => one.dataset.echo === undefined);
      if (!el) return;
      // measured at 100 and scaled, because browsers round very small type
      el.style.fontSize = "100px";
      const length = el.getComputedTextLength() / 100;
      const set = `${length > 0 ? Math.min(size, width / length) : size}px`;
      all?.forEach((one) => {
        one.style.fontSize = set;
      });
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [children, width, size, weight, stretch]);

  const lay = (fill: string, by: number, opacity: number, extra?: boolean) => (
    <text
      key={`${fill}${by}`}
      x={align === "start" ? x : align === "middle" ? x + width / 2 : x + width}
      y={y}
      dx={by * 0.6}
      dy={`${0.35 + by}em`}
      textAnchor={align}
      data-echo={extra ? "" : undefined}
      style={{ fontSize: size, fontWeight: weight, fontStretch: `${stretch}%`, fill, opacity, ...style }}
      {...(extra ? {} : rest)}
    >
      {children}
    </text>
  );
  const strength = tone === "soft" ? 0.62 : 0.94;

  return (
    <g ref={group} data-finish={finish} style={finish === "glow" ? { color: "var(--print)" } : undefined}>
      {finish === "engrave"
        ? [lay("var(--rim)", 0.045, 0.8, true), lay("var(--seam)", 0, 0.92)]
        : finish === "emboss"
          ? [lay("var(--seam)", 0.05, 0.6, true), lay("var(--rim)", -0.03, 0.9, true), lay("color-mix(in oklab, var(--left) 60%, var(--top))", 0, 1)]
          : lay("var(--print)", 0, finish === "glow" ? 1 : strength)}
    </g>
  );
}

/**
 * Words that change while they are on show, morphed by torph. They live in HTML
 * above the drawing, so only use them where nothing passes in front.
 */
export function LiveText({
  children,
  face,
  at,
  width,
  height,
  size: asked,
  align = "start",
  weight = 600,
  stretch = 100,
  paint = "glass",
  finish = "glow",
}: {
  children: string;
  face: Face;
  at: Point3;
  width: number;
  height: number;
  size: number;
  align?: "start" | "middle" | "end";
  weight?: number;
  stretch?: number;
  paint?: Paint;
  finish?: "glow" | "print";
}) {
  const view = useView();
  const size = lettering(asked, view);
  const box = React.useRef<HTMLDivElement>(null);
  const probe = React.useRef<HTMLSpanElement>(null);
  const [a, b, c, d, e, f] = faceMatrix(face, at, view).slice(7, -1).split(" ").map(Number) as [number, number, number, number, number, number];
  // lay the box out at the face's real scale and let the matrix only slant it
  const k = Math.hypot(a, b);
  const u = (value: number) => `${round((value / WIDTH) * 10000) / 100}cqw`;

  React.useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !probe.current) return;
      const room = box.current.clientWidth;
      const need = probe.current.offsetWidth;
      box.current.style.setProperty("--fit", String(need > room ? room / need : 1));
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [children, width, size, weight, stretch]);

  return (
    <div
      ref={box}
      className="figure-live"
      data-paint={paint}
      data-finish={finish}
      style={{
        left: u(e),
        top: u(f),
        width: u(width * k),
        height: u(height * k),
        transform: `matrix(${a / k}, ${b / k}, ${c / k}, ${d / k}, 0, 0)`,
        justifyItems: align === "middle" ? "center" : align,
        fontWeight: weight,
        fontStretch: `${stretch}%`,
      }}
    >
      <span
        ref={probe}
        style={{ gridArea: "1 / 1", visibility: "hidden", position: "absolute", fontSize: u(size * k) }}
      >
        {children}
      </span>
      <span style={{ gridArea: "1 / 1", fontSize: `calc(${u(size * k)} * var(--fit, 1))` }}>
        <TextMorph>{children}</TextMorph>
      </span>
    </div>
  );
}

/* ————————————————————————————— time ————————————————————————————— */

/** Strong curves. Things arriving use `out`, things crossing use `inOut`. */
export const ease = {
  linear: (t: number) => t,
  out: (t: number) => 1 - Math.pow(1 - t, 4),
  inOut: (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2),
  in: (t: number) => t * t * t,
  /** a rigid part landing: one small overshoot, then still */
  settle: (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-6.5 * t) * Math.cos(9 * t)),
};

/** 0 before `start`, 1 after `start + length`, eased in between. Seconds. */
export const during = (now: number, start: number, length: number, curve = ease.inOut) =>
  curve(clamp((now - start) / length));

export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** Moves a group through the world. */
export function place(el: Element | null | undefined, view: Projection, by: Point3) {
  if (!el) return;
  const text = translateAlong(view, by);
  if (text) el.setAttribute("transform", text);
  else el.removeAttribute("transform");
}

/**
 * Fades a whole part. In outline only its lines fade: a see-through part would
 * show the lines behind it crossing its own.
 */
export function fade(el: SVGElement | null | undefined, to: number, outline = false) {
  if (!el) return;
  el.style.opacity = String(outline ? Math.ceil(clamp(to)) : to);
  el.style.setProperty("--fade", String(to));
}

/* ————————————————————————————— parts that answer ————————————————————————————— */

/** stiffness and damping. A key is quick and dead; paper is slow and keeps going. */
export type Feel = readonly [stiffness: number, damping: number];
export const FEEL = {
  key: [900, 46],
  solid: [320, 26],
  loose: [170, 11],
  heavy: [140, 20],
} as const satisfies Record<string, Feel>;

type Part = { state: Spring; target: number; feel: Feel };

/**
 * Named springs for everything the pointer can touch. Handlers set targets and
 * `draw` reads values, so a hover can be interrupted at any moment and nothing
 * renders. Works while the figure is paused too.
 */
export function useParts() {
  const [parts] = React.useState(() => {
    const all = new Map<string, Part>();
    let wake = () => {};
    const part = (name: string, feel: Feel = FEEL.solid) => {
      let found = all.get(name);
      if (!found) all.set(name, (found = { state: { at: 0, rate: 0 }, target: 0, feel }));
      return found;
    };
    const to = (name: string, target: number, feel?: Feel) => {
      const one = part(name, feel);
      if (feel) one.feel = feel;
      one.target = target;
      wake();
    };
    return {
      /** where a part is now: 0 at rest, 1 fully answered, and past either on the way */
      at: (name: string) => all.get(name)?.state.at ?? 0,
      to,
      /** a knock: it moves and comes back by itself */
      kick: (name: string, rate: number, feel?: Feel) => {
        const one = part(name, feel);
        if (feel) one.feel = feel;
        if (asksForStillness()) return;
        one.state.rate += rate;
        wake();
      },
      /** spread on a <g>: goes to 1 under the pointer and back when it leaves */
      hover: (name: string, feel?: Feel) => ({
        "data-hot": "hover",
        onPointerEnter: () => to(name, 1, feel),
        onPointerLeave: () => to(name, 0, feel),
      }),
      /** spread on a <g>: down while held, and `act` on release over it */
      press: (name: string, act?: () => void, feel: Feel = FEEL.key) => ({
        "data-hot": "press",
        onPointerEnter: () => to(name, 0.35, feel),
        onPointerDown: () => to(name, 1, feel),
        onPointerUp: () => to(name, 0.35, feel),
        onPointerLeave: () => to(name, 0, feel),
        onClick: act,
      }),
      /** for the clock */
      step: (dt: number) => {
        let moving = false;
        const calm = asksForStillness();
        for (const one of all.values()) {
          const still = spring(one.state, one.target, dt, one.feel[0], one.feel[1], calm);
          if (!still) moving = true;
        }
        return moving;
      },
      onWake: (next: () => void) => {
        wake = next;
      },
    };
  });
  return parts;
}

export type Parts = ReturnType<typeof useParts>;

/**
 * For a page with many figures: inside `<Resting value>` a figure plays on to its
 * finished moment and sleeps there, until the value is false or it is pressed.
 */
export const Resting = React.createContext(false);

/**
 * The figure's one clock. `draw` gets seconds into the loop and writes straight
 * to refs, so nothing renders per frame. It sleeps off screen, and when paused it
 * only wakes for the pointer. Under reduced motion it holds `still`: a composed,
 * finished moment. Returns `jump`, which moves the loop to a time.
 */
export function useTimeline({
  frame,
  duration,
  still,
  playing = true,
  parts,
  draw,
}: {
  frame: React.RefObject<HTMLDivElement | null>;
  duration: number;
  still: number;
  playing?: boolean;
  parts?: Parts;
  draw: (now: number) => void;
}) {
  const inView = useInView(frame);
  const resting = React.useContext(Resting);
  const rouse = React.useRef(() => {});
  // opens on the finished moment, so a page never loads on an empty machine
  const now = React.useRef(still);
  const latest = React.useRef(draw);

  React.useLayoutEffect(() => {
    latest.current = draw;
    draw(asksForStillness() ? still : now.current % duration);
  });

  React.useEffect(() => {
    if (!inView) return;
    const runs = playing && !asksForStillness();
    let last = 0;
    let id = 0;
    const step = (time: number) => {
      const dt = last ? Math.min(Math.max(time - last, 0) / 1000, 0.05) : 1 / 60;
      last = time;
      let awake = runs && !(resting && now.current === still);
      if (awake) {
        const next = now.current + dt;
        // `still` can sit on the seam, so ask how far away it was
        const left = (((still - now.current) % duration) + duration) % duration;
        awake = !resting || dt < left;
        now.current = awake ? next % duration : still;
      }
      const moving = parts?.step(dt) ?? false;
      latest.current(asksForStillness() ? still : now.current);
      id = awake || moving ? requestAnimationFrame(step) : 0;
      if (!id) last = 0;
    };
    const wake = () => {
      if (!id) id = requestAnimationFrame(step);
    };
    parts?.onWake(wake);
    if (runs) {
      rouse.current = wake;
      wake();
    }
    return () => {
      rouse.current = () => {};
      cancelAnimationFrame(id);
      parts?.onWake(() => {});
    };
  }, [playing, inView, duration, still, parts, resting]);

  return React.useCallback((to: number) => {
    if (asksForStillness()) return;
    now.current = to;
    latest.current(to);
    rouse.current();
  }, []);
}
