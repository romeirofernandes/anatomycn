"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  FEEL,
  Figure,
  type FigureBaseProps,
  Lamp,
  mix,
  OnFace,
  Recess,
  Screw,
  Shadow,
  Upright,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, pathOf, ringOf } from "@/components/anatomy/iso-kit";
import { asksForStillness } from "@/components/anatomy/react/live";

export type FlapBoardProps = FigureBaseProps & {
  /** up to four, shown in turn; each wraps over three rows */
  messages?: string[];
  /** printed on the strip over the flaps */
  title?: string;
};

const MESSAGES = ["Ship it before lunch", "Home in time for dinner"];

/*
  A Solari di Udine platform board: steel case, black face, one split-flap module
  to a letter. A flap pair is 70 by 105 mm and the case is 160 mm deep, so one
  unit is about 65 mm. The modules never change size; a longer line gets a wider case.
*/
const ROWS = 3;
const FEWEST = 8;
const MOST = 13;

const TILE = { w: 1.08, h: 1.62, r: 0.09 };
const HALF = TILE.h / 2;
const SLIT = 0.022;
const NOTCH = { w: 0.075, h: 0.135 };
/* how far back the flaps sit in their opening, and the air round them */
const WELL = 0.12;
const AIR = 0.05;
/* the edges of the flaps waiting above and lying below */
const STACK = 0.085;
/* per unit of depth, a thing seen on the left face moves this much up it */
const RISE = 0.8165;

const OPEN = { w: TILE.w + AIR * 2 + WELL, h: TILE.h + (AIR + STACK) * 2 + WELL * RISE };
const PITCH = { x: OPEN.w + 0.075, y: OPEN.h + 0.13 };

const LIP = 0.13;
const SUNK = 0.09;
const MARGIN = 0.3;
const HEADER = 0.98;
const DEPTH = 2.45;
const LEG = 1.3;
const POST = DEPTH / 2 + 0.6;
const PLATE = { w: 1.7, d: 3.5, h: 0.14, y: -0.4 };

function caseOf(cols: number) {
  const face = {
    w: MARGIN * 2 + SUNK + PITCH.x * cols - (PITCH.x - OPEN.w),
    h: HEADER + PITCH.y * ROWS - (PITCH.y - OPEN.h) + MARGIN + SUNK * RISE,
  };
  const w = face.w + LIP * 2;
  const h = face.h + LIP * 2;
  const view = viewOf([...cornersOf(0, 0, LEG, w, DEPTH, h), ...cornersOf(1.1, PLATE.y, 0, w - 2.2, PLATE.d, 0.1)], 28);
  return { w, h, face, view };
}

/* ————————————————————————————— the words ————————————————————————————— */

/** Fills rows a word at a time; only a word longer than a whole row is cut. */
function wrap(text: string, cols: number) {
  const lines: string[][] = [];
  let whole = true;
  for (const word of text.toUpperCase().split(/\s+/).filter(Boolean)) {
    let rest = Array.from(word);
    const line = lines.at(-1);
    if (line && line.length + 1 + rest.length <= cols) {
      line.push(" ", ...rest);
      continue;
    }
    while (rest.length > cols) {
      whole = false;
      lines.push(rest.slice(0, cols));
      rest = rest.slice(cols);
    }
    lines.push(rest);
  }
  return { lines, fits: whole && lines.length <= ROWS };
}

/** The narrowest case that holds every message, and what each flap then reads. */
function layOut(messages: string[]) {
  let cols = FEWEST;
  while (cols < MOST && !messages.every((text) => wrap(text, cols).fits)) cols++;
  const boards = messages.map((text) => {
    const { lines } = wrap(text, cols);
    const shown = lines.slice(0, ROWS);
    if (lines.length > ROWS) shown[ROWS - 1] = [...shown[ROWS - 1]!.slice(0, cols - 1), "…"];
    // one line alone sits in the middle; more than one reads from the top left
    const first = shown.length === 1 ? 1 : 0;
    const inset = shown.length === 1 ? Math.floor((cols - shown[0]!.length) / 2) : 0;
    return Array.from({ length: ROWS * cols }, (_, i) => shown[Math.floor(i / cols) - first]?.[(i % cols) - inset] ?? " ");
  });
  return { cols, boards };
}

/* ————————————————————————————— the flaps ————————————————————————————— */

const HOLD = 2.9;
const RIPPLE = 0.8;
const JITTER = 0.12;
const FALL = 0.165;
const REST = 0.2;
const MOST_FALLS = 4;
const CHANGE = RIPPLE + JITTER + FALL * MOST_FALLS + REST;
const TURN = HOLD + CHANGE;
const OPENS = 0.9;

/* a flap swings a little shallower than true, so it never hides its neighbour's letter */
const SWING = 0.5;

/** the order the flaps hang on the drum, so a letter always arrives after the ones before it */
const DRUM = Array.from("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ ");
const before = (letter: string, by: number) => {
  const at = DRUM.indexOf(letter);
  return DRUM[((at < 0 ? 11 : at) - by + DRUM.length) % DRUM.length]!;
};
const approach = (letter: string, count: number) => Array.from({ length: count }, (_, i) => before(letter, count - i));

/** the same number every time for the same flap, so the loop repeats itself exactly */
const chance = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

type Flight = { late: number; letters: string[] };

function flightsOf(boards: string[][]): (Flight | null)[][] {
  const alone = boards.length === 1;
  return boards.map((board, turn) => {
    const next = boards[(turn + 1) % boards.length]!;
    return board.map((from, i) => {
      const to = next[i]!;
      // a board with one message spins its letters round to themselves
      if (alone ? from === " " : from === to) return null;
      const seed = turn * 101 + i;
      const passing = approach(to, 1 + Math.floor(chance(seed + 0.3) * (MOST_FALLS - 1))).filter((letter) => letter !== from);
      return { late: chance(seed + 0.9) * JITTER, letters: [from, ...passing, to] };
    });
  });
}

/** Where a flight is, `since` seconds after it began. Null once everything lies still. */
function fallOf(since: number, falls: number) {
  if (since <= 0 || since >= falls * FALL + REST) return null;
  const step = Math.min(falls - 1, Math.floor(since / FALL));
  const t = since / FALL - step;
  // it falls under its own weight, and the last one lifts a hair off its stop
  const bounce = ((t - 1) * FALL) / REST;
  const angle = t < 1 ? Math.PI * Math.pow(t, 1.5) : Math.PI - 0.26 * Math.sin(Math.PI * bounce) * (1 - bounce);
  return { step, angle };
}

type Pieces = Record<
  "upper" | "lower" | "hush" | "shade" | "flap" | "front" | "back" | "frontText" | "backText" | "dim" | "light",
  SVGElement | null
>;

/** a flap somebody brushed: its own little flight, on the wall clock so it works while paused */
type Stir = { at: number; letters: string[]; turn: number | null };

const seconds = () => performance.now() / 1000;

const write = (el: SVGElement | null, letter: string, wide: Record<string, true>) => {
  const drawnIn = String(letter in wide);
  if (!el || (el.textContent === letter && el.dataset.wide === drawnIn)) return;
  el.textContent = letter;
  el.dataset.wide = drawnIn;
  if (letter in wide) el.setAttribute("textLength", String(ROOM));
  else el.removeAttribute("textLength");
};
const fade = (el: SVGElement | null, opacity: number) => el?.setAttribute("opacity", opacity.toFixed(3));

/* half a flap, hinge at y 0: square shoulders cut away where the axle runs */
const { w: NW, h: NH } = NOTCH;
const halfFlap = (s: 1 | -1) => {
  const turn = s < 0 ? 1 : 0;
  const [r, w] = [TILE.r, TILE.w];
  return `M${NW} ${s * SLIT}V${s * NH}H0V${s * (HALF - r)}a${r} ${r} 0 0 ${turn} ${r} ${s * r}H${w - r}a${r} ${r} 0 0 ${turn} ${r} ${-s * r}V${s * NH}H${w - NW}V${s * SLIT}Z`;
};
const ABOVE = halfFlap(-1);
const BELOW = halfFlap(1);
/* in lines: the same half with square sides, meeting the other in one line, and a letter that stops clear of it */
const lineHalf = (s: 1 | -1) => {
  const { r, w } = TILE;
  const turn = s < 0 ? 1 : 0;
  return `M0 0V${s * (HALF - r)}a${r} ${r} 0 0 ${turn} ${r} ${s * r}H${w - r}a${r} ${r} 0 0 ${turn} ${r} ${-s * r}V0Z`;
};
const CLEAR = 0.07;
const lineClip = (s: 1 | -1) => `M0 ${s * CLEAR}V${s * HALF}H${TILE.w}V${s * CLEAR}Z`;
const EDGE = `M${TILE.r} ${-HALF + 0.012}H${TILE.w - TILE.r}`;

const INK = "#f2f0e8";
const INK_LOW = "#d9d7cf";
const LETTER = 1.56;
const STRETCH = 92;
const WEIGHT = 640;
const ROOM = TILE.w * 0.79;

/* ————————————————————————————— the board ————————————————————————————— */

export function FlapBoard({ messages = MESSAGES, title = "Departures", accent = "#ffb01f", playing = true, outline = false, ...rest }: FlapBoardProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const probe = React.useRef<SVGTextElement>(null);
  const pieces = React.useRef<Pieces[]>([]);
  const stirs = React.useRef<(Stir | null)[]>([]);
  const clock = React.useRef(OPENS);
  const touched = React.useRef<{ turn: number; i: number } | null>(null);
  const lamps = React.useRef<(SVGGElement | null)[]>([]);
  const latch = React.useRef<SVGGElement>(null);
  const id = React.useId();
  const parts = useParts();

  const key = JSON.stringify([...new Set(messages.slice(0, 4).map((text) => text.trim()).filter(Boolean))]);
  const { cols, boards, flights, body } = React.useMemo(() => {
    const words = JSON.parse(key) as string[];
    const said = layOut(words.length ? words : [""]);
    return { ...said, flights: flightsOf(said.boards), body: caseOf(said.cols) };
  }, [key]);
  const { w: W, h: H, face, view } = body;

  // an M or a W is wider than its flap, and is drawn in to fit
  const [wide, setWide] = React.useState<Record<string, true>>({});
  React.useLayoutEffect(() => {
    const measure = () => {
      const el = probe.current;
      if (!el) return;
      const found: Record<string, true> = {};
      for (const letter of new Set([...DRUM, ...boards.flat()])) {
        el.textContent = letter;
        if ((el.getComputedTextLength() / 100) * LETTER > ROOM) found[letter] = true;
      }
      el.textContent = "";
      setWide(found);
    };
    measure();
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    return () => {
      live = false;
    };
  }, [boards]);

  /** left to right on its own; outward from the finger when somebody pressed it */
  const startOf = (turn: number, i: number) => {
    const [col, row] = [i % cols, Math.floor(i / cols)];
    const from = touched.current?.turn === turn ? touched.current.i : null;
    const far =
      from === null
        ? (col + row * 0.7) / (cols - 1 + (ROWS - 1) * 0.7)
        : Math.hypot(col - (from % cols), (row - Math.floor(from / cols)) * 1.5) / Math.hypot(cols - 1, (ROWS - 1) * 1.5);
    return HOLD + far * RIPPLE + (flights[turn]![i]?.late ?? 0);
  };

  const jump = useTimeline({
    frame,
    duration: TURN * boards.length,
    still: OPENS,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const turn = Math.min(boards.length - 1, Math.floor(now / TURN));
      const time = now - turn * TURN;
      if (time < HOLD) touched.current = null;
      const wall = seconds();

      boards[turn]!.forEach((resting, i) => {
        const piece = pieces.current[i];
        if (!piece) return;
        const flight = flights[turn]![i];
        const stir = stirs.current[i];
        let letters = flight ? flight.letters : [resting];
        let since = flight ? time - startOf(turn, i) : 0;
        if (stir) {
          const stirred = wall - stir.at;
          if (stirred < (stir.letters.length - 1) * FALL + REST) [letters, since] = [stir.letters, stirred];
          // pressed while it was still turning: it went straight on to its new letter
          else if (stir.turn === turn && time >= HOLD) since = 99;
          else stirs.current[i] = null;
        }
        const falls = letters.length - 1;
        const fall = fallOf(since, falls);
        piece.flap?.setAttribute("display", fall ? "inline" : "none");
        if (!fall) {
          const letter = since > 0 ? letters[falls]! : letters[0]!;
          write(piece.upper, letter, wide);
          write(piece.lower, letter, wide);
          fade(piece.shade, 0);
          fade(piece.hush, 0);
          return;
        }
        const { step, angle } = fall;
        const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
        const tall = cos - RISE * SWING * sin;
        const front = tall > 0;
        write(piece.upper, letters[step + 1]!, wide);
        write(piece.lower, letters[step]!, wide);
        // it uncovers the flap behind it, then darkens the one it is about to land on
        fade(piece.hush, 0.55 * Math.max(0, 1 - angle / 1.5));
        fade(piece.shade, 0.6 * sin);
        piece.flap?.setAttribute(
          "transform",
          `matrix(1 0 ${((front ? sin : -sin) * SWING).toFixed(4)} ${(front ? tall : -tall).toFixed(4)} 0 0)`,
        );
        piece.front?.setAttribute("display", front ? "inline" : "none");
        piece.back?.setAttribute("display", front ? "none" : "inline");
        if (front) {
          write(piece.frontText, letters[step]!, wide);
          fade(piece.dim, 0.75 * sin);
        } else {
          write(piece.backText, letters[step + 1]!, wide);
          fade(piece.light, sin);
        }
      });

      // the pair winks while the board is turning, the way it does for a train about to go
      const winks = time > HOLD && time < TURN - 0.1 ? Math.floor((time - HOLD) / 0.29) % 2 : 0;
      const test = Math.min(1, Math.max(0, parts.at("lamps")));
      lamps.current.forEach((lamp, n) => {
        if (lamp) lamp.style.opacity = String(mix(winks === n ? 1 : 0, 1, test));
      });
      latch.current?.setAttribute("transform", `rotate(${(parts.at("latch") * 90).toFixed(2)})`);
    },
  });

  const brush = (i: number) => {
    if (asksForStillness() || stirs.current[i]) return;
    const turn = Math.min(boards.length - 1, Math.floor(clock.current / TURN));
    const time = clock.current - turn * TURN;
    const letters = approach(boards[turn]![i]!, 2);
    // leave it alone if the board is about to turn it anyway
    if (time > HOLD - letters.length * FALL - REST) return;
    stirs.current[i] = { at: seconds(), letters: [boards[turn]![i]!, ...letters, boards[turn]![i]!], turn: null };
    // nothing reads this spring: it keeps the clock awake until the flap is down
    parts.kick("awake", 1, [40, 6]);
  };

  const next = (i: number) => {
    const turn = Math.min(boards.length - 1, Math.floor(clock.current / TURN));
    if (clock.current - turn * TURN >= HOLD) return;
    const after = (turn + 1) % boards.length;
    if (!playing) {
      stirs.current = [];
      jump(after * TURN + OPENS);
      return;
    }
    touched.current = { turn, i };
    stirs.current.forEach((stir, n) => {
      if (!stir || !flights[turn]![n]) return;
      stir.turn = turn;
      stir.letters = [...stir.letters.slice(0, -1), boards[after]![n]!];
    });
    jump(turn * TURN + HOLD + 0.001);
  };

  const [above, below] = outline ? [lineHalf(-1), lineHalf(1)] : [ABOVE, BELOW];
  /* everything on the black face is measured from its own top left corner */
  const spots = Array.from({ length: ROWS * cols }, (_, i) => ({
    i,
    x: MARGIN + (i % cols) * PITCH.x,
    y: HEADER + SUNK * RISE + Math.floor(i / cols) * PITCH.y,
  }));
  const hinge = ({ x, y }: { x: number; y: number }) => `translate(${x + WELL + AIR} ${y + AIR + STACK + HALF})`;
  const letter = {
    x: TILE.w / 2,
    // in lines, up a hair: the bar of an E then ends at the split and leaves no sliver under it
    dy: outline ? "0.33em" : "0.36em",
    textAnchor: "middle" as const,
    lengthAdjust: "spacingAndGlyphs",
    textRendering: "geometricPrecision",
  };
  const type = { fontSize: LETTER, fontWeight: WEIGHT, fontStretch: `${STRETCH}%` };
  const hold = (i: number, name: keyof Pieces) => (el: SVGElement | null) => {
    (pieces.current[i] ??= {} as Pieces)[name] = el;
  };
  const spoken = [title.trim(), (JSON.parse(key) as string[]).join(", then ")].filter(Boolean).join(": ");

  const top = LEG + H;
  const joint = pathOf([iso([outline ? 0.12 : 0.05, DEPTH - 0.42, top], view), iso([W, DEPTH - 0.42, top], view), iso([W, DEPTH - 0.42, LEG], view)]);
  const feet = [1.35, W - 1.35 - PLATE.w];
  const onFace = { face: "left" as const, at: [LIP + SUNK, DEPTH, top - LIP + SUNK * RISE] as [number, number, number] };

  return (
    <Figure {...rest} outline={outline} accent={accent} view={view} frame={frame} label={`A split-flap board reading ${spoken || "nothing yet"}`}>
      <defs>
        <clipPath id={`${id}a`}>
          <path d={outline ? lineClip(-1) : ABOVE} />
        </clipPath>
        <clipPath id={`${id}b`}>
          <path d={outline ? lineClip(1) : BELOW} />
        </clipPath>
        {/* matt black, under a light from above: the upper half leans into it, the lower one away */}
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3c40" />
          <stop offset="1" stopColor="#2d2e31" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f2022" />
          <stop offset="1" stopColor="#292a2d" />
        </linearGradient>
      </defs>
      <text ref={probe} visibility="hidden" style={{ ...type, fontSize: 100 }} />

      {/* the stand: two tubes on floor plates */}
      <path className="figure-shadow" d={extrude(ringOf({ x: 0, y: 0, w: W, d: DEPTH, r: 0.2 }), 0, 0, view).top} transform="translate(-4 10)" />
      {feet.map((x) => (
        <React.Fragment key={x}>
          <Shadow x={x} y={PLATE.y} w={PLATE.w} d={PLATE.d} r={0.16} />
          <Block x={x} y={PLATE.y} w={PLATE.w} d={PLATE.d} r={0.16} h={PLATE.h} bevel={0.04} paint="steel" />
          <Cast x={x} y={0.4} w={PLATE.w} d={DEPTH - 0.6} z={PLATE.h} />
          <OnFace face="top" at={[x, PLATE.y, PLATE.h]}>
            <Screw x={0.3} y={PLATE.d - 0.3} r={0.11} turn={18} />
            <Screw x={PLATE.w - 0.3} y={PLATE.d - 0.3} r={0.11} turn={52} />
          </OnFace>
          <Cylinder x={x + PLATE.w / 2} y={POST} radius={0.4} z={PLATE.h} h={0.1} bevel={0.03} paint="steel" />
          <Cylinder x={x + PLATE.w / 2} y={POST} radius={0.25} z={PLATE.h + 0.1} h={LEG - PLATE.h - 0.1} bevel={0} paint="steel" />
        </React.Fragment>
      ))}

      {/* the case, and the joint where the front frame lifts off it */}
      <Upright x={0} z={LEG} w={W} h={H} r={0.14} front={DEPTH} back={0} bevel={0.045} paint="steel" />
      <g data-paint="steel">
        <path className="figure-seam" fill="none" d={joint} style={{ opacity: outline ? 1 : 0.7 }} />
      </g>

      <OnFace face="top" at={[0, DEPTH - 0.42, top]}>
        {[0.6, W / 2, W - 0.6].map((x, n) => (
          <Screw key={n} x={x} y={0.2} r={0.07} turn={n * 34 + 12} />
        ))}
      </OnFace>

      {/* the end: a service latch over the louvres */}
      <OnFace face="right" at={[W, DEPTH, top]} data-paint="steel">
        <Screw x={0.72} y={0.34} r={0.075} turn={24} />
        <Screw x={DEPTH - 0.3} y={0.34} r={0.075} turn={63} />
        <Screw x={0.72} y={H - 0.34} r={0.075} turn={8} />
        <Screw x={DEPTH - 0.3} y={H - 0.34} r={0.075} turn={41} />
        {Array.from({ length: outline ? 4 : 7 }, (_, n) => (
          <Recess key={n} face="right" x={0.86} y={H - 2.5 + n * (outline ? 0.44 : 0.22)} w={1.15} h={outline ? 0.16 : 0.1} r={outline ? 0.08 : 0.05} depth={0.05} paint="steel" floor="black" />
        ))}
        <g {...parts.hover("latch", FEEL.loose)}>
          <circle cx={1.435} cy={1.5} r={0.42} fill="transparent" />
          <g transform="translate(1.435 1.5)">
            <circle data-shade="" r={0.27} fill="var(--seam)" opacity={0.7} />
            <circle r={0.24} fill="var(--left)" />
            <circle data-shade="" r={0.17} fill="var(--right)" />
            <g ref={latch}>
              {outline ? <path d="M0 -0.14V0.14" /> : <rect x={-0.045} y={-0.15} width={0.09} height={0.3} rx={0.03} fill="var(--seam)" />}
            </g>
          </g>
        </g>
      </OnFace>

      {/* the black face, let into the frame, with a hole for every module */}
      <OnFace face="left" at={[LIP, DEPTH, top - LIP]}>
        <Recess face="left" w={face.w} h={face.h} r={0.05} depth={SUNK} paint="steel" floor="black">
          <path d={`M0 ${HEADER - 0.1}H${face.w}`} stroke="var(--seam)" strokeWidth={0.035} />
          <path data-shade="" d={`M0 ${HEADER - 0.07}H${face.w}`} stroke="var(--rim)" strokeWidth={0.02} opacity={0.4} />
          {/* in lines the flaps say it all: the hole's edge would run right beside theirs */}
          {outline ? null : spots.map(({ i, x, y }) => (
            <Recess key={i} face="left" x={x} y={y} w={OPEN.w} h={OPEN.h} r={0.07} depth={WELL} paint="black" floor="glass">
              {/* flaps waiting their turn above, spent ones below, and the axle they all hang on */}
              <g transform={`translate(${AIR} ${WELL * RISE + AIR + STACK + HALF})`}>
                {[2, 1].map((n) => (
                  <g key={n} fill={n === 2 ? "#1b1c1e" : "#26272a"} stroke="#4c4d52" strokeWidth={0.012}>
                    <rect x={0.03 * n} y={-HALF - 0.036 * n} width={TILE.w - 0.06 * n} height={0.3} rx={TILE.r} />
                    <rect x={0.03 * n} y={HALF - 0.3 + 0.036 * n} width={TILE.w - 0.06 * n} height={0.3} rx={TILE.r} />
                  </g>
                ))}
                <rect y={-NH} width={TILE.w} height={NH * 2} fill="#08090a" />
                <rect x={-0.03} y={-0.045} width={NW + 0.03} height={0.09} fill="#767a81" />
                <rect x={TILE.w - NW} y={-0.045} width={NW + 0.03} height={0.09} fill="#767a81" />
              </g>
            </Recess>
          ))}
        </Recess>
      </OnFace>

      <OnFace {...onFace} data-paint="black">
        <Words x={MARGIN + 0.02} y={HEADER / 2 + 0.03} width={face.w - 2.4} size={0.56} weight={600} stretch={106}>
          {title}
        </Words>
        <g {...parts.hover("lamps", FEEL.key)}>
          <rect x={face.w - 1.65} y={0.05} width={1.3} height={HEADER - 0.2} fill="transparent" />
          {[0, 1].map((n) => (
            <Lamp
              key={n}
              x={face.w - SUNK - MARGIN - 0.78 + n * 0.55}
              y={HEADER / 2 + 0.03}
              r={0.145}
              ref={(el) => {
                lamps.current[n] = el;
              }}
            />
          ))}
        </g>
      </OnFace>

      <OnFace {...onFace} data-paint="black">
        {spots.map((spot) => (
          <g key={spot.i} transform={hinge(spot)}>
            <path d={above} fill={`url(#${id}u)`} />
            <path data-shade="" d={EDGE} stroke="#6d6f75" strokeWidth={0.02} />
            <g clipPath={`url(#${id}a)`}>
              <text ref={hold(spot.i, "upper")} {...letter} style={{ ...type, fill: INK }} />
            </g>
            <path data-shade="" ref={hold(spot.i, "hush")} d={ABOVE} fill="#000000" opacity={0} />
            <path d={below} fill={`url(#${id}l)`} />
            <g clipPath={`url(#${id}b)`}>
              <text ref={hold(spot.i, "lower")} {...letter} style={{ ...type, fill: INK_LOW }} />
            </g>
            <path data-shade="" ref={hold(spot.i, "shade")} d={BELOW} fill="#000000" opacity={0} />
          </g>
        ))}
        {/* a falling flap leans out over the one below and to its left, so the far ones go first */}
        {[...spots]
          .sort((a, b) => Math.floor(b.i / cols) - Math.floor(a.i / cols) || a.i - b.i)
          .map((spot) => (
            <g key={spot.i} transform={hinge(spot)}>
              <g ref={hold(spot.i, "flap")} display="none">
                <g ref={hold(spot.i, "front")} clipPath={outline ? undefined : `url(#${id}a)`}>
                  <path d={above} fill={`url(#${id}u)`} />
                  <g clipPath={outline ? `url(#${id}a)` : undefined}>
                    <text ref={hold(spot.i, "frontText")} {...letter} style={{ ...type, fill: INK }} />
                  </g>
                  <path data-shade="" ref={hold(spot.i, "dim")} d={ABOVE} fill="#000000" opacity={0} />
                  <path data-shade="" d={EDGE} stroke="#85878d" strokeWidth={0.03} />
                </g>
                <g ref={hold(spot.i, "back")} clipPath={outline ? undefined : `url(#${id}b)`}>
                  <path d={below} fill={`url(#${id}l)`} />
                  <g clipPath={outline ? `url(#${id}b)` : undefined}>
                    <text ref={hold(spot.i, "backText")} {...letter} style={{ ...type, fill: INK_LOW }} />
                  </g>
                  <g data-shade="" ref={hold(spot.i, "light")} opacity={0}>
                    <path d={BELOW} fill="#ffffff" opacity={0.2} />
                    <path d={EDGE} transform="scale(1 -1)" stroke="#a4a6ac" strokeWidth={0.03} />
                  </g>
                </g>
              </g>
            </g>
          ))}
        {/* still, invisible, and over everything: what the pointer actually touches */}
        {spots.map(({ i, x, y }) => (
          <rect
            key={i}
            data-hot="press"
            x={x}
            y={y}
            width={PITCH.x}
            height={PITCH.y}
            fill="transparent"
            onPointerEnter={() => brush(i)}
            onClick={() => next(i)}
          />
        ))}
      </OnFace>
    </Figure>
  );
}
