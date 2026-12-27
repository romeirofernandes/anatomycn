"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  fade,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  Recess,
  Shadow,
  Tube,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type LanyardBadgeProps = FigureBaseProps & {
  /** heads the card, and is burnt into the stand */
  brand?: string;
  /** whose badge it is */
  name?: string;
  /** the role it is hung up with */
  role?: string;
  /** the role on the other side, once it has turned */
  nextRole?: string;
  /** under the bars */
  code?: string;
  /** on the fob beside it */
  tag?: string;
};

/*
  An event badge in a rigid holder, 94 x 110 x 6 mm, on a 13 mm woven ribbon with a
  steel swivel hook. Beside it a 58 mm door key on a 44 x 39 mm fob. Both hang from
  the dowels of an oak and steel T-stand, 172 x 66 mm and 20 cm tall. One unit is 10 mm.
*/
const BASE = { x: 0, y: 0, w: 17.2, d: 6.6, r: 0.7, h: 1.3 };
const PEG = { z: 20.3, r: 0.38, tip: 0.6 };
const BAR = { y: 2.3, t: 0.6 };
const PLANE = 4.4;
const BADGE_X = 5;
const KEY_X = 14.6;
const POST_X = 9.35;

const HOLDER = { s: 7.1, w: 9.4, h: 11, r: 0.75, t: 0.6 };
const CARD = { x: 0.5, y: 1.5, w: 8.4, h: 9 };
const FOB = { s: 2.35, w: 4.4, h: 3.9, r: 0.7, t: 0.42 };
const KEY = { w: 2.7, h: 5.9, t: 0.24 };
const STRAP = 4.55;
const JOINT = 5.65;
const RIBBON = 0.66;

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, -0.2, BASE.w, BASE.d, BASE.h + 0.2),
    ...cornersOf(BADGE_X - 1.3, BAR.y, PEG.z, KEY_X - BADGE_X + 2.6, 1, 0.7),
    ...cornersOf(BADGE_X - 4.7, PLANE, PEG.z - 18.1, 9.4, 0, 11),
  ],
  26,
);
const at = (p: Point3) => iso(p, VIEW);
const [OX, OY] = at([0, 0, 0]);
/** screen units to one unit of a round thing, which is as wide from any side */
const K = Math.hypot(at([1, 0, 0])[0] - OX, at([0, 1, 0])[0] - OX);

const RAD = Math.PI / 180;
const n = (value: number) => value.toFixed(2);
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const add = (p: Point3, q: Point3, by: number): Point3 => [p[0] + q[0] * by, p[1] + q[1] * by, p[2] + q[2] * by];

/** oiled oak, which the kit has no paint for */
const OAK = { "--top": "#e2c398", "--left": "#d0aa79", "--right": "#a37c50", "--rim": "#f6e3c4", "--seam": "#654827", "--print": "#5a3d1f" } as React.CSSProperties;
/** clear polycarbonate, seen edge on */
const CLEAR = { "--top": "#f2f5f7", "--left": "#d3dadf", "--right": "#97a2ab", "--rim": "#ffffff", "--seam": "#5f6a73" } as React.CSSProperties;
const own = "own" as Paint;

/* ————— things that hang —————
   A hanging part is flat artwork with a thickness: x across it, y down it. Its
   pose says where those two and its near face point, and every layer through the
   thickness is the same artwork moved along the last one. */
type Pose = { origin: Point3; across: Point3; down: Point3; out: Point3 };

/** hung at `pivot`, swung by `swing` toward +x, turned by `turn` about its own length */
function hang(pivot: Point3, swing: number, turn = 0): Pose {
  const [s, c] = [Math.sin(swing), Math.cos(swing)];
  const [ts, tc] = [Math.sin(turn), Math.cos(turn)];
  return { origin: pivot, down: [s, 0, -c], across: [c * tc, -ts, s * tc], out: [c * ts, tc, s * ts] };
}
const along = (pose: Pose, by: number) => ({ ...pose, origin: add(pose.origin, pose.down, by) });
const matrixOf = ({ origin, across, down, out }: Pose, depth: number) => {
  const [ox, oy] = at(add(origin, out, depth));
  const [ax, ay] = at(across);
  const [bx, by] = at(down);
  return `matrix(${n(ax - OX)} ${n(ay - OY)} ${n(bx - OX)} ${n(by - OY)} ${n(ox)} ${n(oy)})`;
};

type Hung = "crimp" | "badge" | "fob" | "key";
type Line = "barrel" | "hookFar" | "hookNear" | "ring" | "linkFar" | "linkNear" | "lowFar" | "lowNear";
/** everything that moves, by the part it belongs to */
class Rig {
  layers = new Map<SVGGElement, { part: Hung; depth: number }>();
  lines = new Map<SVGPathElement, Line>();
  skins = new Map<Hung, SVGGElement>();
  layer = (part: Hung, depth: number) => (el: SVGGElement | null) => {
    if (!el) return;
    this.layers.set(el, { part, depth });
    return () => void this.layers.delete(el);
  };
  line = (name: Line) => (el: SVGPathElement | null) => {
    if (!el) return;
    this.lines.set(el, name);
    return () => void this.lines.delete(el);
  };
  skin = (part: Hung) => (el: SVGGElement | null) => {
    if (!el) return;
    this.skins.set(part, el);
    return () => void this.skins.delete(part);
  };
}
const RigContext = React.createContext<Rig | null>(null);
const useRig = () => React.useContext(RigContext)!;

/** stacked lines cannot be see-through, so they fade into the page */
const INK = "color-mix(in srgb, var(--line) calc(var(--fade, 1) * 100%), var(--ground))";

/** A part with a thickness. `w` and `r` are its width and its corner, for where the light turns. */
function Slab({ part, d, w, r, thick, paint, style, children }: { part: Hung; d: string; w: number; r: number; thick: number; paint: Paint; style?: React.CSSProperties; children?: React.ReactNode }) {
  const rig = useRig();
  const outline = useOutline();
  const id = React.useId();
  const count = Math.max(3, Math.ceil((thick * K) / 1.1));
  const depths = Array.from({ length: count }, (_, i) => mix(-thick / 2, thick / 2, i / (count - 1)));
  if (outline) {
    const near = depths.at(-1)!;
    const passes = [
      ...depths.map((depth) => [depth, INK, 3.1] as const),
      ...depths.map((depth) => [depth, "var(--ground)", 0.8] as const),
      [near, INK, 3.1] as const,
      [near, "var(--ground)", 0.8] as const,
    ];
    return (
      <g data-paint={paint}>
        {passes.map(([depth, tone, width], i) => (
          <g key={i} ref={rig.layer(part, depth)}>
            <path d={d} data-tube="" fillRule="evenodd" vectorEffect="non-scaling-stroke" style={{ fill: tone, stroke: tone, strokeWidth: width, strokeLinejoin: "round" }} />
            {i === passes.length - 1 ? children : null}
          </g>
        ))}
      </g>
    );
  }
  const turnAt = (key: string, x: number, way: number) => (
    <linearGradient id={`${id}${key}`} gradientUnits="userSpaceOnUse" x1={x - (way * r) / 2} y1={-r / 2} x2={x + (way * r) / 2} y2={r / 2}>
      <stop offset="0.1" style={{ stopColor: "var(--top)" }} />
      <stop offset="0.9" style={{ stopColor: "var(--side, var(--right))" }} />
    </linearGradient>
  );
  return (
    <g data-paint={paint} style={style}>
      {/* the wall in sight is the right one, until it has turned past the reader */}
      {turnAt("r", w, 1)}
      {turnAt("l", 0, -1)}
      <linearGradient id={`${id}f`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 70%, var(--top))" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--left) 92%, var(--right))" }} />
      </linearGradient>
      <g ref={rig.skin(part)} data-right={`url(#${id}r)`} data-left={`url(#${id}l)`} fill={`url(#${id}r)`} stroke={`url(#${id}r)`}>
        {depths.slice(0, -1).map((depth) => (
          <g key={depth} ref={rig.layer(part, depth)}>
            <path d={d} fillRule="evenodd" strokeWidth={0.9} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </g>
      <g ref={rig.layer(part, depths.at(-1)!)}>
        <path d={d} fillRule="evenodd" fill={`url(#${id}f)`} />
        <path d={d} fill="none" stroke="var(--rim)" strokeWidth={0.055} opacity={0.8} />
        {children}
      </g>
    </g>
  );
}

/** A round steel bar, bent. The light on it is a thinner line, nearer the light. */
function Rod({ name, width }: { name: Line; width: number }) {
  const rig = useRig();
  const wide = width * K;
  if (useOutline()) return <Tube width={Math.max(4, wide)} ref={rig.line(name)} core={rig.line(name)} />;
  return (
    <g data-paint="steel" fill="none" strokeLinejoin="round">
      {[
        ["color-mix(in oklab, var(--right) 70%, var(--seam))", 1, 0],
        ["var(--right)", 0.78, 0.05],
        ["var(--left)", 0.52, 0.12],
        ["var(--rim)", 0.2, 0.18],
      ].map(([tone, share, off]) => (
        <path key={String(tone)} ref={rig.line(name)} style={{ stroke: String(tone), strokeWidth: wide * Number(share) }} transform={`translate(${n(-wide * Number(off))} ${n(-wide * Number(off) * 0.6)})`} />
      ))}
    </g>
  );
}

/** half of a link that stands across the part it goes through: near half or far half */
const linkOf = (pose: Pose, from: number, to: number, reach: number, side: 1 | -1) => {
  const r = Math.min(reach, (to - from) / 2);
  const points: Flat[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = (i / 16) * Math.PI;
    const u = Math.sin(t) * r;
    const v = i <= 8 ? from + r - Math.cos(t) * r : to - r - Math.cos(t) * r;
    points.push(at(add(add(pose.origin, pose.down, v), pose.out, u * side)));
  }
  return pathOf(points);
};
const ringOn = (pose: Pose, centre: number, r: number) =>
  pathOf(
    Array.from({ length: 36 }, (_, i) => {
      const t = (i / 36) * Math.PI * 2;
      return at(add(add(pose.origin, pose.down, centre + Math.cos(t) * r), pose.across, Math.sin(t) * r));
    }),
    true,
  );

/* ————— the ribbon —————
   Over the dowel it lies across it; at the crimp it lies flat to the reader. On
   the way down each side turns by a quarter and bows out a little, as woven tape does. */
const STEPS = 22;
const ARCH = 7;
const TURNED = 132 * RAD;
type Rib = { a: Flat; b: Flat; lit: number; up: number };

function ribbonAt(peg: Point3, swing: number) {
  const rib = (centre: Point3, wide: Point3, lit: number, up = 0): Rib => ({
    a: at(add(centre, wide, RIBBON)),
    b: at(add(centre, wide, -RIBBON)),
    lit,
    up,
  });
  const strand = (side: 1 | -1) =>
    Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      const angle = swing * mix(0.35, 1, t);
      const out = side * (PEG.r + 0.07) * (1 - t) ** 2 + side * 4.3 * t * (1 - t) ** 1.25 + side * 0.05 * t;
      const [s, c] = [Math.sin(angle), Math.cos(angle)];
      const down = STRAP * t;
      const twist = t * t * (3 - 2 * t) * (Math.PI / 2);
      return rib([peg[0] + c * out + s * down, peg[1], peg[2] - c * down + s * out], [-Math.sin(twist) * c, Math.cos(twist), -Math.sin(twist) * s], Math.sin(twist));
    });
  const arch = Array.from({ length: ARCH }, (_, i) => {
    const t = TURNED * (1 - i / ARCH);
    const r = PEG.r + 0.07;
    return rib([peg[0] + r * Math.cos(t), peg[1], peg[2] + r * Math.sin(t)], [0, 1, 0], 0, Math.sin(t));
  });
  return { back: strand(-1), front: [...arch, ...strand(1)] };
}
const edgeOf = (ribs: Rib[], at_: number) => ribs.map(({ a, b }): Flat => [mix(a[0], b[0], at_), mix(a[1], b[1], at_)]);
const ribbonShape = (ribs: Rib[]) => pathOf([...edgeOf(ribs, 0), ...edgeOf(ribs, 1).reverse()], true);
const ribTone = ({ lit, up }: Rib, back: boolean) => {
  const wall = `color-mix(in oklab, var(--left) ${Math.round(lit * 100)}%, var(--right))`;
  const tone = up ? `color-mix(in oklab, var(--top) ${Math.round(up * 100)}%, ${wall})` : wall;
  return back ? `color-mix(in oklab, ${tone} 72%, var(--right))` : tone;
};
const REST = ribbonAt([BADGE_X, PLANE, PEG.z], 0);

function Ribbon({ side, hold }: { side: "back" | "front"; hold: React.RefObject<Record<string, SVGPathElement | null>> }) {
  const keep = (key: string) => (el: SVGPathElement | null) => {
    hold.current[`${side}${key}`] = el;
  };
  const ribs = REST[side];
  return (
    <g data-paint="accent">
      <path ref={keep("shape")} fill="var(--left)" />
      <g data-shade="">
        {ribs.slice(1).map((rib, i) => {
          const tone = ribTone(rib, side === "back");
          return <path key={i} ref={keep(String(i))} style={{ fill: tone }} />;
        })}
        {/* the two woven selvedges */}
        <path ref={keep("one")} fill="none" stroke="var(--rim)" strokeWidth={0.9} opacity={0.6} />
        <path ref={keep("two")} fill="none" stroke="var(--rim)" strokeWidth={0.9} opacity={0.6} />
      </g>
    </g>
  );
}

/* ————— artwork ————— */

const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const hole = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

const HOLDER_ART = box(0, 0, HOLDER.w, HOLDER.h, HOLDER.r) + box(HOLDER.w / 2 - 0.95, 0.48, 1.9, 0.48, 0.23);
const FOB_ART = box(0, 0, FOB.w, FOB.h, FOB.r) + hole(FOB.w / 2, 0.55, 0.29) + hole(FOB.w / 2, FOB.h - 0.55, 0.29);
const KEY_ART = (() => {
  const c = KEY.w / 2;
  return (
    `M${c - 0.75} 0H${c + 0.75}C${KEY.w - 0.1} 0 ${KEY.w} 0.35 ${KEY.w} 1.15C${KEY.w} 1.95 ${KEY.w - 0.25} 2.25 ${c + 0.5} 2.4` +
    // the bitting, cut into one side only
    `V3.05L${c + 0.24} 3.32V3.5L${c + 0.5} 3.78L${c + 0.1} 4.16V4.32L${c + 0.4} 4.6L${c + 0.24} 4.84V5L${c + 0.5} 5.28V5.44L${c + 0.02} ${KEY.h}L${c - 0.5} 5.46V2.4` +
    `C0.25 2.25 0 1.95 0 1.15C0 0.35 0.1 0 ${c - 0.75} 0Z` +
    hole(c, 0.58, 0.32)
  );
})();

const BARS = [2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 1, 1, 2, 1, 1, 3];
const bars = (w: number, h: number) => {
  const unit = w / BARS.reduce((sum, bar) => sum + bar, 0);
  let x = 0;
  return BARS.map((bar, i) => {
    const from = x;
    x += bar * unit;
    return i % 2 ? "" : `M${n(from)} 0h${n(bar * unit)}v${h}h${n(-bar * unit)}Z`;
  }).join("");
};

const PHOTO = { x: 0.65, y: 1.75, w: 3.3, h: 3.45 };
const SIDE = { x: 4.45, w: 3.3 };
const BAND = 1.85;

function Card({ brand, name, roles, code, bands }: { brand: string; name: string; roles: string[]; code: string; bands: React.RefObject<(SVGGElement | null)[]> }) {
  const outline = useOutline();
  const id = React.useId();
  const inner = CARD.w - 1.3;
  const foot = CARD.h - BAND;
  return (
    <g transform={`translate(${CARD.x} ${CARD.y})`} data-paint="paper">
      <clipPath id={`${id}p`}>
        <rect width={PHOTO.w} height={PHOTO.h} rx={0.22} />
      </clipPath>
      <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#dfe5ea" />
        <stop offset="1" stopColor="#bcc7d0" />
      </linearGradient>
      <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5d6b78" />
        <stop offset="1" stopColor="#3f4b56" />
      </linearGradient>
      <path data-shade="" d={box(-0.09, -0.1, CARD.w + 0.18, CARD.h + 0.2, 0.36)} fill="#5f6a73" opacity={0.5} />
      <path d={box(0, 0, CARD.w, CARD.h, 0.3)} fill="var(--left)" />
      <Words x={0.65} y={0.92} width={inner} size={0.95} weight={760} stretch={110}>
        {brand}
      </Words>

      <g transform={`translate(${PHOTO.x} ${PHOTO.y})`}>
        <rect width={PHOTO.w} height={PHOTO.h} rx={0.22} fill={`url(#${id}b)`} />
        <g clipPath={`url(#${id}p)`}>
          <path d={`M0.3 ${PHOTO.h + 0.2}C0.3 2.62 0.85 2.32 1.65 2.32S3 2.62 3 ${PHOTO.h + 0.2}Z`} fill={`url(#${id}s)`} />
          <ellipse cx={1.65} cy={1.32} rx={0.68} ry={0.8} fill={`url(#${id}s)`} />
        </g>
        {outline ? <rect width={PHOTO.w} height={PHOTO.h} rx={0.22} fill="none" /> : null}
      </g>

      {/* the contact chip, then the bars a door reads */}
      <g transform={`translate(${SIDE.x} ${PHOTO.y})`} data-paint="brass">
        <rect width={1.55} height={1.2} rx={0.22} fill="var(--top)" />
        <path d={outline ? "M0 0.6H1.55" : "M0 0.4H0.5V0.8H0M1.55 0.4H1.05V0.8H1.55M0.5 0.4L0.62 0M1.05 0.4L0.93 0M0.5 0.8L0.62 1.2M1.05 0.8L0.93 1.2"} fill="none" stroke="var(--right)" strokeWidth={0.06} />
      </g>
      <g transform={`translate(${SIDE.x} ${PHOTO.y + 1.62})`}>
        <path data-shade="" d={bars(SIDE.w, 1)} fill="var(--print)" />
        {outline ? <path d={Array.from({ length: 9 }, (_, i) => `M${n((i * SIDE.w) / 8)} 0v1`).join("")} fill="none" /> : null}
      </g>
      <Words x={SIDE.x} y={PHOTO.y + 3.13} width={SIDE.w} size={0.6} weight={560}>
        {code}
      </Words>

      <Words x={0.65} y={6.18} width={inner} size={1.42} weight={720} stretch={104}>
        {name}
      </Words>
      {/* only this differs from one side to the other */}
      {roles.map((role, i) => (
        <g key={i} ref={(el) => void (bands.current[i] = el)} data-paint={i ? "accent" : "charcoal"}>
          <path d={`M0 ${foot}H${CARD.w}V${CARD.h - 0.3}a0.3 0.3 0 0 1 -0.3 0.3H0.3a0.3 0.3 0 0 1 -0.3 -0.3Z`} fill="var(--left)" />
          <Words x={0.65} y={foot + BAND / 2} width={inner} size={1.32} weight={700} stretch={106}>
            {role}
          </Words>
        </g>
      ))}
    </g>
  );
}

/** a dowel, from the bar to its rounded end */
function Peg({ x, tip = false }: { x: number; tip?: boolean }) {
  return (
    <g style={OAK}>
      {tip ? (
        <Upright x={x - PEG.tip} z={PEG.z - PEG.tip} w={PEG.tip * 2} h={PEG.tip * 2} r={PEG.tip} front={PLANE + 1.25} back={PLANE + 0.8} bevel={0.14} paint={own} />
      ) : (
        <Upright x={x - PEG.r} z={PEG.z - PEG.r} w={PEG.r * 2} h={PEG.r * 2} r={PEG.r} front={PLANE + 0.82} back={BAR.y + BAR.t} bevel={0.05} paint={own} />
      )}
    </g>
  );
}

/* ————— the loop ————— */

const OFF = 0.15;
const SWAP = [0.72, 0.86] as const;
const REACH = 0.9;
const HIT = 1.62;
const TURN = 3.75;
const STILL = 6.1;
const LOOP = 8.8;

/** a knock at `start`, `size` degrees: swings, dies away, and is truly over after `length` */
const swung = (now: number, start: number, size: number, period: number, drag: number, length: number) => {
  const t = now - start;
  if (t <= 0 || t >= length) return 0;
  return size * RAD * Math.exp(-drag * t) * Math.sin((t * Math.PI * 2) / period) * (1 - t / length);
};
/** flicked round on its swivel: it goes a little past and comes back */
const spun = (now: number) => {
  const t = now - TURN;
  if (t <= 0) return 0;
  if (t >= 2.1) return 1;
  return 1 - Math.exp(-4.6 * t) * (Math.cos(5.4 * t) + (4.6 / 5.4) * Math.sin(5.4 * t)) * (1 - (t / 2.1) ** 3);
};

const SWAY = [40, 1.7] as const;
const TRAIL = [56, 1.9] as const;
const TWIST = [60, 3.4] as const;

export function LanyardBadge({
  brand = "Acme",
  name = "Robin Hale",
  role = "Member",
  nextRole = "Admin",
  code = "AC 4096 18",
  tag = "API key",
  accent = "#2f5fd0",
  playing = true,
  outline = false,
  ...rest
}: LanyardBadgeProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const [rig] = React.useState(() => new Rig());
  const ribbon = React.useRef<Record<string, SVGPathElement | null>>({});
  const hung = React.useRef<SVGGElement>(null);
  const hooked = React.useRef<(SVGGElement | null)[]>([]);
  const sides = React.useRef<(SVGGElement | null)[]>([]);
  const shade = React.useRef<SVGPathElement>(null);
  const cast = React.useRef<SVGGElement>(null);
  /** half turns asked for by hand, how many are already spent, and whether one stood in for the loop's own */
  const turns = React.useRef({ asked: 0, spent: 0, early: false });
  const time = React.useRef(STILL);
  const parts = useParts();
  const glow = React.useId();

  const jump = useTimeline({
    frame,
    duration: LOOP,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      time.current = now;
      const hand = turns.current;
      if (now >= SWAP[0] && now < SWAP[1]) {
        hand.spent = hand.asked;
        hand.early = false;
      }
      if (now > TURN - 0.1 && now < TURN) hand.early = (hand.asked - hand.spent) % 2 !== 0;

      // taken off toward the reader; hung from there, and let go just above the dowel
      const gone = during(now, OFF, 0.5, ease.inOut) * (now < SWAP[0] ? 1 : 0);
      const coming = now >= SWAP[0] && now < HIT ? 1 - during(now, REACH, 0.52, ease.out) : 0;
      const fall = now >= SWAP[0] && now < HIT ? 1 - during(now, REACH + 0.46, HIT - REACH - 0.46, (t) => t * t) : 0;
      const lifted = during(now, OFF, 0.24, ease.out) * (now < SWAP[0] ? 1 : 0);
      const clear = Math.max(gone, coming);
      const land = now - HIT;
      const give = land > 0 && land < 0.5 ? 0.13 * Math.exp(-9 * land) * Math.sin(20 * land) : 0;
      const peg: Point3 = [BADGE_X, PLANE + clear * 3.2, PEG.z + Math.max(lifted, fall) * 0.75 + clear * 0.9 - give];
      const seen = now < SWAP[0] ? 1 - during(now, OFF + 0.16, 0.34, ease.linear) : during(now, REACH, 0.26, ease.linear);
      fade(hung.current, seen, outline);
      hooked.current.forEach((el) => el?.style.setProperty("visibility", clear < 0.3 ? "visible" : "hidden"));
      if (cast.current) cast.current.style.opacity = String(seen * (1 - clear));

      // the ribbon leads and the badge trails it: two pendulums on one swivel
      const lead = swung(now, HIT, -13, 1.12, 1.25, 3.4) - swung(now, TURN, 3.4, 1.12, 1.3, 2.3) + parts.at("sway") * 0.2;
      const trail = swung(now, HIT + 0.09, -17, 1.12, 1.2, 3.4) - swung(now, TURN + 0.05, 5, 1.12, 1.2, 2.3) + parts.at("trail") * 0.25;
      const twist = swung(now, HIT, 26, 0.92, 1.9, 2.4) + parts.at("twist") * 0.3;
      // until it is lifted off, it still shows the side the last loop ended on
      const loop = hand.early ? 0 : now < SWAP[0] ? 1 : spun(now);
      const full = (loop + parts.at("turn") - hand.spent) * Math.PI + twist;
      // whichever side faces the reader is drawn as the near one
      const half = Math.floor((full + Math.PI / 4) / Math.PI);
      const turn = full - half * Math.PI;
      const flipped = Math.abs(half) % 2;
      sides.current.forEach((el, i) => el?.style.setProperty("opacity", i === flipped ? "1" : "0"));

      const strap = hang(peg, lead);
      const badge = hang(along(strap, JOINT).origin, trail, turn);

      const knock = -swung(now, OFF, 3.5, 0.78, 2.2, 1.4) + swung(now, HIT + 0.03, 6, 0.86, 1.6, 2.1) + swung(now, TURN + 0.28, 8, 0.86, 1.3, 2);
      const lag = -swung(now, OFF + 0.05, 5, 0.78, 2, 1.4) + swung(now, HIT + 0.1, 10, 0.86, 1.4, 2.03) + swung(now, TURN + 0.36, 14, 0.86, 1.2, 1.92);
      const hook: Point3 = [KEY_X, PLANE, PEG.z];
      const chain = hang(hook, knock + parts.at("jingle") * 0.16);
      const fob = hang(hook, knock + parts.at("jingle") * 0.16, parts.at("spin") * 0.3 + knock * 0.8);
      const low = along(chain, FOB.s + FOB.h - 0.55).origin;
      const key = hang(low, lag + parts.at("clink") * 0.3, parts.at("spin") * -0.5 - lag);

      const pose: Record<Hung, Pose> = {
        crimp: along({ ...strap, origin: add(strap.origin, strap.across, -0.85) }, STRAP - 0.12),
        badge: along({ ...badge, origin: add(badge.origin, badge.across, -HOLDER.w / 2) }, HOLDER.s - JOINT),
        fob: along({ ...fob, origin: add(fob.origin, fob.across, -FOB.w / 2) }, FOB.s),
        key: along({ ...key, origin: add(key.origin, key.across, -KEY.w / 2) }, 1.5),
      };
      rig.layers.forEach(({ part, depth }, el) => el.setAttribute("transform", matrixOf(pose[part], depth)));
      const angle = { crimp: 0, badge: turn, fob: parts.at("spin") * 0.3 + knock * 0.8, key: parts.at("spin") * -0.5 - lag };
      rig.skins.forEach((el, part) => {
        const a = angle[part];
        const past = a > Math.PI / 4;
        const lit = clamp(((past ? 1 : -1) * (Math.sin(a) + Math.cos(a))) / 2 + 0.5);
        const tone = past ? el.dataset.left! : el.dataset.right!;
        el.setAttribute("fill", tone);
        el.setAttribute("stroke", tone);
        el.parentElement!.style.setProperty("--side", `color-mix(in oklab, var(--left) ${Math.round(lit * 100)}%, var(--right))`);
      });
      if (shade.current) shade.current.style.opacity = n(0.34 * clamp((1 + Math.sin(turn) - Math.cos(turn)) / 2));

      const line: Record<Line, string> = {
        barrel: pathOf([at(along(strap, STRAP + 0.7).origin), at(along(badge, 0.36).origin)]),
        hookFar: linkOf(badge, 0.22, 2.2, 0.46, -1),
        hookNear: linkOf(badge, 0.22, 2.2, 0.46, 1),
        ring: ringOn(chain, 0.5, 0.95),
        linkFar: linkOf(fob, 1.2, 2.98, 0.46, -1),
        linkNear: linkOf(fob, 1.2, 2.98, 0.46, 1),
        lowFar: linkOf(key, -0.08, 2.16, 0.46, -1),
        lowNear: linkOf(key, -0.08, 2.16, 0.46, 1),
      };
      rig.lines.forEach((which, el) => el.setAttribute("d", line[which]));

      const cloth = ribbonAt(peg, lead);
      (["back", "front"] as const).forEach((side) => {
        const ribs = cloth[side];
        const set = (key: string, d: string) => ribbon.current[`${side}${key}`]?.setAttribute("d", d);
        set("shape", ribbonShape(ribs));
        if (outline) return;
        // each reaches under the next, so no gap shows between them
        ribs.slice(1).forEach((_, i) => {
          const [from, to] = [ribs[i]!, ribs[Math.min(i + 2, ribs.length - 1)]!];
          set(String(i), pathOf([from.a, ribs[i + 1]!.a, to.a, to.b, ribs[i + 1]!.b, from.b], true));
        });
        set("one", pathOf(edgeOf(ribs, 0.12)));
        set("two", pathOf(edgeOf(ribs, 0.88)));
      });
    },
  });

  /** which way the pointer pushes: away from the side it came in on */
  const pushed = (event: React.PointerEvent) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    return event.clientX < left + width / 2 ? 1 : -1;
  };
  const push = (event: React.PointerEvent) => {
    const way = pushed(event);
    parts.kick("sway", way * 4.4, SWAY);
    parts.kick("trail", way * 6, TRAIL);
    parts.kick("twist", way * 4, TWIST);
  };
  const jingle = (event: React.PointerEvent) => {
    const way = pushed(event);
    parts.kick("jingle", way * 7, [95, 2.6]);
    parts.kick("clink", way * -10, [150, 2.8]);
    parts.kick("spin", way * 12, [210, 4.2]);
  };
  const flip = () => {
    turns.current.asked += 1;
    parts.to("turn", turns.current.asked, [42, 8.4]);
    parts.kick("sway", -1.6, SWAY);
    parts.kick("trail", -2.4, TRAIL);
    parts.kick("jingle", 3, [95, 2.6]);
    parts.kick("clink", 6, [150, 2.8]);
  };
  /** the key brings on whatever comes next, but only from a badge that hangs still */
  const unlock = () => {
    const now = time.current;
    if (!playing) flip();
    else if (now >= STILL) jump(0);
    else if (now > HIT + 1.3 && now < TURN - 0.1 && (turns.current.asked - turns.current.spent) % 2 === 0) jump(TURN - 0.05);
  };

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A ${brand} staff badge on a lanyard, hung on a stand: ${name}, ${code}. It turns from ${role} to ${nextRole}. Beside it hangs a key marked ${tag}`}
    >
      <RigContext value={rig}>
        <Shadow {...BASE} />
        {[
          [0.95, BASE.d - 0.95],
          [BASE.w - 0.95, 0.95],
          [BASE.w - 0.95, BASE.d - 0.95],
        ].map(([x, y]) => (
          <Cylinder key={`${x}${y}`} x={x!} y={y!} radius={0.55} z={-0.2} h={0.4} bevel={0.04} paint="rubber" />
        ))}
        <g style={OAK}>
          <Block {...BASE} bevel={0.2} paint={own} />
          {/* a groove for a pen */}
          <OnFace face="top" at={[10.4, 4.1, BASE.h]}>
            <Recess face="top" w={5.4} h={1.15} r={0.57} depth={outline ? 0 : 0.22} paint={own} floor={own}>
              <linearGradient id={`${glow}g`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3a2208" stopOpacity={0.5} />
                <stop offset="0.6" stopColor="#3a2208" stopOpacity={0.1} />
                <stop offset="1" stopColor="#3a2208" stopOpacity={0} />
              </linearGradient>
              <rect data-shade="" x={-0.4} y={-0.3} width={6.2} height={1.2} fill={`url(#${glow}g)`} />
            </Recess>
          </OnFace>
          <OnFace face="left" at={[0, BASE.d, BASE.h]} data-paint={own}>
            <Words x={1} y={BASE.h / 2 + 0.04} width={5} size={0.72} weight={720} stretch={112}>
              {brand}
            </Words>
          </OnFace>
        </g>

        {/* what hangs above the wood takes the light from it */}
        <OnFace face="top" at={[0, 0, BASE.h]} data-shade="">
          <radialGradient id={glow}>
            <stop offset="0" stopColor="#3a2208" stopOpacity={0.42} />
            <stop offset="1" stopColor="#3a2208" stopOpacity={0} />
          </radialGradient>
          <g ref={cast}>
            <ellipse cx={BADGE_X + 0.1} cy={PLANE} rx={4.7} ry={1.25} fill={`url(#${glow})`} />
          </g>
          <ellipse cx={POST_X + 0.15} cy={BAR.y + 0.45} rx={1.5} ry={1.2} fill={`url(#${glow})`} />
        </OnFace>

        <Cylinder x={POST_X} y={BAR.y + 0.3} radius={0.85} z={BASE.h} h={0.16} bevel={0.05} paint="charcoal" seat />
        <Block x={POST_X - 0.3} y={BAR.y} w={0.6} d={BAR.t} r={0.08} z={BASE.h + 0.16} h={PEG.z - 0.3 - BASE.h - 0.16} bevel={0} paint="charcoal" />
        <Block x={BADGE_X - 1.3} y={BAR.y} w={KEY_X - BADGE_X + 2.6} d={BAR.t} r={0.08} z={PEG.z - 0.3} h={0.6} bevel={0.06} paint="charcoal" />

        <Peg x={BADGE_X} />
        <Peg x={BADGE_X} tip />
        <g ref={hung}>
          <Ribbon side="back" hold={ribbon} />
          {/* the dowel again, inside the loop, for as long as it is on it */}
          <g ref={(el) => void (hooked.current[0] = el)} style={{ "--fade": 1 } as React.CSSProperties}>
            <Peg x={BADGE_X} />
          </g>
          <Ribbon side="front" hold={ribbon} />
          <Rod name="barrel" width={0.5} />
          <Slab part="crimp" d={box(0, 0, 1.7, 0.9, 0.12)} w={1.7} r={0.12} thick={0.42} paint="steel">
            <path data-shade="" d="M0.2 0.3H1.5M0.2 0.6H1.5" stroke="var(--right)" strokeWidth={0.07} />
          </Slab>
          <Rod name="hookFar" width={0.26} />
          <Slab part="badge" d={HOLDER_ART} w={HOLDER.w} r={HOLDER.r} thick={HOLDER.t} paint={own} style={CLEAR}>
            <Card brand={brand} name={name} code={code} roles={[role, nextRole]} bands={sides} />
            <Gloss />
            <path ref={shade} data-shade="" d={HOLDER_ART} fillRule="evenodd" fill="#20262c" style={{ pointerEvents: "none" }} />
          </Slab>
          <Rod name="hookNear" width={0.26} />
          <g ref={(el) => void (hooked.current[1] = el)} style={{ "--fade": 1 } as React.CSSProperties}>
            <Peg x={BADGE_X} tip />
          </g>
        </g>

        <Peg x={KEY_X} />
        <Rod name="ring" width={0.2} />
        <Rod name="linkFar" width={0.17} />
        <Rod name="lowFar" width={0.17} />
        <Slab part="fob" d={FOB_ART} w={FOB.w} r={FOB.r} thick={FOB.t} paint="charcoal">
          <path data-shade="" d={box(0.2, 0.2, FOB.w - 0.4, FOB.h - 0.4, 0.52)} fill="none" stroke="var(--rim)" strokeWidth={0.04} opacity={0.4} />
          <Words x={0.45} y={FOB.h / 2} width={FOB.w - 0.9} size={1.1} weight={680} stretch={102} align="middle">
            {tag}
          </Words>
        </Slab>
        <Rod name="linkNear" width={0.17} />
        <Slab part="key" d={KEY_ART} w={KEY.w} r={0.8} thick={KEY.t} paint="steel">
          <path d={`M${KEY.w / 2 - 0.2} 2.5V5.3`} fill="none" stroke="var(--right)" strokeWidth={0.16} strokeLinecap="round" />
          <path data-shade="" d={`M${KEY.w / 2 - 0.1} 2.5V5.25`} stroke="var(--rim)" strokeWidth={0.05} />
          <path d={box(0.6, 1.2, KEY.w - 1.2, 0.7, 0.3)} fill="none" stroke="var(--right)" strokeWidth={0.06} />
        </Slab>
        <Rod name="lowNear" width={0.17} />
        <Peg x={KEY_X} tip />

        {/* what the pointer meets stays where it is, whatever swings */}
        <g data-hot="press" onPointerEnter={push} onClick={flip}>
          <OnFace face="left" at={[BADGE_X - HOLDER.w / 2, PLANE, PEG.z]}>
            <path d={`M3.2 -0.7H6.2V${HOLDER.s}H${HOLDER.w}V${HOLDER.s + HOLDER.h}H0V${HOLDER.s}H3.2Z`} fill="transparent" />
          </OnFace>
        </g>
        <g data-hot="press" onPointerEnter={jingle} onClick={unlock}>
          <OnFace face="left" at={[KEY_X - FOB.w / 2, PLANE, PEG.z]}>
            <path d={`M1.1 -0.6H3.3V${FOB.s}H${FOB.w}V${FOB.s + FOB.h}H3.6V13.2H0.8V${FOB.s + FOB.h}H0V${FOB.s}H1.1Z`} fill="transparent" />
          </OnFace>
        </g>
      </RigContext>
    </Figure>
  );
}

/** the window of the holder: one soft diagonal, and the light along its top edge */
function Gloss() {
  const id = React.useId();
  return (
    <g data-shade="" transform={`translate(${CARD.x} ${CARD.y})`} style={{ pointerEvents: "none" }}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0" stopColor="#ffffff" stopOpacity={0.05} />
        <stop offset="1" stopColor="#ffffff" stopOpacity={0.09} />
      </linearGradient>
      <path d={`M${CARD.w * 0.6} 0H${CARD.w * 0.94}L${CARD.w * 0.5} ${CARD.h}H${CARD.w * 0.16}Z`} fill={`url(#${id})`} />
    </g>
  );
}
