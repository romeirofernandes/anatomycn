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
  type Feel,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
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
import { iso, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type RobotArmProps = FigureBaseProps & {
  /** up to three words, set down in this order */
  words?: string[];
  /** printed on both sides of the upper arm */
  brand?: string;
  /** on the front of the base */
  task?: string;
};

/*
  A desktop six-axis arm of the Universal Robots UR3 class: 128 mm across the
  foot, links of 244 and 213 mm, three wrist joints at right angles, a parallel
  gripper. One unit is 48 mm.
*/
const PLATE = { w: 13.6, d: 9.1, h: 1.1 };
const P = PLATE.h;
const BASE = { x: 3.6, y: 2.75 };
const SHOULDER = P + 3.05;
const UPPER = 5.1;
const FORE = 4.45;
/* how far each part stands to the side of the plane the arm works in */
const SIDE = { upper: 1.68, tool: 1.32 };
const REACH = 1.32;
const DROP = 2.86;

const BOX = { w: 3.7, d: 1.5, h: 1.34 };
const NECK = { w: 1.1, d: 0.5, h: 0.42 };
const GAP = 0.36;
const ROW = 7.4;
const STACK = { x: 11, y: 2.75 };
const HOME = { x: 10.6, y: 3, z: P + 2.1 };

const VIEW = viewOf(
  [...cornersOf(0, 0, 0, PLATE.w, PLATE.d, P), [BASE.x - 0.4, BASE.y - 0.4, SHOULDER + 6.2]],
  24,
);
const LOOK: Point3 = [Math.sqrt(3 / 8), Math.sqrt(3 / 8), 0.5];

const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Point3): Point3 => {
  const size = Math.hypot(...a) || 1;
  return [a[0] / size, a[1] / size, a[2] / size];
};
const cross = (a: Point3, b: Point3): Point3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const along = (o: Point3, ...steps: [Point3, number][]): Point3 =>
  steps.reduce<Point3>((at, [way, by]) => [at[0] + way[0] * by, at[1] + way[1] * by, at[2] + way[2] * by], o);

const ORIGIN = iso([0, 0, 0], VIEW);
const AXES = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Point3[]).map((axis) => {
  const [x, y] = iso(axis, VIEW);
  return [x - ORIGIN[0], y - ORIGIN[1]] as Flat;
});
/** a direction on screen */
const flat = (a: Point3): Flat => [
  a[0] * AXES[0]![0] + a[1] * AXES[1]![0] + a[2] * AXES[2]![0],
  a[0] * AXES[0]![1] + a[1] * AXES[1]![1] + a[2] * AXES[2]![1],
];

/* ————— the joints ————— */

/** Every joint, from where the gripper's tips have to be. The gripper points straight down and stays square to the base. */
function solve(tip: Point3) {
  const [dx, dy] = [tip[0] - BASE.x, tip[1] - BASE.y];
  const out = Math.sqrt(Math.max(1, dx * dx + dy * dy - SIDE.tool ** 2));
  const turn = Math.atan2(dy, dx) - Math.atan2(SIDE.tool, out);
  const u: Point3 = [Math.cos(turn), Math.sin(turn), 0];
  const n: Point3 = [-u[1], u[0], 0];
  const wrist = tip[2] + DROP;
  const [far, high] = [out - REACH, wrist - SHOULDER];
  const span = Math.min(Math.hypot(far, high), (UPPER + FORE) * 0.995);
  const lift = Math.atan2(high, far) + Math.acos((UPPER ** 2 + span ** 2 - FORE ** 2) / (2 * UPPER * span));
  const upper: Point3 = [u[0] * Math.cos(lift), u[1] * Math.cos(lift), Math.sin(lift)];
  const shoulder: Point3 = [BASE.x, BASE.y, SHOULDER];
  const elbow = along(shoulder, [upper, UPPER]);
  const wrist1 = along(shoulder, [u, far], [[0, 0, 1], high]);
  const fore = unit([wrist1[0] - elbow[0], wrist1[1] - elbow[1], wrist1[2] - elbow[2]]);
  return { u, n, upper, fore, shoulder, elbow, wrist1 };
}

/* ————— round parts lying any way round ————— */

/** One turned step: from `a` to `b` along the axis, its radius at either end. */
type Turned = { a: number; b: number; r: number; to?: number; paint: Paint };

const STOPS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** the kit's light on a surface facing `m` */
const tone = (m: Point3) => {
  const lit = Math.round(Math.min(1, Math.max(0, (m[1] - m[0]) / 2 + 0.5)) * 100);
  const up = Math.round(Math.max(0, m[2]) ** 2 * 100);
  const wall = `color-mix(in oklab, var(--left) ${lit}%, var(--right))`;
  if (m[2] < -0.05) return `color-mix(in oklab, var(--seam) ${Math.round(m[2] * m[2] * 26)}%, ${wall})`;
  return `color-mix(in oklab, var(--top) ${up}%, ${wall})`;
};

type Solid = { set: (o: Point3, axis: Point3) => void };
const HALF = 14;
const point = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Something turned on a lathe, free to point anywhere: each step is a wall and the disc that ends it, far to near. */
function Lathe({ ref, steps: solid, lines }: { ref: React.Ref<Solid>; steps: Turned[]; lines: Turned[] }) {
  const id = React.useId();
  const outline = useOutline();
  const root = React.useRef<SVGGElement>(null);
  const steps = outline ? lines : solid;
  const paints = React.useMemo(() => [...new Set(steps.map((step) => step.paint))], [steps]);
  const widest = Math.max(...steps.map((step) => step.r));

  React.useImperativeHandle(ref, () => {
    let last = "";
    return {
      set(o, axis) {
        const key = [...o, ...axis].map((value) => value.toFixed(3)).join();
        if (!root.current || key === last) return;
        last = key;
        const toward = dot(axis, LOOK) > 0;
        const near: Point3 = toward ? axis : [-axis[0], -axis[1], -axis[2]];
        const p = unit(Math.abs(axis[2]) > 0.95 ? [1, 0, 0] : cross([0, 0, 1], axis));
        const q = cross(axis, p);
        const [U, V, A] = [flat(p), flat(q), flat(near)];
        const [c0x, c0y] = iso(o, VIEW);
        // where the wall turns out of sight
        const edge = Math.atan2(V[0] * A[1] - V[1] * A[0], U[0] * A[1] - U[1] * A[0]) + Math.PI / 2;
        const spot = (t: number): Flat => [U[0] * Math.cos(t) + V[0] * Math.sin(t), U[1] * Math.cos(t) + V[1] * Math.sin(t)];
        // the edge is where the rim runs along the axis
        const side = Math.abs(cut(spot(edge + Math.PI / 2), A)) > Math.abs(cut(spot(edge), A)) ? edge + Math.PI / 2 : edge;
        const mid = spot(side + Math.PI / 2);
        const from = mid[0] * A[0] + mid[1] * A[1] < 0 ? side : side + Math.PI;
        const walls = root.current.querySelectorAll<SVGPathElement>("[data-wall]");
        const discs = root.current.querySelectorAll<SVGPathElement>("[data-disc]");
        const arc = (r: number, s: number, start: number, sweep: number) => {
          const [ax, ay] = flat(axis);
          return Array.from({ length: HALF + 1 }, (_, i) => {
            const [x, y] = spot(start + (sweep * i) / HALF);
            return point(c0x + ax * s + x * r, c0y + ay * s + y * r);
          });
        };
        const end = tone(near);
        steps.forEach((_, i) => {
          const step = steps[toward ? i : steps.length - 1 - i]!;
          const [first, second] = toward ? [step.a, step.b] : [step.b, step.a];
          const [r0, r1] = toward ? [step.r, step.to ?? step.r] : [step.to ?? step.r, step.r];
          const wall = walls[i]!;
          const disc = discs[i]!;
          wall.setAttribute("d", `M${[...arc(r0, first, from, Math.PI), ...arc(r1, second, from + Math.PI, Math.PI)].join("L")}Z`);
          disc.setAttribute("d", `M${[...arc(r1, second, from, Math.PI), ...arc(r1, second, from + Math.PI, Math.PI)].join("L")}Z`);
          wall.setAttribute("fill", `url(#${id}${step.paint})`);
          wall.dataset.paint = disc.dataset.paint = step.paint;
          disc.style.fill = end;
        });
        const [one, two] = [spot(from), spot(from + Math.PI)];
        // across the axis only, or the tones would lean
        const size = Math.hypot(...A) || 1;
        const over: Flat = [-A[1] / size, A[0] / size];
        const reach = (one[0] * over[0] + one[1] * over[1]) * widest;
        const back = (two[0] * over[0] + two[1] * over[1]) * widest;
        const colours = STOPS.map((i) => {
          const t = from + (i / 8) * Math.PI;
          return tone([0, 1, 2].map((k) => p[k]! * Math.cos(t) + q[k]! * Math.sin(t)) as Point3);
        });
        root.current.querySelectorAll("linearGradient").forEach((line) => {
          line.setAttribute("x1", String(c0x + over[0] * reach));
          line.setAttribute("y1", String(c0y + over[1] * reach));
          line.setAttribute("x2", String(c0x + over[0] * back));
          line.setAttribute("y2", String(c0y + over[1] * back));
          [...line.children].forEach((stop, i) => ((stop as SVGStopElement).style.stopColor = colours[i]!));
        });
      },
    };
  }, [steps, id, widest]);

  return (
    <g ref={root}>
      {paints.map((paint) => (
        <linearGradient key={paint} id={`${id}${paint}`} data-paint={paint} gradientUnits="userSpaceOnUse">
          {STOPS.map((i) => (
            <stop key={i} offset={(1 - Math.cos((i / 8) * Math.PI)) / 2} />
          ))}
        </linearGradient>
      ))}
      {steps.map((_, i) => (
        <React.Fragment key={i}>
          <path data-wall="" />
          <path data-disc="" />
        </React.Fragment>
      ))}
    </g>
  );
}
const cut = (a: Flat, b: Flat) => a[0] * b[1] - a[1] * b[0];

/** A joint's housing: white cans on one axis with a dark gap between them, a grey lid at either end and the ring of colour under it. */
const can = (r: number, a: number, b: number, split?: number): Turned[] => {
  const lid: Turned[] = [
    { a: b - 0.09, b, r: r * 0.92, paint: "accent" },
    { a: b, b: b + 0.1, r: r * 0.83, paint: "grey" },
    { a: b + 0.1, b: b + 0.15, r: r * 0.83, to: r * 0.76, paint: "grey" },
    { a: b + 0.15, b: b + 0.151, r: r * 0.58, paint: "charcoal" },
    { a: b + 0.151, b: b + 0.152, r: r * 0.53, paint: "grey" },
  ];
  const roll: Turned[] = [
    { a: b - 0.24, b: b - 0.15, r, to: r * 0.985, paint: "white" },
    { a: b - 0.15, b: b - 0.09, r: r * 0.985, to: r * 0.93, paint: "white" },
  ];
  const flip = (steps: Turned[]) => steps.map((one): Turned => ({ ...one, a: a + b - one.b, b: a + b - one.a, r: one.to ?? one.r, to: one.r })).reverse();
  const bodies: Turned[] =
    split === undefined
      ? [{ a: a + 0.24, b: b - 0.24, r, paint: "white" }]
      : [
          { a: a + 0.24, b: split - 0.05, r, paint: "white" },
          { a: split - 0.05, b: split + 0.05, r: r * 0.95, paint: "charcoal" },
          { a: split + 0.05, b: b - 0.24, r, paint: "white" },
        ];
  return [...flip(lid), ...flip(roll), ...bodies, ...roll, ...lid];
};
/* in lines: the can, where it parts, and its lid */
const canLines = (r: number, a: number, b: number, split = b): Turned[] =>
  [
    { a, b: a, r: r * 0.74, paint: "grey" as Paint },
    { a, b: split, r, paint: "white" as Paint },
    { a: split, b, r, paint: "white" as Paint },
    { a: b, b, r: r * 0.74, paint: "grey" as Paint },
  ].filter((step) => step.b > step.a || step.r < r);

/** A link: a plain tube held in a collar at each joint. It starts where the collar meets the round of the can. */
const seat = (joint: number, collar: number) => Math.sqrt(joint ** 2 - collar ** 2) - 0.02;
const COLLAR = 0.34;
const tube = (a: number, b: number, r: number, collar: number): Turned[] => [
  { a, b: a + COLLAR, r: collar, paint: "white" },
  { a: a + COLLAR, b: a + COLLAR + 0.05, r: collar, to: collar - 0.05, paint: "white" },
  { a: a + COLLAR + 0.05, b: a + COLLAR + 0.17, r: r + 0.02, paint: "grey" },
  { a: a + COLLAR + 0.17, b: b - COLLAR - 0.17, r, paint: "white" },
  { a: b - COLLAR - 0.17, b: b - COLLAR - 0.05, r: r + 0.02, paint: "grey" },
  { a: b - COLLAR - 0.05, b: b - COLLAR, r: collar - 0.05, to: collar, paint: "white" },
  { a: b - COLLAR, b, r: collar, paint: "white" },
];
const tubeLines = (a: number, b: number, r: number, collar: number): Turned[] => [
  { a, b: a + COLLAR, r: collar, paint: "white" },
  { a: a + COLLAR, b: b - COLLAR, r, paint: "white" },
  { a: b - COLLAR, b, r: collar, paint: "white" },
];

const R = { shoulder: 1.02, elbow: 0.86, wrist: 0.64, upper: 0.6, fore: 0.48 };
const CANS = {
  shoulder: [R.shoulder, -0.98, 2.6, 0.72],
  elbow: [R.elbow, -0.66, 2.44, 0.72],
  wrist1: [R.wrist, -0.62, 0.68],
  wrist2: [R.wrist, -0.62, 0.68],
} as const;
const TUBES = {
  upper: [seat(R.shoulder, 0.7), UPPER - seat(R.elbow, 0.7), R.upper, 0.7],
  fore: [seat(R.elbow, 0.55), FORE - seat(R.wrist, 0.55), R.fore, 0.55],
} as const;
const STEPS = {
  shoulder: { steps: can(...CANS.shoulder), lines: canLines(...CANS.shoulder) },
  upper: { steps: tube(...TUBES.upper), lines: tubeLines(...TUBES.upper) },
  elbow: { steps: can(...CANS.elbow), lines: canLines(...CANS.elbow) },
  fore: { steps: tube(...TUBES.fore), lines: tubeLines(...TUBES.fore) },
  wrist1: { steps: can(...CANS.wrist1), lines: canLines(...CANS.wrist1) },
  wrist2: { steps: can(...CANS.wrist2), lines: canLines(...CANS.wrist2) },
};

/* ————— what is in front of what ————— */

/** The room a part takes: a cylinder, or a box when it has halves. */
type Room = { o: Point3; axis: Point3; a: number; b: number; r: number } | { o: Point3; half: Point3 };
const spanOf = (room: Room, way: Point3): Flat => {
  const c = dot(room.o, way);
  if ("half" in room) {
    const by = Math.abs(way[0]) * room.half[0] + Math.abs(way[1]) * room.half[1] + Math.abs(way[2]) * room.half[2];
    return [c - by, c + by];
  }
  const k = dot(room.axis, way);
  const by = room.r * Math.sqrt(Math.max(0, 1 - k * k));
  return [c + Math.min(room.a * k, room.b * k) - by, c + Math.max(room.a * k, room.b * k) + by];
};

const SCREEN: Point3[] = [0, 30, 60, 90, 120, 150].map((angle) => {
  const [right, up]: Point3[] = [unit([1, -1, 0]), unit([-0.3536, -0.3536, 0.866])];
  const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  return along([0, 0, 0], [right!, c], [up!, s]);
});

/** Far to near. Two parts that cover each other on screen are told apart by the plane that parts them best. */
function sortRooms(rooms: Room[], ways: Point3[]) {
  const seen = rooms.map((room) => SCREEN.map((way) => spanOf(room, way)));
  const spans = rooms.map((room) => ways.map((way) => spanOf(room, way)));
  const facing = ways.map((way) => dot(way, LOOK));
  const under: Set<number>[] = rooms.map(() => new Set());
  for (let i = 0; i < rooms.length; i++)
    for (let j = i + 1; j < rooms.length; j++) {
      if (SCREEN.some((_, k) => seen[i]![k]![0] > seen[j]![k]![1] || seen[j]![k]![0] > seen[i]![k]![1])) continue;
      let best = -Infinity;
      let over = 0;
      ways.forEach((_, k) => {
        if (Math.abs(facing[k]!) < 0.02) return;
        const [a, b] = [spans[i]![k]!, spans[j]![k]!];
        for (const [gap, sign] of [[a[0] - b[1], 1], [b[0] - a[1], -1]] as const)
          if (gap > best) [best, over] = [gap, sign * facing[k]!];
      });
      if (over > 0) under[i]!.add(j);
      else under[j]!.add(i);
    }
  const left = new Set(rooms.keys());
  const order: number[] = [];
  while (left.size) {
    const free = [...left].filter((i) => ![...under[i]!].some((j) => left.has(j)));
    const next = free[0] ?? [...left].sort((i, j) => dot(rooms[i]!.o, LOOK) - dot(rooms[j]!.o, LOOK))[0]!;
    order.push(next);
    left.delete(next);
  }
  return order;
}

/* ————— the job ————— */

const CYCLE = 2.05;
const START = 0.3;
/* it lifts clear before the new stack comes */
const CLEAR = 0.75;
/* within one round, in seconds */
const AT = { down: 0.44, shut: 0.82, lift: 0.98, swing: 1.1, set: 1.46, open: 1.86, rise: 2 };
/** a servo's curve: no jolt at either end */
const servo = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const polar = (x: number, y: number) => [Math.atan2(y - BASE.y, x - BASE.x), Math.hypot(x - BASE.x, y - BASE.y)] as const;

function plan(count: number) {
  const width = count * BOX.w + (count - 1) * GAP;
  const spots = Array.from({ length: count }, (_, i) => (PLATE.w - width) / 2 + BOX.w / 2 + i * (BOX.w + GAP));
  const swings: { at: number; long: number; turn: number; out: number }[] = [];
  const lifts: { at: number; long: number; by: number }[] = [];
  const start = polar(HOME.x, HOME.y);
  let now = { turn: start[0], out: start[1], z: P + count * BOX.h + 1.1 };
  const swing = (at: number, long: number, x: number, y: number) => {
    const [turn, out] = polar(x, y);
    swings.push({ at, long, turn: turn - now.turn, out: out - now.out });
    now = { ...now, turn, out };
  };
  const lift = (at: number, long: number, z: number) => {
    lifts.push({ at, long, by: z - now.z });
    now = { ...now, z };
  };
  spots.forEach((x, i) => {
    const t = START + i * CYCLE;
    const top = P + (count - i) * BOX.h + 0.06;
    swing(t, 0.62, STACK.x, STACK.y);
    lift(t + AT.down, 0.36, top);
    lift(t + AT.lift, 0.36, Math.max(top + 0.75, P + BOX.h * 2 + 0.9));
    swing(t + AT.swing, 0.68, x, ROW);
    lift(t + AT.set, 0.38, P + BOX.h + 0.06);
    lift(t + AT.rise, 0.4, P + (count - i - 1) * BOX.h + (i === count - 1 ? 2.1 : 1.1));
  });
  const done = START + count * CYCLE;
  if (count) swing(done + 0.1, 0.8, HOME.x, HOME.y);
  const duration = done + 3.4;
  const ready = P + count * BOX.h + 1.1;
  // back to where the loop opens
  lift(duration - CLEAR, CLEAR - 0.05, ready);
  return { spots, swings, lifts, start, ready, done, duration };
}

const NUDGE: Feel = [260, 13];
const LEAN: Feel = [70, 14];
const NAMES = ["base", "shoulder", "upper", "elbow", "fore", "wrist1", "wrist2", "back", "front", "hand", "box0", "neck0", "box1", "neck1", "box2", "neck2"] as const;
type Name = (typeof NAMES)[number];

const WORDS = ["Plan", "Build", "Ship"];

export function RobotArm({ words = WORDS, brand = "Acme", task = "Launch day", accent = "#2f6fde", playing = true, outline = false, ...rest }: RobotArmProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<SVGGElement>(null);
  const nodes = React.useRef<Partial<Record<Name, SVGGElement | null>>>({});
  const solids = React.useRef<Partial<Record<Name, Solid | null>>>({});
  const marks = React.useRef<(SVGGElement | null)[]>([]);
  const shades = React.useRef<(SVGGElement | null)[]>([]);
  const under = React.useRef<SVGGElement>(null);
  const button = React.useRef<SVGGElement>(null);
  const shown = React.useRef("");
  const parts = useParts();

  const list = words.map((word) => word.trim()).filter(Boolean).slice(0, 3);
  const count = list.length;
  const job = React.useMemo(() => plan(count), [count]);
  const { duration, done } = job;
  const node = (name: Name) => (el: SVGGElement | null) => void (nodes.current[name] = el);
  const solid = (name: Name) => (el: Solid | null) => void (solids.current[name] = el);

  const jump = useTimeline({
    frame,
    duration,
    still: done + 1.1,
    playing,
    parts,
    draw: (now) => {
      let [turn, out] = job.start;
      let z = job.ready;
      for (const move of job.swings) {
        const part = during(now, move.at, move.long, servo);
        turn += move.turn * part;
        out += move.out * part;
      }
      for (const move of job.lifts) z += move.by * during(now, move.at, move.long, servo);
      // it only leans while its hand is free of the work
            const free = now >= done ? during(now, done + 0.1, 0.6) - during(now, duration - CLEAR, 0.4) : 0;
      const by = free;
      const [px, py] = [parts.at("lean-x") * by, parts.at("lean-y") * by];
      const tip: Point3 = [
        BASE.x + Math.cos(turn) * out + px * 0.75 + py * 0.35,
        BASE.y + Math.sin(turn) * out - px * 0.75 + py * 0.35,
        z - py * 0.55,
      ];

      const arm = solve(tip);
      const { u, n, shoulder } = arm;
      const elbow = arm.elbow;
      const upper = along(shoulder, [n, SIDE.upper]);
      const wrist2 = along(arm.wrist1, [n, SIDE.tool]);
      const set = (name: Name, o: Point3, axis: Point3) => solids.current[name]?.set(o, axis);
      set("shoulder", shoulder, n);
      set("upper", upper, arm.upper);
      set("elbow", elbow, n);
      set("fore", elbow, arm.fore);
      set("wrist1", arm.wrist1, n);
      set("wrist2", wrist2, u);

      // the name, on both sides of the arm; each shows when its side does
      marks.current.forEach((mark, i) => {
        if (!mark) return;
        const way: Point3 = i ? [-n[0], -n[1], 0] : n;
        const seen = dot(way, LOOK);
        mark.style.display = seen > 0.12 ? "" : "none";
        // up the arm on one side and down it on the other, so it reads left to right on both
        const run: Point3 = i ? [-arm.upper[0], -arm.upper[1], -arm.upper[2]] : arm.upper;
        const down = cross(way, run);
        const [cx, cy] = iso(along(upper, [arm.upper, UPPER / 2 + 0.07], [way, R.upper]), VIEW);
        mark.setAttribute("transform", `matrix(${[...flat(run), ...flat(down), cx, cy].map((value) => value.toFixed(3)).join(" ")})`);
      });

      // the hand
      let grip = 0;
      for (let i = 0; i < count; i++) {
        const t = START + i * CYCLE;
        grip += during(now, t + AT.shut, 0.13, ease.out) - during(now, t + AT.open, 0.13, ease.out);
      }
      place(under.current, VIEW, [tip[0] + 0.25, tip[1] + 0.1, P]);
      if (under.current) under.current.style.opacity = String(mix(0.75, 0.2, Math.min(1, (tip[2] - P) / 6)));
      const jaw = mix(0.3, 0, grip);
      place(nodes.current.hand, VIEW, tip);
      place(nodes.current.back, VIEW, [tip[0], tip[1] - jaw, tip[2]]);
      place(nodes.current.front, VIEW, [tip[0], tip[1] + jaw, tip[2]]);

      const rooms: Record<string, Room> = {
        base: { o: [BASE.x, BASE.y, 0], axis: [0, 0, 1], a: P, b: SHOULDER - 0.9, r: 1.3 },
        shoulder: { o: shoulder, axis: n, a: -1.1, b: 2.7, r: R.shoulder },
        upper: { o: upper, axis: arm.upper, a: 0.98, b: UPPER - 0.82, r: 0.7 },
        elbow: { o: elbow, axis: n, a: -0.8, b: 2.6, r: R.elbow },
        fore: { o: elbow, axis: arm.fore, a: 0.84, b: FORE - 0.62, r: 0.54 },
        wrist1: { o: arm.wrist1, axis: n, a: -0.78, b: 0.72, r: R.wrist },
        wrist2: { o: wrist2, axis: u, a: -0.78, b: 0.72, r: R.wrist },
        hand: { o: [tip[0], tip[1], tip[2] + 2.2], half: [0.62, 0.7, 1.35] },
        back: { o: [tip[0], tip[1] - 0.42 - jaw, tip[2] + 0.42], half: [0.3, 0.16, 0.42] },
        front: { o: [tip[0], tip[1] + 0.42 + jaw, tip[2] + 0.42], half: [0.3, 0.16, 0.42] },
      };

      // the blocks: stacked, in the hand, or set down
      const fresh = during(now, 0, 0.36, ease.out);
      const gone = during(now, duration - 0.5, 0.42);
      for (let i = 0; i < 3; i++) {
        const [body, neck, shade] = [nodes.current[`box${i}` as Name], nodes.current[`neck${i}` as Name], shades.current[i]];
        if (!body || !neck || i >= count) continue;
        const t = START + i * CYCLE;
        let [x, y, bottom] = [STACK.x, STACK.y, P + (count - 1 - i) * BOX.h];
        if (now >= t + AT.shut + 0.1) {
          if (now < t + AT.open) [x, y, bottom] = [tip[0], tip[1], tip[2] - 0.06 - BOX.h];
          else [x, y, bottom] = [job.spots[i]!, ROW, P];
        }
        const held = now >= t + AT.shut && now < t + AT.open + 0.13;
        if (!held) y -= parts.at(`box${i}`) * 0.22;
        const strength = now < t + AT.shut ? fresh : 1 - gone;
        for (const el of [body, neck]) {
          place(el, VIEW, [x, y, bottom]);
          fade(el, strength, outline);
        }
        // inside the block above it, and it would show through while the stack fades in
        if (i > 0 && now < 0.36) neck.style.opacity = "0";
        const high = bottom - P;
        place(shade, VIEW, [x + high * 0.1, y + high * 0.04, P]);
        if (shade) shade.style.opacity = String(strength * Math.max(0.25, 1 - high * 0.3));
        rooms[`box${i}`] = { o: [x, y, bottom + BOX.h / 2], half: [BOX.w / 2, BOX.d / 2, BOX.h / 2] };
        rooms[`neck${i}`] = { o: [x, y, bottom + BOX.h + NECK.h / 2], half: [NECK.w / 2, NECK.d / 2, NECK.h / 2] };
      }

      const names = NAMES.filter((name) => rooms[name]);
      const order = sortRooms(names.map((name) => rooms[name]!), [[1, 0, 0], [0, 1, 0], [0, 0, 1], u, n, arm.upper, arm.fore]).map((i) => names[i]!);
      const key = order.join();
      if (key !== shown.current && stage.current) {
        shown.current = key;
        order.forEach((name) => nodes.current[name] && stage.current!.append(nodes.current[name]!));
      }

      place(button.current, VIEW, [0, 0, -0.14 * parts.at("start")]);
    },
  });
  const again = () => jump(duration - CLEAR);

  const follow = (event: React.PointerEvent<SVGGElement>) => {
    const box = frame.current?.getBoundingClientRect();
    if (!box?.width) return;
    parts.to("lean-x", ((event.clientX - box.left) / box.width) * 2 - 1, LEAN);
    parts.to("lean-y", ((event.clientY - box.top) / box.height) * 2 - 1, LEAN);
  };
  const rest0 = () => {
    parts.to("lean-x", 0, LEAN);
    parts.to("lean-y", 0, LEAN);
  };

  const spoken = [...list, brand, task].filter(Boolean).join(", ");
  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A robot arm setting blocks in a row: ${spoken}`}>
      <g onPointerMove={follow} onPointerLeave={rest0}>
        <rect width={640} height={480} fill="transparent" pointerEvents="all" />
        <Shadow x={0} y={0} w={PLATE.w} d={PLATE.d} r={0.5} />
        <Plate task={task} spots={job.spots} />
        {list.map((_, i) => (
          <g key={i} ref={(el) => void (shades.current[i] = el)}>
            <Cast x={-BOX.w / 2 - 0.05} y={-BOX.d / 2 + 0.1} w={BOX.w + 0.35} d={BOX.d + 0.1} z={0} />
          </g>
        ))}
        <g ref={under}>
          <Cast x={-0.6} y={-0.75} w={1.3} d={1.5} r={0.5} z={0} />
        </g>
        <g ref={button} {...parts.press("start", again)}>
          <Cylinder x={12.3} y={5.05} radius={0.42} z={P + 0.12} h={0.26} bevel={0.1} paint="white" />
        </g>

        <g ref={stage} onClick={again} style={{ cursor: "pointer" }}>
          <g ref={node("base")}>
            <Foot />
          </g>
          {(["shoulder", "upper", "elbow", "fore", "wrist1", "wrist2"] as const).map((name) => (
            <g key={name} ref={node(name)}>
              <Lathe ref={solid(name)} {...STEPS[name]} />
              {name === "upper"
                ? [0, 1].map((i) => (
                    <g key={i} ref={(el) => void (marks.current[i] = el)} data-paint="white">
                      <Words x={-1.25} width={2.5} size={0.8} weight={740} stretch={110} align="middle">
                        {brand}
                      </Words>
                    </g>
                  ))
                : null}
            </g>
          ))}
          <g ref={node("back")}>
            <Finger way={-1} />
          </g>
          <g ref={node("front")}>
            <Finger way={1} />
          </g>
          <g ref={node("hand")}>
            <Hand />
          </g>
          {list.flatMap((word, i) => [
            <g key={`box${i}`} ref={node(`box${i}` as Name)} onPointerEnter={() => parts.kick(`box${i}`, 9, NUDGE)}>
              <Block x={-BOX.w / 2} y={-BOX.d / 2} w={BOX.w} d={BOX.d} r={0.12} h={BOX.h} bevel={0.08} paint="beige" />
              <OnFace face="left" at={[-BOX.w / 2, BOX.d / 2, BOX.h]} data-paint="beige">
                <Words x={0.42} y={BOX.h / 2 + 0.02} width={BOX.w - 0.84} size={0.92} weight={720} stretch={106} align="middle">
                  {word}
                </Words>
              </OnFace>
            </g>,
            <g key={`neck${i}`} ref={node(`neck${i}` as Name)}>
              <Block x={-NECK.w / 2} y={-NECK.d / 2} w={NECK.w} d={NECK.d} r={0.08} z={BOX.h} h={NECK.h} bevel={0.06} paint="beige" seat />
            </g>,
          ])}
        </g>
      </g>
    </Figure>
  );
}

/** The bench plate: anodised, with a bay for the stack and a groove the row stands in. */
const Plate = React.memo(function Plate({ task, spots }: { task: string; spots: number[] }) {
  const outline = useOutline();
  return (
    <>
      <Block x={0} y={0} w={PLATE.w} d={PLATE.d} r={0.45} h={P} bevel={0.1} paint="charcoal" />
      <OnFace face="top" at={[0, 0, P]} data-paint="charcoal">
        {[[0.55, 0.55], [PLATE.w - 0.55, 0.55], [0.55, PLATE.d - 0.55], [PLATE.w - 0.55, PLATE.d - 0.55]].map(([x, y], i) => (
          <Screw key={i} x={x!} y={y!} r={0.17} turn={20 + i * 37} />
        ))}
      </OnFace>
      <OnFace face="left" at={[0, PLATE.d, P]} data-paint="charcoal">
        <Words x={0.95} y={P / 2} width={8} size={0.62} weight={620} stretch={106}>
          {task}
        </Words>
      </OnFace>
      {/* the sockets, for the lead and the network */}
      <OnFace face="right" at={[PLATE.w, PLATE.d, P]} data-paint="charcoal">
        <Recess face="right" x={PLATE.d - 2.3} y={0.31} w={0.62} h={0.48} r={0.08} depth={0.12} paint="charcoal" floor="black" />
        <Recess face="right" x={PLATE.d - 3.3} y={0.31} w={0.62} h={0.48} r={0.08} depth={0.12} paint="charcoal" floor="black" />
        <circle cx={PLATE.d - 3.75} cy={0.55} r={0.08} fill="var(--accent)" data-shade="" />
      </OnFace>
      {/* the pegs a block is set down on */}
      {[[STACK.x, STACK.y], ...spots.map((x) => [x, ROW])].map(([x, y], i) => (
        <React.Fragment key={i}>
          <Block x={x! - 0.95} y={y! - 0.42} w={1.9} d={0.84} r={0.16} z={P} h={outline ? 0 : 0.05} bevel={0} paint="steel" />
          <OnFace face="top" at={[x!, y!, outline ? P : P + 0.05]}>
            <Screw x={-0.7} y={0} r={0.1} turn={30 + i * 40} />
            <Screw x={0.7} y={0} r={0.1} turn={75 + i * 25} />
          </OnFace>
          <Block x={x! - 0.42} y={y! - 0.2} w={0.84} d={0.4} r={0.08} z={outline ? P : P + 0.05} h={0.3} bevel={0.05} paint="steel" />
        </React.Fragment>
      ))}
      <Cylinder x={12.3} y={5.05} radius={0.6} z={P} h={0.14} bevel={0} paint="steel" />
    </>
  );
});

const Foot = React.memo(function Foot() {
  return (
    <>
      <Cast x={BASE.x - 1.5} y={BASE.y - 1.4} w={3.3} d={3.1} r={1.5} z={P} />
      <Cylinder x={BASE.x} y={BASE.y} radius={1.5} z={P} h={0.2} bevel={0} paint="grey" seat />
      <Cylinder x={BASE.x} y={BASE.y} radius={1.14} z={P + 0.2} h={SHOULDER - P - 0.5} bevel={0} />
      <Seam x={BASE.x - 1.14} y={BASE.y - 1.14} w={2.28} d={2.28} r={1.14} z={P + 1} />
    </>
  );
});

/** The last wrist joint and the gripper under it; 0 0 0 is between the fingertips. */
const Hand = React.memo(function Hand() {
  const outline = useOutline();
  return (
    <>
      <Block x={-0.42} y={-0.78} w={0.84} d={1.56} r={0.14} z={0.88} h={0.96} bevel={0.08} paint="charcoal" />
      <g data-shade="">
        <Seam x={-0.42} y={-0.78} w={0.84} d={1.56} r={0.14} z={1.12} paint="charcoal" />
        <OnFace face="right" at={[0.42, 0.78, 1.84]} data-paint="charcoal">
          <Screw x={0.24} y={0.36} r={0.09} turn={18} />
          <Screw x={1.32} y={0.36} r={0.09} turn={62} />
        </OnFace>
      </g>
      <Cylinder x={0} y={0} radius={0.52} z={1.84} h={0.18} bevel={0} paint="steel" />
      <Cylinder x={0} y={0} radius={R.wrist} z={2.02} h={1.44} bevel={0.1} />
      {outline ? null : <Cylinder x={0} y={0} radius={R.wrist * 0.92} z={3.4} h={0.1} bevel={0} paint="accent" />}
      <Cylinder x={0} y={0} radius={R.wrist * (outline ? 0.74 : 0.83)} z={outline ? 3.46 : 3.5} h={outline ? 0 : 0.14} bevel={0.05} paint="grey" />
      <OnFace face="top" at={[0, 0, 3.64]} data-paint="grey" data-shade="">
        <circle r={R.wrist * 0.55} fill="none" stroke="var(--seam)" strokeWidth={0.04} opacity={0.8} />
      </OnFace>
    </>
  );
});

/** A finger on its slide, with a rubber pad on the side that holds. `way` is which side it stands on. */
const Finger = React.memo(function Finger({ way }: { way: 1 | -1 }) {
  const y = way * 0.42;
  const pad = <Block x={-0.24} y={way < 0 ? y + 0.1 : y - 0.16} w={0.48} d={0.06} r={0.02} z={0.03} h={0.4} bevel={0} paint="rubber" />;
  return (
    <>
      {way > 0 ? <g data-shade="">{pad}</g> : null}
      <Block x={-0.27} y={y - 0.1} w={0.54} d={0.2} r={0.05} z={0} h={0.7} bevel={0} paint="steel" />
      {way < 0 ? <g data-shade="">{pad}</g> : null}
      <Block x={-0.34} y={y - 0.18} w={0.68} d={0.36} r={0.06} z={0.62} h={0.26} bevel={0} paint="grey" />
    </>
  );
});
