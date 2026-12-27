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
  mix,
  OnFace,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type BookshelfProps = FigureBaseProps & {
  /** the book that comes out */
  title?: string;
  /** under the title, on its cover */
  line?: string;
  /** at the foot of every cover, and cut into the shelf */
  brand?: string;
  /** the books beside it, up to six; one without a title is a plain cloth spine */
  books?: string[];
};

const BOOKS = ["Basics", "How it works", "Guides", "Templates", "Stories", "Answers"];

/*
  An oak desk shelf 340 mm long with seven cloth-bound hardbacks, the usual
  129 x 198 mm and a size either side. One unit is 20 mm.

  A book is a box in its own axes: x across the spine, y from the spine (0) back
  to the fore edge (negative), z up. It tips about the foot of its spine and
  leans on its bottom corner, so both are turns about an edge that stays put.
*/
type Volume = { x: number; t: number; h: number; d: number; cloth: Cloth; bands: "double" | "single" | "label" };
type Cloth = { top: string; left: string; right: string; rim: string; seam: string; print: string };

const GOLD = "#e3c283";
const CLOTH = {
  navy: { top: "#465268", left: "#2f3c54", right: "#212b3e", rim: "#73819b", seam: "#111827", print: GOLD },
  green: { top: "#48604f", left: "#31493a", right: "#22352a", rim: "#789080", seam: "#101c15", print: GOLD },
  oxblood: { top: "#7d4544", left: "#653233", right: "#482324", rim: "#a87471", seam: "#270f10", print: GOLD },
  cream: { top: "#ebe3d1", left: "#ddd3bd", right: "#b5a98f", rim: "#fbf6ea", seam: "#776c55", print: "#4d4231" },
  grey: { top: "#a9aaa8", left: "#92938f", right: "#6b6c69", rim: "#cfd0cd", seam: "#3f403d", print: "#232321" },
  featured: {
    top: "color-mix(in oklab, var(--accent) 86%, white)",
    left: "var(--accent)",
    right: "color-mix(in oklab, var(--accent) 80%, black)",
    rim: "color-mix(in oklab, var(--accent) 58%, white)",
    seam: "color-mix(in oklab, var(--accent) 36%, black)",
    print: "",
  },
} satisfies Record<string, Cloth>;

const BASE = { z: 0.22, h: 1.05, w: 17, d: 7.2 };
const FLOOR = BASE.z + BASE.h;
/** the line the spines are pushed up to */
const SPINES = 6.75;
const PANEL = { w: 0.75, h: 7.2 };
const FEATURED = 2;

const SHELF: Volume[] = (() => {
  let x = PANEL.w;
  return (
    [
      { t: 1.75, h: 9.2, d: 6.2, cloth: CLOTH.navy, bands: "double" },
      { t: 1.55, h: 8.4, d: 5.8, cloth: CLOTH.cream, bands: "single" },
      { t: 1.9, h: 9.7, d: 6.4, cloth: CLOTH.featured, bands: "single" },
      { t: 1.6, h: 8.9, d: 6, cloth: CLOTH.green, bands: "double" },
      { t: 1.85, h: 10.3, d: 6.4, cloth: CLOTH.grey, bands: "single" },
      { t: 1.5, h: 8.2, d: 5.7, cloth: CLOTH.oxblood, bands: "double" },
      { t: 1.75, h: 9.4, d: 6.2, cloth: CLOTH.navy, bands: "label" },
    ] as Omit<Volume, "x">[]
  ).map((book) => {
    const placed = { ...book, x };
    x += book.t;
    return placed;
  });
})();
const LAST = SHELF.length - 1;
const END = SHELF[LAST]!.x + SHELF[LAST]!.t;
const PLATE = { x: END, t: 0.14, from: 5.9, to: 1.5, h: 6 };
const POT = { x: 15.35, y: 3.9, r: 1.15, h: 1.95 };

/** every book is stood in the same place, just clear of the row, so no spine is hidden */
const SPOT = { x: SHELF[FEATURED]!.x - 0.35, y: 19.85 };
const OUT = SPOT.y - SPINES;

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, BASE.w, BASE.d, FLOOR),
    ...SHELF.flatMap((book) => cornersOf(book.x, SPINES - book.d, FLOOR, book.t, book.d, book.h)),
    ...cornersOf(SPOT.x, SPOT.y - 6.4, 0, 1.9, 6.4, 9.7),
  ],
  24,
);
const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);

/* ————— where a book is ————— */

type Pose = { x: number; y: number; z: number; tip: number; lean: number };
const RAD = Math.PI / 180;

/** from a book's own axes to the page. `lean` is radians to the left, `tip` radians toward the reader */
function put(book: Volume, pose: Pose, [x, y, z]: Point3): Flat {
  const heel = pose.lean > 0 ? 0 : book.t;
  const [c, s] = [Math.cos(pose.lean), Math.sin(pose.lean)];
  const across = heel + (x - heel) * c - z * s;
  const up = (x - heel) * s + z * c;
  const [ct, st] = [Math.cos(pose.tip), Math.sin(pose.tip)];
  return at(pose.x + across, pose.y + y * ct + up * st, pose.z - y * st + up * ct);
}
const matrixOf = (o: Flat, u: Flat, v: Flat) =>
  `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]].map((value) => value.toFixed(4)).join(" ")})`;

const homeOf = (book: Volume): Pose => ({ x: book.x, y: SPINES, z: FLOOR, tip: 0, lean: 0 });

/** the board of a cover starts here; before it is the groove it hinges on */
const JOINT = 0.42;
const BOARD = 0.15;

/** sets the flat pieces of a book where its pose puts them; `open` swings the front board, in radians */
function pose(el: Element | null | undefined, book: Volume, where: Pose, open = 0) {
  if (!el) return;
  const { t, h } = book;
  const on = (o: Point3, u: Point3, v: Point3) => {
    const point = (p: Point3) => put(book, where, p);
    const sum = (d: Point3): Point3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
    return matrixOf(point(o), point(sum(u)), point(sum(v)));
  };
  const [c, s] = [Math.cos(open), Math.sin(open)];
  const plan: Record<string, string> = {
    pages: on([0, 0, h - BOARD], [1, 0, 0], [0, -1, 0]),
    top: on([0, 0, h], [1, 0, 0], [0, -1, 0]),
    spine: on([0, 0, h], [1, 0, 0], [0, 0, -1]),
    side: on([t, 0, h], [0, -1, 0], [0, 0, -1]),
    leaf: on([t - BOARD, 0, h], [0, -1, 0], [0, 0, -1]),
    edge: on([t, -JOINT, h], [s, -c, 0], [-c, -s, 0]),
    board: on([t, -JOINT, h], [s, -c, 0], [0, 0, -1]),
  };
  for (const piece of el.querySelectorAll<SVGElement>("[data-piece]")) piece.setAttribute("transform", plan[piece.dataset.piece!]!);
}

/* ————— how far the neighbours fall ————— */

/** the book on the right falls until it meets what is on the left of the gap, `tall` and leaning `by` toward it */
function meet(gap: number, tall: number, by: number, own: number) {
  const [x, z] = [tall * Math.sin(by), tall * Math.cos(by)];
  const angle = Math.atan2(gap - x, z);
  return z / Math.cos(angle) <= own ? angle : Math.asin(Math.min(1, (gap * Math.cos(by)) / own)) - by;
}
/** and the one after it rests on that */
function follow(by: number, near: Volume, next: Volume) {
  if (by <= 0) return 0;
  const [x, z] = [near.t * Math.cos(by) - near.h * Math.sin(by), near.t * Math.sin(by) + near.h * Math.cos(by)];
  const angle = Math.atan2(near.t - x, z);
  return z / Math.cos(angle) <= next.h ? angle : by - Math.asin((near.t * (1 - Math.cos(by))) / next.h);
}

/** the lean of every book when `gone` is out and the fall is `by` done */
function leansOf(gone: number, by: number, late: number) {
  const leans = SHELF.map(() => 0);
  const gap = SHELF[gone]!.t;
  const [left, right] = [SHELF[gone - 1], SHELF[gone + 1]];
  if (left) leans[gone - 1] = -(right ? 3.6 * RAD : meet(gap, PLATE.h, 0, left.h)) * by;
  if (right) {
    const full = left ? meet(gap, left.h, 3.6 * RAD, right.h) : meet(gap, PANEL.h, 0, right.h);
    leans[gone + 1] = full * by;
    const next = SHELF[gone + 2];
    if (next) leans[gone + 2] = follow(full * by, right, next) * late;
  }
  return leans;
}

/* ————— the timing ————— */

const START = 0.45;
const PULL = 0.82;
const TRAVEL = 1.25;
const FALL = PULL + TRAVEL * 0.56;
const ARRIVED = PULL + TRAVEL;
const LEAVE = 6.3;
const HOME = LEAVE + TRAVEL;
const STILL = 3.2;
const DURATION = HOME + 0.55;

const cross = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
/** a book tipping over gathers speed, knocks, and lies still */
const topple = (t: number) => (t < 0.6 ? (t / 0.6) ** 2 : 1 - 0.09 * Math.sin((Math.PI * (t - 0.6)) / 0.4));

const outAt = (now: number) => OUT * (during(now, PULL, TRAVEL, cross) - during(now, LEAVE, TRAVEL, cross));

function pulledAt(book: Volume, now: number): Pose {
  const out = outAt(now);
  // over the front of the shelf first, then down and across
  const clear = smooth((out - book.d - 0.4) / (OUT - book.d - 0.4));
  const leaving = 13 * during(now, START, 0.5, ease.out) * (1 - smooth((out / OUT - 0.4) / 0.55));
  const returning = 7 * smooth((1 - out / OUT) / 0.45) * (1 - during(now, HOME - 0.32, 0.45, ease.out));
  return {
    x: mix(book.x, SPOT.x, clear),
    y: SPINES + out,
    z: mix(FLOOR, 0, clear),
    tip: (now < LEAVE ? leaving : returning) * RAD,
    lean: 0,
  };
}

const OPEN: Feel = [150, 17];

/** up to `most` lines, as even as they go */
function breakUp(text: string, most: number, fits: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const pack = (width: number) => {
    const lines: string[] = [];
    for (const word of words) {
      const last = lines.at(-1);
      if (last !== undefined && last.length + word.length + 1 <= width) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    return lines;
  };
  let width = Math.max(fits, ...words.map((word) => word.length));
  while (pack(width).length > most) width++;
  const count = pack(width).length;
  while (width > 1 && pack(width - 1).length === count && Math.max(...words.map((word) => word.length)) < width) width--;
  return pack(width);
}

/* ————— a book ————— */

const MARGIN = 0.62;

function Book({ book, title, line = "", brand, cover = false, ref }: {
  book: Volume;
  title: string;
  line?: string;
  brand: string;
  /** whether its cover is ever on show: on the shelf the boards are plain */
  cover?: boolean;
  ref?: React.Ref<SVGGElement>;
}) {
  const outline = useOutline();
  const id = React.useId();
  const { t, h, d, cloth, bands } = book;
  const wide = d - JOINT;
  const featured = cloth === CLOTH.featured;
  // in lines everything is one ink, so the cloth stays out of it
  const paint = outline
    ? undefined
    : ({
        "--top": cloth.top,
        "--left": cloth.left,
        "--right": cloth.right,
        "--rim": cloth.rim,
        "--seam": cloth.seam,
        ...(featured ? {} : { "--print": cloth.print }),
      } as React.CSSProperties);
  const edge = { "--line-width": 1.15 } as React.CSSProperties;
  const label = bands === "label";
  const [head, foot] = [0.95, 1.55];
  const lines = breakUp(title, 3, 9);
  const under = breakUp(line, 3, 17);
  // the lines of a block are one size, set by its longest
  const fit = (block: string[], size: number, letter: number) => Math.min(size, (wide - MARGIN * 2) / (letter * Math.max(1, ...block.map((text) => text.length))));
  const size = fit(lines, lines.length > 2 ? 1.12 : 1.26, 0.59);
  const small = fit(under, 0.7, 0.5);

  return (
    <g ref={ref} data-paint={featured ? "accent" : "white"} style={paint}>
      {outline ? null : (
        <>
          <linearGradient id={`${id}s`} data-paint={undefined}>
            <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 55%, var(--rim))" }} />
            <stop offset="0.07" style={{ stopColor: "color-mix(in oklab, var(--left) 90%, var(--top))" }} />
            <stop offset="0.55" style={{ stopColor: "var(--left)" }} />
            <stop offset="0.9" style={{ stopColor: "color-mix(in oklab, var(--left) 72%, var(--right))" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 82%, var(--seam))" }} />
          </linearGradient>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--right) 82%, var(--left))" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 94%, var(--seam))" }} />
          </linearGradient>
        </>
      )}

      {/* the top: the case stands a little proud of the pages */}
      {outline ? null : (
        <g data-piece="pages">
          <rect x={0.05} y={BOARD} width={t - 0.1} height={d - BOARD - 0.16} fill="#f1ecdf" />
          {Array.from({ length: Math.round(t / 0.22) }, (_, i) => (
            <path key={i} d={`M${0.2 + i * 0.21} ${BOARD}V${d - 0.16}`} stroke="#b8ad95" strokeWidth={0.035} opacity={0.6} />
          ))}
        </g>
      )}
      <g data-piece="top">
        {outline ? (
          <>
            <path d={`M0 0H${t}V${d}H0Z`} fill="var(--top)" style={edge} />
            <path d={`M0.3 ${d}V0.34H${t - 0.3}V${d}`} fill="none" />
          </>
        ) : (
          <>
            <rect x={BOARD} y={BOARD} width={t - BOARD * 2} height={0.17} rx={0.05} fill="#d9cba9" />
            <path d={`M0 0H${t}V${d}H${t - BOARD}V${BOARD}H${BOARD}V${d}H0Z`} fill="var(--top)" />
            <path d={`M${BOARD} ${d}V${BOARD}`} stroke="var(--seam)" strokeWidth={0.05} opacity={0.6} />
          </>
        )}
      </g>

      {/* the front cover, or the two pieces of it: the groove, and the board that swings */}
      <g data-piece="side">
        <rect width={d} height={h} fill={outline ? "var(--right)" : `url(#${id}c)`} style={edge} />
        <rect data-shade="" x={JOINT - 0.2} width={0.2} height={h} fill="var(--seam)" opacity={0.42} />
        <path data-shade="" d={`M0.03 0V${h}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.45} />
      </g>
      {cover ? (
        <>
          <g data-piece="leaf" data-inside="" data-paint="paper">
            <rect x={JOINT + 0.2} y={0.15} width={wide - 0.35} height={h - 0.3} fill="var(--right)" stroke="transparent" />
            {outline ? <path d={`M${JOINT + 0.2} 0.15H${d - 0.15}V${h - 0.15}`} fill="none" /> : null}
          </g>
          <g data-piece="edge" data-inside="" data-shade="">
            <rect width={wide} height={BOARD} fill="var(--top)" />
          </g>
        </>
      ) : null}
      <g data-piece="board">
        <rect width={wide} height={h} fill={outline ? "var(--right)" : `url(#${id}c)`} style={edge} />
        <path data-shade="" d={`M0.03 0V${h}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.35} />
        <path data-shade="" d={`M0 0.03H${wide}`} stroke="var(--rim)" strokeWidth={0.06} opacity={0.6} />
        {cover ? (
          <g data-foil="">
            {lines.map((text, i) => (
              <Words key={i} x={MARGIN} y={1.45 + i * size * 1.06} width={wide - MARGIN * 2} size={size} exact weight={680} stretch={104}>
                {text}
              </Words>
            ))}
            {under.length ? (
              <path d={`M${MARGIN} ${1.45 + lines.length * size * 1.06 + 0.1}h1.1`} stroke="var(--print)" strokeWidth={0.09} fill="none" />
            ) : null}
            {under.map((text, i) => (
              <Words key={i} x={MARGIN} y={1.45 + lines.length * size * 1.06 + 0.85 + i * small * 1.2} width={wide - MARGIN * 2} size={small} exact weight={540}>
                {text}
              </Words>
            ))}
            <Words x={MARGIN} y={h - 0.98} width={wide - MARGIN * 2} size={0.72} exact weight={680} stretch={106}>
              {brand}
            </Words>
          </g>
        ) : null}
        <rect data-gloom="" data-shade="" width={wide} height={h} fill="#000000" opacity={0} />
      </g>

      {/* the spine, stamped in foil from the head down */}
      <g data-piece="spine">
        <rect width={t} height={h} fill={outline ? "var(--left)" : `url(#${id}s)`} style={edge} />
        <path data-shade="" d={`M0.03 0.035H${t - 0.03}`} stroke="var(--rim)" strokeWidth={0.07} opacity={0.75} />
        {label ? (
          <g data-paint="paper" style={outline ? undefined : ({ "--print": "#3a3428" } as React.CSSProperties)}>
            <rect x={0.2} y={head} width={t - 0.4} height={h - head - foot} rx={0.05} fill="#efe7d5" />
          </g>
        ) : (
          <path
            d={[head - 0.18, h - foot + 0.18].map((y) => `M0.22 ${y}H${t - 0.22}`).join("") + (bands === "double" && !outline ? [head - 0.36, h - foot + 0.36].map((y) => `M0.22 ${y}H${t - 0.22}`).join("") : "")}
            stroke="var(--print)"
            strokeWidth={0.07}
            fill="none"
          />
        )}
        <g transform={`translate(${t / 2} 0) rotate(90)`} data-paint={label ? "paper" : undefined} style={label && !outline ? ({ "--print": "#3a3428" } as React.CSSProperties) : undefined}>
          <Words x={head + 0.3} y={0} width={h - head - foot - 0.6} size={Math.min(0.94, t * 0.55)} exact weight={640} stretch={106} align={label ? "middle" : "start"}>
            {title}
          </Words>
        </g>
        {/* the publisher's mark */}
        <circle cx={t / 2} cy={h - 0.72} r={0.2} fill="none" stroke="var(--print)" strokeWidth={0.08} />
      </g>
    </g>
  );
}

/* ————— the plant ————— */

/* mother-in-law's tongue: stiff blades from one root. Screen units, from the middle of the soil */
const BLADES = [
  { foot: -7, tip: [-29, -62], wide: 11, bend: -9 },
  { foot: 8, tip: [30, -70], wide: 11, bend: 9 },
  { foot: 2, tip: [7, -101], wide: 12.5, bend: 5 },
  { foot: -5, tip: [-13, -80], wide: 12, bend: -6 },
  { foot: 6, tip: [17, -47], wide: 10.5, bend: 6 },
  { foot: -2, tip: [-7, -39], wide: 10, bend: -4 },
] as const;

function Blade({ foot, tip, wide, bend, y }: { foot: number; tip: readonly [number, number]; wide: number; bend: number; y: number }) {
  const [tx, ty] = tip;
  const side = (by: number) => `C${foot + by * 0.9 + bend * 0.1} ${mix(y, ty, 0.3)} ${tx + by * 1.25 - bend * 0.35} ${mix(y, ty, 0.62)} ${tx} ${ty}`;
  const spine = `C${foot + bend * 0.1} ${mix(y, ty, 0.3)} ${tx - bend * 0.35} ${mix(y, ty, 0.62)} ${tx} ${ty}`;
  const half = wide / 2;
  return (
    <g>
      <path d={`M${foot - half * 0.7} ${y}${side(-half)}${side(half).replace(/^C(\S+ \S+) (\S+ \S+) \S+ \S+$/, "C$2 $1")} ${foot + half * 0.7} ${y}Z`} fill="#7d9a5f" />
      <path data-shade="" d={`M${foot} ${y}${spine}C${tx + half * 1.0 - bend * 0.35} ${mix(y, ty, 0.62)} ${foot + half * 0.7 + bend * 0.1} ${mix(y, ty, 0.3)} ${foot + half * 0.5} ${y}Z`} fill="#3c5a3c" />
      <path data-shade="" d={`M${foot} ${y}${spine}C${tx - half * 0.95 - bend * 0.35} ${mix(y, ty, 0.62)} ${foot - half * 0.65 + bend * 0.1} ${mix(y, ty, 0.3)} ${foot - half * 0.45} ${y}Z`} fill="#55774d" />
    </g>
  );
}

const plate = (x: number) => {
  const { from, to, h } = PLATE;
  const r = 0.9;
  const turn = (y: number, z: number, a: number) => Array.from({ length: 9 }, (_, i) => at(x, y + r * Math.cos((a + i * 11.25) * RAD), z + r * Math.sin((a + i * 11.25) * RAD)));
  const hole = Array.from({ length: 28 }, (_, i) => at(x, (from + to) / 2 + 0.75 * Math.cos((i * Math.PI) / 14), FLOOR + h - 1.75 + 0.75 * Math.sin((i * Math.PI) / 14)));
  return pathOf([at(x, from, FLOOR), ...turn(from - r, FLOOR + h - r, 0), ...turn(to + r, FLOOR + h - r, 90), at(x, to, FLOOR)], true) + pathOf(hole, true);
};

const shapeOf = (book: Volume, where: Pose, whole: boolean) =>
  pathOf(
    ([[0, 0, 0], [book.t, 0, 0], ...(whole ? [[book.t, -book.d, 0]] : [[book.t, 0, book.h]]), [book.t, -book.d, book.h], [0, -book.d, book.h], [0, 0, book.h]] as Point3[]).map((p) => put(book, where, p)),
    true,
  );

const OAK = { "--accent": "#bd8d5c" } as React.CSSProperties;

export function Bookshelf({
  title = "Getting started",
  line = "A short guide to your first week",
  brand = "Acme",
  books = BOOKS,
  accent = "#c4552f",
  playing = true,
  outline = false,
  ...rest
}: BookshelfProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const els = React.useRef<Record<string, SVGElement | null>>({});
  const hold = (name: string) => (el: SVGElement | null) => {
    els.current[name] = el;
  };
  const sheen = React.useId();
  const parts = useParts();
  // the book that is out, and the one a press has asked for next
  const [who, setWho] = React.useState(FEATURED);
  const next = React.useRef<number | null>(null);
  const clock = React.useRef(STILL);

  const titles = SHELF.map((_, i) => (i === FEATURED ? title : (books[i < FEATURED ? i : i - 1] ?? "")));

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      const wrapped = now < clock.current && now < START;
      clock.current = now;
      const get = (name: string) => els.current[name];
      const book = SHELF[who]!;
      const out = outAt(now);
      const free = out >= book.d;
      const fallen = during(now, FALL, 0.55, topple) * (1 - during(now, LEAVE + 0.06, 0.44, cross));
      const late = during(now, FALL + 0.1, 0.55, topple) * (1 - during(now, LEAVE + 0.02, 0.4, cross));
      const leans = leansOf(who, fallen, late);

      SHELF.forEach((one, i) => {
        const el = get(`book${i}`);
        if (!el) return;
        const gone = i === who;
        el.style.display = gone && free ? "none" : "";
        const where = gone ? pulledAt(one, now) : homeOf(one);
        where.tip += parts.at(`tip${i}`) * (leans[i] ? 3 : 6.5) * RAD * (gone ? Math.max(0, 1 - out) : 1);
        if (!gone) where.lean = leans[i]!;
        pose(el, one, where);
        // the last book's cover is never hidden, so its foil comes up as it leaves
        if (i === LAST) el.querySelector<SVGElement>("[data-foil]")?.style.setProperty("opacity", String(smooth(out / 2.5)));
        // light falls off inside the gap
        el.querySelector("[data-gloom]")?.setAttribute("opacity", String(i === LAST ? 0 : 0.2 * (gone ? Math.max(0, 1 - out / one.d) : 1)));
        for (const inside of el.querySelectorAll<SVGElement>("[data-inside]")) inside.style.display = "none";
        const hit = get(`hit${i}`);
        if (hit) hit.style.display = gone && out > 0.5 ? "none" : "";
      });

      const front = get("front");
      if (front) {
        front.style.display = free ? "" : "none";
        const open = Math.max(0, parts.at("cover")) * smooth((out / OUT - 0.9) / 0.1);
        pose(front, book, pulledAt(book, now), open * 17 * RAD);
        for (const el of front.querySelectorAll<SVGElement>("[data-inside]")) el.style.display = open > 0.02 ? "" : "none";
      }
      const hit = get("hit-front");
      if (hit) hit.style.display = out / OUT > 0.98 ? "" : "none";
      const ground = get("ground");
      if (ground) {
        const near = smooth((out / OUT - 0.55) / 0.45);
        ground.style.opacity = String(near);
        const [a, b] = [at(0, 0, 0), at(mix(book.x, SPOT.x, near) - SPOT.x, out - OUT, 0)];
        ground.setAttribute("transform", `translate(${(b[0] - a[0]).toFixed(2)} ${(b[1] - a[1]).toFixed(2)})`);
      }

      const sway = parts.at("plant");
      BLADES.forEach((blade, i) => get(`blade${i}`)?.setAttribute("transform", `rotate(${(sway * (2.2 + i * 0.7) * (i % 2 ? 1 : 0.75)).toFixed(3)} ${blade.foot} 0)`));

      // a press waits for the book that is out to go home first
      if (next.current !== null && now >= ARRIVED && now < LEAVE) jump(LEAVE);
      if (wrapped) {
        const asked = next.current;
        next.current = null;
        if ((asked ?? FEATURED) !== who) setWho(asked ?? FEATURED);
        if (asked !== null) jump(START - 0.05);
      }
    },
  });

  const pull = (i: number) => {
    if (!playing) {
      setWho(i);
      jump(STILL);
      return;
    }
    const now = clock.current;
    if (now < START) {
      setWho(i);
      jump(START);
    } else {
      next.current = i;
      if (now >= ARRIVED && now < LEAVE) jump(LEAVE);
    }
  };

  const soil = at(POT.x, POT.y, FLOOR + POT.h - 0.2);
  const pulled = SHELF[who]!;
  const spoken = titles.filter((one, i) => one && i !== FEATURED).join(", ");

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A shelf of books${spoken ? `: ${spoken}` : ""}. One is out, showing its cover: ${[title, line, brand].filter(Boolean).join(", ")}`}
    >
      <Shadow x={0} y={0} w={BASE.w} d={BASE.d} r={0.3} />
      <g ref={hold("ground")}>
        <Shadow x={SPOT.x} y={SPOT.y - pulled.d} w={pulled.t} d={pulled.d} r={0.1} />
      </g>

      {/* the shelf: a board on four feet, with an end let into it */}
      <Cylinder x={0.9} y={BASE.d - 0.9} radius={0.5} h={0.3} bevel={0.03} paint="rubber" />
      <Cylinder x={BASE.w - 0.9} y={0.9} radius={0.5} h={0.3} bevel={0.03} paint="rubber" />
      <Cylinder x={BASE.w - 0.9} y={BASE.d - 0.9} radius={0.5} h={0.3} bevel={0.03} paint="rubber" />
      <g style={OAK}>
        <Block x={0} y={0} w={BASE.w} d={BASE.d} r={0.22} z={BASE.z} h={BASE.h} bevel={0.12} paint="accent" />
        <Cast x={PLATE.x + 0.1} y={0.7} w={1} d={5.4} z={FLOOR} />
        <Cast x={POT.x - POT.r + 0.25} y={POT.y - POT.r + 0.3} w={POT.r * 2} d={POT.r * 2} r={POT.r} z={FLOOR} />
        <Block x={0} y={0.12} w={PANEL.w} d={BASE.d - 0.24} r={0.16} z={FLOOR} h={PANEL.h} bevel={0.1} paint="accent" seat />
        <OnFace face="left" at={[0, BASE.d, FLOOR]} data-paint="accent" style={outline ? undefined : ({ "--print": "#4a3018" } as React.CSSProperties)}>
          <Words x={BASE.w - 4.7} y={BASE.h / 2 + 0.02} width={4.1} size={0.66} exact weight={700} stretch={110} align="end" finish={outline ? "print" : "engrave"}>
            {brand}
          </Words>
        </OnFace>
      </g>

      {SHELF.map((book, i) => (
        <Book key={i} ref={hold(`book${i}`)} book={book} title={titles[i]!} line={i === FEATURED ? line : ""} brand={brand} cover={i === who} />
      ))}

      {/* the bookend: one folded sheet, its foot under the books */}
      <g data-paint="steel" style={{ pointerEvents: "none" }}>
        <linearGradient id={sheen} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--right) 45%, var(--left))" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 92%, var(--left))" }} />
        </linearGradient>
        <path data-shade="" d={plate(PLATE.x)} fillRule="evenodd" fill="var(--top)" />
        <path d={plate(PLATE.x + PLATE.t)} fillRule="evenodd" fill={`url(#${sheen})`} />
      </g>

      {/* one still shape a book, where it stands: the book itself moves off from under the pointer */}
      {SHELF.map((book, i) => (
        <path
          key={i}
          ref={hold(`hit${i}`)}
          d={shapeOf(book, homeOf(book), i === LAST)}
          fill="transparent"
          {...parts.hover(`tip${i}`, FEEL.solid)}
          onClick={() => pull(i)}
          style={{ cursor: "pointer" }}
        />
      ))}

      <g {...parts.hover("plant", FEEL.loose)}>
        <Cylinder x={POT.x} y={POT.y} radius={POT.r} z={FLOOR} h={POT.h} bevel={0.1} seat />
        <OnFace face="top" at={[POT.x, POT.y, FLOOR + POT.h]}>
          <circle r={POT.r - 0.2} fill="#8f8b82" data-shade="" />
          <circle r={POT.r - 0.26} cx={outline ? 0 : 0.05} cy={outline ? 0 : 0.05} fill="#33291f" />
        </OnFace>
        <g transform={`translate(${soil[0]} ${soil[1]})`} data-paint="white">
          {BLADES.map((blade, i) => (
            <g key={i} ref={hold(`blade${i}`)}>
              <Blade {...blade} y={i > 3 ? 5 : i > 1 ? 2 : 0} />
            </g>
          ))}
        </g>
      </g>

      {/* once it is clear of the row a book is in front of everything */}
      <Book key={`front${who}`} ref={hold("front")} book={pulled} title={titles[who]!} line={who === FEATURED ? line : ""} brand={brand} cover />
      <path
        ref={hold("hit-front")}
        d={shapeOf(pulled, { ...SPOT, z: 0, tip: 0, lean: 0 }, true)}
        fill="transparent"
        {...parts.hover("cover", OPEN)}
        onClick={() => pull(who)}
        style={{ cursor: "pointer" }}
      />
    </Figure>
  );
}
