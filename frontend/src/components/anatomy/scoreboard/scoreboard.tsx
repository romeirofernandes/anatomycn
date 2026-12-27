"use client";

import * as React from "react";
import {
  Block,
  Cast,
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
  Screw,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { circleRing, iso, pathOf, type Flat } from "@/components/anatomy/iso-kit";

export type ScoreboardProps = FigureBaseProps & {
  /** painted across the top */
  title?: string;
  /** a name and its number. "98", "4.2s", "$12k" and plain words all work */
  first?: { label: string; value: string };
  second?: { label: string; value: string };
  /** lit along the bottom once the horn has gone */
  result?: string;
  /** who the arrow points at. Left out, it is the higher number, or the shorter time */
  winner?: "first" | "second";
};

const FIRST = { label: "Acme", value: "98" };
const SECOND = { label: "Others", value: "86" };

/* a courtside board in painted sheet steel: 1320 mm wide, 640 tall and 190 deep,
   on two steel feet, with a reflex horn and a beacon on the roof. One unit is 100 mm */
const W = 13.2;
const D = 1.9;
const H = 6.4;
const LEG = 1.05;
const TOP = LEG + H;
const FEET = [1.7, W - 2.7];
const FOOT = { w: 1, from: -1.1, d: 4.1, h: 0.36 };

const HORN = { x: 7.75, z: TOP + 1.14, r: 0.86 };
const BEACON = { x: 5.15, y: 0.84 };

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, LEG, W, D, H),
    ...FEET.flatMap((x) => cornersOf(x, FOOT.from, 0, FOOT.w, FOOT.d, FOOT.h)),
    ...cornersOf(BEACON.x - 0.5, 0.4, TOP, HORN.x + HORN.r - BEACON.x + 0.5, 1.2, 2.05),
  ],
  26,
);

const GREEN = {
  "--top": "#34705a",
  "--left": "#1d5442",
  "--right": "#12382b",
  "--rim": "#7db39c",
  "--seam": "#071a13",
  "--print": "#f3f1e7",
} as React.CSSProperties;
const green = "green" as string as Paint;
const LIT = "#ffb43a";
const DOOR = pathOf(([[0.04, D - 0.36, TOP], [W, D - 0.36, TOP], [W, D - 0.36, LEG + 0.03]] as const).map(([x, y, z]) => iso([x, y, z], VIEW)));

/* the front, from its top left corner */
const SIDE = { w: 4.5, h: 2.44, y: 2.26 };
const SIDES = [0.6, W - 0.6 - SIDE.w];
const MID = { x: 5.45, w: 2.3 };
const CLOCK = { y: SIDE.y, h: 1.26 };
const ARROWS = { y: SIDE.y + 1.56, h: 0.88 };
const STRIP = { x: 0.6, y: 5.02, w: W - 1.2, h: 0.92 };
const DEPTH = 0.13;

/* ————— seven segments ————— */

/* a digit is 1 tall; everything on a display is drawn at that size, then scaled */
const DIGIT = 0.66;
const BAR = 0.168;
const GAP = 0.2;

/** the seven bars in their usual order: top, right pair, bottom, left pair, middle */
const BARS = (() => {
  const [t, h, w] = [BAR / 2, 1, DIGIT];
  const cut = 0.022;
  const across = (y: number) => {
    const [a, b] = [t + cut, w - t - cut];
    return `M${a} ${y}L${a + t} ${y - t}H${b - t}L${b} ${y}L${b - t} ${y + t}H${a + t}Z`;
  };
  const down = (x: number, from: number, to: number) => {
    const [a, b] = [from + cut, to - cut];
    return `M${x} ${a}L${x + t} ${a + t}V${b - t}L${x} ${b}L${x - t} ${b - t}V${a + t}Z`;
  };
  return [
    across(t),
    down(w - t, t, h / 2),
    down(w - t, h / 2, h - t),
    across(h - t),
    down(t, h / 2, h - t),
    down(t, t, h / 2),
    across(h / 2),
  ];
})();
/** the same bars as single strokes: in lines they are ink, like the letters beside them */
const STROKES = (() => {
  const [t, h, w] = [BAR / 2, 1, DIGIT];
  const cut = 0.065;
  const across = (y: number) => `M${t + cut} ${y}H${w - t - cut}`;
  const down = (x: number, from: number, to: number) => `M${x} ${from + cut}V${to - cut}`;
  return [across(t), down(w - t, t, h / 2), down(w - t, h / 2, h - t), across(h - t), down(t, h / 2, h - t), down(t, t, h / 2), across(h / 2)];
})();
const INK_DOT: Record<string, string> = { ".": "M0.08 0.93h0.001", ",": "M0.1 0.93L0.05 1.05", ":": "M0.08 0.32h0.001M0.08 0.7h0.001" };
const ALL = BARS.join("");
const SHAPES: Record<string, string> = {
  "0": "1111110", "1": "0110000", "2": "1101101", "3": "1111001", "4": "0110011",
  "5": "1011011", "6": "1011111", "7": "1110000", "8": "1111111", "9": "1111011",
};

type Cell =
  | { kind: "digit"; x: number; w: number; char: string }
  | { kind: "dot"; x: number; w: number; char: string }
  | { kind: "text"; x: number; w: number; char: string };
type Reading = {
  cells: Cell[];
  width: number;
  /** the digits that count, as cell numbers, and what they say as a whole number */
  counts: number[];
  amount: number;
  /** how many of them stand after the point */
  decimals: number;
  /** what the whole thing is worth beside another, or null when it is only words */
  worth: number | null;
  time: boolean;
};

const roomFor = (text: string) =>
  [...text].reduce((sum, char) => sum + (/[MW%@&]/.test(char) ? 0.8 : /[ilI1.,:;'!|() -]/.test(char) ? 0.3 : /[A-Z$€£¥]/.test(char) ? 0.62 : 0.56), 0);

/** Digits become segments, points become dots, and anything else a lit letter. */
function read(value: string): Reading {
  const text = value.trim();
  const pieces = text.match(/\d|(?<=\d)[.,:](?=\d)|[^\d]+?(?=\d|$)/g) ?? [];
  const cells: Cell[] = [];
  let x = 0;
  const add = (kind: Cell["kind"], char: string, w: number) => {
    if (cells.length) x += GAP * (kind === "dot" || cells.at(-1)!.kind === "dot" ? 0.7 : 1);
    cells.push({ kind, char, x, w });
    x += w;
  };
  // a real board has a second digit whether the score needs it or not
  if (pieces.filter((piece) => /\d/.test(piece)).length === 1 && pieces.length < 3 && /^\d/.test(text)) add("digit", " ", DIGIT);
  for (const piece of pieces) {
    if (/^\d$/.test(piece)) add("digit", piece, DIGIT);
    else if (/^[.,:]$/.test(piece)) add("dot", piece, BAR);
    else if (piece.trim()) add("text", piece.trim(), roomFor(piece.trim()));
  }
  // only the last run of digits counts: in 24/7 that is the 7
  const run = /(\d[\d.,]*)[^\d]*$/.exec(text)?.[1] ?? "";
  const digits = run.replace(/\D/g, "");
  const every = cells.flatMap((cell, i) => (cell.kind === "digit" ? [i] : []));
  const decimals = /[.,](\d{1,2})$/.exec(run.replace(/[.,]$/, ""))?.[1]?.length ?? 0;
  const tail = /^\s*([a-z]+)/i.exec(text.slice(text.lastIndexOf(run) + run.length))?.[1] ?? "";
  const scale = /^k/i.test(tail) ? 1e3 : /^(m|mm|mn)$/i.test(tail) ? 1e6 : /^bn?$/i.test(tail) ? 1e9 : 1;
  const unit = { ms: 0.001, s: 1, sec: 1, secs: 1, min: 60, mins: 60, h: 3600, hr: 3600, hrs: 3600 }[tail.toLowerCase()];
  const below = /^[^\d]*[-–−]\s*[$€£]?\d/.test(text) ? -1 : 1;
  return {
    cells,
    width: x,
    counts: digits.length > 9 ? [] : every.slice(every.length - digits.length),
    amount: digits.length > 9 ? 0 : Number(digits || 0),
    decimals,
    worth: digits ? (below * Number(digits) * (unit ?? scale)) / 10 ** decimals : null,
    time: unit !== undefined,
  };
}

/** what each cell shows when the counting digits stand at `amount` */
function faces({ cells, counts, decimals }: Reading, amount: number) {
  const said = String(Math.max(0, Math.round(amount))).padStart(counts.length, " ");
  const shown = cells.map((cell) => cell.char);
  counts.forEach((cell, i) => {
    const needed = i >= counts.length - 1 - decimals;
    shown[cell] = said[i] === " " && needed ? "0" : said[i]!;
  });
  // no comma in front of nothing
  cells.forEach((cell, i) => {
    if (cell.kind === "dot" && shown[i - 1] === " ") shown[i] = " ";
  });
  return shown;
}

/** segments are on or off: nothing on this board fades */
type Lights = (SVGGraphicsElement | null)[][];
const light = (lights: Lights, cells: Cell[], shown: string[] | "all" | "none") =>
  cells.forEach((cell, i) => {
    const char = typeof shown === "string" ? shown : shown[i]!;
    const mask = char === "all" ? "1111111" : cell.kind === "digit" ? (SHAPES[char] ?? "0000000") : char === "none" || char === " " ? "0" : "1";
    lights[i]?.forEach((el, j) => {
      const to = mask[j] === "1" ? "1" : "0";
      if (el && el.style.opacity !== to) el.style.opacity = to;
    });
  });

/** A row of digits standing in its window, centred, as tall as `h`. */
function Digits({ cells, width, x, y, h, lights }: { cells: Cell[]; width: number; x: number; y: number; h: number; lights: React.RefObject<Lights> }) {
  const outline = useOutline();
  // a small digit keeps the weight of the letters round it
  const ink = Math.min(0.115, 0.156 / h);
  const ref = (i: number, j: number) => (el: SVGGraphicsElement | null) => {
    (lights.current[i] ??= [])[j] = el;
  };
  return (
    <g transform={`translate(${x - (width * h) / 2} ${y - h / 2}) scale(${h})`}>
      {cells.map((cell, i) => (
        <g key={`${i}${cell.kind}`} transform={`translate(${cell.x} 0)`}>
          {cell.kind === "digit" ? (
            <>
              {/* the slots they sit in: a dark cut, and the light on its lower lip */}
              <g data-shade="">
                <path d={ALL} transform="translate(0.012 0.016)" fill="#3d4148" />
                <path d={ALL} fill="#1f2126" />
              </g>
              {(outline ? STROKES : BARS).map((d, j) =>
                outline ? (
                  <path key={j} ref={ref(i, j)} d={d} data-tube="edge" fill="none" style={{ strokeWidth: ink, strokeLinecap: "round" }} />
                ) : (
                  <path key={j} ref={ref(i, j)} d={d} fill={LIT} />
                ),
              )}
            </>
          ) : cell.kind === "dot" ? (
            <>
              <g data-shade="" fill="#1f2126">
                {cell.char === ":" ? <rect y={0.24} width={BAR} height={BAR} rx={0.03} /> : null}
                <rect y={cell.char === ":" ? 0.62 : 1 - BAR} width={BAR} height={BAR} rx={0.03} />
              </g>
              {outline ? (
                <path ref={ref(i, 0)} d={INK_DOT[cell.char]} data-tube="edge" fill="none" style={{ strokeWidth: ink * 1.4, strokeLinecap: "round" }} />
              ) : (
                <g ref={ref(i, 0)} fill={LIT}>
                  {cell.char === ":" ? <rect y={0.24} width={BAR} height={BAR} rx={0.03} /> : null}
                  <rect y={cell.char === ":" ? 0.62 : 1 - BAR} width={BAR} height={BAR} rx={0.03} />
                  {cell.char === "," ? <path d={`M${BAR * 0.9} 0.99L${BAR * 0.2} 1.13`} stroke={LIT} strokeWidth={0.06} fill="none" /> : null}
                </g>
              )}
            </>
          ) : (
            <g ref={ref(i, 0)} style={outline ? undefined : ({ "--print": LIT } as React.CSSProperties)}>
              <Words exact x={0} y={cells.length > 1 ? 1 - 0.36 * 0.9 : 0.5} width={cell.w} size={0.9} weight={700} align="middle" finish="glow">
                {cell.char}
              </Words>
            </g>
          )}
        </g>
      ))}
    </g>
  );
}

/* ————— the horn ————— */

const hull = (points: Flat[]) => {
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
};
/** something round pushed along y: a radius at each end */
const cone = (y1: number, r1: number, y2: number, r2: number) =>
  hull(
    [[y1, r1], [y2, r2]].flatMap(([y, r]) => circleRing(HORN.x, HORN.z, r!, 48).map(([x, z]): Flat => iso([x, y!, z], VIEW))),
  );
const BELL = 1.62;
const HORN_PARTS = {
  driver: cone(0.1, 0.4, 0.62, 0.4),
  neck: cone(0.62, 0.3, 0.86, 0.34),
  flare: cone(0.8, 0.36, BELL - 0.12, HORN.r - 0.04),
  lip: cone(BELL - 0.12, HORN.r, BELL, HORN.r),
};

function Horn() {
  const id = React.useId();
  const outline = useOutline();
  const r = HORN.r;
  return (
    <>
      {/* its bracket, bolted to the roof */}
      <Block x={HORN.x - 0.42} y={0.5} w={0.84} d={0.8} r={0.1} z={TOP} h={0.12} bevel={0.03} paint="steel" seat />
      <Block x={HORN.x - 0.14} y={0.72} w={0.28} d={0.34} r={0.05} z={TOP + 0.12} h={0.75} bevel={0.03} paint="steel" />
      <g data-paint="white">
        <linearGradient id={`${id}b`} x1="0.1" y1="0" x2="0.75" y2="1" data-paint="white">
          <stop offset="0" style={{ stopColor: "var(--top)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" style={{ stopColor: "var(--right)" }} />
        </linearGradient>
        <linearGradient id={`${id}d`} x1="0.2" y1="0" x2="0.7" y2="1" data-paint="charcoal">
          <stop offset="0" style={{ stopColor: "var(--rim)" }} />
          <stop offset="0.35" style={{ stopColor: "var(--top)" }} />
          <stop offset="1" style={{ stopColor: "var(--right)" }} />
        </linearGradient>
        <path d={HORN_PARTS.driver} fill={`url(#${id}d)`} />
        <path d={HORN_PARTS.neck} fill={`url(#${id}b)`} />
        <path d={HORN_PARTS.flare} fill={`url(#${id}b)`} />
        <path d={HORN_PARTS.lip} fill={`url(#${id}b)`} />
      </g>
      <OnFace face="left" at={[HORN.x, BELL, HORN.z]} data-paint="white">
        {/* down the throat: pale at the mouth, dark at the bottom, and the plug in the middle */}
        <radialGradient id={`${id}t`} cx="0.6" cy="0.42" r="0.6">
          <stop offset="0.25" stopColor="#26272a" />
          <stop offset="0.6" stopColor="#6d6b66" />
          <stop offset="1" stopColor="#d3d0c8" />
        </radialGradient>
        <circle r={r} fill="var(--top)" />
        <circle r={r * 0.87} fill={`url(#${id}t)`} />
        <circle r={r * 0.36} cx={outline ? 0 : 0.05} cy={outline ? 0 : -0.04} fill="var(--right)" />
        <circle data-shade="" r={r * 0.32} cx={0.03} cy={-0.06} fill="var(--left)" />
        <circle data-shade="" r={r * 0.14} cx={-0.05} cy={-0.14} fill="var(--rim)" />
      </OnFace>
    </>
  );
}

/* ————— time ————— */

const TEST = 0.12;
const READY = 1;
const START = 1.3;
const RUN = 4;
const BUZZ = START + RUN;
const HOLD = 3.7;
const LOOP = BUZZ + HOLD;
/** when each basket goes in, and how much of the climb it is worth */
const PLAYS = [[0.35, 0.14], [0.8, 0.29], [1.5, 0.43], [2, 0.57], [2.6, 0.72], [3.1, 0.86], [3.82, 1]] as const;
const climbed = (now: number) => {
  let from = 0;
  let done = 0;
  for (const [at, to] of PLAYS) {
    done += (to - from) * during(now, START + at, 0.16, ease.linear);
    from = to;
  }
  return done;
};

const CLOCK_CELLS = read("8.8");
const DIGIT_H = 1.84;

export function Scoreboard({
  title = "Head to head",
  first = FIRST,
  second = SECOND,
  result = "Acme wins",
  winner,
  accent = "#ff4a35",
  playing = true,
  outline = false,
  ...rest
}: ScoreboardProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const one = React.useRef<Lights>([]);
  const two = React.useRef<Lights>([]);
  const time = React.useRef<Lights>([]);
  const arrows = React.useRef<(SVGPathElement | null)[]>([]);
  const line = React.useRef<SVGGElement>(null);
  const beam = React.useRef<SVGGElement>(null);
  const horn = React.useRef<SVGGElement>(null);
  const parts = useParts();

  const [a, b] = React.useMemo(() => [read(first.value), read(second.value)], [first.value, second.value]);
  const quickest = a.time && b.time;
  const secondWins = winner ? winner === "second" : a.worth !== null && b.worth !== null && (quickest ? b.worth < a.worth : b.worth > a.worth);
  const [won, lost] = secondWins ? [b, a] : [a, b];
  const most = 10 ** won.counts.length - 1;
  // where the winner stands with seconds to go: just behind, if the two can be compared
  const rival = lost.worth && won.worth ? Math.abs(lost.worth / won.worth) * won.amount : won.amount;
  const from = quickest
    ? Math.min(most, Math.ceil(Math.max(won.amount * 1.35, rival * 1.1)))
    : Math.floor(Math.min(won.amount * 0.86, Math.max(won.amount * 0.3, rival * 0.95)));
  // both sides are set the same size, so neither looks bigger than its number
  const tall = Math.min(DIGIT_H, (SIDE.w - 0.8) / Math.max(a.width, b.width, 0.1));

  const jump = useTimeline({
    frame,
    duration: LOOP,
    still: BUZZ + 1.7,
    playing,
    parts,
    draw: (now) => {
      const over = now >= BUZZ || now < TEST;
      const since = now - BUZZ;
      // lamps are tested from one end of the board to the other, then it is a new match
      const testing = (i: number) => now >= TEST + 0.12 + i * 0.1 && now < TEST + 0.52 + i * 0.1;
      const blank = now >= TEST && now < READY;
      const flash = since >= 0 && since < 0.96 && Math.floor(since / 0.16) % 2 === 1;

      [a, b].forEach((side, i) => {
        const hand = parts.at(`side${i}`);
        const wins = side === won && (i === 1) === secondWins;
        let amount = wins && !over ? Math.round(mix(from, won.amount, climbed(now))) : side.amount;
        // under the pointer it scores one more; with no room for one, or no number, it blinks
        const room = side.counts.length > 0 && amount + 1 < 10 ** side.counts.length;
        if (room && hand > 0.4) amount += 1;
        const blink = !room && hand > 0.05 && hand < 0.95;
        const lights = (i ? two : one).current;
        light(lights, side.cells, testing(i * 2) ? "all" : blank || blink || (wins && flash) ? "none" : faces(side, amount));
        const arrow = arrows.current[i];
        if (arrow) arrow.style.opacity = testing(1) || (over && wins && !flash) ? "1" : "0";
      });

      const left = over ? 0 : Math.min(RUN, Math.max(0, BUZZ - now));
      light(time.current, CLOCK_CELLS.cells, testing(1) ? "all" : blank ? "none" : faces(CLOCK_CELLS, Math.ceil(left * 10 - 1e-6)));
      if (line.current) line.current.style.opacity = over && !(since >= 0 && since < 0.32) ? "1" : "0";

      const blown = since >= 0 && since < 0.96 ? 1 - during(since, 0.7, 0.26, ease.linear) : 0;
      const beat = since >= 0 && since < 0.96 ? 0.35 + 0.65 * Math.cos((since / 0.32) * Math.PI) ** 2 : 1;
      const lit = testing(1) ? 1 : over ? beat : 0;
      fade(beam.current, Math.min(1, Math.max(lit, parts.at("horn"), 0)), outline);
      const shake = blown * Math.sin(since * 74) * 1.5 + parts.at("tremble") * 2.2;
      const [px, py] = iso([HORN.x, 0.9, TOP], VIEW);
      horn.current?.setAttribute("transform", `rotate(${shake.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})`);
    },
  });

  // stiff steel on one bolt: it rings quickly and dies away
  const ring = [2300, 9] as const;
  const answer = {
    "data-hot": "press",
    onPointerEnter: () => {
      parts.to("horn", 1);
      parts.kick("tremble", 34, ring);
    },
    onPointerDown: () => parts.kick("tremble", 60, ring),
    onPointerLeave: () => parts.to("horn", 0),
    onClick: () => jump(TEST),
  };

  const spoken = [title, `${first.label} ${first.value}`, `${second.label} ${second.value}`, result].filter((words) => words.trim()).join(", ");

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A scoreboard: ${spoken}`}>
      <g style={GREEN}>
        <Shadow x={0} y={0} w={W} d={D} r={0.2} />
        {FEET.map((x) => (
          <Shadow key={x} x={x} y={FOOT.from} w={FOOT.w} d={FOOT.d} r={0.2} />
        ))}
        {FEET.map((x) => (
          <g key={x}>
            <Block x={x} y={FOOT.from} w={FOOT.w} d={FOOT.d} r={0.18} h={FOOT.h} bevel={0.05} paint="charcoal" />
            <OnFace face="top" at={[x, FOOT.from, FOOT.h]}>
              <Screw x={FOOT.w / 2} y={FOOT.d - 0.42} r={0.15} turn={30} />
            </OnFace>
            <Block x={x + 0.16} y={0.42} w={0.68} d={1.06} r={0.06} z={FOOT.h} h={LEG - FOOT.h} bevel={0} paint="charcoal" seat />
          </g>
        ))}

        <Block x={0} y={0} w={W} d={D} r={0.1} z={LEG} h={H} bevel={0.05} paint={green} />
        {/* the front is a door: its edge runs round just behind the face */}
        <g data-paint="green">
          <path className="figure-seam" d={DOOR} />
          <path className="figure-seam" data-lip="" d={DOOR} transform="translate(0.9 -0.7)" />
        </g>
        <OnFace face="top" at={[0, 0, TOP]}>
          <Screw x={0.5} y={0.42} r={0.12} turn={15} />
          <Screw x={W - 0.5} y={0.42} r={0.12} turn={70} />
        </OnFace>
        <OnFace face="right" at={[W, D, TOP]}>
          <Recess face="right" x={0.66} y={1.3} w={0.92} h={0.92} r={0.12} depth={0.2} paint={green} floor="black" />
          {/* the grip bridges the hole it is set in */}
          <g data-paint="steel">
            <path data-shade="" d="M0.66 1.76H1.58V1.86H0.66Z" fill="#000000" opacity={0.5} />
            <rect x={0.6} y={1.55} width={1.04} height={0.2} rx={0.06} fill="var(--left)" />
            <path data-shade="" d="M0.66 1.58H1.58" stroke="var(--rim)" strokeWidth={0.035} />
          </g>
          {Array.from({ length: outline ? 5 : 8 }, (_, i) => (
            <Recess key={i} face="right" x={0.66} y={3.9 + i * (outline ? 0.32 : 0.2)} w={0.92} h={0.1} r={0.05} depth={0.05} paint={green} floor="black" />
          ))}
          <Screw x={1.12} y={0.5} r={0.11} turn={40} />
          <Screw x={1.12} y={H - 0.4} r={0.11} turn={12} />
        </OnFace>

        <OnFace face="left" at={[0, D, TOP]} data-paint="green">
          {[[0.3, 0.3], [W - 0.3, 0.3], [0.3, H - 0.3], [W - 0.3, H - 0.3]].map(([x, y], i) => (
            <Screw key={i} x={x!} y={y!} r={0.11} turn={i * 37 + 10} />
          ))}
          <Words x={0.9} y={0.71} width={W - 1.8} size={0.92} weight={740} stretch={112} align="middle">
            {title}
          </Words>
          <path d={`M0.6 1.32H${W - 0.6}`} stroke="var(--print)" strokeWidth={0.05} fill="none" opacity={outline ? 1 : 0.85} />

          {[first, second].map((side, i) => {
            const x = SIDES[i]!;
            const read = i ? b : a;
            return (
              <g key={i} {...parts.hover(`side${i}`)}>
                <Words x={x} y={1.81} width={SIDE.w} size={0.66} weight={660} stretch={106} align="middle">
                  {side.label}
                </Words>
                <Recess face="left" x={x} y={SIDE.y} w={SIDE.w} h={SIDE.h} r={0.1} depth={DEPTH} paint={green} floor="glass">
                  <Digits cells={read.cells} width={read.width} x={(SIDE.w - DEPTH) / 2} y={(SIDE.h + DEPTH) / 2} h={tall} lights={i ? two : one} />
                </Recess>
                <rect x={x} y={1.4} width={SIDE.w} height={SIDE.y + SIDE.h - 1.4} fill="transparent" />
              </g>
            );
          })}

          <Recess face="left" x={MID.x} y={CLOCK.y} w={MID.w} h={CLOCK.h} r={0.1} depth={DEPTH} paint={green} floor="glass">
            <Digits cells={CLOCK_CELLS.cells} width={CLOCK_CELLS.width} x={(MID.w - DEPTH) / 2} y={(CLOCK.h + DEPTH) / 2} h={0.86} lights={time} />
          </Recess>
          <Recess face="left" x={MID.x} y={ARROWS.y} w={MID.w} h={ARROWS.h} r={0.1} depth={DEPTH} paint={green} floor="glass">
            {[-1, 1].map((way, i) => {
              const d = `M${way * 0.36} 0L${way * -0.2} -0.27V0.27Z`;
              return (
                <g key={way} transform={`translate(${(MID.w - DEPTH) / 2 + way * 0.48} ${(ARROWS.h + DEPTH) / 2})`} strokeLinejoin="round">
                  <path data-shade="" d={d} fill="#1f2126" stroke="#1f2126" strokeWidth={0.06} />
                  <path ref={(el) => void (arrows.current[i] = el)} d={d} fill="var(--accent)" stroke="var(--accent)" strokeWidth={0.06} />
                </g>
              );
            })}
          </Recess>

          <Recess face="left" x={STRIP.x} y={STRIP.y} w={STRIP.w} h={STRIP.h} r={0.1} depth={DEPTH} paint={green} floor="glass">
            <g ref={line} style={outline ? undefined : ({ "--print": LIT } as React.CSSProperties)}>
              <Words x={0.5} y={(STRIP.h + DEPTH) / 2} width={STRIP.w - DEPTH - 1} size={0.66} weight={640} stretch={110} align="middle" finish="glow">
                {result}
              </Words>
            </g>
          </Recess>
        </OnFace>

        {/* on the roof */}
        {outline ? null : (
          <>
            <Cast x={BEACON.x - 0.6} y={0.38} w={1.1} d={1.1} r={0.55} z={TOP} />
            <Cast x={HORN.x - 0.9} y={0.45} w={1.6} d={1} r={0.3} z={TOP} />
          </>
        )}
        <g {...answer}>
          <Beacon accent={accent} ref={beam} />
          <g ref={horn}>
            <Horn />
          </g>
          <path d={hull([...cornersOf(BEACON.x - 0.6, 0.4, TOP, 1.2, 1.1, 1.2), ...cornersOf(HORN.x - 0.9, 0.2, TOP, 1.8, 1.5, 2)].map((p) => iso(p, VIEW)))} fill="transparent" />
        </g>
      </g>
    </Figure>
  );
}

/** the dome's own outline: straight sides, then half a ball */
const DOME = hull(
  [[0, 0.4], [0.4, 0.4], [0.5, 0.385], [0.6, 0.34], [0.7, 0.26], [0.76, 0.15], [0.78, 0.01]].flatMap(([z, r]) =>
    circleRing(BEACON.x, BEACON.y, r!, 40).map(([x, y]) => iso([x, y, TOP + 0.2 + z!], VIEW)),
  ),
);

/** A dome on a black collar. The lit one lies over the dark one. */
function Beacon({ accent, ref }: { accent: string; ref: React.Ref<SVGGElement> }) {
  const id = React.useId();
  const [x, y] = iso([BEACON.x, BEACON.y, TOP + 0.62], VIEW);
  const glass = (
    <linearGradient id={`${id}g`} x1="0" y1="0.1" x2="1" y2="0.35" data-paint="accent">
      <stop offset="0" style={{ stopColor: "var(--left)" }} />
      <stop offset="0.32" style={{ stopColor: "var(--top)" }} />
      <stop offset="1" style={{ stopColor: "var(--right)" }} />
    </linearGradient>
  );
  return (
    <>
      <Cylinder x={BEACON.x} y={BEACON.y} radius={0.54} z={TOP} h={0.2} bevel={0.05} paint="rubber" seat />
      <g style={{ "--accent": `color-mix(in oklab, ${accent} 46%, #1a0b08)` } as React.CSSProperties}>
        {glass}
        <path data-paint="accent" d={DOME} fill={`url(#${id}g)`} />
      </g>
      <g ref={ref} data-shade="">
        <radialGradient id={id} data-paint="accent">
          <stop offset="0" style={{ stopColor: "var(--accent)", stopOpacity: 0.55 }} />
          <stop offset="0.45" style={{ stopColor: "var(--accent)", stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
        </radialGradient>
        <circle cx={x} cy={y} r={46} fill={`url(#${id})`} style={{ pointerEvents: "none" }} />
        <path data-paint="accent" d={DOME} fill="var(--left)" />
        {/* the bulb inside */}
        <radialGradient id={`${id}l`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={15}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.75} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
        <path d={DOME} fill={`url(#${id}l)`} />
      </g>
      <path data-shade="" d={`M${x - 10} ${y + 6}V${y - 3}Q${x - 9.6} ${y - 8.5} ${x - 6.4} ${y - 11.5}`} fill="none" stroke="#ffffff" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
    </>
  );
}

