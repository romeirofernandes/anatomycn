"use client";

import * as React from "react";
import { Block, Cast, Cylinder, Figure, OnFace, type Paint, Words } from "@/components/anatomy/figure-kit/figure-kit";
import { BOX, line, QUAY, seen, VIEW, type Spot } from "@/components/templates/berth/iso";

const painted = (color: string) => ({ "--accent": color }) as React.CSSProperties;
/** the crane's own concrete and slate, so its quay and this one are poured from the same stuff */
const CONCRETE = painted("#bdbbb4");
const JOINT = painted("#8d8b85");
const TONES: Record<string, { paint: Paint; style?: React.CSSProperties }> = {
  slate: { paint: "accent", style: painted("#8493a0") },
  grey: { paint: "grey" },
  white: { paint: "white" },
};
type Tone = keyof typeof TONES;

/** the quay is built from caissons, all of them half as long as the crane's */
const CAISSON = 8.1;
/** the arm on the left: its two sides, and how far it runs out */
const ARM = { from: -CAISSON - QUAY.d, to: -CAISSON, long: 56 };
/** how far the quay runs on past the crane */
const FAR = 45;

type Row = { y: number; boxes: [tone: Tone, word?: string][] };
/** what stands on the arm, back to front, each row from the bottom up */
const YARD: Row[] = [
  { y: 1.9, boxes: [["slate", "auth"]] },
  { y: 6.6, boxes: [["grey"], ["white"]] },
  { y: 8.35, boxes: [["white", "billing"], ["slate", "search"]] },
  { y: 10.1, boxes: [["grey", "mailer"]] },
  { y: 14.6, boxes: [["white"], ["grey", "cron"]] },
  { y: 16.35, boxes: [["slate", "webhooks"]] },
  { y: 21, boxes: [["slate"], ["white"]] },
  { y: 22.75, boxes: [["grey", "exports"], ["slate", "images"]] },
  { y: 27.2, boxes: [["white", "queue"]] },
  { y: 31.6, boxes: [["slate"], ["grey"]] },
  { y: 33.35, boxes: [["white", "docs"], ["slate", "sessions"]] },
];

/** the far side of the crane's quay, behind it */
const STACKS: { x: number; y: number; boxes: [Tone, string?][] }[] = [
  { x: 18.6, y: -4.7, boxes: [["white"], ["slate"]] },
  { x: 18.6, y: -2.95, boxes: [["slate", "reports"]] },
  { x: 22.8, y: -4.7, boxes: [["slate"], ["grey"]] },
  { x: 22.8, y: -2.95, boxes: [["grey", "metrics"], ["white", "events"]] },
  { x: 27, y: -2.95, boxes: [["white", "audit"]] },
  { x: 31.2, y: -2.95, boxes: [["grey", "sync"], ["slate", "feeds"]] },
];

const SHIP = { bow: 7, shoulder: 16.5, from: -13, to: -6.4, deck: 3.2 };
const CARGO: { x: number; rows: Tone[][] }[] = [
  { x: 16.4, rows: [["grey"], ["slate", "white"], ["white"]] },
  { x: 20.7, rows: [["slate", "grey"], ["white", "slate"], ["grey", "white"]] },
  { x: 25, rows: [["white", "slate"], ["grey", "slate"], ["slate", "grey"]] },
  { x: 29.3, rows: [["white", "slate"], ["grey", "white"], ["white", "grey"]] },
];

/**
 * Everything around the crane that stands behind it: the rest of the quay, its yard and
 * the ship on the far side. Drawn once, in the crane's own box.
 */
export const Behind = React.memo(function Behind() {
  return (
    <Layer>
      <Reflections />
      <Ship />
      <g style={JOINT}>
        <Block x={ARM.from + 0.1} y={0.1} w={FAR - ARM.from} d={QUAY.d - 0.2} r={0} h={QUAY.h - 0.07} bevel={0} paint="accent" />
        <Block x={0.1} y={0.1 - QUAY.d} w={FAR} d={QUAY.d} r={0} h={QUAY.h - 0.07} bevel={0} paint="accent" />
        <Block x={ARM.from + 0.1} y={0.1} w={QUAY.d - 0.2} d={ARM.long} r={0} h={QUAY.h - 0.07} bevel={0} paint="accent" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <Caisson key={i} x={i * CAISSON} y={-QUAY.d} w={CAISSON} d={QUAY.d} />
      ))}
      <Caisson x={ARM.from} y={0} w={QUAY.d} d={QUAY.d} />
      <Caisson x={ARM.to} y={0} w={CAISSON} d={QUAY.d} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Caisson key={i} x={ARM.from} y={QUAY.d + i * CAISSON} w={QUAY.d} d={CAISSON} />
      ))}
      <Rails />
      <Fender face="left" at={[-6.7, QUAY.d, QUAY.h]} />
      <Fender face="left" at={[-1.7, QUAY.d, QUAY.h]} />
      {[8, 14.2, 20.4, 26.6].map((y) => (
        <Fender key={y} face="right" at={[ARM.to, y, QUAY.h]} />
      ))}
      <Bollard x={-3.2} y={4.66} />
      {[5.9, 12.7, 19.5, 26.3].map((y) => (
        <Bollard key={y} x={ARM.to - 0.55} y={y} />
      ))}
      <Bollard x={12.6} y={-4.7} />
      <path className="berth-rope" d={mooring([SHIP.bow + 3, -7.9, SHIP.deck], [12.6, -4.7, QUAY.h + 0.3])} />
      <path className="berth-rope" d={mooring([SHIP.shoulder + 0.4, SHIP.to, SHIP.deck], [12.6, -4.7, QUAY.h + 0.3])} />

      {STACKS.map(({ x, y, boxes }) => (
        <Stack key={`${x}${y}`} x={x} y={y} boxes={boxes} />
      ))}
      {YARD.map(({ y, boxes }) => (
        <Stack key={y} x={ARM.from + 0.5} y={y} boxes={boxes} />
      ))}
    </Layer>
  );
});

/** The quay that runs on toward the reader, past the crane, and so in front of it. */
export const Before = React.memo(function Before() {
  return (
    <Layer>
      {[0, 1, 2].map((i) => (
        <Caisson key={i} x={QUAY.w + i * CAISSON} y={0} w={CAISSON} d={QUAY.d} />
      ))}
      <g style={CONCRETE}>
        <OnFace face="left" at={[QUAY.w, QUAY.d, QUAY.h]} data-paint="accent">
          <Words x={1.4} y={QUAY.h / 2 + 0.01} width={5} size={0.46} weight={660} stretch={108}>
            Staging
          </Words>
        </OnFace>
      </g>
      <Bollard x={18} y={4.66} />
    </Layer>
  );
});

/** The water moving along the wall: two rows of the same dither, one showing while the other goes. */
export const Lapping = React.memo(function Lapping() {
  return (
    <>
      {["11 23 4 9 19 31 7 14 4 27", "4 17 15 29 7 11 4 38 11 19"].map((dash, i) => (
        <svg key={dash} viewBox="0 0 640 480" className="berth-lap" data-turn={i} aria-hidden="true">
          <path
            d={`${line([[ARM.to, ARM.long, -0.05], [ARM.to, QUAY.d, -0.05], [FAR, QUAY.d, -0.05]])}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={2.6}
            strokeDasharray={dash}
            shapeRendering="crispEdges"
          />
        </svg>
      ))}
    </>
  );
});

function Layer({ children }: { children: React.ReactNode }) {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Figure view={VIEW} label="" frame={frame}>
        {children}
      </Figure>
    </div>
  );
}

function Caisson(plan: { x: number; y: number; w: number; d: number }) {
  return (
    <g style={CONCRETE}>
      <Block {...plan} r={0.2} h={QUAY.h} bevel={0.06} paint="accent" />
    </g>
  );
}

/** the crane's rails carry on over the quay behind it, to a stop at the far edge */
function Rails() {
  return [0.35, 15.3].map((x) => (
    <React.Fragment key={x}>
      <path
        data-paint="steel"
        d={line([[x + 0.18, -4.9, QUAY.h], [x + 0.34, -4.9, QUAY.h], [x + 0.34, 0.14, QUAY.h], [x + 0.18, 0.14, QUAY.h]], true)}
        fill="var(--right)"
        stroke="var(--rim)"
        strokeWidth={0.6}
      />
      <Block x={x} y={-5} w={0.52} d={0.3} r={0.04} z={QUAY.h} h={0.4} bevel={0.04} paint="charcoal" />
    </React.Fragment>
  ));
}

function Bollard({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Cylinder x={x} y={y} radius={0.26} z={QUAY.h} h={0.06} bevel={0} paint="charcoal" />
      <Cylinder x={x} y={y} radius={0.16} z={QUAY.h + 0.06} h={0.26} bevel={0} paint="charcoal" />
      <Cylinder x={x} y={y} radius={0.25} z={QUAY.h + 0.3} h={0.14} bevel={0.05} paint="charcoal" />
    </>
  );
}

function Fender({ face, at }: { face: "left" | "right"; at: Spot }) {
  return (
    <OnFace face={face} at={at} data-paint="rubber">
      <rect y={0.1} width={0.6} height={0.5} rx={0.07} fill="var(--left)" />
      <path d="M0.2 0.14V0.56M0.4 0.14V0.56" stroke="var(--rim)" strokeWidth={0.03} />
    </OnFace>
  );
}

/** a slack line, from one point to another */
function mooring(from: Spot, to: Spot) {
  const [[x0, y0], [x1, y1]] = [seen(from), seen(to)];
  return `M${x0} ${y0}Q${(x0 + x1) / 2} ${Math.max(y0, y1) + 7} ${x1} ${y1}`;
}

/* ————— containers ————— */

function Stack({ x, y, z = QUAY.h, boxes }: { x: number; y: number; z?: number; boxes: [Tone, string?][] }) {
  return (
    <>
      <Cast x={x - 0.02} y={y + 0.02} w={BOX.w + 0.2} d={BOX.d + 0.14} r={0.1} z={z} />
      {boxes.map(([tone, word], i) => (
        <Container key={i} x={x} y={y} z={z + i * BOX.h} tone={tone} word={word} />
      ))}
    </>
  );
}

const POST = 0.2;
const SIDE = { w: BOX.w - POST * 2, h: BOX.h - 0.3 };
const FOLD = SIDE.w / 14;
const folds = (from: number, wide: number) => Array.from({ length: 14 }, (_, i) => `M${(i * FOLD + from).toFixed(3)} 0h${wide}v${SIDE.h}h${-wide}Z`).join("");
/* each fold has a side turned to the light and one turned from it */
const DARK = folds(FOLD * 0.52, 0.055);
const PALE = folds(FOLD * 0.06, 0.04);
const ROOF = Array.from({ length: 12 }, (_, i) => `M${(0.3 + (i * (BOX.w - 0.5)) / 12).toFixed(3)} 0.18h0.05v${BOX.d - 0.36}h-0.05Z`).join("");
const corners = (wide: number) => [0.01, wide - 0.2].flatMap((x) => [0.01, BOX.h - 0.2].map((y) => `M${x} ${y}h0.19v0.19h-0.19Z`)).join("");

/** the same twenty-foot box the crane lifts, with a little less on it because there are many */
function Container({ x, y, z, tone, word }: { x: number; y: number; z: number; tone: Tone; word?: string }) {
  const { paint, style } = TONES[tone]!;
  const { w, d, h } = BOX;
  return (
    <g style={style}>
      <Block x={x} y={y} w={w} d={d} r={0.03} z={z} h={h} bevel={0.03} paint={paint} seat />
      <OnFace face="left" at={[x, y + d, z + h]} data-paint={paint}>
        <g transform={`translate(${POST} 0.13)`}>
          <rect width={SIDE.w} height={SIDE.h} fill="color-mix(in oklab, var(--left) 90%, var(--right))" />
          <path d={DARK} fill="var(--right)" opacity={0.7} />
          <path d={PALE} fill="var(--top)" opacity={0.85} />
          <rect width={SIDE.w} height={0.06} fill="var(--seam)" opacity={0.32} />
        </g>
        <path d={corners(w)} fill="color-mix(in oklab, var(--left) 60%, var(--seam))" />
        {word && (
          <Words x={0.42} y={h / 2 - 0.01} width={w - 0.84} size={0.74} weight={740} stretch={104} align="middle">
            {word}
          </Words>
        )}
      </OnFace>
      <OnFace face="right" at={[x + w, y + d, z + h]} data-paint={paint}>
        <rect x={0.13} y={0.13} width={d - 0.26} height={h - 0.28} fill="color-mix(in oklab, var(--right) 88%, var(--left))" stroke="var(--seam)" strokeWidth={0.025} strokeOpacity={0.6} />
        <path d={`M${d / 2} 0.13V${h - 0.15}`} stroke="var(--seam)" strokeWidth={0.04} />
        <path d={[0.31, 0.56, d - 0.56, d - 0.31].map((at) => `M${at} 0.1V${h - 0.12}`).join("")} stroke="var(--rim)" strokeWidth={0.045} opacity={0.8} />
        <path d={corners(d)} fill="color-mix(in oklab, var(--right) 60%, var(--seam))" />
      </OnFace>
      <OnFace face="top" at={[x, y, z + h]} data-paint={paint}>
        <rect x={0.14} y={0.12} width={w - 0.28} height={d - 0.24} fill="none" stroke="var(--left)" strokeWidth={0.04} />
        <path d={ROOF} fill="var(--left)" opacity={0.75} />
      </OnFace>
    </g>
  );
}

/* ————— the ship ————— */

/** the edge of the deck you can see, from the bow back along the side */
const SHEER: [number, number][] = [
  ...Array.from({ length: 13 }, (_, i): [number, number] => {
    const t = i / 12;
    return [SHIP.bow + (SHIP.shoulder - SHIP.bow) * t, (SHIP.from + SHIP.to) / 2 + ((SHIP.to - SHIP.from) / 2) * (1 - (1 - t) ** 2)];
  }),
  [FAR, SHIP.to],
];
const OTHER = SHEER.map(([x, y]): [number, number] => [x, SHIP.from + SHIP.to - y]).reverse();
const at = (points: [number, number][], z: number) => points.map(([x, y]): Spot => [x, y, z]);
/** a strip of the hull, between two heights */
const strake = (from: number, to: number) => line([...at(SHEER, to), ...at(SHEER, from).reverse()], true);

function Ship() {
  const [left] = seen([SHIP.bow, (SHIP.from + SHIP.to) / 2, 0]);
  const [right] = seen([SHIP.shoulder, SHIP.to, 0]);
  const id = React.useId();
  return (
    <>
      {/* the bow turns away from the light, the side faces it */}
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={left} x2={right} y1={0} y2={0}>
        <stop offset="0" stopColor="#3b4a5b" />
        <stop offset="1" stopColor="#27333f" />
      </linearGradient>
      <path d={line([...at(OTHER, SHIP.deck), ...at(SHEER, SHIP.deck)], true)} fill="#97a2ad" />
      <path d={strake(0, SHIP.deck)} fill={`url(#${id})`} />
      <path d={strake(0, 0.4)} fill="#8493a0" />
      <path d={line(at(SHEER, SHIP.deck))} fill="none" stroke="#dfe5ea" strokeWidth={1.4} />
      <path d={line(at(OTHER, SHIP.deck))} fill="none" stroke="#6d7a87" strokeWidth={1} />
      {CARGO.map(({ x, rows }) =>
        rows.map((boxes, i) => <Stack key={`${x}${i}`} x={x} y={SHIP.from + 0.7 + i * 1.75} z={SHIP.deck} boxes={boxes.map((tone): [Tone] => [tone])} />),
      )}
    </>
  );
}

/* ————— the water against the walls ————— */

/** what the walls leave on the water: a dither that thins out as it leaves them */
function Reflections() {
  const id = React.useId();
  const wall = (from: number, to: number, points: [number, number][]) => line([...at(points, from), ...at(points, to).reverse()], true);
  const front: [number, number][] = [[ARM.to, ARM.long], [ARM.to, QUAY.d], [FAR, QUAY.d]];
  return (
    <>
      <Dither id={`${id}1`} cells={[[0, 0], [1, 1]]} />
      <Dither id={`${id}2`} cells={[[0, 0]]} />
      <path d={wall(0.1, -0.45, front)} fill="#7b95ad" />
      <path d={wall(-0.45, -1, front)} fill={`url(#${id}1)`} />
      <path d={wall(-1, -1.7, front)} fill={`url(#${id}2)`} />
      <path d={wall(0.1, -0.7, SHEER)} fill={`url(#${id}1)`} />
      <path d={wall(-0.7, -1.5, SHEER)} fill={`url(#${id}2)`} />
    </>
  );
}

function Dither({ id, cells }: { id: string; cells: [number, number][] }) {
  const cell = 3.8;
  return (
    <pattern id={id} width={cell * 2} height={cell * 2} patternUnits="userSpaceOnUse">
      {cells.map(([x, y]) => (
        <rect key={`${x}${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill="#7b95ad" shapeRendering="crispEdges" />
      ))}
    </pattern>
  );
}
