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
  mix,
  OnFace,
  place,
  Recess,
  Screw,
  Seam,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { circleRing, extrude, insetPlan, iso, pathOf, ringOf, sideSeam, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type CoinCounterProps = FigureBaseProps & {
  /** what the display counts up to: any prefix, suffix and separators are kept */
  total?: string;
  /** the line under it */
  line?: string;
  /** one tube each, up to four; the last one gets the last coin */
  tubes?: string[];
  /** printed on the lid */
  brand?: string;
};

const TUBES = ["Home", "Travel", "Savings"];

/*
  A countertop coin sorter for a small shop: 220 x 165 mm and 165 mm to the rim of
  its hopper. Coins leave the hopper by a steel chute, roll along a rail and tip
  into clear tubes. One unit is 15 mm, so a coin is 26 mm across.
*/
const W = 14.8;
const BASE = { x: 0, y: 0, w: W, d: 11, r: 0.8, h: 1.75 };
const CASE = { x: 0.2, y: 0.2, w: W - 0.4, d: 7.8, r: 0.7 };
const FRONT = CASE.y + CASE.d;
const LID = 9.1;
const CREST = 5.5;
const BROW = 6.75;
const LIP = 0.26;
const TILT = Math.atan2(LID - BROW, FRONT - CREST);
const SLOPE = Math.hypot(LID - BROW, FRONT - CREST);

const COIN = { r: 0.86, h: 0.3 };
const CHUTE = 2.75;
const RAIL = 5.2;
const TUBE = { y: 9.68, r: 1.02, top: 4.94, last: 12.35 };
const DECK = BASE.h + 0.14;

const BOWL = { x: CHUTE, y: 2.95, foot: 1.95, rim: 2.66, inner: 2.36, z: LID, top: LID + 1.75 };
const HOOD = { x: CHUTE - 1.2, y: 4.7, w: 2.4, d: 1.3, z: LID - 0.6, top: LID + 0.62 };
const BUTTON = { x: 12.05, y: 2.75, r: 1.02 };

const GLASS = { x: 4.85, y: 0.36, w: 8.9, h: 2.66 };

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, -0.2, W, BASE.d, BASE.h + 0.2),
    [CASE.x, CASE.y, LID],
    ...circleRing(BOWL.x, BOWL.y, BOWL.rim, 24).map(([x, y]): Point3 => [x, y, BOWL.top + 0.25]),
  ],
  24,
);
const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);

/* ————— the case: one rounded outline whose height follows the side view ————— */

const caseHeight = (y: number) => {
  const soft = 0.22;
  const fall = Math.tan(TILT);
  if (Math.abs(y - CREST) < soft) return LID - (fall * (y - CREST + soft) ** 2) / (4 * soft);
  return y < CREST ? LID : LID - (y - CREST) * fall;
};

const nearSide = (ring: Plane[]) =>
  ring
    .filter((a, i) => {
      const b = ring[(i + 1) % ring.length]!;
      return b[1] - a[1] - (b[0] - a[0]) > -1e-9;
    })
    .sort((a, b) => a[0] - a[1] - (b[0] - b[1]));

const SHELL = (() => {
  const fine = (ring: Plane[]) =>
    ring.flatMap((a, i): Plane[] => {
      const b = ring[(i + 1) % ring.length]!;
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12));
      return Array.from({ length: steps }, (_, k) => [mix(a[0], b[0], k / steps), mix(a[1], b[1], k / steps)]);
    });
  const level = (part: number) => {
    const angle = (part * Math.PI) / 2;
    return fine(ringOf(insetPlan(CASE, LIP * (1 - Math.cos(angle))), 10)).map(([x, y]) => at(x, y, caseHeight(y) - LIP * (1 - Math.sin(angle))));
  };
  const near = nearSide(fine(ringOf(CASE, 10)));
  const foot = near.map(([x, y]) => at(x, y, BASE.h));
  const head = near.map(([x, y]) => at(x, y, caseHeight(y) - LIP));
  const sharp = near.map(([x, y]) => at(x, y, caseHeight(y)));
  const corner = (x: number, y: number) => at(x, y, 0)[0];
  const across: Flat = [-1 / Math.sqrt(5), 2 / Math.sqrt(5)];
  const along = (y: number) => {
    const p = at(0, y, caseHeight(y));
    return p[0] * across[0] + p[1] * across[1];
  };
  const [from, to] = [along(0), along(FRONT)];
  const right = CASE.x + CASE.w;
  return {
    walls: pathOf([...foot, ...head.reverse()], true),
    bands: [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.85].map((part) => ({ part, d: pathOf(level(part), true) })),
    top: pathOf(level(1), true),
    rim: pathOf(nearSide(fine(ringOf(insetPlan(CASE, LIP), 10))).map(([x, y]) => at(x, y, caseHeight(y)))),
    lines: [pathOf([...foot, ...sharp.reverse()], true), pathOf(fine(ringOf(CASE, 10)).map(([x, y]) => at(x, y, caseHeight(y))), true)],
    corner: pathOf([at(right - 0.2, FRONT - 0.2, BASE.h), at(right - 0.2, FRONT - 0.2, caseHeight(FRONT - 0.2))]),
    crease: pathOf([at(CASE.x, CREST, LID), at(right, CREST, LID)]),
    spans: [corner(CASE.x, FRONT - CASE.r), corner(right - CASE.r, FRONT), corner(right, FRONT - CASE.r), corner(right, CASE.y)] as const,
    slope: { x1: across[0] * from, y1: across[1] * from, x2: across[0] * to, y2: across[1] * to },
    stop: (y: number) => `${((along(y) - from) / (to - from)) * 100}%`,
  };
})();

const blend = (a: string, share: number, b: string) => `color-mix(in oklab, var(--${a}) ${share}%, var(--${b}))`;

function Shell() {
  const id = React.useId();
  const [a, b, c, d] = SHELL.spans;
  if (useOutline())
    return (
      <g data-paint="white">
        {SHELL.lines.map((d) => (
          <path key={d} d={d} fill="var(--top)" />
        ))}
        <path d={SHELL.corner} fill="none" />
        <path d={SHELL.crease} fill="none" />
      </g>
    );
  const tones = (name: string, lift: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={a} x2={d} y1={0} y2={0}>
      {[a, b, c, d].map((x, i) => (
        <stop key={i} offset={(x - a) / (d - a)} style={{ stopColor: `color-mix(in oklab, var(--top) ${lift * 100}%, var(--${i < 2 ? "left" : "right"}))` }} />
      ))}
    </linearGradient>
  );
  return (
    <g data-paint="white">
      {tones("w", 0)}
      <path d={SHELL.walls} fill={`url(#${id}w)`} />
      {SHELL.bands.map(({ part, d: band }) => (
        <React.Fragment key={part}>
          {tones(`b${part}`, part * 0.92)}
          <path d={band} fill={`url(#${id}b${part})`} />
        </React.Fragment>
      ))}
      <linearGradient id={`${id}t`} gradientUnits="userSpaceOnUse" {...SHELL.slope}>
        <stop offset="0" style={{ stopColor: blend("top", 90, "rim") }} />
        <stop offset={SHELL.stop(CREST - 0.24)} style={{ stopColor: "var(--top)" }} />
        <stop offset={SHELL.stop(CREST)} style={{ stopColor: blend("top", 40, "rim") }} />
        <stop offset={SHELL.stop(CREST + 0.24)} style={{ stopColor: blend("top", 62, "left") }} />
        <stop offset="1" style={{ stopColor: blend("top", 40, "left") }} />
      </linearGradient>
      <path d={SHELL.top} fill={`url(#${id}t)`} />
      <path className="figure-rim" d={SHELL.rim} style={{ opacity: 0.6 }} />
    </g>
  );
}

/** the sloping front as a plane: x runs along +x, y down the slope from the crest */
const ON_SLOPE = (() => {
  const [ox, oy] = at(0, CREST, LID);
  const [ux, uy] = at(1, CREST, LID);
  const [vx, vy] = at(0, CREST + Math.cos(TILT), LID - Math.sin(TILT));
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map((value) => value.toFixed(4)).join(" ")})`;
})();
const down = (x: number, along: number, out = 0): Point3 => [
  x,
  CREST + along * Math.cos(TILT) + out * Math.sin(TILT),
  LID - along * Math.sin(TILT) + out * Math.cos(TILT),
];
const quad = (...points: Point3[]) => pathOf(points.map((point) => iso(point, VIEW)), true);

/* ————— a coin, at any angle —————
   Drawn in the plane of its face: a circle, and the edge that shows below it. */

const EYE: Point3 = [Math.sqrt(0.375), Math.sqrt(0.375), 0.5];
const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const TURN = Math.PI / 2;
type Pose = { at: Point3; tilt: number; way?: number; roll: number };

const n2 = (value: number) => value.toFixed(3);
const EDGES = new Map<string, { wall: string; reeds: string }>();
function edgeOf([dx, dy]: Flat) {
  const key = `${dx.toFixed(2)} ${dy.toFixed(2)}`;
  const known = EDGES.get(key);
  if (known) return known;
  const size = Math.hypot(dx, dy) || 1;
  const [qx, qy] = [(-dy / size) * COIN.r, (dx / size) * COIN.r];
  const turn = Math.atan2(dy, dx);
  const reeds = Array.from({ length: 17 }, (_, i) => {
    const angle = turn + ((i - 8) / 9) * 1.5;
    return `M${n2(Math.cos(angle) * COIN.r + dx * 0.2)} ${n2(Math.sin(angle) * COIN.r + dy * 0.2)}l${n2(dx * 0.6)} ${n2(dy * 0.6)}`;
  }).join("");
  const wall = `M${n2(qx)} ${n2(qy)}l${n2(dx)} ${n2(dy)}A${COIN.r} ${COIN.r} 0 0 0 ${n2(dx - qx)} ${n2(dy - qy)}L${n2(-qx)} ${n2(-qy)}Z`;
  const made = { wall, reeds };
  if (EDGES.size < 400) EDGES.set(key, made);
  return made;
}

function pose(el: SVGGElement | null | undefined, { at: spot, tilt, way = TURN, roll }: Pose) {
  if (!el) return;
  const [st, ct, sa, ca] = [Math.sin(tilt), Math.cos(tilt), Math.sin(way), Math.cos(way)];
  const n: Point3 = [st * ca, st * sa, ct];
  const u: Point3 = [sa, -ca, 0];
  const v: Point3 = [ct * ca, ct * sa, -st];
  const deep = COIN.h / dot(n, EYE);
  const { wall, reeds } = edgeOf([deep * dot(u, EYE), deep * dot(v, EYE)]);
  const [ox, oy] = at(0, 0, 0);
  const [ux, uy] = at(...u);
  const [vx, vy] = at(...v);
  const [x, y] = at(...spot);
  el.setAttribute("transform", `matrix(${n2(ux - ox)} ${n2(uy - oy)} ${n2(vx - ox)} ${n2(vy - oy)} ${x.toFixed(2)} ${y.toFixed(2)})`);
  const [side, marks, face] = el.children;
  if (side!.getAttribute("d") !== wall) {
    side!.setAttribute("d", wall);
    marks!.setAttribute("d", reeds);
  }
  face!.setAttribute("transform", `rotate(${((roll * 180) / Math.PI).toFixed(1)})`);
}

type Metal = "brass" | "steel";
const MARK = "M0 -0.4L0.3 0L0 0.4L-0.3 0Z";

function Coin({ metal, ids, plain = false, ref }: { metal: Metal; ids: string; plain?: boolean; ref: React.Ref<SVGGElement> }) {
  const outline = useOutline();
  const [dark, light] = metal === "brass" ? ["#6d4f1f", "#fff0c4"] : ["#5a5f67", "#ffffff"];
  return (
    <g ref={ref}>
      <path fill={`url(#${ids}${metal}e)`} />
      <path data-shade="" fill="none" stroke={dark} strokeWidth={0.035} opacity={0.5} />
      <g>
        <circle r={COIN.r} fill={`url(#${ids}${metal}r)`} />
        <circle data-shade="" r={COIN.r * 0.8} fill={dark} opacity={0.5} />
        <circle data-shade="" r={COIN.r * 0.8} cx={0.03} cy={0.03} fill={`url(#${ids}${metal}f)`} />
        <path data-shade="" d={MARK} transform="translate(0.045 0.045)" fill={dark} stroke={dark} strokeWidth={0.08} strokeLinejoin="round" opacity={0.6} />
        <path d={MARK} data-shade={plain ? "" : undefined} fill={outline ? "none" : light} stroke={light} strokeWidth={0.08} strokeLinejoin="round" opacity={outline ? 1 : 0.85} />
      </g>
    </g>
  );
}

const METALS: Record<Metal, { edge: string[]; rim: string[]; face: string[] }> = {
  brass: {
    edge: ["#a27a37", "#d9b265", "#f4d894", "#c79d50", "#8f6a2c", "#6f5020"],
    rim: ["#f9e2a8", "#e2bd72"],
    face: ["#d9b264", "#f0d38f"],
  },
  steel: {
    edge: ["#8f949b", "#c9cdd2", "#f3f4f6", "#b3b8be", "#7d828a", "#646971"],
    rim: ["#f6f7f8", "#c4c8cd"],
    face: ["#aeb3b9", "#dadde0"],
  },
};

function Metals({ ids }: { ids: string }) {
  const r = COIN.r;
  return (Object.keys(METALS) as Metal[]).map((metal) => (
    <React.Fragment key={metal}>
      <linearGradient id={`${ids}${metal}e`} gradientUnits="userSpaceOnUse" x1={-r * 0.7} y1={r * 0.7 + 0.5} x2={r * 0.7 + 0.5} y2={-r * 0.7}>
        {METALS[metal].edge.map((tone, i) => (
          <stop key={i} offset={[0, 0.16, 0.32, 0.5, 0.78, 1][i]} stopColor={tone} />
        ))}
      </linearGradient>
      {(["rim", "face"] as const).map((part) => (
        <linearGradient key={part} id={`${ids}${metal}${part[0]}`} gradientUnits="userSpaceOnUse" x1={-r} y1={-r * 0.3} x2={r} y2={r * 0.3}>
          <stop offset="0" stopColor={METALS[metal][part][0]} />
          <stop offset="1" stopColor={METALS[metal][part][1]} />
        </linearGradient>
      ))}
    </React.Fragment>
  ));
}

/* ————— a coin's way down ————— */

const SLIDE = 0.3;
const LAY = 0.13;
const TIP = 0.17;
const [ROLL_V, ROLL_A] = [9, 9];
const FALL = { from: TUBE.top + 0.75, v: 5, g: 80 };
const SLID = { from: -0.55, to: 2.72 };
const ON_RAIL: Point3 = [CHUTE, FRONT + 0.06 + COIN.h, RAIL + COIN.r];

type Drop = { tube: number; x: number; level: number; release: number; rolls: number; falls: number; lands: number };

const seatOf = (level: number) => DECK + (level + 1) * COIN.h;

function flight(s: number, { x, level, rolls, falls, lands }: Drop): Pose {
  const rest = seatOf(level);
  if (s < SLIDE) return { at: down(CHUTE, mix(SLID.from, SLID.to, (s / SLIDE) ** 1.15), COIN.h), tilt: TILT, roll: 0 };
  s -= SLIDE;
  if (s < LAY) {
    const t = s / LAY;
    const from = down(CHUTE, SLID.to, COIN.h);
    return { at: [CHUTE, mix(from[1], ON_RAIL[1], t), mix(from[2], ON_RAIL[2], t * t)], tilt: mix(TILT, TURN, t), roll: 0 };
  }
  s -= LAY;
  const rolled = (t: number) => ROLL_V * t + (ROLL_A * t * t) / 2;
  if (s < rolls) return { at: [CHUTE + rolled(s), ON_RAIL[1], ON_RAIL[2]], tilt: TURN, roll: rolled(s) / COIN.r };
  const left = CHUTE + rolled(rolls);
  const roll = (left - CHUTE) / COIN.r;
  s -= rolls;
  if (s < TIP) {
    const t = s / TIP;
    const soft = t * t * (3 - 2 * t);
    return { at: [mix(left, x, 1 - (1 - t) ** 2), mix(ON_RAIL[1], TUBE.y, soft), mix(ON_RAIL[2], FALL.from, t * t)], tilt: TURN * (1 - soft), roll };
  }
  s -= TIP;
  if (s < falls) return { at: [x, TUBE.y, FALL.from - FALL.v * s - (FALL.g * s * s) / 2], tilt: 0, roll };
  // one short hop as it lands
  const hop = Math.min(1, (s - falls) / 0.15);
  return { at: [x, TUBE.y, rest + 0.42 * hop * (1 - hop)], tilt: 0.16 * hop * (1 - hop), roll: lands ? roll : 0 };
}

const PILES = [[6], [4, 6], [5, 3, 6], [4, 5, 3, 6]];
const EMPTY = 0.85;

/** Every coin of the run, the last of them for the last tube. */
function planOf(count: number) {
  const pile = PILES[count - 1]!;
  const span = count === 1 ? [W / 2, W / 2] : count === 2 ? [4.4, W - 4.4] : [CHUTE, TUBE.last];
  const centres = pile.map((_, i) => (count === 1 ? span[0]! : mix(span[0]!, span[1]!, i / (count - 1))));
  const landed = pile.map(() => 0);
  const all = pile.reduce((sum, one) => sum + one, 0);
  let release = EMPTY + 0.05;
  const drops = Array.from({ length: all }, (_, j): Drop => {
    // the tube furthest behind goes next, with the last coin kept back
    let tube = count - 1;
    if (j < all - 1)
      pile.forEach((size, i) => {
        const want = (one: number, of: number) => (one + 0.5) / (of - (one === of ? 1 : 0));
        const room = i === count - 1 ? size - 1 : size;
        const best = tube === count - 1 ? pile[tube]! - 1 : pile[tube]!;
        if (landed[i]! < room && (landed[tube]! >= best || want(landed[i]!, room) < want(landed[tube]!, best))) tube = i;
      });
    const x = centres[tube]!;
    const level = landed[tube]!++;
    const way = Math.max(0, x - 0.95 - CHUTE);
    const rolls = (Math.sqrt(ROLL_V ** 2 + 2 * ROLL_A * way) - ROLL_V) / ROLL_A;
    const drop = FALL.from - seatOf(level);
    const falls = (Math.sqrt(FALL.v ** 2 + 2 * FALL.g * drop) - FALL.v) / FALL.g;
    if (j) release += j === all - 1 ? 0.6 : Math.max(0.21, 0.42 - j * 0.05);
    return { tube, x, level, release, rolls, falls, lands: release + SLIDE + LAY + rolls + TIP + falls };
  });
  // coins land in another order than they set off in
  const landings = drops.map((drop) => drop.lands).sort((a, b) => a - b);
  const done = landings.at(-1)!;
  return { centres, drops, landings, done, still: done + 0.7, duration: done + 3.3 };
}
const PLANS = PILES.map((_, i) => planOf(i + 1));

/* ————— the number on the display ————— */

/** The first number in what was typed, counted up inside whatever stands round it. */
function counterOf(text: string) {
  const found = /\d+(?:[.,'’]\d+|[\s\u00a0\u202f]\d{3}(?!\d))*/.exec(text);
  if (!found) return null;
  const shape = found[0];
  const digits = shape.replace(/\D/g, "").length;
  const point = /[.,](\d+)$/.exec(shape);
  const places = point && (point[1]!.length !== 3 || /^0[.,]/.test(shape)) ? point[1]!.length : 0;
  const end = Number(shape.replace(/\D/g, ""));
  const [before, after] = [text.slice(0, found.index), text.slice(found.index + shape.length)];
  return (share: number) => {
    if (share >= 1) return text;
    let left = String(Math.floor(end * Math.max(0, share))).padStart(places + 1, "0").slice(-digits);
    let out = "";
    for (let i = shape.length - 1; i >= 0 && left; i--) {
      const digit = /\d/.test(shape[i]!);
      out = (digit ? left.at(-1)! : shape[i]!) + out;
      if (digit) left = left.slice(0, -1);
    }
    return before + out + after;
  };
}

/** Sized once for the finished total, so the figures never change size as they count. */
function Total({ children, x, y, width, size, ref }: { children: string; x: number; y: number; width: number; size: number; ref: React.RefObject<SVGTextElement | null> }) {
  React.useLayoutEffect(() => {
    const fit = () => {
      const el = ref.current;
      if (!el) return;
      const shown = el.textContent;
      el.textContent = children;
      el.style.fontSize = "100px";
      const length = el.getComputedTextLength() / 100;
      el.style.fontSize = `${length > 0 ? Math.min(size, width / length) : size}px`;
      el.textContent = shown;
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [children, width, size, ref]);
  return (
    <g data-finish="glow" style={{ color: "var(--print)" }}>
      <text ref={ref} x={x} y={y} dy="0.35em" style={{ fontSize: size, fontWeight: 700, fontStretch: "112%", letterSpacing: "0.012em" }} />
    </g>
  );
}

/* ————— the hopper ————— */

/** everything above the near half of a circle: what stands in a round hole */
const standing = (x: number, y: number, r: number, z: number) => {
  const arc = Array.from({ length: 25 }, (_, i) => {
    const turn = (135 - i * 7.5) * (Math.PI / 180);
    return at(x + r * Math.cos(turn), y + r * Math.sin(turn), z);
  });
  return pathOf([[-900, arc[0]![1]], ...arc, [1500, arc.at(-1)![1]], [1500, -900], [-900, -900]], true);
};

const HEAP: { r: number; turn: number; z: number; tilt: number; way: number; metal: Metal }[] = [
  { r: 1.5, turn: 225, z: 0.1, tilt: 0.3, way: 0.6, metal: "steel" },
  { r: 1.5, turn: 285, z: 0.02, tilt: 0.34, way: 2, metal: "brass" },
  { r: 1.5, turn: 165, z: 0.05, tilt: 0.28, way: 5.6, metal: "brass" },
  { r: 1.45, turn: 345, z: -0.02, tilt: 0.22, way: 3, metal: "steel" },
  { r: 1.4, turn: 105, z: 0, tilt: 0.24, way: 5, metal: "steel" },
  { r: 1.35, turn: 48, z: -0.12, tilt: 0.12, way: 4, metal: "brass" },
  { r: 0.75, turn: 205, z: 0.5, tilt: 0.3, way: 4.2, metal: "brass" },
  { r: 0.7, turn: 330, z: 0.46, tilt: 0.34, way: 0.2, metal: "steel" },
  { r: 0.62, turn: 85, z: 0.56, tilt: 0.3, way: 1.4, metal: "brass" },
];
const HEAP_LEVEL = BOWL.top - 0.28;

const BOWL_ART = (() => {
  const ring = (r: number, z: number) => pathOf(circleRing(BOWL.x, BOWL.y, r, 72).map(([x, y]) => at(x, y, z)), true);
  const half = (r: number, z: number) =>
    Array.from({ length: 37 }, (_, i) => {
      const turn = (135 - i * 5) * (Math.PI / 180);
      return at(BOWL.x + r * Math.cos(turn), BOWL.y + r * Math.sin(turn), z);
    });
  const [low, high] = [half(BOWL.foot, BOWL.z), half(BOWL.rim, BOWL.top - 0.32)];
  return {
    wall: pathOf([...low, ...high.reverse()], true),
    seat: pathOf(low),
    band: extrude(circleRing(BOWL.x, BOWL.y, BOWL.rim, 72), BOWL.top - 0.34, 0.34, VIEW).fill,
    lip: ring(BOWL.rim, BOWL.top),
    mouth: ring(BOWL.inner, BOWL.top),
    near: pathOf(half(BOWL.inner, BOWL.top)),
    clip: standing(BOWL.x, BOWL.y, BOWL.inner, BOWL.top),
    hit: extrude(circleRing(BOWL.x, BOWL.y, BOWL.rim, 40), BOWL.z, BOWL.top - BOWL.z + 0.3, VIEW).fill,
    x: [at(BOWL.x, BOWL.y, 0)[0] - BOWL.rim * 25, at(BOWL.x, BOWL.y, 0)[0] + BOWL.rim * 25] as const,
  };
})();

function Hopper({ ids, coins }: { ids: string; coins: React.RefObject<(SVGGElement | null)[]> }) {
  const id = React.useId();
  const outline = useOutline();
  const tones = (name: string, stops: [number, string][]) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={BOWL_ART.x[0]} x2={BOWL_ART.x[1]} y1={0} y2={0}>
      {stops.map(([offset, tone]) => (
        <stop key={offset} offset={offset} stopColor={tone} />
      ))}
    </linearGradient>
  );
  return (
    <g data-paint="charcoal">
      <clipPath id={`${id}c`}>
        <path d={BOWL_ART.clip} />
      </clipPath>
      {tones("w", [[0.1, "#36383c"], [0.3, "#55585e"], [0.46, "#3f4146"], [0.9, "#222326"]])}
      {tones("b", [[0, "#44464b"], [0.24, "#6d7077"], [0.44, "#505258"], [1, "#2a2b2e"]])}
      {tones("i", [[0, "#0d0e0f"], [0.5, "#1b1c1f"], [1, "#3c3e43"]])}
      <path d={BOWL_ART.wall} fill={`url(#${id}w)`} />
      <path className="figure-seat" d={BOWL_ART.seat} />
      <path d={BOWL_ART.band} fill={`url(#${id}b)`} />
      <path d={BOWL_ART.lip} fill="#74777e" data-shade="" />
      <path d={BOWL_ART.mouth} fill={`url(#${id}i)`} />
      <g clipPath={`url(#${id}c)`}>
        {HEAP.map((coin, i) => (
          <Coin
            key={i}
            metal={coin.metal}
            plain={outline && i < 6}
            ids={ids}
            ref={(el) => {
              coins.current[i] = el;
            }}
          />
        ))}
      </g>
      <path d={BOWL_ART.near} fill="none" stroke="#8d9098" strokeWidth={0.9} />
    </g>
  );
}

/* ————— a clear tube ————— */

function tubeArt(x: number, floor: number) {
  const foot = Array.from({ length: 25 }, (_, i) => {
    const turn = (135 - i * 7.5) * (Math.PI / 180);
    return at(x + TUBE.r * Math.cos(turn), TUBE.y + TUBE.r * Math.sin(turn), floor);
  });
  const ring = (r: number, z: number) => pathOf(circleRing(x, TUBE.y, r, 48).map(([px, py]) => at(px, py, z)), true);
  const half = (r: number, from: number) =>
    pathOf(
      Array.from({ length: 25 }, (_, i) => {
        const turn = (from + 135 - i * 7.5) * (Math.PI / 180);
        return at(x + r * Math.cos(turn), TUBE.y + r * Math.sin(turn), TUBE.top);
      }),
    );
  const [a, b] = [foot[0]!, foot.at(-1)!];
  const [c, d] = [at(x - TUBE.r * Math.SQRT1_2, TUBE.y + TUBE.r * Math.SQRT1_2, TUBE.top), at(x + TUBE.r * Math.SQRT1_2, TUBE.y - TUBE.r * Math.SQRT1_2, TUBE.top)];
  const strip = (from: number, to: number) => {
    const edge = (z: number) =>
      Array.from({ length: 6 }, (_, i) => {
        const turn = mix(from, to, i / 5) * (Math.PI / 180);
        return at(x + TUBE.r * 0.97 * Math.cos(turn), TUBE.y + TUBE.r * 0.97 * Math.sin(turn), z);
      });
    return pathOf([...edge(DECK + 0.25), ...edge(TUBE.top - 0.18).reverse()], true);
  };
  return {
    body: extrude(circleRing(x, TUBE.y, TUBE.r, 48), floor, TUBE.top - floor, VIEW).fill,
    sides: `${pathOf([c, a])}${pathOf([d, b])}`,
    foot: pathOf(foot),
    // the far half goes behind the coins, the near half in front of them
    lip: ring(TUBE.r, TUBE.top),
    lips: [half(TUBE.r, 180), half(TUBE.r, 0)],
    bores: [half(TUBE.r - 0.13, 180), half(TUBE.r - 0.13, 0)],
    hole: ring(TUBE.r - 0.1, DECK),
    clip: standing(x, TUBE.y, TUBE.r - 0.1, DECK),
    gloss: strip(121, 108),
    glint: strip(-22, -30),
    from: a[0],
    to: b[0],
  };
}

function Rim({ art, side }: { art: ReturnType<typeof tubeArt>; side: 0 | 1 }) {
  return (
    <>
      <path d={art.lips[side]} fill="none" stroke="#75838f" strokeWidth={1} />
      <path data-shade="" d={art.bores[side]} fill="none" stroke="#ffffff" strokeWidth={1.3} opacity={0.9} />
    </>
  );
}

function Plate({ x, w, word, featured }: { x: number; w: number; word: string; featured: boolean }) {
  const outline = useOutline();
  const h = 1.04;
  return (
    <g transform={`translate(${x - w / 2} 0.26)`} data-paint={featured ? "accent" : "paper"}>
      <rect data-shade="" x={-0.05} y={-0.05} width={w + 0.1} height={h + 0.1} rx={0.2} fill="#77746c" opacity={0.75} />
      <rect width={w} height={h} rx={0.16} fill="var(--left)" />
      <path data-shade="" d={`M0.16 0.03H${w - 0.16}`} stroke="var(--rim)" strokeWidth={0.04} strokeLinecap="round" />
      <Words x={0.3} y={h / 2} width={w - 0.6} size={0.92} weight={650} stretch={100} align="middle" style={outline ? { opacity: 1 } : undefined}>
        {word}
      </Words>
    </g>
  );
}

/* nothing of a coin shows until it is out of the slot under the hood */
const MOUTH = HOOD.y + HOOD.d;
const OUT = (() => {
  const z = LID - (MOUTH - CREST) * Math.tan(TILT) + COIN.h / Math.cos(TILT);
  const below = (height: number) => {
    const [a, b] = [at(-30, MOUTH, height), at(60, MOUTH, height)];
    return pathOf([a, b, [b[0], 2000], [a[0], 2000]], true);
  };
  // in lines the hood has no slot, and the coin comes out from under its edge
  return { z, clip: below(z), under: below(HOOD.z) };
})();

export function CoinCounter({
  total = "$12,480",
  line = "Saved this year",
  tubes = TUBES,
  brand = "Acme",
  accent = "#1f7a55",
  playing = true,
  outline = false,
  ...rest
}: CoinCounterProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const coins = React.useRef<(SVGGElement | null)[]>([]);
  const heap = React.useRef<(SVGGElement | null)[]>([]);
  const figures = React.useRef<SVGTextElement>(null);
  const caption = React.useRef<SVGGElement>(null);
  const button = React.useRef<SVGGElement>(null);
  /** where the run was when somebody pressed start: its coins finish falling as the tubes empty */
  const held = React.useRef(Infinity);
  const last = React.useRef(0);
  const id = React.useId();
  const parts = useParts();

  const names = tubes.length ? tubes.slice(0, 4) : [""];
  const plan = PLANS[names.length - 1]!;
  const arts = React.useMemo(() => plan.centres.map((x) => tubeArt(x, outline ? BASE.h : DECK)), [plan, outline]);
  const counter = React.useMemo(() => counterOf(total), [total]);

  const shareAt = (clock: number, until = Infinity) => {
    const { landings } = plan;
    let sum = 0;
    for (const landing of landings) if (landing < until) sum += during(clock, landing, 0.16, ease.out);
    return sum / landings.length;
  };

  const jump = useTimeline({
    frame,
    duration: plan.duration,
    still: plan.still,
    playing,
    parts,
    draw: (now) => {
      last.current = now;
      const emptying = now < EMPTY;
      if (!emptying) held.current = Infinity;
      const before = held.current;
      const clock = emptying ? before + now : now;
      const sink = emptying ? during(now, 0.16, EMPTY - 0.2, ease.in) * 3.6 : 0;

      plan.drops.forEach((drop, i) => {
        const el = coins.current[i];
        if (!el) return;
        const since = clock - drop.release;
        const shown = since > 0 && (!emptying || drop.release < before);
        el.style.display = shown ? "" : "none";
        if (!shown) return;
        const to = flight(Math.min(since, 99), drop);
        if (clock >= drop.lands) to.at[2] += Math.max(0, parts.at(`tube${drop.tube}`)) * (outline ? 0.2 : 0.05 * (drop.level + 1)) - sink;
        pose(el, to);
      });

      const share = emptying ? (before === Infinity ? 1 : shareAt(before)) * (1 - during(now, 0.16, 0.5)) : shareAt(now);
      const finished = share > 0.9999;
      if (figures.current) {
        const text = counter ? counter(finished ? 1 : share) : total;
        if (figures.current.textContent !== text) figures.current.textContent = text;
        figures.current.style.opacity = String(counter ? 1 : mix(0.15, 1, share));
      }
      if (caption.current) caption.current.style.opacity = String(outline ? 1 : mix(0.6, 1, emptying ? share : during(now, plan.done, 0.4, ease.out)));

      // the heap goes down as it is dealt out, and each coin that leaves unsettles the rest
      const level = emptying ? share : shareAt(now + 0.7);
      let stir = 0;
      for (const { release } of plan.drops) if (!emptying && now > release && now < release + 0.4) stir += Math.sin(((now - release) / 0.4) * Math.PI);
      const hand = parts.at("hopper");
      heap.current.forEach((el, i) => {
        const coin = HEAP[i]!;
        const odd = i % 2 ? 1 : -1;
        const turn = (coin.turn + hand * 24) * (Math.PI / 180);
        const lift = Math.max(0, hand) * (0.12 + (i % 3) * 0.07) + stir * 0.035 * (1 + odd * 0.6);
        pose(el, {
          at: [BOWL.x + coin.r * Math.cos(turn), BOWL.y + coin.r * Math.sin(turn), HEAP_LEVEL + coin.z + lift - level * 0.3],
          tilt: coin.tilt + odd * (hand * 0.12 + stir * 0.03),
          way: coin.way + hand * 0.4,
          roll: i * 1.3 + hand * 1.1 * odd,
        });
      });

      const press = Math.max(parts.at("start"), during(now, 0.02, 0.1, ease.out) - during(now, 0.26, 0.22, ease.out));
      place(button.current, VIEW, [0, 0, -0.2 * press]);
    },
  });
  const again = () => {
    if (last.current < EMPTY) return;
    held.current = last.current < plan.done + 0.3 ? last.current : Infinity;
    jump(0.1);
  };

  const label = `A coin counter from ${brand}, sorting coins into tubes marked ${names.join(", ")}. The display counts up to ${total}: ${line}`;
  const plate = Math.min(3.8, (plan.centres[1] ?? 99) - plan.centres[0]! - 0.3);
  const caseRight = CASE.x + CASE.w;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={label}>
      <defs>
        <Metals ids={id} />
        <clipPath id={`${id}out`}>
          <path d={outline ? OUT.under : OUT.clip} />
        </clipPath>
        {arts.map((art, i) => (
          <clipPath key={i} id={`${id}t${i}`}>
            <path d={art.clip} />
          </clipPath>
        ))}
      </defs>

      <Shadow {...BASE} />
      {[[1, BASE.d - 1], [W - 1, 1], [W - 1, BASE.d - 1]].map(([x, y]) => (
        <Cylinder key={`${x}${y}`} x={x!} y={y!} radius={0.6} z={-0.2} h={0.4} bevel={0.04} paint="rubber" />
      ))}
      <Block {...BASE} bevel={0.2} />
      <Cast x={CASE.x} y={CASE.y} w={CASE.w + 0.1} d={CASE.d + 0.35} r={0.7} z={BASE.h} />
      <Shell />
      {outline ? null : <path className="figure-seat" data-paint="white" d={sideSeam(CASE, BASE.h, VIEW)} />}

      {/* the end: a grille for the motor, the switch, the screws that hold the shell */}
      <OnFace face="right" at={[caseRight, FRONT, BROW]} data-paint="white">
        {Array.from({ length: outline ? 5 : 7 }, (_, i) => (
          <Recess key={i} face="right" x={4.1 + i * (outline ? 0.6 : 0.42)} y={0.3} w={0.2} h={1.7} r={0.1} depth={0.07} floor="black" />
        ))}
        <Recess face="right" x={1.3} y={2.6} w={1.4} h={0.9} r={0.12} depth={0.14} floor="black">
          <rect data-shade="" x={0.06} y={0.06} width={0.64} height={0.78} rx={0.06} fill="var(--top)" />
          <rect data-shade="" x={0.7} y={0.06} width={0.64} height={0.78} rx={0.06} fill="var(--right)" />
          {outline ? <path d="M0.7 0V0.9" fill="none" /> : null}
          <path d="M0.38 0.28V0.62" stroke="var(--print)" strokeWidth={0.07} strokeLinecap="round" />
          <circle cx={1.02} cy={0.45} r={0.15} fill="none" stroke="var(--print)" strokeWidth={0.06} opacity={outline ? 1 : 0.7} />
        </Recess>
        <Screw x={0.95} y={0.62} r={0.17} turn={24} />
        <Screw x={6.85} y={4.1} r={0.17} turn={63} />
      </OnFace>
      {outline ? null : <Seam x={0.04} y={0.04} w={W - 0.08} d={BASE.d - 0.08} r={BASE.r} z={0.24} />}

      {/* the lid */}
      <OnFace face="top" at={[0, 0, LID]} data-paint="white">
        <Screw x={CASE.x + 0.75} y={0.92} r={0.17} turn={12} />
        <Screw x={caseRight - 0.72} y={0.92} r={0.17} turn={48} />
        <Words x={6.6} y={4.55} width={3.6} size={0.95} weight={720} stretch={110}>
          {brand}
        </Words>
        <circle data-shade="" cx={BUTTON.x} cy={BUTTON.y} r={BUTTON.r + 0.13} fill="var(--seam)" opacity={0.7} />
      </OnFace>
      <g ref={button} {...parts.press("start", again)}>
        <Cylinder x={BUTTON.x} y={BUTTON.y} radius={BUTTON.r} z={LID - 0.05} h={0.42} bevel={0.12} paint="charcoal" />
        <OnFace face="top" at={[BUTTON.x, BUTTON.y, LID + 0.37]} data-paint="charcoal">
          <path d="M-0.26 -0.36L0.4 0L-0.26 0.36Z" fill={outline ? "none" : "var(--print)"} stroke="var(--print)" strokeWidth={0.1} strokeLinejoin="round" />
        </OnFace>
      </g>

      {/* the display, let into the slope */}
      <g transform={ON_SLOPE} data-paint="glass">
        <rect data-shade="" x={GLASS.x - 0.06} y={GLASS.y - 0.06} width={GLASS.w + 0.12} height={GLASS.h + 0.12} rx={0.36} fill="#8a877f" />
        <rect data-shade="" x={GLASS.x} y={GLASS.y + 0.05} width={GLASS.w + 0.05} height={GLASS.h} rx={0.32} fill="#ffffff" />
        <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} rx={0.32} fill="#202226" />
        <rect data-shade="" x={GLASS.x + 0.16} y={GLASS.y + 0.16} width={GLASS.w - 0.32} height={GLASS.h - 0.32} rx={0.2} fill="#0b0d10" />
        <Total x={GLASS.x + 0.55} y={GLASS.y + 0.95} width={GLASS.w - 1.1} size={1.5} ref={figures}>
          {total}
        </Total>
        <g ref={caption}>
          <Words x={GLASS.x + 0.55} y={GLASS.y + 2.08} width={GLASS.w - 1.1} size={0.76} weight={540} finish="glow">
            {line}
          </Words>
        </g>
        <linearGradient id={`${id}glare`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.02} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.12} />
        </linearGradient>
        <path data-shade="" d={`M${GLASS.x + 6} ${GLASS.y + 0.16}H${GLASS.x + GLASS.w - 0.3}Q${GLASS.x + GLASS.w - 0.16} ${GLASS.y + 0.16} ${GLASS.x + GLASS.w - 0.16} ${GLASS.y + 0.3}V${GLASS.y + GLASS.h - 0.3}Q${GLASS.x + GLASS.w - 0.16} ${GLASS.y + GLASS.h - 0.16} ${GLASS.x + GLASS.w - 0.3} ${GLASS.y + GLASS.h - 0.16}H${GLASS.x + 4.8}Z`} fill={`url(#${id}glare)`} />
      </g>

      {/* the chute: a bent steel sheet from the hood, over the brow and down to the rail */}
      <g data-paint="steel">
        <linearGradient id={`${id}sheet`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#8f959c" />
          <stop offset="0.45" stopColor="#c6cace" />
          <stop offset="1" stopColor="#e6e8ea" />
        </linearGradient>
        <path d={quad([CHUTE - 1, FRONT + 0.03, BROW + 0.02], [CHUTE + 1, FRONT + 0.03, BROW + 0.02], [CHUTE + 1, FRONT + 0.03, RAIL], [CHUTE - 1, FRONT + 0.03, RAIL])} fill="var(--left)" />
        <path d={quad(down(CHUTE - 1, 0.3, 0.03), down(CHUTE + 1, 0.3, 0.03), down(CHUTE + 1, SLOPE, 0.03), down(CHUTE - 1, SLOPE, 0.03))} fill={`url(#${id}sheet)`} />
        <path d={quad(down(CHUTE - 1.1, 0.3, 0.2), down(CHUTE - 0.98, 0.3, 0.2), down(CHUTE - 0.98, SLOPE, 0.2), down(CHUTE - 1.1, SLOPE, 0.2))} fill="var(--top)" data-shade="" />
        <path d={quad(down(CHUTE - 0.98, 0.3, 0.2), down(CHUTE - 0.98, SLOPE, 0.2), down(CHUTE - 0.98, SLOPE, 0), down(CHUTE - 0.98, 0.3, 0))} fill="var(--right)" data-shade="" />
      </g>

      {/* the hopper, and the hood its coins come out from under */}
      <Cast x={BOWL.x - 1.9} y={BOWL.y - 1.9} w={4.4} d={4.3} r={2.1} z={LID} />
      <g {...parts.hover("hopper", FEEL.loose)}>
        <Hopper ids={id} coins={heap} />
        <path d={BOWL_ART.hit} fill="transparent" />
      </g>
      <Block x={HOOD.x} y={HOOD.y} w={HOOD.w} d={HOOD.d} r={0.24} z={HOOD.z} h={HOOD.top - HOOD.z} bevel={0.14} paint="charcoal" />
      <OnFace face="left" at={[CHUTE - 0.95, MOUTH, OUT.z + 0.05]} data-paint="black" data-shade="">
        <rect width={1.9} height={COIN.h / Math.cos(TILT) + 0.02} rx={0.06} fill="#050506" />
      </OnFace>

      {/* the rail the coins roll along */}
      <Cast x={1} y={FRONT} w={W - 2} d={0.7} r={0.1} z={RAIL - 0.7} />
      <Block x={0.9} y={FRONT} w={W - 1.8} d={0.62} r={0.06} z={RAIL - 0.2} h={0.2} bevel={0.03} paint="steel" />

      {arts.map((art, i) => {
        const x = plan.centres[i]!;
        return (
          <g key={`${names.length}${i}`} {...parts.hover(`tube${i}`, FEEL.loose)}>
            <Cast x={x - 1.15} y={TUBE.y - 1.05} w={2.6} d={2.5} r={1.2} z={BASE.h} />
            {outline ? null : <Cylinder x={x} y={TUBE.y} radius={TUBE.r + 0.1} z={BASE.h} h={0.14} bevel={0.04} paint="grey" />}
            {outline ? <path d={art.body} fill="var(--top)" /> : null}
            <path d={art.hole} fill="#1a1b1e" data-shade="" />
            <path data-shade="" d={art.body} fill="#c9d6df" opacity={0.3} />
            <path data-shade="" d={art.lip} fill="#5f6b75" opacity={0.16} />
            <Rim art={art} side={0} />
            <g clipPath={`url(#${id}out)`} style={{ pointerEvents: "none" }}>
              <g clipPath={`url(#${id}t${i})`}>
                {plan.drops.map((drop, j) =>
                  drop.tube === i ? (
                    <Coin
                      key={j}
                      metal={i % 2 === names.length % 2 ? "steel" : "brass"}
                      ids={id}
                      ref={(el) => {
                        coins.current[j] = el;
                      }}
                    />
                  ) : null,
                )}
              </g>
            </g>
            {/* the near side of the glass */}
            <linearGradient id={`${id}g${i}`} gradientUnits="userSpaceOnUse" x1={art.from} x2={art.to} y1={0} y2={0}>
              <stop offset="0" stopColor="#5b6b78" stopOpacity={0.5} />
              <stop offset="0.07" stopColor="#8fa0ad" stopOpacity={0.12} />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity={0} />
              <stop offset="0.92" stopColor="#7d8d99" stopOpacity={0.14} />
              <stop offset="1" stopColor="#46535e" stopOpacity={0.55} />
            </linearGradient>
            <path data-shade="" d={art.body} fill={`url(#${id}g${i})`} />
            <path data-shade="" d={art.gloss} fill="#ffffff" opacity={0.62} />
            <path data-shade="" d={art.glint} fill="#ffffff" opacity={0.3} />
            <path d={art.foot} fill="none" stroke="#56636e" strokeWidth={0.9} opacity={outline ? 1 : 0.6} />
            <path d={art.sides} fill="none" stroke="#6c7a86" strokeWidth={0.9} opacity={outline ? 1 : 0.75} />
            <Rim art={art} side={1} />
            <path d={art.body} fill="transparent" />
          </g>
        );
      })}

      {/* the near wall of the chute stands in front of what slides down it */}
      <g data-paint="steel" style={{ pointerEvents: "none" }}>
        <path d={quad(down(CHUTE + 0.98, 0.72, 0.22), down(CHUTE + 1.1, 0.72, 0.22), down(CHUTE + 1.1, SLOPE - 0.1, 0.22), down(CHUTE + 0.98, SLOPE - 0.1, 0.22))} fill="var(--rim)" data-shade="" />
        <path d={quad(down(CHUTE + 1.1, 0.72, 0.22), down(CHUTE + 1.1, SLOPE - 0.1, 0.22), down(CHUTE + 1.1, SLOPE - 0.1, 0), down(CHUTE + 1.1, 0.72, 0))} fill="var(--right)" data-shade="" />
      </g>

      <OnFace face="left" at={[0, BASE.d, BASE.h]}>
        {names.map((word, i) => (
          <Plate key={i} x={plan.centres[i]!} w={plate} word={word} featured={i === names.length - 1} />
        ))}
      </OnFace>
    </Figure>
  );
}
