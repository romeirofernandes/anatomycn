"use client";

import * as React from "react";
import {
  during,
  ease,
  FEEL,
  fade,
  Figure,
  type FigureBaseProps,
  mix,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type TrophyProps = FigureBaseProps & {
  /** cut into the plate, a letter at a time */
  title?: string;
  /** the smaller line under it */
  line?: string;
  /** on the cup, inside the laurel: a place, a year, a count */
  number?: string;
  /** on the cup, under the laurel */
  brand?: string;
};

/* a two-handled presentation cup, 190 mm tall and 150 mm across the mouth, gilt
   and polished, on a turned black plinth 230 mm wide. One unit is 25 mm */
const PLINTH = 3.2;
const DRUM = 4.3;
const PLATE = { r: DRUM + 0.05, low: 0.74, high: 2.64, half: 0.95 };
const BOWL_R = 2.78;
const LIP = 7.8;

/*
  Everything here is turned on one axis that stands at the world's origin, so
  the drawing thinks in what the reader sees: `a` to the right, `b` toward them,
  `z` up. A heading is 0 toward the reader and positive to the right.
*/
const world = (a: number, b: number, z: number): Point3 => [(a + b) * Math.SQRT1_2, (b - a) * Math.SQRT1_2, z];
const VIEW = viewOf([world(-7.6, 0, 0), world(7.6, 0, 0), world(0, 4.75, 0), world(0, -3.1, PLINTH + LIP)], 24);
const at = (a: number, b: number, z: number): Flat => iso(world(a, b, z), VIEW);
const [AX, AY] = at(0, 0, 0);
const ACROSS = at(1, 0, 0)[0] - AX;
const TOWARD = at(0, 1, 0)[1] - AY;
const UP = AY - at(0, 0, 1)[1];
const f = (value: number) => value.toFixed(2);

/** the plane that touches a drum at a heading: x runs right, y runs down */
const tangent = (heading: number, radius: number, z: number) => {
  const [s, c] = [Math.sin(heading), Math.cos(heading)];
  const [x, y] = at(radius * s, radius * c, z);
  return `matrix(${(ACROSS * c).toFixed(3)} ${(-TOWARD * s).toFixed(3)} 0 ${UP.toFixed(3)} ${f(x)} ${f(y)})`;
};

/* ————— turned metal ————— */

type Ring = readonly [radius: number, z: number];

const curve = (p: Ring, q: Ring, r: Ring, s: Ring, steps: number, from = 0): Ring[] =>
  Array.from({ length: steps + 1 - from }, (_, i) => {
    const t = (i + from) / steps;
    const u = 1 - t;
    const on = (k: 0 | 1) => u ** 3 * p[k] + 3 * u * u * t * q[k] + 3 * u * t * t * r[k] + t ** 3 * s[k];
    return [on(0), on(1)] as const;
  });

const lift = (rings: Ring[], z: number): Ring[] => rings.map(([r, h]) => [r, h + z] as const);
const bead = (r: number, z: number, h: number, out: number): Ring[] =>
  [-1, -0.6, 0, 0.6, 1].map((t) => [r + out * Math.sqrt(1 - t * t), z + (h * t) / 2] as const);

const FOOT = lift([[2.05, 0], [2.08, 0.06], [2.06, 0.15], [1.98, 0.2], [1.84, 0.22]], PLINTH);
const RISE = lift([[1.78, 0.22], [1.76, 0.32], ...curve([1.7, 0.36], [1.35, 0.62], [0.5, 0.62], [0.42, 1.4], 12)], PLINTH);
const KNOP = lift([...bead(0.44, 1.42, 0.14, 0.14), ...Array.from({ length: 9 }, (_, i): Ring => {
  const t = -0.9 + (i / 8) * 1.8;
  return [0.34 + 0.4 * Math.sqrt(1 - t * t), 1.82 + 0.34 * t];
}), ...bead(0.44, 2.22, 0.14, 0.12)], PLINTH);
const BASIN = curve([0.44, 2.26], [1.7, 2.4], [2.72, 3.1], [BOWL_R, 4.12], 12);
const WALL = [...curve([BOWL_R, 4.2], [2.86, 5.3], [2.5, 6.5], [3.02, 7.62], 13), [3.07, 7.68], [3.1, 7.74], [3.08, LIP]] as Ring[];
const CUP: Ring[][] = [FOOT, RISE, KNOP, lift(BASIN, PLINTH), lift(bead(BOWL_R - 0.02, 4.16, 0.17, 0.1), PLINTH), lift(WALL, PLINTH)];
const STONE: Ring[][] = [
  [[4.62, 0], [4.7, 0.05], [4.72, 0.24], [4.68, 0.34], [4.58, 0.4], [4.44, 0.42], [DRUM, 0.5]],
  [[DRUM, 0.5], [DRUM, 2.86], [4.27, 2.92], [4.2, 2.96]],
  [[4.02, 2.96], [4.02, 3.08], [3.98, 3.16], [3.9, PLINTH]],
];

const GOLD = ["#3d2408", "#7c5216", "#bd8a31", "#e2b65a", "#f7dd9c", "#fffbea"];
const BLACK = ["#08080a", "#141517", "#232428", "#393b41", "#6d7079", "#c3c6cd"];

const ramp = (colors: string[], t: number) => {
  const spot = Math.min(0.9999, Math.max(0, t)) * (colors.length - 1);
  const [one, two] = [colors[Math.floor(spot)]!, colors[Math.floor(spot) + 1]!];
  const part = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(mix(part(one, i), part(two, i), spot % 1)).toString(16).padStart(2, "0")).join("")}`;
};

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** 1 inside a window, soft at its edges */
const pane = (value: number, middle: number, half: number, soft: number) => 1 - smooth(half - soft, half + soft, Math.abs(value - middle));

/**
 * How bright polished metal is where it leans `tilt` up and faces `heading`: it
 * shows whatever it mirrors, and what stands round it here is a photographer's
 * studio. A big soft window on the left, a strip light on the right, black cards
 * between them, a pale ceiling and the dark plinth below.
 */
const mirrored = (heading: number, tilt: number) => {
  const n = [Math.cos(tilt) * Math.sin(heading), Math.cos(tilt) * Math.cos(heading), Math.sin(tilt)] as const;
  const [vb, vz] = [Math.cos(Math.PI / 6), 0.5];
  const facing = 2 * (n[1] * vb + n[2] * vz);
  const r = [facing * n[0], facing * n[1] - vb, facing * n[2] - vz] as const;
  const round = Math.atan2(r[0], r[1]);
  const high = Math.asin(Math.max(-1, Math.min(1, r[2])));
  let lit = 0.6 - 0.1 * smooth(-0.2, 1.2, round);
  lit = mix(lit, 0.2, pane(round, 0.98, 0.2, 0.2));
  lit = mix(lit, 0.26, pane(round, -2.2, 0.22, 0.24));
  lit = mix(lit, 0.98, pane(round, -1.36, 0.42, 0.24));
  lit = mix(lit, 0.86, pane(round, 1.62, 0.2, 0.16));
  lit = mix(lit, 0.24, pane(round, 2.3, 0.26, 0.3));
  lit = mix(lit, 0.82, smooth(0.5, 1.25, high));
  return mix(lit, 0.3, smooth(-0.62, -1.15, high) * 0.8);
};

const HEADINGS = [-90, -72, -58, -46, -34, -20, 2, 22, 36, 48, 60, 74, 90].map((deg) => (deg * Math.PI) / 180);

/** the convex outline of two rings on the axis, one path */
const barrel = ([r1, z1]: Ring, [r2, z2]: Ring) => {
  const [low, high] = [AY - z1 * UP, AY - z2 * UP];
  const drop = (low - high) / TOWARD;
  // where a line leans on both ellipses
  const k = Math.max(-1, Math.min(1, (r2 - r1) / (drop || 1e-6)));
  if (Math.abs(r2 - r1) >= drop) {
    const [r, y] = r1 > r2 ? [r1, low] : [r2, high];
    return `M${f(AX - r * ACROSS)} ${f(y)}a${f(r * ACROSS)} ${f(r * TOWARD)} 0 1 1 ${f(2 * r * ACROSS)} 0a${f(r * ACROSS)} ${f(r * TOWARD)} 0 1 1 ${f(-2 * r * ACROSS)} 0Z`;
  }
  const c = Math.sqrt(1 - k * k);
  const spot = (r: number, y: number, side: number) => `${f(AX + side * r * c * ACROSS)} ${f(y + r * k * TOWARD)}`;
  const arc = (r: number, large: number) => `A${f(r * ACROSS)} ${f(r * TOWARD)} 0 ${large} 1 `;
  return `M${spot(r1, low, -1)}L${spot(r2, high, -1)}${arc(r2, k > 0 ? 1 : 0)}${spot(r2, high, 1)}L${spot(r1, low, 1)}${arc(r1, k > 0 ? 0 : 1)}${spot(r1, low, -1)}Z`;
};

const slicesOf = (rings: Ring[], colors: string[], gloss: number) => {
  const tilts = rings.slice(1).map((top, i) => Math.atan2(rings[i]![0] - top[0], top[1] - rings[i]![1]));
  const usual = tilts.reduce((sum, tilt) => sum + tilt, 0) / tilts.length;
  // a long curve is held nearer its usual slope, or its slices would show as steps
  const hold = rings.length > 10 ? 0.55 : 1;
  return rings.slice(1).map((top, i) => {
    const base = rings[i]!;
    const tilt = mix(usual, tilts[i]!, hold);
    // a slope that lies nearly flat shows little but the ceiling
    const pale = 0.8 * smooth(0.3, 0.75, tilt);
    return { d: barrel(base, top), r: Math.max(base[0], top[0]), tones: HEADINGS.map((h) => ramp(colors, mix(mirrored(h, tilt), 0.74 - 0.12 * Math.sin(h), pale) * gloss)) };
  });
};

/**
 * Something turned on a lathe: thin barrels, low to high, each mirroring the
 * room at its own slope. From above, a higher one is always the nearer one.
 */
function Turned({ parts, colors, gloss = 1 }: { parts: Ring[][]; colors: string[]; gloss?: number }) {
  const id = React.useId();
  const outline = useOutline();
  const slices = React.useMemo(() => parts.map((rings) => slicesOf(rings, colors, gloss)), [parts, colors, gloss]);
  if (outline)
    return slices.map((part, i) => {
      // one line round all of them: the lines first, then the fills over the inner half
      const d = part.map((slice) => slice.d).join("");
      return (
        <g key={i}>
          <path d={d} data-tube="edge" style={{ strokeWidth: 2.3 }} />
          <path d={d} data-tube="core" style={{ strokeWidth: 0.01 }} />
        </g>
      );
    });
  return slices.map((part, i) =>
    part.map((slice, j) => (
      <React.Fragment key={`${i}.${j}`}>
        <linearGradient id={`${id}${i}.${j}`} gradientUnits="userSpaceOnUse" x1={AX - slice.r * ACROSS} x2={AX + slice.r * ACROSS} y1={0} y2={0}>
          {slice.tones.map((tone, k) => (
            <stop key={k} offset={((Math.sin(HEADINGS[k]!) + 1) / 2).toFixed(3)} stopColor={tone} />
          ))}
        </linearGradient>
        <path d={slice.d} fill={`url(#${id}${i}.${j})`} />
      </React.Fragment>
    )),
  );
}

const ellipse = (r: number, z: number) => ({ cx: AX, cy: AY - z * UP, rx: r * ACROSS, ry: r * TOWARD });

/** the reader's half of a ring, between two headings */
const sweep = (r: number, z: number, from: number, to: number, steps = 24): Flat[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const h = mix(from, to, i / steps);
    return at(r * Math.sin(h), r * Math.cos(h), z);
  });

/* ————— on the bowl ————— */

/** the wall's radius at a height above the plinth */
const wallAt = (z: number) => {
  const i = Math.max(1, WALL.findIndex((ring) => ring[1] >= z));
  const [[r1, z1], [r2, z2]] = [WALL[i - 1]!, WALL[i]!];
  return mix(r1, r2, (z - z1) / (z2 - z1));
};
/** `u` along the wall, `z` above the plinth */
const onWall = (u: number, z: number): Flat => {
  const r = wallAt(z);
  return at(r * Math.sin(u / r), r * Math.cos(u / r), z + PLINTH);
};

const LAUREL = { z: 6.12, r: 0.92 };
/** one leaf, from its stalk to its tip, on the wall */
const leaf = (angle: number, radius: number, side: number, turn: number, length: number, width: number) => {
  const root = [side * radius * Math.sin(angle), -radius * Math.cos(angle)] as const;
  // along the branch, then leaning out of it
  const way = angle + turn;
  const dir = [side * Math.cos(way), Math.sin(way)] as const;
  const across = [-dir[1], dir[0]] as const;
  const point = (t: number, w: number) => onWall(root[0] + dir[0] * t * length + across[0] * w * width, LAUREL.z + root[1] + dir[1] * t * length + across[1] * w * width);
  const edge = [0, 0.18, 0.4, 0.62, 0.82, 1];
  const belly = (t: number) => Math.sin(Math.PI * t ** 0.85) / 2;
  return pathOf([...edge.map((t) => point(t, belly(t))), ...edge.slice(1, -1).reverse().map((t) => point(t, -belly(t)))], true);
};
const branches = (count: number, both: boolean) =>
  [-1, 1]
    .flatMap((side) =>
      Array.from({ length: count }, (_, i) => {
        const angle = mix(0.34, 2.28, i / (count - 1));
        return leaf(angle, LAUREL.r, side, -0.5, 0.44, 0.18) + (both ? leaf(angle + 0.06, LAUREL.r - 0.03, side, 0.62, 0.35, 0.15) : "");
      }),
    )
    .join("");
const LEAVES = branches(7, true);
const FEW_LEAVES = branches(6, false);

/* ————— letters that go round ————— */

type Letters = { heading: number; el: SVGGElement }[];

/**
 * A line of lettering cut into a drum. Every letter lies in the plane that
 * touches the drum where it is, so the line turns away at its ends. It is
 * measured whole, kerning included, and set smaller when it is too long.
 */
function Wrapped({
  children,
  radius,
  z,
  width,
  size,
  weight,
  stretch = 100,
  ink,
  lip,
  lettersRef,
}: {
  children: string;
  radius: number;
  z: number;
  /** along the drum */
  width: number;
  size: number;
  weight: number;
  stretch?: number;
  ink: string;
  lip: string;
  /** filled with where each letter ended up, for whoever cuts them */
  lettersRef?: React.RefObject<Letters>;
}) {
  const probe = React.useRef<SVGTextElement>(null);
  const group = React.useRef<SVGGElement>(null);
  React.useLayoutEffect(() => {
    const set = () => {
      const el = probe.current;
      if (!el || !group.current) return;
      const length = el.textContent ? el.getComputedTextLength() / 100 : 0;
      const fit = length > 0 ? Math.min(size, width / length) : size;
      const placed: Letters = [];
      for (const glyph of group.current.children as Iterable<SVGGElement>) {
        const i = Number(glyph.dataset.at);
        const middle = (el.getStartPositionOfChar(i).x + el.getEndPositionOfChar(i).x) / 200 - length / 2;
        const heading = (middle * fit) / radius;
        glyph.setAttribute("transform", tangent(heading, radius, z));
        glyph.style.fontSize = `${fit}px`;
        placed.push({ heading, el: glyph });
      }
      if (lettersRef) lettersRef.current = placed;
    };
    set();
    let live = true;
    document.fonts?.ready.then(() => live && set());
    return () => {
      live = false;
    };
  }, [children, radius, z, width, size, weight, stretch, lettersRef]);

  const type = { fontWeight: weight, fontStretch: `${stretch}%` };
  let index = 0;
  const glyphs = [...children].flatMap((char) => {
    const i = index;
    index += char.length;
    return char.trim() ? [{ char, i }] : [];
  });
  return (
    <g data-paint="brass">
      <text ref={probe} style={{ ...type, fontSize: 100, opacity: 0 }} xmlSpace="preserve">
        {children}
      </text>
      <g ref={group}>
        {glyphs.map(({ char, i }) => (
          <g key={i} data-at={i}>
            <text data-echo="" textAnchor="middle" dx="0.03em" dy="0.4em" style={{ ...type, fontSize: "inherit", fill: lip }}>
              {char}
            </text>
            <text textAnchor="middle" dy="0.35em" style={{ ...type, fontSize: "inherit", fill: ink }}>
              {char}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}

/* ————— handles ————— */

const bezier = (p: Flat[], steps = 18): Flat[] =>
  Array.from({ length: (p.length - 1) / 3 }, (_, i) => p.slice(i * 3, i * 3 + 4)).flatMap(([a, b, c, d], part) =>
    curve(a!, b!, c!, d!, steps, part ? 1 : 0).map(([x, y]): Flat => [x, y]),
  );

/** a bar that follows a line, `width` px wide along it */
const bar = (line: Flat[], width: (t: number) => number, shift: Flat = [0, 0]) => {
  const sides = line.map(([x, y], i) => {
    const [p, q] = [line[Math.max(0, i - 1)]!, line[Math.min(line.length - 1, i + 1)]!];
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    const by = width(i / (line.length - 1)) / 2 / (Math.hypot(dx, dy) || 1);
    return [[x - dy * by + shift[0], y + dx * by + shift[1]], [x + dy * by + shift[0], y - dx * by + shift[1]]] as [Flat, Flat];
  });
  return pathOf([...sides.map((side) => side[0]), ...sides.map((side) => side[1]).reverse()], true);
};

const handle = (side: number) =>
  bezier([[2.6, 6.55], [3.05, 7.75], [4.75, 7.75], [4.72, 6.1], [4.7, 4.85], [3.3, 4.75], [2.5, 3.62]]).map(([a, z]) => at(a * side, 0, z + PLINTH));
/** the scroll the maker ends the bar in, clear of the bowl */
const scroll = (side: number) =>
  bezier([[3.36, 4.42], [3.75, 4.3], [3.95, 3.95], [3.72, 3.72], [3.55, 3.56], [3.34, 3.7], [3.44, 3.86]], 12).map(([a, z]) => at(a * side, 0, z + PLINTH));

const thick = (t: number) => ACROSS * mix(0.27, 0.4, Math.sin(Math.PI * t) ** 1.3);
const thin = (t: number) => ACROSS * mix(0.24, 0.1, t);

function Bar({ line, width }: { line: Flat[]; width: (t: number) => number }) {
  const outline = useOutline();
  if (outline) return <path d={bar(line, width)} fill="var(--left)" />;
  const by = ACROSS * 0.026;
  const layers: [share: number, shift: number, color: string][] = [
    [1, 0, "#6b4511"],
    [0.86, 0.5, "#a87625"],
    [0.68, 1, "#d2a147"],
    [0.46, 1.6, "#efcb7c"],
    [0.2, 2.1, "#fff6d8"],
  ];
  return layers.map(([share, shift, color]) => (
    <path key={color} d={bar(line, (t) => width(t) * share, [-shift * by, -shift * by])} fill={color} />
  ));
}

/* ————— the ribbon ————— */

const KNOT = at(4.74, 0.2, 6.0 + PLINTH);
const RIB = ACROSS * 0.5;
/** a tail hanging from the knot; `sway` carries its end across more than its root */
const tail = (lean: number, length: number, sway: number, late: number) => {
  const line = Array.from({ length: 15 }, (_, i): Flat => {
    const t = i / 14;
    const x = lean * t ** 1.2 + 0.09 * Math.sin(t * 5.2 + lean * 3) + sway * t ** 1.7 + late * Math.sin(t * 3) * 0.3;
    return [x * ACROSS, (length * t - Math.abs(sway) * 0.16 * t * t) * ACROSS];
  });
  const half = (t: number) => (RIB / 2) * mix(0.5, 1, Math.min(1, t * 2.6));
  const left = line.map(([x, y], i): Flat => [x - half(i / 14), y + half(i / 14) * 0.12]);
  const right = line.map(([x, y], i): Flat => [x + half(i / 14), y - half(i / 14) * 0.12]);
  const end = line.at(-1)!;
  return pathOf([...left, [end[0], end[1] - RIB * 0.5], ...right.reverse()], true);
};
const TAILS = [
  { lean: 0.62, length: 2.7 },
  { lean: -0.16, length: 3.15 },
];
const u = (x: number, y: number) => `${f(x * ACROSS)} ${f(y * ACROSS)}`;
/** one loop of the bow: the near side of the band, and the inside you see through it */
const loop = (side: number) => ({
  out: `M${u(0, -0.1)}C${u(side * 0.4, -0.72)} ${u(side * 1.12, -0.88)} ${u(side * 1.26, -0.46)}C${u(side * 1.36, -0.08)} ${u(side * 0.72, 0.28)} ${u(0, 0.13)}Z`,
  hole: `M${u(side * 0.44, -0.26)}C${u(side * 0.72, -0.56)} ${u(side * 1.06, -0.62)} ${u(side * 1.12, -0.42)}C${u(side * 1.08, -0.24)} ${u(side * 0.76, -0.16)} ${u(side * 0.44, -0.26)}Z`,
});
const LOOPS = [loop(-1), loop(1)];
const KNOT_D = `M${u(-0.19, -0.17)}C${u(-0.06, -0.24)} ${u(0.08, -0.24)} ${u(0.2, -0.16)}C${u(0.25, -0.04)} ${u(0.24, 0.1)} ${u(0.18, 0.2)}C${u(0.06, 0.26)} ${u(-0.08, 0.26)} ${u(-0.2, 0.19)}C${u(-0.26, 0.08)} ${u(-0.25, -0.06)} ${u(-0.19, -0.17)}Z`;

/* ————— confetti ————— */

/** where each piece comes to rest, how far out it falls, how it lies, and when it lets go */
const PIECES = [
  { a: -6.35, air: 6.98, b: 0.9, turn: 0.5, paint: "brass", w: 0.52, d: 0.25, late: 0.47, time: 1.45 },
  { a: 6.55, air: 6.75, b: 0.2, turn: 1.9, paint: "accent", w: 0.52, d: 0.25, late: 0.55, time: 1.6 },
  { a: -5.3, air: 7.43, b: 2.7, turn: 2.2, paint: "accent", w: 0.5, d: 0.25, late: 0.03, time: 1.7 },
  { a: 5.45, air: 6.41, b: 2.55, turn: 0.35, paint: "brass", w: 0.52, d: 0.25, late: 0.12, time: 1.55 },
  { a: -7.1, air: 6.56, b: -0.9, turn: 1.3, paint: "steel", w: 0.44, d: 0.24, late: 0.72, time: 1.5 },
  { a: 7.15, air: 6.72, b: 1.35, turn: 2.7, paint: "steel", w: 0.44, d: 0.24, late: 0.22, time: 1.5 },
  { a: -6.75, air: 7.48, b: 2.15, turn: 2.9, paint: "brass", w: 0.44, d: 0.24, late: 0.22, time: 1.65 },
  { a: 6.75, air: 6.48, b: -1.5, turn: 0.9, paint: "brass", w: 0.44, d: 0.24, late: 0.74, time: 1.4 },
  { a: -5.75, air: 6.3, b: -1.7, turn: 0.2, paint: "accent", w: 0.44, d: 0.24, late: 0.5, time: 1.35 },
  { a: 4.8, air: 6.52, b: 3.55, turn: 2.35, paint: "accent", w: 0.44, d: 0.24, late: 0.01, time: 1.6 },
] as const;
const FALL = 8.6;

const cutting = ({ a, b, turn, w, d }: (typeof PIECES)[number]) => {
  const [x0, y0] = at(a, b, 0);
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  return pathOf(
    [[-w, -d], [w, -d], [w, d], [-w, d]].map(([p, q]): Flat => {
      const [x, y] = at(a + (p! * c - q! * s) / 2, b + (p! * s + q! * c) / 2, 0);
      return [x - x0, y - y0];
    }),
    true,
  );
};

/* ————— the loop ————— */

const CUT = 0.45;
const CUT_TITLE = 1.7;
const CUT_LINE = CUT + CUT_TITLE + 0.2;
const CUT_NOTE = 1;
const GLINT = CUT_LINE + CUT_NOTE + 0.15;
const SHOWER = GLINT + 0.35;
const STILL = SHOWER + 2.5;
const CLEAR = STILL + 2.9;
const DURATION = CLEAR + 0.75;

/** a sway that dies away, from the moment something moved the air */
const flutter = (since: number) => (since < 0 ? 0 : Math.sin(since * 5.4) * Math.exp(-since * 1.7));

/** a stripe of light at one heading, following the profile: once up the foot, once up the bowl */
const GLEAMS = [[...FOOT.slice(1), ...RISE.slice(0, 9)], [...CUP[3]!.slice(5), ...CUP[5]!]];
const gleam = (heading: number, half: number) =>
  GLEAMS.map((rings) => {
    const edge = (h: number) => rings.map(([r, z]) => at(r * Math.sin(h), r * Math.cos(h), z));
    return pathOf([...edge(heading - half), ...edge(heading + half).reverse()], true);
  }).join("");

/** the cup rocks on the edge of its foot; the drawing's two axes have different lengths */
const rock = (degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  const [c, s, k] = [Math.cos(angle), Math.sin(angle), UP / ACROSS];
  const [px, py] = at(degrees < 0 ? -2.05 : 2.05, 0, PLINTH);
  const m = [c, s * k, -s / k, c] as const;
  return `translate(0 0) matrix(${m.map((v) => v.toFixed(5)).join(" ")} ${f(px - m[0] * px - m[2] * py)} ${f(py - m[1] * px - m[3] * py)})`;
};

const INK = "#4a3009";
const plateEdge = (r: number, inset: number) => {
  const half = PLATE.half - inset / r;
  return pathOf([...sweep(r, PLATE.high - inset, -half, half), ...sweep(r, PLATE.low + inset, half, -half)], true);
};
const HIT_CUP = [FOOT, RISE, KNOP, CUP[3]!, CUP[5]!].map((rings) => barrelsOf(rings)).join("");
function barrelsOf(rings: Ring[]) {
  return rings.slice(1).map((ring, i) => barrel(rings[i]!, ring)).join("");
}

export function Trophy({
  title = "Best new product",
  line = "Voted by 2,400 teams",
  number = "1",
  brand = "Acme",
  accent = "#c4232f",
  playing = true,
  outline = false,
  ...rest
}: TrophyProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const cup = React.useRef<SVGGElement>(null);
  const shine = React.useRef<SVGPathElement>(null);
  const polish = React.useRef<SVGPathElement>(null);
  const sheen = React.useRef<SVGGElement>(null);
  const spark = React.useRef<SVGGElement>(null);
  const bow = React.useRef<SVGGElement>(null);
  const tails = React.useRef<(SVGPathElement | null)[]>([]);
  const pieces = React.useRef<(SVGGElement | null)[]>([]);
  const titled = React.useRef<Letters>([]);
  const lined = React.useRef<Letters>([]);
  const clock = React.useRef(STILL);
  const side = React.useRef(0);
  const id = React.useId();
  const parts = useParts();

  const alone = !line.trim() || !title.trim();
  const middle = (PLATE.low + PLATE.high) / 2;
  const [titleZ, lineZ] = alone ? [middle, middle] : [middle + 0.34, middle - 0.46];

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const gone = during(now, CLEAR + 0.05, 0.45, ease.linear);

      /* the cutter: a letter is white hot as the light leaves it, then cools to a dark cut */
      const cut = (letters: Letters, start: number, length: number) =>
        letters.forEach(({ el, heading }, i) => {
          const since = now - start - ((i + 0.5) / letters.length) * length;
          const wiped = smooth(0, 0.35, gone * 1.35 - (heading / PLATE.half + 1) / 2);
          fade(el, Math.min(1, Math.max(0, since / 0.09)) * (1 - wiped));
          const heat = Math.max(0, 1 - Math.max(0, since) / 0.55);
          (el.lastElementChild as SVGTextElement).style.fill = heat > 0.5
            ? `color-mix(in oklab, #fff3cf ${f(heat * 200 - 100)}%, #e0851c)`
            : `color-mix(in oklab, #e0851c ${f(heat * 200)}%, ${INK})`;
        });
      cut(titled.current, CUT, CUT_TITLE);
      cut(lined.current, CUT_LINE, CUT_NOTE);
      if (spark.current) {
        const first = now < CUT + CUT_TITLE + 0.1;
        const [letters, start, length, z] = first ? [titled.current, CUT, CUT_TITLE, titleZ] : [lined.current, CUT_LINE, CUT_NOTE, lineZ];
        const t = (now - start) / length;
        const lit = letters.length ? smooth(-0.08, 0, t) * (1 - smooth(1, 1.08, t)) : 0;
        spark.current.style.opacity = String(lit);
        if (lit > 0) {
          const spot = Math.min(letters.length - 1, Math.max(0, t * letters.length - 0.5));
          const [one, two] = [letters[Math.floor(spot)]!, letters[Math.ceil(spot)]!];
          const heading = mix(one.heading, two.heading, spot % 1);
          const [x, y] = at(PLATE.r * Math.sin(heading), PLATE.r * Math.cos(heading), z + 0.16 * Math.sin(now * 34));
          spark.current.setAttribute("transform", `translate(${f(x)} ${f(y)})`);
        }
      }

      /* light on the cup: once in the loop, and whenever it is rubbed */
      const pass = (el: SVGPathElement | null, t: number) => {
        if (!el) return;
        const on = t > 0.002 && t < 0.998;
        el.style.opacity = String(on ? Math.sin(Math.PI * t) ** 0.6 * 0.85 : 0);
        if (on) {
          // a broad window and the thin bar beside it
          const heading = mix(-1.5, 1.4, t);
          el.setAttribute("d", gleam(heading, 0.11) + gleam(heading + 0.2, 0.025));
        }
      };
      pass(shine.current, during(now, GLINT, 1.15, (t) => t * t * (3 - 2 * t)));
      pass(polish.current, parts.at("polish"));
      sheen.current?.setAttribute("transform", `translate(${f(mix(-1.3, 1.3, parts.at("plate")) * DRUM * ACROSS)} 0)`);

      /* the ribbon hangs from the cup, so it feels the cup move too */
      const tilt = parts.at("cup") * 3.4 + parts.at("knock");
      cup.current?.setAttribute("transform", rock(tilt));
      const air = flutter(now - SHOWER) * 0.42 + flutter((now - CLEAR + DURATION) % DURATION) * 0.5;
      const sway = air + parts.at("ribbon") * 0.62 - tilt * 0.09;
      TAILS.forEach(({ lean, length }, i) => {
        const d = tail(lean, length, sway * (i ? 0.86 : 1), sway * (i ? -0.3 : 0.25));
        tails.current[i]?.setAttribute("d", d);
      });
      bow.current?.setAttribute("transform", `rotate(${f(-tilt * 0.5 - sway * 7)})`);

      /* foil falls flat side down, side to side, and is blown off at the end */
      PIECES.forEach((piece, i) => {
        const el = pieces.current[i];
        if (!el) return;
        const t = Math.min(1, Math.max(0, (now - SHOWER - piece.late) / piece.time));
        const left = 1 - t;
        const out = during(now, CLEAR + 0.04 * (i % 4), 0.5, (v) => v * v);
        const away = Math.sign(piece.a);
        const swing = Math.sin(left * 7 + i) * Math.min(1, left * 1.6) * 0.2;
        // it comes down clear of the handles and the ribbon, and slips in under them at the end
        const a = mix(piece.a, away * piece.air, smooth(0, 0.42, left));
        const [x, y] = at(a + swing + out * away * 0.5, piece.b, FALL * left ** 1.12 + Math.sin(out * Math.PI) * 0.25);
        const spin = left * (i % 2 ? 260 : -220) + out * away * 40;
        const flat = Math.cos(left * Math.PI * (4 + (i % 3) * 2));
        el.setAttribute("transform", `translate(${f(x)} ${f(y)}) rotate(${f(spin)}) scale(1 ${Math.abs(flat) < 0.12 ? 0.12 : f(flat)})`);
        fade(el, Math.min(1, t * 7) * (1 - out), outline);
      });
    },
  });

  // straight from the finished cup the plate is wiped first; anything half done just starts over
  const again = () => {
    if (clock.current >= STILL - 0.4 && clock.current < CLEAR) jump(CLEAR);
    else if (clock.current < GLINT) jump(CUT - 0.1);
  };
  const rub = () => {
    side.current = 1 - side.current;
    parts.to("polish", side.current, [26, 10.2]);
    parts.kick("knock", side.current ? 26 : -26, [170, 11]);
  };

  const confetti = (near: boolean) =>
    PIECES.map((piece, i) =>
      piece.b > 0 === near ? (
        <g key={i} ref={(el) => void (pieces.current[i] = el)} data-paint={piece.paint}>
          <path d={cutting(piece)} fill={i % 3 ? "var(--left)" : "var(--top)"} stroke="var(--right)" strokeWidth={0.6} strokeLinejoin="round" />
        </g>
      ) : null,
    );

  const inner = PLATE.half * 2 * PLATE.r - 1.75;
  const words = [title, line, number, brand].filter((word) => word.trim()).join(", ");

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A gold trophy cup on a black plinth: ${words}`}>
      <defs>
        <linearGradient id={`${id}plate`} gradientUnits="userSpaceOnUse" x1={AX - PLATE.r * Math.sin(PLATE.half) * ACROSS} x2={AX + PLATE.r * Math.sin(PLATE.half) * ACROSS} y1={0} y2={0}>
          <stop offset="0" stopColor="#c99a45" />
          <stop offset="0.14" stopColor="#f3d692" />
          <stop offset="0.3" stopColor="#f0cf86" />
          <stop offset="0.62" stopColor="#deb565" />
          <stop offset="0.88" stopColor="#c1913e" />
          <stop offset="1" stopColor="#a87829" />
        </linearGradient>
        <linearGradient id={`${id}inside`}>
          <stop offset="0" stopColor="#5a390d" />
          <stop offset="0.2" stopColor="#8a5e1c" />
          <stop offset="0.5" stopColor="#c08d35" />
          <stop offset="0.68" stopColor="#deb35e" />
          <stop offset="0.8" stopColor="#edc873" />
          <stop offset="0.86" stopColor="#edc873" />
          <stop offset="0.95" stopColor="#d9a94e" />
          <stop offset="1" stopColor="#9b6c21" />
        </linearGradient>
        <linearGradient id={`${id}deep`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.25" stopColor="#7a4806" stopOpacity={0} />
          <stop offset="1" stopColor="#7a4806" stopOpacity={0.88} />
        </linearGradient>
        <linearGradient id={`${id}gleam`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}spark`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.16" stopColor="#fffbe8" />
          <stop offset="0.3" stopColor="#ffe6a0" stopOpacity={0.7} />
          <stop offset="1" stopColor="#ffd776" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}cast`}>
          <stop offset="0.7" stopColor="#000000" stopOpacity={0.75} />
          <stop offset="1" stopColor="#000000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}satin`} x1="0" y1="0" x2="0" y2="1" data-paint="accent">
          <stop offset="0" style={{ stopColor: "var(--right)" }} />
          <stop offset="0.2" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.42" style={{ stopColor: "var(--top)" }} />
          <stop offset="0.66" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.86" style={{ stopColor: "color-mix(in oklab, var(--left) 70%, var(--right))" }} />
          <stop offset="1" style={{ stopColor: "var(--left)" }} />
        </linearGradient>
        <linearGradient id={`${id}loop`} x1="0" y1="0" x2="0" y2="1" data-paint="accent">
          <stop offset="0" style={{ stopColor: "var(--top)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" style={{ stopColor: "var(--right)" }} />
        </linearGradient>
        <clipPath id={`${id}on`}>
          <path d={plateEdge(PLATE.r, 0)} />
        </clipPath>
      </defs>

      <Shadow x={-4.7} y={-4.7} w={9.4} d={9.4} r={4.7} />
      {confetti(false)}

      {/* the plinth: a foot, the drum, and a step for the cup */}
      <Turned parts={STONE} colors={BLACK} gloss={0.86} />
      <g data-shade="" fill="none" strokeLinecap="round">
        <path d={pathOf(sweep(4.7, 0.36, -1.45, 1.45))} stroke="#8b8e97" strokeWidth={0.9} opacity={0.7} />
        <path d={pathOf(sweep(DRUM, 2.88, -1.5, 1.5))} stroke="#8b8e97" strokeWidth={0.9} opacity={0.75} />
      </g>
      <ellipse {...ellipse(3.9, PLINTH)} fill="#26272b" stroke="#75777f" strokeWidth={0.8} data-shade="" />
      <ellipse {...ellipse(2.75, PLINTH)} fill={`url(#${id}cast)`} data-shade="" />

      {/* the plate, bent to the drum and pinned at both ends */}
      <g {...parts.press("plate", again, FEEL.heavy)} data-paint="brass">
        <path d={plateEdge(PLATE.r, -0.045)} fill="#08080a" data-shade="" />
        <path d={plateEdge(PLATE.r, 0)} fill={`url(#${id}plate)`} />
        <path d={pathOf(sweep(PLATE.r, PLATE.high, -PLATE.half, PLATE.half))} fill="none" stroke="#fff3cd" strokeWidth={1} data-shade="" />
        <path d={pathOf(sweep(PLATE.r, PLATE.low, -PLATE.half, PLATE.half))} fill="none" stroke="#7c5216" strokeWidth={1} data-shade="" />
        <path d={plateEdge(PLATE.r, 0.14)} fill="none" stroke="#8d6220" strokeWidth={0.7} data-shade="" />
        <g clipPath={`url(#${id}on)`} data-shade="">
          <g ref={sheen}>
            <rect x={AX - ACROSS * 1.1} y={AY - UP * 3} width={ACROSS * 2.2} height={UP * 6} fill={`url(#${id}gleam)`} opacity={0.6} />
          </g>
        </g>
        {[-1, 1].map((end) => (
          <g key={end} transform={tangent(end * (PLATE.half - 0.085), PLATE.r, middle)}>
            <circle r={0.105} fill="#7c5216" />
            <circle r={0.085} cx={-0.012} cy={-0.014} fill="#f7dd9c" data-shade="" />
          </g>
        ))}
        <Wrapped radius={PLATE.r} z={titleZ} width={inner} size={0.8} weight={700} stretch={104} ink={INK} lip="#fff4d0" lettersRef={titled}>
          {title}
        </Wrapped>
        <Wrapped radius={PLATE.r} z={lineZ} width={inner * 0.94} size={0.5} weight={600} stretch={106} ink={INK} lip="#fff4d0" lettersRef={lined}>
          {line}
        </Wrapped>
        <g ref={spark} data-shade="" style={{ pointerEvents: "none" }}>
          <circle r={ACROSS * 0.62} fill={`url(#${id}spark)`} />
        </g>
      </g>

      <g ref={cup}>
        {[-1, 1].map((end) => (
          <React.Fragment key={end}>
            <Bar line={scroll(end)} width={thin} />
            <Bar line={handle(end)} width={thick} />
          </React.Fragment>
        ))}
        <Turned parts={CUP} colors={GOLD} />
        {/* the mouth: the rolled lip, and the far wall inside */}
        <g data-paint="brass">
          <ellipse {...ellipse(3.08, PLINTH + LIP)} fill="#fbe7b2" data-shade="" />
          <ellipse {...ellipse(outline ? 2.84 : 2.95, PLINTH + LIP - 0.01)} fill={`url(#${id}inside)`} />
          <ellipse {...ellipse(2.95, PLINTH + LIP - 0.01)} fill={`url(#${id}deep)`} data-shade="" />
        </g>
        {/* under the engraving: a cut stays dark when the light crosses it */}
        <g data-shade="" fill="#fff7dc">
          <path ref={shine} />
          <path ref={polish} />
        </g>
        {number.trim() ? (
          <>
            <path d={LEAVES} fill="#fff1c4" transform="translate(0.7 1)" data-shade="" />
            <path d={outline ? FEW_LEAVES : LEAVES} fill="#5f3f0f" />
          </>
        ) : null}
        <Wrapped radius={wallAt(LAUREL.z)} z={LAUREL.z + PLINTH} width={1.24} size={1.3} weight={760} stretch={100} ink={INK} lip="#fff4d0">
          {number}
        </Wrapped>
        <Wrapped radius={wallAt(4.66)} z={4.66 + PLINTH} width={2.7} size={0.46} weight={700} stretch={110} ink={INK} lip="#fff4d0">
          {brand}
        </Wrapped>

        <g transform={`translate(${f(KNOT[0])} ${f(KNOT[1])})`} data-paint="accent">
          {TAILS.map((_, i) => (
            <path key={i} ref={(el) => void (tails.current[i] = el)} fill={`url(#${id}satin)`} stroke="var(--right)" strokeWidth={0.5} />
          ))}
          <g ref={bow}>
            {LOOPS.map(({ out, hole }) => (
              <React.Fragment key={out}>
                <path d={out} fill={`url(#${id}loop)`} />
                <path d={hole} fill="var(--right)" />
              </React.Fragment>
            ))}
            <path d={KNOT_D} fill={`url(#${id}loop)`} stroke="var(--right)" strokeWidth={0.7} />
          </g>
        </g>
      </g>
      {confetti(true)}

      {/* what the pointer touches stays put while the cup rocks */}
      <path d={HIT_CUP} fill="transparent" {...parts.hover("cup", [120, 9])} onClick={rub} style={{ cursor: "pointer" }} />
      <rect
        x={KNOT[0] - ACROSS * 1.4}
        y={KNOT[1] - ACROSS}
        width={ACROSS * 2.8}
        height={ACROSS * 4.3}
        fill="transparent"
        {...parts.hover("ribbon", [90, 5])}
      />
    </Figure>
  );
}
