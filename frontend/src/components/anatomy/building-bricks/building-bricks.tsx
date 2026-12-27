"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  during,
  ease,
  fade,
  type Feel,
  FEEL,
  Figure,
  type FigureBaseProps,
  OnFace,
  type Paint,
  place,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { circleRing, extrude, iso, onTop, ringOf, type Projection } from "@/components/anatomy/iso-kit";

export type BuildingBricksProps = FigureBaseProps & {
  /** one to six, a brick each, built in this order; the last one is the accent */
  bricks?: string[];
  /** along the front edge of the baseplate */
  base?: string;
};

/*
  Moulded toy bricks: studs 8 mm apart, 4.8 mm across and 1.7 mm high, a brick
  9.6 mm tall and two studs deep. One unit is one stud, 8 mm.
*/
const TALL = 1.2;
const STUD = { r: 0.3, h: 0.21 };
const PLATE = { w: 12, d: 6, h: 0.8 };
const WALL = { y: 2, d: 2 };
const FRONT = WALL.y + WALL.d;

type Brick = { x: number; w: number; row: number; paint: Paint };

/**
 * Where each brick goes. No joint ever sits over another, the way anyone builds a wall.
 * The second row starts at 2: from 3, a stud on the plate shows as a sliver behind its first one.
 */
function build(words: string[]): Brick[] {
  const [a = "", b = ""] = words;
  // the longer word of the bottom two gets the longer brick
  const split = a.length > b.length ? 6 : 4;
  const foot: Omit<Brick, "paint">[] = [
    { x: 1, w: split, row: 0 },
    { x: 1 + split, w: 10 - split, row: 0 },
  ];
  const plans: Omit<Brick, "paint">[][] = [
    [],
    [{ x: 2, w: 8, row: 0 }],
    [{ x: 2, w: 8, row: 0 }, { x: 2, w: 6, row: 1 }],
    [...foot, { x: 2, w: 6, row: 1 }],
    [...foot, { x: 2, w: 6, row: 1 }, { x: 3, w: 4, row: 2 }],
    [...foot, { x: 2, w: 4, row: 1 }, { x: 6, w: 4, row: 1 }, { x: 3, w: 4, row: 2 }],
    [...foot, { x: 2, w: 4, row: 1 }, { x: 6, w: 4, row: 1 }, { x: 2, w: 3, row: 2 }, { x: 5, w: 4, row: 2 }],
  ];
  const paints: Paint[] = ["white", "beige", "beige", "white", "white"];
  const plan = plans[words.length]!;
  return plan.map((one, i) => ({
    ...one,
    paint: i === plan.length - 1 ? "accent" : words.length === 4 && i === 2 ? "white" : paints[i]!,
  }));
}

const meets = (a: { x: number; w: number }, b: { x: number; w: number }) => a.x < b.x + b.w && b.x < a.x + a.w;

/** For each brick, every brick that has to come up with it is one that has it in this list. */
function under(bricks: Brick[]) {
  const all: Set<number>[] = [];
  bricks.forEach((one) => {
    const mine = new Set<number>();
    bricks.forEach((low, j) => {
      if (low.row === one.row - 1 && meets(low, one)) [j, ...all[j]!].forEach((k) => mine.add(k));
    });
    all.push(mine);
  });
  return all;
}

/** a brick's body, or the pair of studs in one column on top of a brick (or of the plate, -1) */
type Bit = { of: number; x: number; w: number; stud: boolean };
type Chunk = { of: number; body: boolean; studs: number[] };

/**
 * One painter's order that stays right however the bricks are lifted. Two bits
 * only need an order if every plane that keeps them apart agrees on it: across,
 * the nearer goes last; upwards, the higher goes last, which only counts when the
 * higher one rides on the lower.
 */
function sorted(bricks: Brick[], below: Set<number>[]): Chunk[] {
  const bits: Bit[] = [];
  for (let x = 0; x < PLATE.w; x++) bits.push({ of: -1, x, w: 1, stud: true });
  bricks.forEach(({ x, w }, of) => {
    bits.push({ of, x, w, stud: false });
    for (let i = 0; i < w; i++) bits.push({ of, x: x + i, w: 1, stud: true });
  });
  const rides = (a: Bit, b: Bit) => a.of !== b.of && a.of >= 0 && (b.of < 0 || below[a.of]!.has(b.of));
  const row = (bit: Bit) => (bit.of < 0 ? -1 : bricks[bit.of]!.row);
  /** a has to be drawn before b */
  const before = (a: Bit, b: Bit) => {
    if (a.of === b.of && a.stud !== b.stud) return !a.stud;
    const [first, last] = [a.x + a.w <= b.x, b.x + b.w <= a.x];
    // studs reach up into the row above theirs
    const clear = (low: Bit, high: Bit) => rides(high, low) && (!low.stud || row(high) > row(low) + 1);
    const [lower, higher] = [clear(a, b), clear(b, a)];
    if (first || last) return first && !higher;
    return lower || rides(b, a);
  };
  const left = [...bits];
  const out: Chunk[] = [];
  while (left.length) {
    const free = left.filter((bit) => !left.some((other) => other !== bit && before(other, bit)));
    const last = out.at(-1);
    const next = free.find((bit) => bit.of === last?.of) ?? free[0] ?? left[0]!;
    left.splice(left.indexOf(next), 1);
    const chunk = last?.of === next.of ? last : { of: next.of, body: false, studs: [] };
    if (chunk !== last) out.push(chunk);
    if (next.stud) chunk.studs.push(next.x);
    else chunk.body = true;
  }
  return out;
}

/* ————— the studs: one shape, set down many times ————— */

function studOf(view: Projection) {
  const [ox, oy] = iso([0, 0, 0], view);
  const at0 = { ...view, origin: [view.origin[0] - ox, view.origin[1] - oy] as [number, number] };
  const body = extrude(circleRing(0, 0, STUD.r, 28), 0, STUD.h, at0);
  const wide = Math.abs(iso([STUD.r, -STUD.r, 0], at0)[0]) * Math.SQRT1_2;
  return {
    wide,
    wall: body.fill,
    top: body.top,
    lid: onTop(circleRing(0, 0, STUD.r - 0.035, 28), STUD.h, at0, true),
    foot: onTop(circleRing(0.05, 0.03, STUD.r + 0.045, 28), 0, at0, true),
  };
}
type StudShape = ReturnType<typeof studOf>;

/** what every stud of one colour is filled with; one per colour, inside its own paint */
function StudPaint({ id, paint, wide }: { id: string; paint: Paint; wide: number }) {
  return (
    <g data-paint={paint}>
      <linearGradient id={`${id}${paint}w`} gradientUnits="userSpaceOnUse" x1={-wide} y1={0} x2={wide} y2={0}>
        <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 80%, var(--right))" }} />
        <stop offset="0.24" style={{ stopColor: "color-mix(in oklab, var(--left) 55%, var(--rim))" }} />
        <stop offset="0.44" style={{ stopColor: "var(--left)" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 90%, var(--seam))" }} />
      </linearGradient>
      <linearGradient id={`${id}${paint}t`} gradientUnits="userSpaceOnUse" x1={-wide} y1={-wide} x2={wide} y2={0}>
        <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--top) 60%, var(--rim))" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--top) 94%, var(--left))" }} />
      </linearGradient>
    </g>
  );
}

function Studs({ id, shape, paint, at, z }: { id: string; shape: StudShape; paint: Paint; at: [number, number][]; z: number }) {
  const view = useView();
  const outline = useOutline();
  return (
    <g data-paint={paint}>
      {at.map(([x, y]) => {
        const [px, py] = iso([x, y, z], view);
        return (
          <g key={`${x} ${y}`} transform={`translate(${px.toFixed(2)} ${py.toFixed(2)})`}>
            {outline ? null : <path d={shape.foot} fill="var(--seam)" opacity={0.34} />}
            <path d={shape.wall} fill={`url(#${id}${paint}w)`} />
            <path d={shape.top} fill={`color-mix(in oklab, var(--top) 40%, var(--rim))`} />
            {outline ? null : <path d={shape.lid} fill={`url(#${id}${paint}t)`} />}
          </g>
        );
      })}
    </g>
  );
}

const PAIR = [WALL.y + 0.5, WALL.y + 1.5];
const pairs = (columns: number[]) => columns.flatMap((x) => PAIR.map((y): [number, number] => [x + 0.5, y]));
const rows = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, j) => Array.from({ length: PLATE.w }, (_, i): [number, number] => [i + 0.5, from + j + 0.5])).flat();

/* two mouldings never quite touch; in lines the gap would be two lines on top of each other */
const GAP = 0.018;

function Body({ brick, word }: { brick: Brick; word: string }) {
  const outline = useOutline();
  const id = React.useId();
  const gap = outline ? 0 : GAP;
  const z = PLATE.h + brick.row * TALL;
  const face = { w: brick.w - gap * 2, h: TALL };
  return (
    <>
      <Block x={brick.x + gap} y={WALL.y} w={face.w} d={WALL.d} r={outline ? 0 : 0.06} z={z} h={TALL} bevel={0.075} paint={brick.paint} seat />
      <OnFace face="left" at={[brick.x + gap, FRONT, z + TALL]} data-paint={brick.paint}>
        {/* gloss: the room's window, soft at its lower edge */}
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--rim)", stopOpacity: 0.5 }} />
          <stop offset="0.5" style={{ stopColor: "var(--rim)", stopOpacity: 0.08 }} />
          <stop offset="1" style={{ stopColor: "var(--rim)", stopOpacity: 0 }} />
        </linearGradient>
        <rect data-shade="" x={0.04} y={0.07} width={face.w - 0.1} height={0.7} fill={`url(#${id})`} />
        <Words x={0.36} y={0.61} width={face.w - 0.72} size={0.76} weight={680} stretch={106} align="middle">
          {word}
        </Words>
      </OnFace>
    </>
  );
}

/* ————— time ————— */

const START = 0.25;
const BEAT = 0.54;
/** a brick's own moves: down to the studs, a touch, then pushed home */
const FALL = 0.36;
const TOUCH = 0.06;
const SNAP = 0.07;
const HOME = FALL + TOUCH + SNAP;
const DROP = 2.1;
/** apart again: off the studs, then away */
const OFF = 0.24;
const POP = 0.09;
const AWAY = 0.34;

/** what a pull gives back: up, and down again hard enough to click */
const PULL: Feel = [62, 7.6];
const HOVER = 0.36;

export function BuildingBricks({
  bricks = ["Auth", "Payments", "Email", "Search"],
  base = "Build it your way",
  accent = "#d63a2c",
  playing = true,
  outline = false,
  ...rest
}: BuildingBricksProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<SVGGElement>(null);
  const chunks = React.useRef<(SVGGElement | null)[]>([]);
  const casts = React.useRef<(SVGGElement | null)[]>([]);
  const hits = React.useRef<(SVGPathElement | null)[]>([]);
  const whole = React.useRef(true);
  const id = React.useId();
  const parts = useParts();

  const words = bricks.map((word) => word.trim()).filter(Boolean).slice(0, 6);
  const key = words.join("\n");
  const { wall, below, order, view, stud, shells } = React.useMemo(() => {
    const wall = build(key ? key.split("\n") : []);
    const below = under(wall);
    const tall = Math.max(1, ...wall.map((one) => one.row + 1));
    const top = PLATE.h + tall * TALL + STUD.h;
    const view = viewOf([...cornersOf(0, 0, 0, PLATE.w, PLATE.d, PLATE.h), ...cornersOf(2, WALL.y, 0, 4, WALL.d, top + 1)], 26);
    return {
      wall,
      below,
      order: sorted(wall, below),
      view,
      stud: studOf(view),
      shells: wall.map((one) => extrude(ringOf({ x: one.x, y: WALL.y, w: one.w, d: WALL.d, r: 0.06 }), PLATE.h + one.row * TALL, TALL + STUD.h, view).fill),
    };
  }, [key]);

  const count = wall.length;
  // the last one is waited for
  const starts = wall.map((_, i) => START + i * BEAT + (i > 0 && i === count - 1 ? 0.16 : 0));
  const done = (starts.at(-1) ?? START) + HOME;
  const apart = Math.max(done + 3.3, 6.2 - count * OFF);
  const duration = apart + count * OFF + POP + AWAY;

  const jump = useTimeline({
    frame,
    duration,
    still: done + 0.7,
    playing,
    parts,
    draw: (now) => {
      whole.current = now >= done && now < apart;
      let dip = Math.max(0, parts.at("plate")) * 0.07;
      const high: number[] = [];
      wall.forEach((_, i) => {
        const from = starts[i]!;
        const leave = apart + (count - 1 - i) * OFF;
        const hit = from + HOME - 0.02;
        const push = during(now, hit, 0.05, ease.out) - during(now, hit + 0.05, 0.26, ease.out);
        dip += push * (i === count - 1 ? 0.085 : 0.055);

        const air =
          DROP * (1 - during(now, from, FALL, ease.out)) +
          STUD.h * (1 - during(now, from + FALL + TOUCH, SNAP, ease.in)) +
          STUD.h * during(now, leave, POP, ease.out) +
          DROP * during(now, leave + POP * 0.6, AWAY, ease.in);
        const pull = parts.at(`pull${i}`);
        const own = Math.max(0, parts.at(`up${i}`)) * HOVER + Math.max(0, pull);
        dip += Math.min(0.07, Math.max(0, -pull) * 0.4);
        // it stands on whichever of the bricks under it is highest
        const floor = Math.max(0, ...[...below[i]!].map((j) => high[j]!));
        high.push(floor + own);
        const here = during(now, from - 0.12, 0.13, ease.linear) * (1 - during(now, leave + POP + 0.2, AWAY - 0.22, ease.linear));

        order.forEach((chunk, at) => {
          if (chunk.of !== i) return;
          place(chunks.current[at], view, [0, 0, high[i]! + air]);
          fade(chunks.current[at], here, outline);
        });
        const cast = casts.current[i];
        if (cast) cast.style.opacity = String(here * Math.max(0, 1 - (high[i]! + air) * 0.55));
        if (hits.current[i]) hits.current[i]!.style.pointerEvents = air < 0.01 && here === 1 ? "all" : "none";
      });
      place(stage.current, view, [0, 0, -dip]);
    },
  });

  const again = () => {
    if (whole.current) jump(apart);
  };
  const pluck = (i: number) => {
    parts.to(`up${i}`, 0, FEEL.solid);
    parts.kick(`pull${i}`, 14.5, PULL);
  };

  const line = base.trim();
  const spoken = [...words, line].filter(Boolean).join(", ");
  const plate = { x: 0, y: 0, w: PLATE.w, d: PLATE.d, r: 0.32 };
  const paints = [...new Set<Paint>(["grey", ...wall.map((one) => one.paint)])];

  return (
    <Figure {...rest} outline={outline} accent={accent} view={view} frame={frame} label={`Toy bricks clicking together: ${spoken}`}>
      <defs>
        {paints.map((paint) => (
          <StudPaint key={paint} id={id} paint={paint} wide={stud.wide} />
        ))}
      </defs>
      <Shadow {...plate} />
      <g ref={stage}>
        <g {...parts.press("plate", again)}>
          <Block {...plate} h={PLATE.h} bevel={0.1} paint="grey" />
          <OnFace face="left" at={[0, PLATE.d, PLATE.h]} data-paint="grey">
            <Words x={0.62} y={0.42} width={PLATE.w - 1.3} size={0.5} weight={640} stretch={108}>
              {line}
            </Words>
          </OnFace>
          {wall.map((one, i) =>
            one.row ? null : (
              <g key={i} ref={(el) => void (casts.current[i] = el)}>
                <Cast x={one.x} y={WALL.y + 0.1} w={one.w + 0.35} d={WALL.d - 0.02} r={0.1} z={PLATE.h} />
              </g>
            ),
          )}
          <Studs id={id} shape={stud} paint="grey" at={rows(0, WALL.y)} z={PLATE.h} />
        </g>
        <g style={{ pointerEvents: "none" }}>
          {order.map(({ of, body, studs }, at) => {
            const one = wall[of];
            return (
              <g key={at} ref={(el) => void (chunks.current[at] = of < 0 ? null : el)}>
                {body && one ? <Body brick={one} word={words[of]!} /> : null}
                <Studs id={id} shape={stud} paint={one?.paint ?? "grey"} at={pairs(studs)} z={PLATE.h + (one ? (one.row + 1) * TALL : 0)} />
              </g>
            );
          })}
          <Studs id={id} shape={stud} paint="grey" at={rows(FRONT, PLATE.d)} z={PLATE.h} />
        </g>
        {/* what the pointer feels: each brick where it rests, so it can't slip out from under it */}
        {order.map(({ of, body }) =>
          body ? (
            <path
              key={of}
              ref={(el) => void (hits.current[of] = el)}
              d={shells[of]}
              fill="transparent"
              {...parts.press(`up${of}`, () => pluck(of), FEEL.solid)}
              onPointerEnter={() => parts.to(`up${of}`, 1, FEEL.solid)}
              onPointerDown={() => parts.to(`up${of}`, 1.35, FEEL.solid)}
              onPointerUp={undefined}
            />
          ) : null,
        )}
      </g>
    </Figure>
  );
}
