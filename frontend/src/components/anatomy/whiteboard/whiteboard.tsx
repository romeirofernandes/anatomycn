"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  OnFace,
  type Paint,
  type Parts,
  place,
  Shadow,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat } from "@/components/anatomy/iso-kit";

export type WhiteboardProps = FigureBaseProps & {
  title?: string;
  /** three, left to right */
  columns?: string[];
  /** up to five, the furthest along first */
  notes?: string[];
};

const COLUMNS = ["To do", "Doing", "Done"];
const NOTES = ["Plan", "Design", "Build", "Launch"];

/*
  A revolving whiteboard on a rolling stand, the kind a project room has: a
  1440 x 970 mm board in an aluminium frame, 25 mm square tube, 85 mm castors,
  and the big 290 mm sticky notes. One unit is 100 mm.
*/
const W = 14.4;
const H = 9.7;
const FOOT = 2.75;
const TOP = FOOT + H;
const DEEP = 4.6;
const BACK = 2.15;
const FRONT = 2.45;
const FRAME = 0.3;
const TUBE = 0.46;
const GAP = 0.14;
const BEAM = { z: 1.02, h: 0.4 };
const PIVOT = FOOT + H * 0.47;
const TRAY = { x: 3, w: 8.4, d: 0.86, z: FOOT - 0.06 };
const LEFT = -GAP - TUBE;
const RIGHT = W + GAP;

const VIEW = viewOf(
  [
    ...cornersOf(LEFT, 0, 0, TUBE, DEEP, 1.4),
    ...cornersOf(RIGHT, 0, 0, TUBE, DEEP, 1.4),
    ...cornersOf(0, BACK, FOOT, W, FRONT - BACK, H),
  ],
  26,
);
const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);

/* ————— where the notes go ————— */

const NOTE = 2.9;
const PITCH = (W - FRAME * 2) / 3;
const MARGIN = (PITCH - NOTE) / 2;
const columnAt = (column: number) => FRAME + PITCH * column + MARGIN;
const ROWS = [2.8, 6.19];

type Spot = { column: number; row: number };
type Move = { note: number; start: number };

/*
  Six places, and a move only ever goes along its own row into an empty one, so
  no note has another in its way.
*/
function planOf(count: number): { spots: Spot[]; order: number[] } {
  const done = { column: 2, row: 0 };
  if (count <= 1) return { spots: [{ column: 0, row: 0 }], order: [0, 0] };
  if (count === 2) return { spots: [done, { column: 0, row: 1 }], order: [1, 1] };
  if (count < 5) return { spots: [done, { column: 1, row: 1 }, { column: 0, row: 0 }, { column: 0, row: 1 }], order: [2, 1] };
  return {
    spots: [done, { column: 1, row: 1 }, { column: 1, row: 0 }, { column: 0, row: 1 }, { column: 0, row: 0 }],
    order: [1, 3],
  };
}

/* ————— the timing ————— */

const RETURN = { start: 0.12, step: 0.2, length: 1 };
const CROSS = 1.15;
const STARTS = [1.95, 3.35];
const LANDED = STARTS[1]! + CROSS * 0.86;
const TICK = LANDED + 0.22;
const STILL = TICK + 1;
const DURATION = 8.6;

type Pose = { go: number; out: number; bend: number; tilt: number; sway: number };

/**
 * One crossing: the bottom edge comes away first, the glue lets go, it goes
 * over, the glued edge touches and the loose one flutters down after it.
 */
function crossing(t: number): Pose {
  if (t <= 0) return { go: 0, out: 0, bend: 0, tilt: 0, sway: 0 };
  const go = during(t, 0.2, 0.62, (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2));
  const up = during(t, 0, 0.24, ease.out);
  const down = during(t, 0.74, 0.14, (p) => p * p);
  const after = Math.max(0, t - 0.88);
  const flutter = t > 0.88 ? Math.exp(-7 * after) * Math.cos(19 * after) : 1;
  return {
    go,
    out: during(t, 0.16, 0.22) * (1 - down),
    bend: up * flutter,
    tilt: during(t, 0.16, 0.2) * (1 - down),
    sway: Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.2) / 0.62))) ** 2,
  };
}

/* ————— a note ————— */

const REST = 0.13;
const STEPS = 8;
/** how each one was stuck on, in degrees: nobody gets it dead straight */
const TURNS = [-1.4, 1.2, 1.5, -1.1, 0.9];

/** the paper from its glued edge down: how far it stands off the board, and how far down it reaches */
function curveOf(tilt: number, bend: number): Flat[] {
  let [y, z] = [0, 0];
  const step = NOTE / STEPS;
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const here: Flat = [y, z];
    const angle = tilt + bend * ((i + 0.5) / STEPS) ** 2;
    y += step * Math.sin(angle);
    z += step * Math.cos(angle);
    return here;
  });
}

const ORIGIN = at(0, 0, 0);
const offset = (x: number, y: number, z: number): Flat => {
  const [px, py] = at(x, y, z);
  return [px - ORIGIN[0], py - ORIGIN[1]];
};
/* square to the note's width on screen, which is the only way its tone changes */
const ACROSS: Flat = (() => {
  const [x, y] = offset(1, 0, 0);
  const length = Math.hypot(x, y);
  return [-y / length, x / length];
})();
const FADE = (() => {
  const [x, y] = offset(0, 0, -NOTE);
  const far = x * ACROSS[0] + y * ACROSS[1];
  return { x2: ACROSS[0] * far, y2: ACROSS[1] * far };
})();

/** one or two lines, broken where they come out most even */
function linesOf(text: string) {
  const words = text.trim().split(/\s+/);
  let best = [words.join(" ")];
  if (best[0]!.length < 7) return best;
  for (let i = 1; i < words.length; i++) {
    const two = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (Math.max(...two.map((line) => line.length)) < Math.max(...best.map((line) => line.length))) best = two;
  }
  return best;
}

type NoteEls = { group: SVGGElement | null; paper: SVGPathElement | null; ink: SVGGElement | null; cast: SVGPathElement | null; hit: SVGPathElement | null };

function poseNote(els: NoteEls, x: number, down: number, turn: number, { out, bend, tilt }: { out: number; bend: number; tilt: number }) {
  const curve = curveOf(tilt, bend);
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  // turned about the middle of the glued edge
  const put = (u: number, y: number, drop: number): Flat => {
    const side = u - NOTE / 2;
    return offset(NOTE / 2 + side * cos - drop * sin, y, -(side * sin + drop * cos));
  };
  // coming toward the reader also carries it down the picture; the hand makes up for that
  const rise = out * 0.95 + tilt * 1.4;
  const [px, py] = at(x, FRONT + 0.02 + out, TOP - down + rise);
  els.group?.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
  els.paper?.setAttribute("d", pathOf([...curve.map(([y, z]) => put(0, y, z)), ...curve.map(([y, z]) => put(NOTE, y, z)).reverse()], true));

  const [a, b] = [curve[2]!, curve[6]!];
  const span = (NOTE * 4) / STEPS;
  const [dy, dz] = [(b[0] - a[0]) / span, (b[1] - a[1]) / span];
  const from = (NOTE * 2) / STEPS;
  const o = put(0, a[0] - dy * from, a[1] - dz * from);
  const u = put(1, a[0] - dy * from, a[1] - dz * from);
  const v = put(0, a[0] - dy * from + dy, a[1] - dz * from + dz);
  els.ink?.setAttribute("transform", `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]].map((n) => n.toFixed(3)).join(" ")})`);

  // light from the upper left, so the shade slides down and right as it lifts
  const foot = curve.at(-1)!;
  const shade = (u: number, y: number, drop: number) => at(x + u + y * 0.42, FRONT, TOP - down - drop + rise * 0.55 - y * 0.24);
  const head = out;
  const tail = out + foot[0];
  els.cast?.setAttribute("d", pathOf([shade(0.06, head, 0.1), shade(NOTE - 0.02, head, 0.1), shade(NOTE - 0.02, tail, foot[1]), shade(0.06, tail, foot[1])], true));
  // the further off the board, the softer its shade
  if (els.cast) els.cast.style.opacity = String(0.28 - out * 0.17);
  const flat = at(x, FRONT, TOP - down);
  els.hit?.setAttribute("transform", `translate(${flat[0].toFixed(2)} ${flat[1].toFixed(2)})`);
}

const HIT = pathOf([offset(0, 0, 0), offset(NOTE, 0, 0), offset(NOTE, 0, -NOTE), offset(0, 0, -NOTE)], true);

const YELLOW = {
  "--top": "#fff6bd",
  "--left": "#fcec9a",
  "--right": "#efd873",
  "--print": "#2d2a21",
} as React.CSSProperties;

function Note({ text, mine, fill, hold }: { text: string; mine: boolean; fill: string; hold: (part: keyof NoteEls) => (el: SVGElement | null) => void }) {
  const outline = useOutline();
  const lines = linesOf(text);
  const longest = Math.max(1, ...lines.map((line) => line.length));
  // both lines the same size, whichever is longer
  const size = Math.min(0.8, 2.2 / (longest * 0.55));
  return (
    <g ref={hold("group")} data-paint={mine ? "accent" : "paper"} style={mine || outline ? undefined : YELLOW}>
      <path ref={hold("paper")} className="figure-edge" fill={fill} />
      <g ref={hold("ink")}>
        {lines.map((line, i) => (
          <Words key={i} x={0.22} y={NOTE * 0.49 + (i - (lines.length - 1) / 2) * size * 1.12} width={NOTE - 0.44} size={size} weight={680} stretch={96} align="middle" exact>
            {line}
          </Words>
        ))}
      </g>
    </g>
  );
}

/* ————— round bars lying along the board: pens, wheels, the knob ————— */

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

const circle = (x: number, y: number, z: number, r: number) =>
  Array.from({ length: 28 }, (_, i) => at(x, y + r * Math.cos((i / 14) * Math.PI), z + r * Math.sin((i / 14) * Math.PI)));

function Rod({ x, length, y, z, r, paint = "white", style }: { x: number; length: number; y: number; z: number; r: number; paint?: Paint; style?: React.CSSProperties }) {
  const id = React.useId();
  const near = circle(x + length, y, z, r);
  const on = near.map(([px, py]) => px * ACROSS[0] + py * ACROSS[1]);
  const [low, high] = [Math.min(...on), Math.max(...on)];
  return (
    <g data-paint={paint} style={style}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={ACROSS[0] * low} y1={ACROSS[1] * low} x2={ACROSS[0] * high} y2={ACROSS[1] * high}>
        <stop offset="0" style={{ stopColor: "var(--top)" }} />
        <stop offset="0.24" style={{ stopColor: "color-mix(in oklab, var(--rim) 60%, var(--top))" }} />
        <stop offset="0.55" style={{ stopColor: "var(--left)" }} />
        <stop offset="1" style={{ stopColor: "var(--right)" }} />
      </linearGradient>
      <path d={hullOf([...circle(x, y, z, r), ...near])} fill={`url(#${id})`} />
      <path d={pathOf(near, true)} fill="color-mix(in oklab, var(--right) 70%, var(--left))" />
    </g>
  );
}

/* ————— the stand ————— */

const WHEEL = 0.43;

function Castor({ x, y, name, parts, hub }: { x: number; y: number; name: string; parts: Parts; hub: React.Ref<SVGGElement> }) {
  const outline = useOutline();
  const middle = x + TUBE / 2;
  const [from, wide] = [middle - 0.13, 0.26];
  const side = from + wide + 0.09;
  return (
    <g {...parts.hover(name, FEEL.loose)}>
      <Rod x={from} length={wide} y={y} z={WHEEL} r={WHEEL} paint="rubber" />
      <OnFace face="right" at={[from + wide, y, WHEEL]} data-paint="grey">
        <circle r={WHEEL * 0.66} fill="var(--right)" />
        <g ref={hub} data-shade="">
          {[0, 120, 240].map((turn) => (
            <circle key={turn} r={0.06} cy={-0.17} transform={`rotate(${turn})`} fill="var(--seam)" />
          ))}
        </g>
      </OnFace>
      <Block x={middle - 0.24} y={y - 0.22} w={0.48} d={0.44} r={0} z={0.88} h={0.14} bevel={0} paint="steel" />
      {/* the near cheek of the fork, down to the axle */}
      <OnFace face="right" at={[side, y, 0.92]} data-paint="steel">
        <path d="M-0.2 0H0.2L0.13 0.5A0.13 0.13 0 0 1 -0.13 0.5Z" fill="var(--left)" stroke="var(--seam)" strokeWidth={0.02} />
        <circle cy={0.49} r={0.065} fill="var(--right)" data-shade={outline ? "" : undefined} />
      </OnFace>
    </g>
  );
}

function Foot({ x, name, parts, hold }: { x: number; name: string; parts: Parts; hold: (name: string) => (el: SVGElement | null) => void }) {
  const cap = 0.14;
  // a hair proud of the tube, which in lines would only double its edge
  const proud = useOutline() ? 0 : 0.02;
  return (
    <>
      <Castor x={x} y={0.42} name={`${name}-back`} parts={parts} hub={hold(`${name}-back`)} />
      <Castor x={x} y={DEEP - 0.42} name={`${name}-front`} parts={parts} hub={hold(`${name}-front`)} />
      <Block x={x} y={cap} w={TUBE} d={DEEP - cap * 2} r={0} z={BEAM.z} h={BEAM.h} bevel={0.04} paint="steel" />
      <Block x={x - proud} y={DEEP - cap} w={TUBE + proud * 2} d={cap} r={0} z={BEAM.z - proud} h={BEAM.h + proud * 2} bevel={0.04} paint="charcoal" />
    </>
  );
}

const POST = { y: (BACK + FRONT) / 2 - TUBE / 2, z: BEAM.z + BEAM.h, top: PIVOT + 0.75 };

function Post({ x }: { x: number }) {
  const h = POST.top - POST.z;
  return (
    <>
      <Block x={x} y={POST.y} w={TUBE} d={TUBE} r={0} z={POST.z} h={h} bevel={0} paint="steel" seat />
      {/* the channel an extruded tube has down each side */}
      {(["left", "right"] as const).map((face) => (
        <OnFace key={face} face={face} at={face === "left" ? [x, POST.y + TUBE, POST.top] : [x + TUBE, POST.y + TUBE, POST.top]} data-paint="steel" data-shade="">
          <rect x={TUBE / 2 - 0.045} y={0.2} width={0.09} height={h - 0.24} fill="var(--seam)" opacity={0.42} />
        </OnFace>
      ))}
      <Block x={x - 0.03} y={POST.y - 0.03} w={TUBE + 0.06} d={TUBE + 0.06} r={0} z={POST.top - 0.02} h={0.16} bevel={0.05} paint="charcoal" />
    </>
  );
}

/* a hand knob, five shallow lobes so fingers get a grip */
const LOBES = (() => {
  const points = Array.from({ length: 60 }, (_, i) => {
    const angle = (i / 60) * Math.PI * 2;
    const r = 0.36 + 0.035 * Math.cos(angle * 5);
    return `${(r * Math.cos(angle)).toFixed(3)} ${(r * Math.sin(angle)).toFixed(3)}`;
  });
  return `M${points.join("L")}Z`;
})();

/* ————— the board ————— */

function Board() {
  const outline = useOutline();
  const id = React.useId();
  const [iw, ih] = [W - FRAME * 2, H - FRAME * 2];
  const corner = 0.62;
  return (
    <>
      <Upright x={0} z={FOOT} w={W} h={H} r={0.26} front={FRONT} back={BACK} bevel={0.05} paint="steel" />
      <OnFace face="left" at={[0, FRONT, TOP]} data-paint="steel">
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f9f9f8" />
          <stop offset="1" stopColor="#ededec" />
        </linearGradient>
        <rect x={FRAME} y={FRAME} width={iw} height={ih} rx={0.04} fill={`url(#${id})`} stroke="var(--seam)" strokeWidth={0.04} strokeOpacity={0.55} />
        {/* the frame stands a little proud and shades the top and left of the surface */}
        <path data-shade="" d={`M${FRAME + 0.05} ${FRAME + ih}V${FRAME + 0.05}H${FRAME + iw}`} fill="none" stroke="#5b5f66" strokeWidth={0.09} opacity={0.2} />
        {/* enamel: two soft panes of window light */}
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.85} />
        </linearGradient>
        <path data-shade="" d={`M9.6 ${FRAME + 0.1}H12.1L7.4 ${H - FRAME}H4.9Z`} fill={`url(#${id}g)`} opacity={0.6} />
        {/* moulded corners hold the four lengths of frame together */}
        {[0, 90, 180, 270].map((turn) => {
          const across = turn % 180 === 0;
          const [x, y] = [turn === 90 || turn === 180 ? W : 0, turn >= 180 ? H : 0];
          return (
            <path
              key={turn}
              data-paint="grey"
              d={`M0 0.26A0.26 0.26 0 0 1 0.26 0H${corner}V${FRAME}H${FRAME}V${corner}H0Z`}
              transform={`translate(${x} ${y}) rotate(${turn})`}
              fill={across ? "var(--left)" : "color-mix(in oklab, var(--left) 90%, var(--top))"}
              stroke={outline ? undefined : "var(--seam)"}
              strokeWidth={0.02}
              strokeOpacity={0.5}
            />
          );
        })}
      </OnFace>
    </>
  );
}

const PENS: { x: number; y: number; paint?: Paint; cap: string }[] = [
  { x: 4.6, y: 0.42, cap: "#26272b" },
  { x: 6.55, y: 0.36, cap: "#c93a34" },
];

function Pen({ x, y, cap }: { x: number; y: number; cap: string }) {
  const z = TRAY.z + 0.12 + 0.125;
  const colour = {
    "--top": `color-mix(in oklab, ${cap} 84%, white)`,
    "--left": cap,
    "--right": `color-mix(in oklab, ${cap} 72%, black)`,
    "--rim": `color-mix(in oklab, ${cap} 60%, white)`,
  } as React.CSSProperties;
  return (
    <>
      <Rod x={x} length={0.08} y={FRONT + y} z={z} r={0.1} style={colour} />
      <Rod x={x + 0.08} length={0.86} y={FRONT + y} z={z} r={0.125} />
      <Rod x={x + 0.9} length={0.5} y={FRONT + y} z={z} r={0.135} style={colour} />
    </>
  );
}

export function Whiteboard({
  title = "Roadmap",
  columns = COLUMNS,
  notes = NOTES,
  accent = "#ff9d8a",
  playing = true,
  outline = false,
  ...rest
}: WhiteboardProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const els = React.useRef<Record<string, SVGElement | null>>({});
  const hold = (name: string) => (el: SVGElement | null) => {
    els.current[name] = el;
  };
  const clock = React.useRef(STILL);
  const id = React.useId();
  const parts = useParts();

  const shown = notes.slice(0, 5);
  const heads = [0, 1, 2].map((i) => columns[i] ?? "");
  const { spots, order } = planOf(shown.length);
  const moves: Move[] = shown.length ? order.map((note, i) => ({ note, start: STARTS[i]! })) : [];
  // the brand's own note is the one that gets finished
  const mine = shown.length > 2 ? 1 : shown.length - 1;

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const get = (name: string) => els.current[name] ?? null;

      const flights = moves.map((move, k) =>
        now >= move.start
          ? crossing((now - move.start) / CROSS)
          : // the last one over is the first one back
            crossing((now - RETURN.start - (moves.length - 1 - k) * RETURN.step) / RETURN.length),
      );
      // a note under the pointer lies back down while another one passes
      const busy = Math.min(1, Math.max(0, ...flights.map((flight) => Math.abs(flight.bend))));

      shown.forEach((_, i) => {
        const spot = spots[i]!;
        let column = spot.column;
        const pose = { out: 0, bend: 0, tilt: 0, sway: 0 };
        moves.forEach((move, k) => {
          if (move.note !== i) return;
          const live = flights[k]!;
          column += now >= move.start ? live.go : 1 - live.go;
          pose.out = Math.max(pose.out, live.out);
          pose.bend = Math.abs(live.bend) > Math.abs(pose.bend) ? live.bend : pose.bend;
          pose.tilt = Math.max(pose.tilt, live.tilt);
          pose.sway += now >= move.start ? live.sway : -live.sway;
        });
        const hover = parts.at(`note${i}`);
        poseNote(
          {
            group: get(`group${i}`) as SVGGElement,
            paper: get(`paper${i}`) as SVGPathElement,
            ink: get(`ink${i}`) as SVGGElement,
            cast: get(`cast${i}`) as SVGPathElement,
            hit: get(`hit${i}`) as SVGPathElement,
          },
          columnAt(column),
          ROWS[spot.row]!,
          TURNS[i]! + pose.sway * 3,
          {
            out: pose.out * 0.7,
            tilt: pose.tilt * 0.08,
            bend: Math.max(0.02, REST + pose.bend * 0.38 + hover * 0.36 * (1 - busy)),
          },
        );
      });

      // the marker goes on left to right, and comes off the same way under the eraser
      const wiped = during(now, 0, 0.38);
      const inked = now < TICK ? 0 : 1;
      for (const [name, start, length] of [["tick", TICK, 0.32], ["line", TICK + 0.4, 0.34]] as const) {
        const wipe = get(name);
        const drawn = during(now, start, length, ease.inOut);
        const from = now < 1 ? wiped : 0;
        const to = now < 1 ? 1 : drawn * inked;
        wipe?.setAttribute("x", String(from * 3.7 - 0.2));
        wipe?.setAttribute("width", String(Math.max(0, (to - from) * 3.7)));
      }

      PENS.forEach((_, i) => {
        const by = parts.at(`pen${i}`);
        place(get(`pen${i}`), VIEW, [by * 0.12, 0, Math.max(0, by) * 0.16]);
      });
      place(get("eraser"), VIEW, [parts.at("eraser") * -0.3, 0, 0]);
      for (const name of ["left-back", "left-front", "right-back", "right-front"]) get(name)?.setAttribute("transform", `rotate(${(parts.at(name) * 70).toFixed(1)})`);
      get("knob")?.setAttribute("transform", `rotate(${(parts.at("knob") * 50).toFixed(1)})`);
    },
  });

  // pressed while something is crossing, that is the answer
  const settled = () => clock.current >= TICK || clock.current < 0.05;
  const again = () => {
    if (settled()) jump(0);
  };
  const tick = () => {
    if (settled()) jump(TICK);
  };

  const movers = new Set(moves.map((move) => move.note));
  const layers = shown.map((_, i) => i).sort((a, b) => Number(movers.has(a)) - Number(movers.has(b)));
  const spoken = [title, heads.filter(Boolean).join(", "), shown.filter(Boolean).join(", ")].filter(Boolean).join(". ");
  const done = columnAt(2);

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A whiteboard with sticky notes moving across it: ${spoken}`}>
      <defs>
        <clipPath id={`${id}board`}>
          <path d={pathOf([at(FRAME, FRONT, TOP - FRAME), at(W - FRAME, FRONT, TOP - FRAME), at(W - FRAME, FRONT, FOOT + FRAME), at(FRAME, FRONT, FOOT + FRAME)], true)} />
        </clipPath>
        {["tick", "line"].map((name) => (
          <clipPath key={name} id={`${id}${name}`}>
            <rect ref={hold(name)} y={-1} width={3.7} height={3} />
          </clipPath>
        ))}
        {["paper", "accent"].map((paint) => (
          <linearGradient key={paint} id={`${id}${paint}`} data-paint={paint} style={paint === "paper" ? YELLOW : undefined} gradientUnits="userSpaceOnUse" x1={0} y1={0} {...FADE}>
            <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 93%, var(--right))" }} />
            <stop offset="0.3" style={{ stopColor: "var(--left)" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--left) 45%, var(--top))" }} />
          </linearGradient>
        ))}
      </defs>

      <Shadow x={LEFT} y={0} w={TUBE} d={DEEP} r={0.2} />
      <Shadow x={RIGHT} y={0} w={TUBE} d={DEEP} r={0.2} />

      <Foot x={LEFT} name="left" parts={parts} hold={hold} />
      <Post x={LEFT} />
      <Block x={-GAP} y={POST.y + 0.08} w={W + GAP * 2} d={0.3} r={0} z={1.04} h={0.32} bevel={0.03} paint="steel" />
      <Rod x={-GAP} length={GAP} y={(BACK + FRONT) / 2} z={PIVOT} r={0.16} paint="charcoal" />

      <Board />

      <OnFace face="left" at={[0, FRONT, TOP]} data-paint="paper">
        <Words x={columnAt(0)} y={1} width={W - columnAt(0) * 2} size={1.08} weight={720} stretch={104}>
          {title}
        </Words>
        {heads.map((head, i) => (
          <Words key={i} x={columnAt(i)} y={2.07} width={i === 2 ? 2.35 : NOTE + 0.2} size={0.74} weight={640} stretch={102}>
            {head}
          </Words>
        ))}
        {/* ruled by hand, so not quite true */}
        {[1, 2].map((i) => (
          <path
            key={i}
            d={`M${FRAME + PITCH * i + 0.03} 1.95C${FRAME + PITCH * i - 0.04} 4 ${FRAME + PITCH * i + 0.05} 6.5 ${FRAME + PITCH * i - 0.02} ${H - 0.62}`}
            fill="none"
            stroke="var(--print)"
            strokeWidth={0.06}
            strokeLinecap="round"
            opacity={outline ? 1 : 0.62}
          />
        ))}
        <g transform={`translate(${done} 2.07)`} fill="none" stroke="var(--print)" strokeLinecap="round" strokeLinejoin="round" style={{ "--line-width": 2.2 } as React.CSSProperties}>
          <g clipPath={`url(#${id}tick)`}>
            <path d="M2.56 -0.02C2.66 0.06 2.74 0.16 2.8 0.29C2.92 -0.04 3.12 -0.36 3.36 -0.54" strokeWidth={0.13} />
          </g>
          <g clipPath={`url(#${id}line)`}>
            <path d="M0.02 0.5C0.7 0.42 1.4 0.44 2.06 0.47" strokeWidth={0.1} />
          </g>
        </g>
      </OnFace>

      <g clipPath={`url(#${id}board)`}>
        {layers.map((i) => (
          <path key={i} ref={hold(`cast${i}`)} className="figure-cast" />
        ))}
      </g>
      {layers.map((i) => (
        <Note key={i} text={shown[i]!} mine={i === mine} fill={`url(#${id}${i === mine ? "accent" : "paper"})`} hold={(part) => hold(`${part}${i}`)} />
      ))}

      {/* the tray, and what is always in it */}
      <Block x={TRAY.x} y={FRONT} w={TRAY.w} d={TRAY.d} r={0} z={TRAY.z} h={0.12} bevel={0.03} paint="steel" />
      <g ref={hold("eraser")} {...parts.press("eraser", again, FEEL.heavy)}>
        <Cast x={8.6} y={FRONT + 0.3} w={1.5} d={0.46} z={TRAY.z + 0.12} />
        <Block x={8.6} y={FRONT + 0.26} w={1.5} d={0.46} r={0} z={TRAY.z + 0.12} h={0.14} bevel={0} paint="grey" />
        <Block x={8.6} y={FRONT + 0.26} w={1.5} d={0.46} r={0.08} z={TRAY.z + 0.26} h={0.2} bevel={0.08} paint="charcoal" />
      </g>
      {PENS.map((pen, i) => (
        <g key={i} {...parts.press(`pen${i}`, tick, FEEL.solid)}>
          <g ref={hold(`pen${i}`)}>
            <Pen {...pen} />
          </g>
        </g>
      ))}
      {outline ? null : <Block x={TRAY.x} y={FRONT + TRAY.d - 0.08} w={TRAY.w} d={0.08} r={0} z={TRAY.z} h={0.24} bevel={0.03} paint="steel" />}

      {/* the near side of the stand */}
      <Foot x={RIGHT} name="right" parts={parts} hold={hold} />
      <Post x={RIGHT} />
      <g {...parts.hover("knob", FEEL.solid)}>
        <Rod x={RIGHT + TUBE} length={0.12} y={(BACK + FRONT) / 2} z={PIVOT} r={0.2} paint="steel" />
        <Rod x={RIGHT + TUBE + 0.12} length={0.26} y={(BACK + FRONT) / 2} z={PIVOT} r={0.37} paint="charcoal" />
        <OnFace face="right" at={[RIGHT + TUBE + 0.38, (BACK + FRONT) / 2, PIVOT]} data-paint="charcoal">
          <g ref={hold("knob")} data-shade="">
            <path d={LOBES} fill="var(--left)" />
            <path d="M0 -0.13V-0.28" stroke="var(--rim)" strokeWidth={0.05} strokeLinecap="round" />
          </g>
          <circle r={0.1} fill="var(--right)" />
        </OnFace>
      </g>

      {/* hands go on shapes that stay put while the paper lifts */}
      {shown.map((_, i) => {
        const press = movers.has(i) ? again : () => parts.kick(`note${i}`, 5, FEEL.loose);
        return <path key={i} ref={hold(`hit${i}`)} d={HIT} fill="transparent" {...parts.hover(`note${i}`, FEEL.loose)} onClick={press} style={{ cursor: "pointer" }} />;
      })}
    </Figure>
  );
}
