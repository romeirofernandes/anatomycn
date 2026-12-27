"use client";

import * as React from "react";
import {
  Block,
  during,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  Recess,
  Screw,
  Shadow,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type ThermostatProps = FigureBaseProps & {
  /** the number it is turned to; "72", "1,250" and "4.5" all roll */
  value?: string;
  /** set small beside the number; a currency sign goes in front of it */
  unit?: string;
  /** the end of the scale */
  max?: string;
  /** over the number */
  label?: string;
  /** under it */
  status?: string;
  /** engraved on the stand */
  brand?: string;
};

/*
  A Nest class thermostat, 84 mm across and 23 mm deep, on a weighted desk stand
  100 mm wide that leans it back 42 degrees. One unit is 8.75 mm.
*/
const W = 11.4;
const LEAN = (42 * Math.PI) / 180;
const [SIN, COS] = [Math.sin(LEAN), Math.cos(LEAN)];
const FOOT = 0.22;
const LIP = 1.62;
const SLOPE = 10.7;
const LEDGE = 1.25;
const D = LEDGE + SLOPE * SIN;
const TOP = FOOT + LIP + SLOPE * COS;
const ROLL = 0.22;
const SPLIT = FOOT + 0.42;

const RING = { r: 4.8, back: 0.3, front: 2.6 };
const FLAT = RING.r - 0.13;
const GLASS = 4.16;
const PRESS = 0.12;

const VIEW = viewOf(
  [
    ...[0, W].flatMap((x): Point3[] => [[x, 0, 0], [x, D, 0], [x, 0, TOP], [x, LEDGE, TOP], [x, D, FOOT + LIP]]),
    ...Array.from({ length: 24 }, (_, i) => onDial(Math.cos((i * Math.PI) / 12) * RING.r, Math.sin((i * Math.PI) / 12) * RING.r, RING.front)),
  ],
  26,
);

/* ————— the leaning face: `u` across, `v` up the slope, `n` out of it, from the middle of the dial ————— */

function onDial(u: number, v: number, n: number): Point3 {
  const up = SLOPE / 2 + v;
  return [W / 2 + u, D - up * SIN + n * COS, FOOT + LIP + up * COS + n * SIN];
}
const at = (u: number, v: number, n: number) => iso(onDial(u, v, n), VIEW);

/** flat artwork on the dial at height `n`, y down, 0,0 in the middle */
const planeAt = (n: number) => {
  const [o, x, y] = [at(0, 0, n), at(1, 0, n), at(0, -1, n)];
  return `matrix(${[x[0] - o[0], x[1] - o[1], y[0] - o[0], y[1] - o[1], ...o].map((value) => value.toFixed(4)).join(" ")})`;
};

const cross = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
function hullOf(points: Flat[]) {
  const all = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (from: Flat[]) => {
    const line: Flat[] = [];
    for (const p of from) {
      while (line.length > 1 && cross(line.at(-2)!, line.at(-1)!, p) <= 0) line.pop();
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return pathOf([...half(all), ...half(all.reverse())], true);
}

/* ————— the stand: one profile, pushed along x ————— */

type Side = [y: number, z: number];
const PROFILE: { at: Side; r: number }[] = [
  { at: [D, FOOT], r: 0.14 },
  { at: [D, FOOT + LIP], r: 0.42 },
  { at: [LEDGE, TOP], r: 0.42 },
  { at: [0, TOP], r: 0.42 },
  { at: [0, FOOT], r: 0.14 },
];

/** the profile with its corners rounded, drawn in by `by` */
function profile(by = 0): Side[] {
  const count = PROFILE.length;
  const edges = PROFILE.map(({ at: a }, i) => {
    const b = PROFILE[(i + 1) % count]!.at;
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const way: Side = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
    return { way, from: [a[0] - way[1] * by, a[1] + way[0] * by] as Side };
  });
  return PROFILE.flatMap(({ r }, i) => {
    const [one, two] = [edges[(i + count - 1) % count]!, edges[i]!];
    const turn = one.way[0] * two.way[1] - one.way[1] * two.way[0];
    const t = ((two.from[0] - one.from[0]) * two.way[1] - (two.from[1] - one.from[1]) * two.way[0]) / turn;
    const corner: Side = [one.from[0] + one.way[0] * t, one.from[1] + one.way[1] * t];
    const round = Math.max(0.02, r - by);
    const angle = Math.asin(Math.min(1, turn));
    const back = round * Math.tan(angle / 2);
    const centre: Side = [corner[0] - one.way[0] * back - one.way[1] * round, corner[1] - one.way[1] * back + one.way[0] * round];
    const start = Math.atan2(-one.way[0], one.way[1]);
    return Array.from({ length: 9 }, (_, k): Side => {
      const a = start + (angle * k) / 8;
      return [centre[0] + Math.cos(a) * round, centre[1] + Math.sin(a) * round];
    });
  });
}

const end = (points: Side[], x: number) => points.map(([y, z]) => iso([x, y, z], VIEW));
const EDGE = W - ROLL;
const OUTER = profile();
const WALLS = hullOf([...end(OUTER, 0), ...end(OUTER, EDGE)]);
const LEVELS = [0.18, 0.36, 0.54, 0.7, 0.86, 1].map((part) => {
  const a = (part * Math.PI) / 2;
  const ring = profile(ROLL * (1 - Math.cos(a)));
  return { part, d: hullOf([...end(ring, EDGE), ...end(ring, EDGE + ROLL * Math.sin(a))]) };
});
const CAP = pathOf(end(profile(ROLL), W), true);
const LINE_BODY = hullOf([...end(OUTER, 0), ...end(OUTER, W)]);
const LINE_CAP = pathOf(end(OUTER, W), true);
/** the middle of each rounded corner you can see, from end to end */
const FOLDS = [1, 2].map((corner) => {
  const [y, z] = OUTER[corner * 9 + 4]!;
  return pathOf([iso([0, y, z], VIEW), iso([W, y, z], VIEW)]);
}).join("");

/** every strip of the walls runs along x, so one gradient across them holds all their tones */
const STRIPS = (() => {
  const [o, x] = [iso([0, 0, 0], VIEW), iso([1, 0, 0], VIEW)];
  const long = Math.hypot(x[0] - o[0], x[1] - o[1]);
  const across: Flat = [-(x[1] - o[1]) / long, (x[0] - o[0]) / long];
  const on = ([y, z]: Side) => {
    const p = iso([0, y, z], VIEW);
    return p[0] * across[0] + p[1] * across[1];
  };
  const seen = OUTER.flatMap((a, i) => {
    const b = OUTER[(i + 1) % OUTER.length]!;
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ny, nz] = [(b[1] - a[1]) / span, -(b[0] - a[0]) / span];
    if (span < 1e-6 || ny * 0.612 + nz * 0.5 < 1e-6) return [];
    const up = Math.max(0, nz) ** 2;
    return span > 0.5 ? [{ on: on(a), up }, { on: on(b), up }] : [{ on: (on(a) + on(b)) / 2, up }];
  }).sort((a, b) => a.on - b.on);
  const [low, high] = [seen[0]!.on, seen.at(-1)!.on];
  return {
    line: { x1: across[0] * low, y1: across[1] * low, x2: across[0] * high, y2: across[1] * high },
    stops: seen.map(({ on: here, up }) => ({ offset: (here - low) / (high - low), up })),
  };
})();
const FACE_CLIP = pathOf([at(-W / 2, SLOPE / 2, 0), at(W / 2 - ROLL, SLOPE / 2, 0), at(W / 2 - ROLL, -SLOPE / 2, 0), at(-W / 2, -SLOPE / 2, 0)], true);
const splitTo = (back: number) => pathOf(
  ([[0, D], [W - ROLL, D], [W - ROLL * 0.3, D - ROLL * 0.3], [W, D - ROLL], [W, back]] as const).map(([x, y]) => iso([x, y, SPLIT], VIEW)),
);

function Stand({ outline }: { outline: boolean }) {
  const id = React.useId();
  if (outline)
    return (
      <g data-paint="white">
        <path d={LINE_BODY} fill="var(--top)" />
        <path d={FOLDS} fill="none" />
        <path d={LINE_CAP} fill="var(--right)" />
        <path d={splitTo(0)} fill="none" />
      </g>
    );
  const tones = (name: string, turned: number) => (
    <linearGradient id={name} gradientUnits="userSpaceOnUse" {...STRIPS.line}>
      {STRIPS.stops.map(({ offset, up }, i) => (
        <stop
          key={i}
          offset={offset}
          style={{ stopColor: `color-mix(in oklab, var(--right) ${turned * 100}%, color-mix(in oklab, var(--top) ${up * 100}%, var(--left)))` }}
        />
      ))}
    </linearGradient>
  );
  return (
    <g data-paint="white">
      {tones(`${id}w`, 0)}
      <path className="figure-edge" d={WALLS} fill={`url(#${id}w)`} />
      {LEVELS.map(({ part, d }, i) => (
        <React.Fragment key={part}>
          {tones(`${id}${i}`, part ** 1.4)}
          <path d={d} fill={`url(#${id}${i})`} />
        </React.Fragment>
      ))}
      <linearGradient id={`${id}c`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--right) 88%, var(--left))" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 95%, var(--seam))" }} />
      </linearGradient>
      <path d={CAP} fill={`url(#${id}c)`} />
      <path className="figure-seam" d={splitTo(ROLL)} />
      <path className="figure-seam" data-lip="" d={splitTo(ROLL)} transform="translate(0 1.1)" />
    </g>
  );
}

/* ————— the ring ————— */

const AROUND = Array.from({ length: 72 }, (_, i) => (i / 72) * Math.PI * 2);
const drum = (r: number, back: number, front: number) =>
  hullOf([back, front].flatMap((n) => AROUND.map((a) => at(Math.cos(a) * r, Math.sin(a) * r, n))));
const BARREL = drum(RING.r, RING.back, RING.front - 0.1);
/** how squarely a spot on the barrel faces the reader, 0 at its edge and 1 at its best */
const TOWARD = { u: 0.612, v: 0.5 * COS - 0.612 * SIN };
const facing = (a: number) => (Math.cos(a) * TOWARD.u + Math.sin(a) * TOWARD.v) / Math.hypot(TOWARD.u, TOWARD.v);

/** turned steel, by the angle round the barrel: sky along the top, a dark band, a little light back from the desk */
const TURNED: [degrees: number, color: string][] = [
  [88, "var(--rim)"],
  [62, "var(--top)"],
  [44, "var(--left)"],
  [28, "var(--rim)"],
  [12, "var(--left)"],
  [-14, "var(--right)"],
  [-44, "color-mix(in oklab, var(--right) 72%, var(--seam))"],
  [-68, "var(--right)"],
  [-90, "color-mix(in oklab, var(--right) 70%, var(--left))"],
];
const BARREL_TONES = (() => {
  const [o, n] = [at(0, 0, 0), at(0, 0, 1)];
  const long = Math.hypot(n[0] - o[0], n[1] - o[1]);
  const across: Flat = [(n[1] - o[1]) / long, -(n[0] - o[0]) / long];
  const on = (degrees: number) => {
    const a = (degrees * Math.PI) / 180;
    const p = at(Math.cos(a) * RING.r, Math.sin(a) * RING.r, 0);
    return p[0] * across[0] + p[1] * across[1];
  };
  const [low, high] = [on(TURNED[0]![0]), on(TURNED.at(-1)![0])];
  return {
    line: { x1: across[0] * low, y1: across[1] * low, x2: across[0] * high, y2: across[1] * high },
    stops: TURNED.map(([degrees, color]) => ({ offset: (on(degrees) - low) / (high - low), color })),
  };
})();

const CUTS = 108;
const f2 = (value: number) => value.toFixed(2);
/** the cuts of the knurl you can see with the ring turned `degrees` clockwise */
const knurlAt = (degrees: number, shift = 0, every = 1, least = 0.13) => {
  let d = "";
  for (let i = 0; i < CUTS; i += every) {
    const a = ((i + shift) / CUTS) * Math.PI * 2 - (degrees * Math.PI) / 180;
    if (facing(a) < least) continue;
    const [u, v] = [Math.cos(a) * RING.r, Math.sin(a) * RING.r];
    const [from, to] = [at(u, v, RING.back + 0.34), at(u, v, RING.front - 0.42)];
    d += `M${f2(from[0])} ${f2(from[1])}L${f2(to[0])} ${f2(to[1])}`;
  }
  return d;
};
/** the plain bands either side of the knurl */
const bandAt = (n: number) =>
  pathOf(AROUND.map((_, i) => (i / 71) * Math.PI - Math.PI / 2 + Math.atan2(TOWARD.v, TOWARD.u)).map((a) => at(Math.cos(a) * RING.r, Math.sin(a) * RING.r, n)));
const BANDS = [RING.back + 0.3, RING.front - 0.38].map(bandAt).join("");

/* ————— the scale ————— */

const SWEEP = 270;
const TICKS = 90;
const PITCH = SWEEP / TICKS;
const polar = (degrees: number, r: number): Flat => [Math.sin((degrees * Math.PI) / 180) * r, -Math.cos((degrees * Math.PI) / 180) * r];
const tick = (i: number, from: number, to: number) => {
  const [a, b] = [polar(i * PITCH - SWEEP / 2, from), polar(i * PITCH - SWEEP / 2, to)];
  return `M${a[0].toFixed(3)} ${a[1].toFixed(3)}L${b[0].toFixed(3)} ${b[1].toFixed(3)}`;
};
const SCALE = { in: 3.28, out: 3.84 };
const ALL = Array.from({ length: TICKS + 1 }, (_, i) => i);
const EVEN = ALL.filter((i) => i % 2 === 0);

/* ————— the number ————— */

function reading(value: string, unit: string, max: string) {
  const found = /\d[\d.,\s]*/.exec(value)?.[0].trimEnd() ?? "";
  const start = found ? value.indexOf(found) : 0;
  const decimals = /\.(\d{1,2})$/.exec(found)?.[1]!.length ?? 0;
  const digits = (text: string) => Number(text.replace(/[^\d.]/g, "")) || 0;
  const plain = decimals ? digits(found) : Number(found.replace(/\D/g, "").slice(0, 9)) || 0;
  const scale = 10 ** decimals;
  const goal = Math.round(plain * scale);
  const top = Math.round(digits(max) * scale) || Math.max(goal, 1);
  const own = { before: value.slice(0, start).trim(), after: value.slice(start + found.length).trim() };
  const money = /^\p{Sc}$/u.test(unit.trim());
  const limit = Math.max(top, goal);
  const rough = limit / 50;
  const ten = 10 ** Math.floor(Math.log10(rough));
  const nice = [1, 2, 5, 10].find((n) => n * ten >= rough)! * ten;
  return {
    numeric: found !== "",
    goal,
    top,
    limit,
    decimals,
    grouped: /,/.test(found) || (decimals === 0 && goal > 9999),
    before: own.before || (money ? unit.trim() : ""),
    after: own.after || (money ? "" : unit.trim()),
    /** what one click of the ring is worth */
    step: Math.max(1, Math.round(nice)),
  };
}

const sine = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

/**
 * The count as it is shown: it waits on a figure, then rolls to the next in the
 * last moment before it gets there. Too fast to roll, it just changes.
 */
const rolled = (count: number, speed: number) => {
  const raw = count + 1e-6;
  const whole = Math.floor(raw);
  const rate = Math.abs(speed);
  const share = rate < 0.001 ? 0.7 : Math.min(0.9, 0.1 * rate) * Math.min(1, Math.max(0, (11 - rate) / 5));
  return share <= 0 ? whole : whole + sine((raw - whole - (1 - share)) / share);
};
/** a column only turns while every one to its right goes from 9 to 0, and with them */
const columnAt = (shown: number, wheel: number) => {
  const whole = Math.floor(shown);
  const size = 10 ** wheel;
  return Math.floor(whole / size) + (whole % size === size - 1 ? shown - whole : 0);
};

/* ————— the loop, in seconds ————— */

const DOWN = 0.55;
const EMPTY = 1.6;
const UP = 1.85;
const SET = 5;
const LOOP = 9;
/** a wrist: leans into the turn, then lets the weight of the ring run out */
const wrist = (() => {
  const [lean, power] = [0.16, 3];
  const b = 1 / ((power * lean * (1 - lean) ** (power - 1)) / 2 + (1 - lean) ** power);
  const a = (power * b * (1 - lean) ** (power - 1)) / (2 * lean);
  return (t: number) => (t < lean ? a * t * t : 1 - b * (1 - t) ** power);
})();
const swing = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const turnedTo = (now: number) => (now < EMPTY ? 1 - during(now, DOWN, EMPTY - DOWN, swing) : during(now, UP, SET - UP, wrist));
/** a click every `1`, soft enough to be felt and not seen as a jerk */
const detent = (x: number) => {
  const whole = Math.floor(x);
  return whole + sine((x - whole - 0.25) / 0.5);
};

const NUMBER = { size: 3.05, y: 0.06, room: 5.1, weight: 540 };
const UNIT = 0.42;

export function Thermostat({
  value = "72",
  unit = "%",
  max = "100",
  label = "Performance",
  status = "Running smoothly",
  brand = "Acme",
  accent = "#ff7a2f",
  playing = true,
  outline = false,
  ...rest
}: ThermostatProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const cuts = React.useRef<SVGPathElement>(null);
  const lights = React.useRef<SVGPathElement>(null);
  const index = React.useRef<SVGGElement>(null);
  const head = React.useRef<SVGGElement>(null);
  const dim = React.useRef<SVGPathElement>(null);
  const lit = React.useRef<(SVGPathElement | null)[]>([]);
  const columns = React.useRef<(SVGGElement | null)[]>([]);
  const before = React.useRef<SVGTextElement>(null);
  const after = React.useRef<SVGTextElement>(null);
  const ruler = React.useRef<SVGTextElement>(null);
  const display = React.useRef<SVGGElement>(null);
  const turned = React.useRef(NaN);
  // clicks since the ring was last run down
  const tally = React.useRef({ added: 0, round: 0, last: 0 });
  const parts = useParts();
  const id = React.useId();

  const read = React.useMemo(() => reading(value, unit, max), [value, unit, max]);
  // widths in ems; good guesses until the font has been measured
  const [ems, setEms] = React.useState({ digits: Array<number>(10).fill(0.62), before: 0.6, after: 0.9 });
  React.useLayoutEffect(() => {
    let live = true;
    const measure = () => {
      const el = ruler.current;
      if (!live || !el) return;
      const long = (text: string) => {
        el.textContent = text;
        return text ? el.getComputedTextLength() / 100 : 0;
      };
      const next = { digits: Array.from("0123456789", long), before: long(read.before), after: long(read.after) };
      el.textContent = "";
      if (next.digits[0]) setEms((was) => (String(Object.values(was)) === String(Object.values(next)) ? was : next));
    };
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      live = false;
    };
  }, [read]);

  const wheels = read.numeric ? String(read.limit).length : 0;
  // left to right: a digit, or the mark that follows it
  const slots = Array.from({ length: wheels }, (_, i) => wheels - 1 - i).flatMap((wheel) => {
    const mark = read.decimals > 0 && wheel === read.decimals ? "." : read.grouped && wheel > read.decimals && (wheel - read.decimals) % 3 === 0 ? "," : "";
    return mark ? [{ wheel, mark: "" }, { wheel, mark }] : [{ wheel, mark: "" }];
  });
  const wide = Math.max(...ems.digits);
  const widest = slots.reduce((sum, slot) => sum + (slot.mark ? 0.27 : wide), 0);
  const sides = (ems.before + ems.after) * UNIT + (ems.before ? 0.05 : 0) + (ems.after ? 0.07 : 0);
  const size = Math.min(NUMBER.size, NUMBER.room / Math.max(0.1, widest + sides));

  const jump = useTimeline({
    frame,
    duration: LOOP,
    still: 5.8,
    playing,
    parts,
    draw: (now) => {
      const hand = tally.current;
      // the round changes while everything stands at nothing
      if (hand.last < EMPTY && now >= EMPTY && now < SET && hand.added) {
        hand.added = 0;
        hand.round++;
      }
      hand.last = now;
      const rate = (turnedTo(Math.min(now + 0.01, LOOP)) - turnedTo(Math.max(now - 0.01, 0))) / 0.02;
      const speed = now > DOWN && now < SET ? rate * read.goal : 0;
      const fall = now < EMPTY ? turnedTo(now) : 1;
      const extra = parts.at(`added${hand.round}`) * read.step * fall;
      const count = Math.min(read.limit, Math.max(0, turnedTo(now) * read.goal + extra));
      const share = read.numeric ? Math.min(1, count / read.top) : turnedTo(now) * (value.trim() ? 0.7 : 0);

      /* the ring, with the play a hand finds in it */
      const ticks = share * TICKS;
      const left = Math.min(1, (read.numeric ? read.goal / read.top : 0.7)) * TICKS - ticks;
      const pace = (Math.abs(speed) / read.top) * TICKS;
      const felt = now > UP && speed ? Math.max(0, 1 - pace / 14) : 0;
      const ring = ticks + (left - detent(left)) * felt + detent(parts.at("ring") * 2 + 0.5) - 0.5;
      const degrees = ring * PITCH - SWEEP / 2;
      if (degrees !== turned.current) {
        turned.current = degrees;
        index.current?.setAttribute("transform", `rotate(${f2(degrees)})`);
        cuts.current?.setAttribute("d", outline ? knurlAt(degrees, 0, 3, 0.3) : knurlAt(degrees));
        lights.current?.setAttribute("d", knurlAt(degrees, 0.3));
      }
      head.current?.setAttribute("transform", `rotate(${f2(ticks * PITCH - SWEEP / 2)})`);
      lit.current.forEach((el, i) => {
        if (!el) return;
        const on = ticks > 0.02 ? Math.min(1, Math.max(0, ticks - i + 1)) : 0;
        const next = String(Math.round(on * 100) / 100);
        if (el.style.opacity !== next) el.style.opacity = next;
      });

      /* the number, kept in the middle as it gains figures */
      const rolling = rolled(count, speed);
      const blur = Math.min(1, Math.abs(speed) / 10);
      const places = slots.map(({ wheel, mark }) => {
        const stands = columnAt(rolling, wheel);
        // each figure takes its own room, until they go by too fast to make room for
        const own = mix(ems.digits[Math.floor(stands) % 10]!, ems.digits[(Math.floor(stands) + 1) % 10]!, stands % 1);
        const there = wheel <= read.decimals && !mark ? 1 : mark === "." ? 1 : Math.min(1, stands);
        return { stands, there, width: (mark ? 0.27 : mix(own, wide, blur)) * size * there };
      });
      let x = -(places.reduce((sum, one) => sum + one.width, 0) + sides * size) / 2;
      before.current?.setAttribute("x", x.toFixed(3));
      x += (ems.before ? ems.before * UNIT + 0.05 : 0) * size;
      places.forEach(({ stands, there, width }, i) => {
        const el = columns.current[i];
        if (el) {
          el.style.opacity = f2(there);
          el.setAttribute("transform", `translate(${(x + width / 2).toFixed(3)} 0)`);
          if (!slots[i]!.mark) {
            const whole = Math.floor(stands);
            const part = stands - whole;
            ([[el.children[0], whole, part], [el.children[1], whole + 1, part - 1]] as const).forEach(([glyph, digit, off]) => {
              const text = glyph as SVGTextElement;
              const figure = String(digit % 10);
              if (text.textContent !== figure) text.textContent = figure;
              text.style.opacity = f2(Math.max(0, 1 - Math.abs(off) * 1.25));
              text.setAttribute("transform", `translate(0 ${(-off * size * 0.3).toFixed(3)})`);
            });
          }
        }
        x += width;
      });
      after.current?.setAttribute("x", (x + size * 0.07).toFixed(3));

      /* the glass wakes under a hand, and gives when it is pushed */
      const near = Math.max(0, parts.at("glass"));
      if (dim.current) dim.current.style.opacity = outline ? "1" : f2(mix(0.26, 0.5, Math.min(1, near * 2.8)));
      display.current?.setAttribute("transform", `translate(${(near * PRESS * 0.6).toFixed(3)} ${(near * PRESS * 0.6).toFixed(3)})`);
    },
  });

  /** which way a hand on this side of the ring would turn it */
  const sideOf = (event: React.PointerEvent | React.MouseEvent) => {
    const box = frame.current!.getBoundingClientRect();
    return event.clientX - box.left < (at(0, 0, RING.front)[0] / 640) * box.width ? -1 : 1;
  };
  const lean = (event: React.PointerEvent) => parts.to("ring", sideOf(event), [210, 15]);
  const step = (event: React.MouseEvent) => {
    const hand = tally.current;
    if (!read.numeric || (hand.last > DOWN && hand.last < EMPTY)) return;
    const side = sideOf(event);
    const next = read.goal + (hand.added + side) * read.step;
    // against the stop it only knocks
    if (next < 0 || next > read.limit) return parts.kick("ring", side * -9, [210, 15]);
    hand.added += side;
    parts.to(`added${hand.round}`, hand.added, [230, 24]);
  };

  const amount = read.numeric ? `${value.includes(read.before) ? "" : read.before}${value.trim()}${value.includes(read.after) ? "" : ` ${read.after}`}` : value.trim();
  const spoken = [
    `A dial${brand.trim() ? ` by ${brand}` : ""} turning up to ${amount || "nothing"}${read.numeric && max.trim() ? ` of ${max}` : ""}`,
    label.trim(),
    status.trim(),
  ].filter(Boolean).join(", ");
  const figures = { fontSize: size, fontWeight: NUMBER.weight } as const;
  const small = { fontSize: size * UNIT, fontWeight: 560 } as const;
  const raised = NUMBER.y - size * 0.215;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={spoken}>
      <defs>
        <clipPath id={`${id}face`}>
          <path d={FACE_CLIP} />
        </clipPath>
        <clipPath id={`${id}glass`}>
          <circle r={GLASS} />
        </clipPath>
        <radialGradient id={`${id}cast`}>
          <stop offset="0.74" stopColor="#14151a" stopOpacity={0.4} />
          <stop offset="0.88" stopColor="#14151a" stopOpacity={0.14} />
          <stop offset="1" stopColor="#14151a" stopOpacity={0} />
        </radialGradient>
        {/* faced on a lathe: the light lies across it in two opposite fans */}
        <linearGradient id={`${id}faced`} x1="0.05" y1="0.1" x2="0.95" y2="0.9" data-paint="steel">
          <stop offset="0" style={{ stopColor: "var(--rim)" }} />
          <stop offset="0.3" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.5" style={{ stopColor: "color-mix(in oklab, var(--left) 55%, var(--right))" }} />
          <stop offset="0.72" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" style={{ stopColor: "var(--top)" }} />
        </linearGradient>
        <linearGradient id={`${id}chamfer`} x1="0.1" y1="0" x2="0.9" y2="1" data-paint="steel">
          <stop offset="0" style={{ stopColor: "#ffffff" }} />
          <stop offset="0.55" style={{ stopColor: "var(--top)" }} />
          <stop offset="1" style={{ stopColor: "var(--right)" }} />
        </linearGradient>
        <linearGradient id={`${id}well`} x1="0.1" y1="0" x2="0.9" y2="1" data-paint="steel">
          <stop offset="0" style={{ stopColor: "var(--seam)" }} />
          <stop offset="0.6" style={{ stopColor: "var(--right)" }} />
          <stop offset="1" style={{ stopColor: "var(--rim)" }} />
        </linearGradient>
        <radialGradient id={`${id}pane`} cx="0.36" cy="0.26" r="0.86" data-paint="glass">
          <stop offset="0" stopColor="#24272d" />
          <stop offset="0.55" stopColor="#121418" />
          <stop offset="1" stopColor="#08090b" />
        </radialGradient>
        <linearGradient id={`${id}glare`} x1="0.3" y1="0.6" x2="1" y2="0.1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.015} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.11} />
        </linearGradient>
      </defs>
      <text ref={ruler} visibility="hidden" style={{ ...figures, fontSize: 100 }} />

      <Shadow x={0} y={0} w={W} d={D} r={0.2} />
      <Block x={W - 1.7} y={0.5} w={1.3} d={D - 1} r={0.2} h={FOOT + 0.05} bevel={0.03} paint="rubber" />
      <Block x={0.4} y={D - 1.7} w={W - 0.8} d={1.3} r={0.2} h={FOOT + 0.05} bevel={0.03} paint="rubber" />
      <Stand outline={outline} />

      {/* the end: power in, a vent over it, two screws */}
      <OnFace face="right" at={[W, D, TOP]} data-paint="white">
        {Array.from({ length: 5 }, (_, i) => (
          <Recess key={i} face="right" x={D - 3.35 + i * 0.44} y={TOP - 4.3} w={0.2} h={1.5} r={0.1} depth={0.07} floor="black" />
        ))}
        <Recess face="right" x={D - 2.92} y={TOP - 1.98} w={1.1} h={0.42} r={0.21} depth={0.12} floor="black" />
        <Screw x={1.05} y={TOP - 1.4} r={0.17} turn={32} />
        <Screw x={D - 0.72} y={0.8} r={0.17} turn={74} />
      </OnFace>
      <OnFace face="left" at={[0, D, FOOT + LIP]} data-paint="white">
        <Words x={0.92} y={0.66} width={W - 1.9} size={0.74} weight={740} stretch={110} finish={outline ? "print" : "engrave"}>
          {brand}
        </Words>
      </OnFace>
      <g clipPath={`url(#${id}face)`} data-shade="">
        <g transform={planeAt(0)}>
          <circle cx={0.95} cy={0.4} r={RING.r * 1.12} fill={`url(#${id}cast)`} />
        </g>
      </g>

      {/* the ring: a hand on its right turns it up, on its left down */}
      <g data-hot="press" onPointerEnter={lean} onPointerMove={lean} onPointerLeave={() => parts.to("ring", 0, [210, 15])} onClick={step} data-paint="steel">
        <linearGradient id={`${id}barrel`} gradientUnits="userSpaceOnUse" {...BARREL_TONES.line}>
          {BARREL_TONES.stops.map(({ offset, color }) => (
            <stop key={offset} offset={offset} style={{ stopColor: color }} />
          ))}
        </linearGradient>
        <path d={BARREL} fill={`url(#${id}barrel)`} />
        <path ref={cuts} fill="none" stroke="var(--seam)" strokeWidth={1.5} opacity={outline ? 1 : 0.72} />
        <path ref={lights} data-shade="" fill="none" stroke="#ffffff" strokeWidth={0.7} opacity={0.6} />
        <path data-shade="" d={BANDS} fill="none" stroke="var(--seam)" strokeWidth={0.8} opacity={0.5} />
        {/* an unpainted stroke still answers the pointer, a whole unit wide in this plane */}
        <g transform={planeAt(RING.front)} strokeWidth={0}>
          <circle r={RING.r} fill={`url(#${id}chamfer)`} />
          <circle data-shade="" r={FLAT} fill={`url(#${id}faced)`} />
          <g ref={index}>
            <path data-shade="" d={`M0.03 ${-FLAT + 0.1}V${-GLASS - 0.16}`} stroke="var(--rim)" strokeWidth={0.1} strokeLinecap="round" />
            <path d={`M0 ${-FLAT + 0.1}V${-GLASS - 0.16}`} stroke="var(--seam)" strokeWidth={0.09} strokeLinecap="round" />
          </g>
        </g>
      </g>

      {/* the glass, a hair below the ring */}
      <g transform={planeAt(RING.front)} strokeWidth={0} {...parts.press("glass", () => jump(DOWN))}>
        <circle data-shade="" r={GLASS + 0.07} fill={`url(#${id}well)`} />
        <circle r={GLASS} fill={outline ? "var(--left)" : `url(#${id}pane)`} data-paint="glass" />
        <g clipPath={`url(#${id}glass)`} data-paint="glass">
          <g ref={display}>
            <path ref={dim} d={(outline ? EVEN : ALL).map((i) => tick(i, outline ? SCALE.out - 0.2 : SCALE.in, SCALE.out)).join("")} fill="none" stroke="var(--print)" strokeWidth={0.05} />
            <g data-paint="accent">
              {(outline ? EVEN : ALL).map((i) => (
                <path
                  key={i}
                  ref={(el) => {
                    lit.current[i] = el;
                  }}
                  d={tick(i, SCALE.in, SCALE.out)}
                  fill="none"
                  stroke="var(--left)"
                  strokeWidth={0.085}
                />
              ))}
            </g>
            <g ref={head} data-shade="">
              <path d={`M0 ${-SCALE.in + 0.16}V${-SCALE.out - 0.05}`} stroke="var(--print)" strokeWidth={0.12} strokeLinecap="round" />
            </g>

            <Words x={-2.2} y={-1.72} width={4.4} size={0.58} weight={560} align="middle" opacity={0.86}>
              {label}
            </Words>
            {read.numeric ? (
              <g>
                <text ref={before} y={raised} dy="0.35em" style={small}>
                  {read.before}
                </text>
                {slots.map(({ wheel, mark }, i) => (
                  <g
                    key={`${wheel}${mark}`}
                    ref={(el) => {
                      columns.current[i] = el;
                    }}
                  >
                    <text y={NUMBER.y} dy="0.35em" textAnchor="middle" style={figures}>
                      {mark || null}
                    </text>
                    {mark ? null : <text y={NUMBER.y} dy="0.35em" textAnchor="middle" style={figures} />}
                  </g>
                ))}
                <text ref={after} y={raised} dy="0.35em" style={small}>
                  {read.after}
                </text>
              </g>
            ) : (
              <Words x={-2.6} y={NUMBER.y} width={5.2} size={2} weight={NUMBER.weight} align="middle" exact>
                {value}
              </Words>
            )}
            <Words x={-2.05} y={1.76} width={4.1} size={0.5} weight={500} align="middle" opacity={0.72}>
              {status}
            </Words>
            <Words x={-2.3} y={3.04} width={1} size={0.42} weight={560} align="middle" opacity={0.6}>
              {max.trim() ? "0" : ""}
            </Words>
            <Words x={1.3} y={3.04} width={1} size={0.42} weight={560} align="middle" opacity={0.6}>
              {max}
            </Words>
          </g>
          <path data-shade="" d="M0.5 -5H5V5H-3.2Z" fill={`url(#${id}glare)`} style={{ pointerEvents: "none" }} />
        </g>
      </g>
    </Figure>
  );
}
