"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  mix,
  OnFace,
  type Paint,
  type Parts,
  place,
  Recess,
  Shadow,
  Upright,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type ChatMachineProps = FigureBaseProps & {
  /** what gets typed, on one line */
  prompt?: string;
  /** what comes back, wrapped over up to three lines */
  answer?: string;
  /** the maker's name, moulded under the glass */
  brand?: string;
};

/*
  An all-in-one word processor of 1985, after the Amstrad PCW 8256: a 12 inch
  tube with the disk drive standing on end beside it, and its own keyboard.
  About 390 x 265 x 310 mm. One unit is 25 mm, so a key is 0.76 wide.
*/
const W = 15.6;
const FLOOR = 0.35;
const TALL = 10.35;
const TOP = FLOOR + TALL;
const FRONT = 12.2;
const BACK = 7;
/* where the housing round the neck of the tube ends */
const TAIL = { x: 1.9, w: W - 3.8, z: FLOOR + 0.7, h: TALL - 2.5, y: 1.4 };

/* the opening in the front, and the glass at the bottom of its slope */
const MOUTH = { x: 0.85, z: 1.9, w: 10.9, h: 8.05, r: 0.75 };
const SLOPE = 0.5;
const SUNK = 0.42;
const GLASS = { w: MOUTH.w - SLOPE * 2, h: MOUTH.h - SLOPE * 2, r: 0.55 };
const EDGE = 0.72;
const ROOM = GLASS.w - EDGE * 2;

/* the drive's column, right of the glass */
const BAY = { x: 12.55, w: 2.2 };
const SLOT = { x: 13.5, w: 0.3, z: 5.35, h: 3.9 };
const DISK = { x: SLOT.x + 0.07, w: 0.16, z: SLOT.z + 0.15, h: SLOT.h - 0.3 };

/* a wedge, 6 degrees, with 60 keys sunk in it */
const PITCH = 0.762;
const RIM = 0.46;
const BOARD = { x: 1.1, y: 13.15, w: PITCH * 15 + RIM * 2, d: PITCH * 5 + RIM * 2, r: 0.42 };
const LOW = 0.52;
const RISE = 0.1;
const deck = (y: number) => LOW + (BOARD.y + BOARD.d - y) * RISE;
const WELL = 0.16;
const CAP = 0.44;
const DIP = 0.19;

const VIEW = viewOf(
  [
    ...cornersOf(0.1, BACK, FLOOR, W - 0.2, FRONT - BACK, TALL - 0.1),
    ...cornersOf(TAIL.x, TAIL.y, 0, TAIL.w, 1, TAIL.h),
    ...cornersOf(BOARD.x + 0.15, BOARD.y, 0, BOARD.w - 0.3, BOARD.d - 0.15, 0.6),
  ],
  24,
);

/* ——— surfaces the kit has no part for: anything between two outlines ——— */
type Quad = { d: string; tone: string };

const toneOf = ([nx, ny, nz]: Point3) => {
  const up = Math.max(0, nz) ** 2;
  const left = Math.max(0, ny) ** 2;
  const right = Math.max(0, nx) ** 2;
  // what faces away from all three lit sides is the shaded one, a little darker
  const dark = Math.max(0, -nz) ** 2 + Math.max(0, -ny) ** 2 + Math.max(0, -nx) ** 2 * 0.35;
  const sum = up + left + right + dark || 1;
  const part = (value: number) => Math.round((value / sum) * 1000) / 10;
  const flat = `color-mix(in oklab, var(--left) ${Math.round((left / (left + right || 1)) * 100)}%, var(--right))`;
  const lit = up > 0 ? `color-mix(in oklab, var(--top) ${part(up)}%, ${flat})` : flat;
  return dark > 0.001 ? `color-mix(in oklab, ${lit} ${100 - part(dark)}%, color-mix(in oklab, var(--right) 72%, var(--seam)))` : lit;
};

/** The skin between two outlines with the same number of points, seen from outside, or from inside a hole. */
function loft(a: Point3[], b: Point3[], hole = false): Quad[] {
  return a.flatMap((p, i) => {
    const j = (i + 1) % a.length;
    const [q, s, t] = [a[j]!, b[i]!, b[j]!];
    if (Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-6) return [];
    const u = q.map((value, k) => value - p[k]!) as Point3;
    const v = s.map((value, k) => value - p[k]!) as Point3;
    let n: Point3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const middle = a.reduce((sum, one) => [sum[0] + one[0] / a.length, sum[1] + one[1] / a.length, sum[2] + one[2] / a.length] as Point3, [0, 0, 0] as Point3);
    const out = n[0] * (p[0] - middle[0]) + n[1] * (p[1] - middle[1]) + n[2] * (p[2] - middle[2]);
    const length = Math.hypot(...n) * (out > 0 === hole ? -1 : 1) || 1;
    n = n.map((value) => value / length) as Point3;
    if (n[0] * 0.612 + n[1] * 0.612 + n[2] * 0.5 <= 1e-6) return [];
    return [{ d: pathOf([p, q, t, s].map((one) => iso(one, VIEW)), true), tone: toneOf(n) }];
  });
}

/* each strip is stroked in its own tone, which closes the hairline between two */
const Skin = ({ quads }: { quads: Quad[] }) =>
  quads.map(({ d, tone }, i) => <path key={i} d={d} strokeWidth={0.6} strokeLinejoin="round" style={{ fill: tone, stroke: tone }} />);

const standing = (x: number, z: number, w: number, h: number, r: number, y: number, steps = 6): Point3[] =>
  ringOf({ x, y: z, w, d: h, r }, steps).map(([px, pz]) => [px, y, pz]);

const HOOD = loft(standing(0.5, FLOOR + 0.3, W - 1, TALL - 0.6, 0.8, BACK, 20), standing(TAIL.x, TAIL.z, TAIL.w, TAIL.h, 0.8, TAIL.y, 20));
const SURROUND = loft(
  standing(MOUTH.x, MOUTH.z, MOUTH.w, MOUTH.h, MOUTH.r, FRONT, 16),
  standing(MOUTH.x + SLOPE, MOUTH.z + SLOPE, GLASS.w, GLASS.h, GLASS.r, FRONT - SUNK, 16),
  true,
);

/** A line round the top and the side of the front shell, at one depth. */
const round = (y: number) =>
  pathOf(
    [[0.62, TOP], ...ringOf({ x: 0, y: FLOOR, w: W, d: TALL, r: 0.62 }, 10).filter(([x, z]) => x > W - 0.63 && z > TOP - 0.63), [W, FLOOR + 0.62]]
      .sort((a, b) => a[0]! - b[0]! || b[1]! - a[1]!)
      .map(([x, z]) => iso([x!, y, z!], VIEW)),
  );
const PARTING = round(FRONT - 1.5);
const JOINT = round(BACK);

/** A flat outline laid on the keyboard's slope, `up` above it. */
const sloped = (ring: Plane[], up: number): Point3[] => ring.map(([x, y]) => [x, y, deck(y) + up]);
const flat = (points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)), true);

/** Artwork on the slope: x along the keys, y toward the reader. */
function onSlope(x: number, y: number, up: number) {
  const o = iso([x, y, deck(y) + up], VIEW);
  const a = iso([x + 1, y, deck(y) + up], VIEW);
  const b = iso([x, y + 1, deck(y + 1) + up], VIEW);
  return `matrix(${[a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], ...o].map((value) => value.toFixed(3)).join(" ")})`;
}

const BODY = (() => {
  const plan = { ...BOARD };
  const soft = 0.12;
  const foot = ringOf(plan, 6).map(([x, y]): Point3 => [x, y, 0.12]);
  const shoulder = sloped(ringOf(plan, 6), -soft);
  const lid = sloped(ringOf({ x: BOARD.x + soft, y: BOARD.y + soft, w: BOARD.w - soft * 2, d: BOARD.d - soft * 2, r: BOARD.r - soft }, 6), 0);
  const well = ringOf({ x: BOARD.x + RIM - 0.07, y: BOARD.y + RIM - 0.07, w: PITCH * 15 + 0.14, d: PITCH * 5 + 0.14, r: 0.12 }, 3);
  return {
    walls: loft(foot, shoulder),
    roll: loft(shoulder, lid),
    lid: flat(lid),
    well: flat(sloped(well, 0)),
      };
})();

/* ——— the keys ——— */
type Key = { id: string; legend: string; column: number; row: number; span: number; paint: Paint };
const LAYOUT: (string | [string, number])[][] = [
  [..."`1234567890-=", ["del", 2]],
  [["tab", 1.5], ..."QWERTYUIOP[]", ["\\", 1.5]],
  [["lock", 1.75], ..."ASDFGHJKL;'", ["return", 2.25]],
  [["shift", 2.25], ..."ZXCVBNM,./", ["shift ", 2.75]],
  [["alt", 1.25], ["ctrl", 1.5], ["cut", 1.25], [" ", 7], ["copy", 1.25], ["exit", 1.5], ["alt ", 1.25]],
];
const KEYS: Key[] = LAYOUT.flatMap((keys, row) => {
  let column = 0;
  return keys.map((key) => {
    const [id, span] = typeof key === "string" ? [key, 1] : key;
    const at = column;
    column += span;
    const paint: Paint = id === "return" ? "accent" : id === " " || (id.length === 1 && span === 1) ? "white" : "grey";
    return { id, legend: id.trim(), column: at, row, span, paint };
  });
});
const KNOWN = new Set(KEYS.map((key) => key.id));
/** the key that types a letter; anything unusual still gets one pressed */
const keyFor = (letter: string) => {
  const up = letter.toUpperCase();
  return KNOWN.has(up) ? up : "QWERTASDFGHJ"[letter.codePointAt(0)! % 12]!;
};

/** One keycap: a base, sides that lean in, a flat top with its legend. It only ever sinks into its own well. */
const Keycap = React.memo(function Keycap({ cap, parts, act, hold }: { cap: Key; parts: Parts; act?: () => void; hold: (id: string, el: SVGGElement | null) => void }) {
  const clip = React.useId();
  const { sides, top, rim, well, face, room } = React.useMemo(() => {
    const x = BOARD.x + RIM + cap.column * PITCH + 0.035;
    const y = BOARD.y + RIM + cap.row * PITCH + 0.035;
    const w = cap.span * PITCH - 0.07;
    const d = PITCH - 0.07;
    const base = sloped(ringOf({ x, y, w, d, r: 0.07 }, 1), -WELL);
    const plan = { x: x + 0.09, y: y + 0.05, w: w - 0.18, d: d - 0.17, r: 0.09 };
    const head = sloped(ringOf(plan, 3), CAP - WELL);
    const lower = sloped(ringOf(plan, 1), CAP - WELL);
    const all = [...sloped(ringOf({ x, y, w, d, r: 0.07 }, 1), -WELL), ...head];
    const flats = all.map((one) => iso(one, VIEW));
    const [left, right] = [Math.min(...flats.map((p) => p[0])), Math.max(...flats.map((p) => p[0]))];
    const corner = (px: number, py: number) => iso([px, py, deck(py) - WELL], VIEW);
    // the front edges of its base are where it disappears
    const [a, b, c] = [corner(x, y + d), corner(x + w, y + d), corner(x + w, y)];
    const edge: Flat[] = [[left - 3, a[1] - (a[0] - left + 3) * 0.58], a, b, c, [right + 3, c[1] - (right + 3 - c[0]) * 0.58]];
    return {
      sides: loft(base, lower),
      top: flat(head),
      rim: pathOf([[plan.x + 0.05, plan.y + plan.d], [plan.x + plan.w, plan.y + plan.d], [plan.x + plan.w, plan.y + 0.05]].map(([px, py]) => iso([px!, py!, deck(py!) + CAP - WELL], VIEW))),
      well: pathOf([...edge, [right + 3, -50], [left - 3, -50]], true),
      face: onSlope(plan.x, plan.y, CAP - WELL),
      room: [plan.w, plan.d] as const,
    };
  }, [cap]);
  const word = cap.legend.length > 1;
  return (
    <g clipPath={`url(#${clip})`} data-paint={cap.paint} {...parts.press(cap.id, act)} style={{ cursor: act ? "pointer" : "default" }}>
      <clipPath id={clip}>
        <path d={well} />
      </clipPath>
      {/* stays where the key was, so it never dips out from under the pointer */}
      <path d={top} fill="transparent" />
      <g ref={(el) => hold(cap.id, el)}>
        <Skin quads={sides} />
        <path d={top} fill="var(--top)" />
        <path className="figure-rim" d={rim} style={{ strokeWidth: 0.6 }} />
        {cap.legend ? (
          <text
            transform={face}
            x={word ? 0.08 : room[0] / 2}
            y={room[1] / 2}
            dy="0.35em"
            textAnchor={word ? "start" : "middle"}
            style={{ fontSize: word ? 0.235 : 0.34, fontWeight: 600, opacity: 0.86 }}
          >
            {cap.legend}
          </text>
        ) : null}
      </g>
    </g>
  );
});

/* ——— the lead: out of the keyboard's end, coiled along the side, round the back ——— */
const LEAD = (() => {
  const wire = 0.09;
  const line = (points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)));
  const curve = (p: Point3[]) =>
    line(
      Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        const [a, b, c, d] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
        return [0, 1, 2].map((k) => a * p[0]![k]! + b * p[1]![k]! + c * p[2]![k]! + d * p[3]![k]!) as Point3;
      }),
    );
  const x = 16.9;
  const [from, to, turns, radius] = [6.2, 11.6, 19, 0.24];
  const pitch = (to - from) / turns;
  return {
    tail: curve([[x, from, radius], [x, from - 1.6, wire], [x, 2.6, wire], [11, 3.4, wire]]),
    // far to near, one turn at a time, so each lies over the last
    turns: Array.from({ length: turns }, (_, i) =>
      line(
        Array.from({ length: 19 }, (_, k) => {
          const angle = (k / 18) * Math.PI * 2 - Math.PI * 0.25;
          return [x + Math.cos(angle) * radius, from + (i + k / 18) * pitch, radius + wire + Math.sin(angle) * radius] as Point3;
        }),
      ),
    ),
    head: curve([[x, to, radius], [x, 13.7, wire], [15.4, 14.3, 0.2], [BOARD.x + BOARD.w + 0.42, 14.3, 0.46]]),
    plug: line([[BOARD.x + BOARD.w + 0.02, 14.3, 0.46], [BOARD.x + BOARD.w + 0.42, 14.3, 0.46]]),
  };
})();

const Wire = ({ d }: { d: string }) => (
  <g data-paint="beige" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke="var(--seam)" strokeWidth={4} />
    <path d={d} stroke="var(--left)" strokeWidth={2.6} />
    <path d={d} stroke="var(--rim)" strokeWidth={0.8} transform="translate(-0.4 -0.6)" opacity={0.7} />
  </g>
);

/* ——— type: widths in hundredths of an em, so lines break the same everywhere ——— */
const ADVANCE = Object.fromEntries(
  Object.entries({
    24: " .,:;!'ijlI|`",
    36: '()[]{}"ft1r/-\\*',
    52: "sz7?JTvyY_^~",
    61: "aebcdghknopqux023456890LFEZ+<=>",
    70: "VPSBKRU#$4",
    78: "ACDHNXw&",
    88: "OGQ%@M",
    96: "Wm",
  }).flatMap(([width, letters]) => [...letters].map((letter) => [letter, Number(width) / 100])),
);
const widthOf = (text: string) => [...text].reduce((sum, letter) => sum + (ADVANCE[letter] ?? 1), 0);

function wrap(text: string, room: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const longer = line ? `${line} ${word}` : word;
    if (widthOf(longer) <= room) {
      line = longer;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    // a word wider than the screen is cut where it has to be
    for (const letter of word) {
      if (line && widthOf(line + letter) > room) {
        lines.push(line);
        line = "";
      }
      line += letter;
    }
  }
  return line ? [...lines, line] : lines;
}

const LINES = 3;
const LEADING = 1.24;

/** The largest type that takes three lines or fewer; past what anybody should paste, the last line takes the rest. */
function setAnswer(text: string) {
  let size = 1.12;
  while (size > 0.5 && wrap(text, ROOM / size).length > LINES) size -= 0.02;
  const lines = wrap(text, ROOM / size);
  return { size, lines: lines.length > LINES ? [...lines.slice(0, LINES - 1), lines.slice(LINES - 1).join(" ")] : lines };
}

/** When each beat lands, 0 to 1: quick inside a word, a breath after a stop. */
function rhythm(parts: string[]) {
  const ends: number[] = [];
  let sum = 0;
  parts.forEach((part, i) => {
    ends.push(sum);
    sum += /[.,!?:;]$/.test(part) ? 2.1 : part === " " ? 1.5 : 1 + 0.35 * Math.sin(i * 2.4);
  });
  return ends.map((end) => end / (ends.at(-1) || 1));
}

/** Where the first `count` letters end, as the browser set them. */
function endOf(text: SVGTextElement | null | undefined, count: number) {
  const total = text?.getNumberOfChars() ?? 0;
  return text && total && count > 0 ? text.getEndPositionOfChar(Math.min(count, total) - 1).x : 0;
}

const PAD = 0.5;
const FIELD = 1.42;
const GAP = 0.7;
const START = 0.95;
const SEND = 0.55;

export function ChatMachine({
  prompt = "Plan my launch week",
  answer = "Done. Five posts, two emails and one demo, ready by Monday.",
  brand = "Acme",
  accent = "#d8572a",
  playing = true,
  ...rest
}: ChatMachineProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const talk = React.useRef<SVGGElement>(null);
  const asked = React.useRef<SVGGElement>(null);
  const field = React.useRef<SVGRectElement>(null);
  const askedWords = React.useRef<SVGGElement>(null);
  const typed = React.useRef<SVGRectElement>(null);
  const caret = React.useRef<SVGRectElement>(null);
  const dots = React.useRef<(SVGCircleElement | null)[]>([]);
  const lines = React.useRef<(SVGGElement | null)[]>([]);
  const shown = React.useRef<(SVGRectElement | null)[]>([]);
  const glare = React.useRef<SVGGElement>(null);
  const disk = React.useRef<SVGGElement>(null);
  const lamp = React.useRef<SVGRectElement>(null);
  const [keys] = React.useState(() => new Map<string, SVGGElement>());
  const hold = React.useCallback((id: string, el: SVGGElement | null) => {
    if (el) keys.set(id, el);
    else keys.delete(id);
  }, [keys]);
  const id = React.useId();
  const parts = useParts();

  const words = prompt.trim().replace(/\s+/g, " ");
  const plan = React.useMemo(() => {
    const room = ROOM - PAD * 2 - 0.2;
    const size = Math.min(0.86, room / Math.max(1, widthOf(words)));
    const said = setAnswer(answer);
    const asks = words ? FIELD : 0;
    const height = asks + (words && said.lines.length ? GAP : 0) + said.lines.length * said.size * LEADING;
    // the last line keeps its leading under it, so the block sits a touch low to look centred
    const top = (GLASS.h - height) / 2 + (said.lines.length ? 0.14 : 0);
    const letters = [...words];
    const pieces = said.lines.flatMap((line, row) => {
      const all = line.split(" ");
      return all.map((part, i) => ({ part, row, to: all.slice(0, i + 1).join(" ").length }));
    });
    const beats = rhythm(letters);
    return {
      room, size, said, top, pieces,
      width: Math.min(room, widthOf(words) * size + 0.05),
      replyTop: top + (words ? FIELD + GAP : 0),
      letters: letters.map((letter, i) => ({ key: keyFor(letter), at: beats[i]!, to: letters.slice(0, i + 1).join("").length })),
      beats: rhythm(pieces.map((piece) => piece.part)),
    };
  }, [words, answer]);
  const { said } = plan;

  const typing = Math.min(1.9, plan.letters.length * 0.1);
  const sent = START + typing + 0.45;
  const thinks = sent + SEND - 0.1;
  const speaks = thinks + 1.05;
  const speaking = Math.min(1.3, plan.pieces.length * 0.12);
  const done = speaks + speaking + 0.1;
  const leaves = done + 3;
  const duration = leaves + 0.5;

  const jump = useTimeline({
    frame,
    duration,
    still: done + 0.4,
    playing,
    parts,
    draw: (now) => {
      // the last exchange scrolls off, then an empty field comes up
      talk.current?.setAttribute("transform", `translate(0 ${-(GLASS.h + 0.3) * during(now, leaves, 0.5)})`);
      const enter = during(now, 0, 0.5, ease.out);
      const send = during(now, sent, SEND);
      const middle = (GLASS.h - FIELD) / 2;
      asked.current?.setAttribute("transform", `translate(${EDGE} ${mix(mix(GLASS.h + 0.2, middle, enter), plan.top, send)})`);
      if (asked.current) asked.current.style.opacity = words ? "1" : String(1 - send);
      // the field closes round what was typed and becomes a message on the asker's side
      const w = mix(ROOM, plan.width + PAD * 2, send);
      field.current?.setAttribute("x", String(ROOM - w));
      field.current?.setAttribute("width", String(w));
      field.current?.setAttribute("fill-opacity", String(mix(0.07, 0.2, send)));
      field.current?.setAttribute("stroke-opacity", String(mix(0.55, 0, send)));
      askedWords.current?.setAttribute("transform", `translate(${ROOM - w + PAD} 0)`);

      const count = plan.letters.filter((letter) => now >= START + letter.at * typing).length;
      const end = endOf(askedWords.current?.querySelector("text"), plan.letters[count - 1]?.to ?? 0);
      typed.current?.setAttribute("width", String(count === plan.letters.length ? ROOM : end));
      caret.current?.setAttribute("x", String(end + (count ? 0.1 : 0)));
      if (caret.current) {
        const waiting = now < START || now > START + typing + 0.1;
        caret.current.style.opacity = now >= sent ? "0" : waiting && now % 0.7 > 0.45 ? "0" : "1";
      }

      const stroke = (at: number, held: number) => during(now, at - 0.05, 0.05, ease.out) - during(now, at + held, 0.13, ease.out);
      const down = new Map([["return", stroke(sent, 0.09)]]);
      plan.letters.forEach(({ key, at }) => down.set(key, Math.max(down.get(key) ?? 0, stroke(START + at * typing, 0.03))));
      keys.forEach((el, key) => place(el, VIEW, [0, 0, -DIP * Math.min(1.1, Math.max(down.get(key) ?? 0, parts.at(key)))]));

      const thinking = during(now, thinks, 0.2, ease.out) * (1 - during(now, speaks - 0.12, 0.12, ease.out));
      dots.current.forEach((dot, i) => {
        const beat = Math.max(0, Math.sin(((now - thinks) / 0.9 - i * 0.16) * Math.PI * 2));
        if (dot) dot.style.opacity = said.lines.length ? String((0.3 + 0.7 * beat) * thinking) : "0";
      });
      said.lines.forEach((_, row) => {
        const text = lines.current[row]?.querySelector("text");
        const own = plan.pieces.flatMap((piece, i) => (piece.row === row ? [{ to: piece.to, on: now >= speaks + plan.beats[i]! * speaking }] : []));
        const reach = own.filter((piece) => piece.on).at(-1)?.to ?? 0;
        shown.current[row]?.setAttribute("width", String(own.every((piece) => piece.on) ? ROOM + 0.2 : endOf(text, reach)));
        const group = lines.current[row];
        if (group) group.style.opacity = reach ? "1" : "0";
      });

      glare.current?.setAttribute("transform", `translate(${-2.1 * parts.at("glass")} 0)`);
      // the drive reads while it thinks
      const reading = now > sent && now < speaks;
      lamp.current?.setAttribute("opacity", reading && Math.sin(now * 34) + Math.sin(now * 21) > -0.4 ? "1" : "0");
      place(disk.current, VIEW, [0, 0.55 * parts.at("disk"), 0]);
    },
  });
  const again = React.useCallback(() => jump(sent - 0.02), [jump, sent]);

  return (
    <Figure {...rest} accent={accent} view={VIEW} frame={frame} label={`A computer by ${brand} being asked: ${words}. It answers: ${answer}`}>
      <defs>
        <clipPath id={`${id}glass`}>
          <rect width={GLASS.w} height={GLASS.h} rx={GLASS.r} />
        </clipPath>
        <clipPath id={`${id}typed`}>
          <rect ref={typed} height={FIELD} />
        </clipPath>
        {said.lines.map((_, row) => (
          <clipPath key={row} id={`${id}line${row}`}>
            <rect
              ref={(el) => {
                shown.current[row] = el;
              }}
              y={-said.size}
              height={said.size * 2}
            />
          </clipPath>
        ))}
        <radialGradient id={`${id}tube`} cx="0.42" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#23272b" />
          <stop offset="1" stopColor="#0c0e10" />
        </radialGradient>
      </defs>

      <Shadow x={0.4} y={3} w={W - 0.8} d={FRONT - 3.2} r={0.8} />
      <Shadow x={BOARD.x} y={BOARD.y} w={BOARD.w} d={BOARD.d} r={0.5} />

      <Wire d={LEAD.tail} />
      <Machine />

      {/* the glass, at the bottom of its slope */}
      <g {...parts.hover("glass", FEEL.heavy)}>
        <OnFace face="left" at={[MOUTH.x + SLOPE, FRONT - SUNK, MOUTH.z + SLOPE + GLASS.h]} data-paint="glass">
          <rect width={GLASS.w} height={GLASS.h} rx={GLASS.r} fill={`url(#${id}tube)`} stroke="#000" strokeWidth={0.07} />
          <g clipPath={`url(#${id}glass)`}>
            <g ref={talk}>
              <g ref={asked}>
                <rect ref={field} height={FIELD} rx={0.42} fill="var(--print)" stroke="var(--print)" strokeWidth={0.05} />
                <g ref={askedWords}>
                  <g clipPath={`url(#${id}typed)`}>
                    <Words y={FIELD / 2} width={plan.width} size={plan.size} weight={600}>
                      {words}
                    </Words>
                  </g>
                  <rect ref={caret} y={FIELD / 2 - 0.46} width={0.42} height={0.92} fill="var(--print)" />
                </g>
              </g>
              <g transform={`translate(${EDGE} ${plan.replyTop + (LEADING * said.size) / 2})`}>
                {[0, 1, 2].map((i) => (
                  <circle
                    key={i}
                    ref={(el) => {
                      dots.current[i] = el;
                    }}
                    cx={0.2 + i * 0.62}
                    r={0.18}
                    fill="var(--print)"
                  />
                ))}
                {said.lines.map((line, row) => (
                  <g
                    key={row}
                    ref={(el) => {
                      lines.current[row] = el;
                    }}
                    transform={`translate(0 ${LEADING * said.size * row})`}
                  >
                    <g clipPath={`url(#${id}line${row})`}>
                      <Words width={ROOM} size={said.size} weight={660}>
                        {line}
                      </Words>
                    </g>
                  </g>
                ))}
              </g>
            </g>
            <Glare ref={glare} w={GLASS.w} h={GLASS.h} from={0.72} />
          </g>
        </OnFace>
      </g>

      <Drive disk={disk} lamp={lamp} parts={parts} />
      <OnFace face="left" at={[0, FRONT, TOP]} data-paint="beige">
        <Words x={MOUTH.x + 0.1} y={TOP - 1.2} width={4.6} size={0.7} weight={760} stretch={112} finish="engrave">
          {brand}
        </Words>
      </OnFace>

      {LEAD.turns.map((d, i) => (
        <Wire key={i} d={d} />
      ))}
      <Board />
      <Wire d={LEAD.head} />
      <path d={LEAD.plug} data-paint="beige" fill="none" stroke="var(--seam)" strokeWidth={6.4} strokeLinecap="round" />
      {KEYS.map((cap) => (
        <Keycap key={cap.id} cap={cap} parts={parts} act={cap.id === "return" ? again : undefined} hold={hold} />
      ))}
    </Figure>
  );
}

/** Everything beige that never moves. */
const Machine = React.memo(function Machine() {
  return (
    <>
      <Block x={1} y={FRONT - 1.4} w={1.4} d={0.9} r={0.2} h={FLOOR + 0.1} bevel={0.04} paint="rubber" />
      <Block x={W - 2.4} y={BACK + 0.5} w={1.4} d={0.9} r={0.2} h={FLOOR + 0.1} bevel={0.04} paint="rubber" />
      <Block x={W - 2.4} y={FRONT - 1.4} w={1.4} d={0.9} r={0.2} h={FLOOR + 0.1} bevel={0.04} paint="rubber" />
      <g data-paint="beige">
        <Skin quads={HOOD} />
      </g>
      <Upright x={0} z={FLOOR} w={W} h={TALL} r={0.62} back={BACK} front={FRONT} bevel={0.17} paint="beige" />

      {/* the front shell and the back one meet here */}
      <g data-paint="beige">
        {[0, 1.1].map((down) => (
          <path
            key={down}
            className="figure-seam"
            data-lip={down ? "" : undefined}
            transform={`translate(${-down} ${down * 0.6})`}
            d={PARTING}
          />
        ))}
        <path className="figure-seam" d={JOINT} style={{ opacity: 0.45 }} />
      </g>

      {/* warm air leaves at the top */}
      <OnFace face="top" at={[0, 0, TOP]}>
        {Array.from({ length: 22 }, (_, i) => (
          <Recess key={i} face="top" x={2.55 + i * 0.5} y={BACK + 0.8} w={0.2} h={1.9} r={0.1} depth={0.1} paint="beige" floor="black" />
        ))}
      </OnFace>
      {/* and comes in low on the side */}
      <OnFace face="right" at={[W, FRONT, TOP]}>
        {Array.from({ length: 6 }, (_, i) => (
          <Recess key={i} face="right" x={2.2} y={TALL - 3.4 + i * 0.4} w={2.2} h={0.16} r={0.08} depth={0.08} paint="beige" floor="black" />
        ))}
      </OnFace>
      <g data-paint="beige">
        <Skin quads={SURROUND} />
      </g>
    </>
  );
});

/* what of the disk is out of the slot */
const OUT = extrude([[DISK.x, FRONT], [DISK.x + DISK.w, FRONT], [DISK.x + DISK.w, FRONT + 2], [DISK.x, FRONT + 2]], DISK.z, DISK.h, VIEW).fill;

/** The disk drive, standing on end: a slot with a disk in it, its lamp and its eject button. */
const Drive = React.memo(function Drive({
  disk,
  lamp,
  parts,
}: {
  disk: React.Ref<SVGGElement>;
  lamp: React.Ref<SVGRectElement>;
  parts: Parts;
}) {
  const clip = React.useId();
  const view = useView();
  const [hx, hy] = iso([DISK.x - 0.6, FRONT, DISK.z + DISK.h + 0.3], view);
  const [ix, iy] = iso([DISK.x + 0.8, FRONT, DISK.z + DISK.h + 0.3], view);
  const [jx, jy] = iso([DISK.x + 0.8, FRONT, DISK.z - 0.3], view);
  const [kx, ky] = iso([DISK.x - 0.6, FRONT, DISK.z - 0.3], view);
  return (
    <>
      <clipPath id={clip}>
        <path d={OUT} />
      </clipPath>
      <OnFace face="left" at={[0, FRONT, TOP]}>
        <Recess face="left" x={BAY.x} y={TOP - MOUTH.z - MOUTH.h} w={BAY.w} h={MOUTH.h} r={0.3} depth={0.12} paint="beige" floor="beige">
          <g data-paint="beige">
            <rect x={0.96} y={7.0} width={0.44} height={0.16} rx={0.05} fill="var(--seam)" />
          </g>
        </Recess>
        <Recess face="left" x={SLOT.x} y={TOP - SLOT.z - SLOT.h} w={SLOT.w} h={SLOT.h} r={0.08} depth={0.3} paint="beige" floor="black" />
        <g data-paint="charcoal">
          <rect x={SLOT.x - 0.02} y={TOP - 4.5} width={0.34} height={0.34} rx={0.06} fill="var(--left)" />
        </g>
        <rect x={SLOT.x + 0.03} y={TOP - 3.7} width={0.24} height={0.24} rx={0.05} fill="#4a1712" />
        <rect ref={lamp} x={SLOT.x + 0.03} y={TOP - 3.7} width={0.24} height={0.24} rx={0.05} fill="#ff4a34" />
      </OnFace>
      <g clipPath={`url(#${clip})`}>
        <g ref={disk}>
          <Block x={DISK.x} y={FRONT - 2} w={DISK.w} d={2.3} r={0.04} z={DISK.z} h={DISK.h} bevel={0.03} paint="charcoal" />
        </g>
      </g>
      <path d={pathOf([[hx, hy], [ix, iy], [jx, jy], [kx, ky]], true)} fill="transparent" {...parts.hover("disk", FEEL.solid)} />
    </>
  );
});

const Board = React.memo(function Board() {
  return (
    <g data-paint="beige">
      <Skin quads={BODY.walls} />
      <Skin quads={BODY.roll} />
      <path d={BODY.lid} fill="var(--top)" />
      <path d={BODY.well} fill="var(--seam)" />
    </g>
  );
});
