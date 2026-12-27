"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  Lamp,
  mix,
  OnFace,
  type Parts,
  place,
  Recess,
  Seam,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { cameraOf, extrude, iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";
import { asksForStillness } from "@/components/anatomy/react/live";

export type TheTurntableProps = FigureBaseProps & {
  /** printed on the record's label and across its sleeve */
  title?: string;
  artist?: string;
  /** printed on the front of the deck */
  brand?: string;
};

/* a direct drive deck of the Technics SL-1200 kind: 450 x 360 mm, a 330 mm
   platter, a 230 mm arm, a 12 inch record. One unit is 40 mm */
const W = 11.4;
const D = 9.1;
const BASE = { x: 0, y: 0, w: W, d: D, r: 0.5 };
const SPLIT = 0.95;
const DECK = 2.3;
const HUB = { x: 4.75, y: 4.35 };
const PLATTER = 4.15;
const DISC = 3.76;
const LABEL = 1.25;
const RIM = DECK + 0.62;
const VINYL = RIM + 0.11;

const SLEEVE = { x: -1.2, y: -0.62, w: 7.88, d: 0.12, h: 7.88 };
const PULL = 0.42;

const VIEW = viewOf([...cornersOf(0, 0, 0, W, D, DECK), ...cornersOf(SLEEVE.x, SLEEVE.y, 0, SLEEVE.w, SLEEVE.d, SLEEVE.h + PULL * 0.6)], 22);
/** screen length of one unit seen square on, for round bars drawn as strokes */
const UNIT = cameraOf(VIEW).k;

/* ————— the arm: `s` runs from the pivot to the needle, `n` toward the spindle ————— */

const PIVOT = { x: 9.75, y: 2.4 };
const REACH = 5.75;
const SPAN = Math.hypot(PIVOT.x - HUB.x, PIVOT.y - HUB.y);
const ARM = VINYL + 0.5;
const LIFT = 0.55;
const BAR = 0.19;
const HOME = 0;
const POST = { s: 2.75, x: PIVOT.x + 0.37, y: PIVOT.y + 2.75 };

/** how far the arm has swung in when the needle is `radius` from the spindle */
const swingTo = (radius: number) =>
  Math.atan2(PIVOT.x - HUB.x, HUB.y - PIVOT.y) - Math.acos((SPAN ** 2 + REACH ** 2 - radius ** 2) / (2 * SPAN * REACH));

/* the shell is turned in to lie along the groove */
const OFFSET = (22 * Math.PI) / 180;
const shell = (a: number, b: number): Plane => [
  REACH + a * Math.cos(OFFSET) - b * Math.sin(OFFSET),
  a * Math.sin(OFFSET) + b * Math.cos(OFFSET),
];
const bezier = (a: Plane, b: Plane, c: Plane, d: Plane, steps: number): Plane[] =>
  Array.from({ length: steps }, (_, i) => {
    const t = (i + 1) / steps;
    const at = (k: 0 | 1) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k];
    return [at(0), at(1)];
  });
const NECK = shell(-1.02, 0);
const TUBE: Plane[] = [
  [0.3, 0],
  [1.5, 0],
  ...bezier([1.5, 0], [2.2, 0], [2.4, -0.4], [3.2, -0.46], 9),
  ...bezier([3.2, -0.46], [3.9, -0.52], [NECK[0] - 0.5, NECK[1] - 0.2], NECK, 9),
];
const SHELL: Plane[] = [shell(-0.98, -0.12), shell(-0.68, -0.25), shell(0.2, -0.25), shell(0.32, -0.16), shell(0.32, 0.16), shell(0.2, 0.25), shell(-0.68, 0.25), shell(-0.98, 0.12)];
const CARTRIDGE: Plane[] = [shell(-0.42, -0.19), shell(0.18, -0.19), shell(0.18, 0.19), shell(-0.42, 0.19)];

const hullOf = (points: Flat[]) => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Flat[]) => {
    const out: Flat[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = [out.at(-2)!, out.at(-1)!];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
};

type Pose = { swing: number; lift: number };

/** Every path of the arm for one pose. They are all short, so writing them each frame is cheap. */
function armPaths({ swing, lift }: Pose) {
  const [sin, cos] = [Math.sin(swing), Math.cos(swing)];
  const plan = ([s, n]: Plane): Plane => [PIVOT.x - s * sin - n * cos, PIVOT.y + s * cos - n * sin];
  const height = (s: number) => ARM + (lift * LIFT * s) / REACH;
  const at = (p: Plane, dz = 0) => iso([...plan(p), height(p[0]) + dz] as Point3, VIEW);
  const run = (points: Plane[], dz = 0) => pathOf(points.map((p) => at(p, dz)));
  const flat = (points: Plane[], dz: number) => pathOf(points.map((p) => at(p, dz)), true);
  // light comes from the left, so a shadow slides right as the part above it rises
  const under = (points: Plane[], z: number, closed = false) =>
    pathOf(
      points.map((p) => {
        const [x, y] = plan(p);
        return iso([x + (height(p[0]) - z) * 0.42, y + (height(p[0]) - z) * 0.1, z], VIEW);
      }),
      closed,
    );
  const walls = (points: Plane[], low: number, high: number) => {
    const sides = { left: "", right: "" };
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length]!;
      const [[ax, ay], [bx, by]] = [plan(a), plan(b)];
      const [nx, ny] = [by - ay, ax - bx];
      if (nx + ny <= 0) return;
      sides[ny > nx ? "left" : "right"] += pathOf([at(a, low), at(b, low), at(b, high), at(a, high)], true);
    });
    return sides;
  };
  const drum = (from: number, to: number, r: number) => {
    const ring = (s: number) =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        return at([s, Math.cos(angle) * r], Math.sin(angle) * r);
      });
    return { body: pathOf(hullOf([...ring(from), ...ring(to)]), true), cap: pathOf(ring(to), true) };
  };
  const weight = drum(-1.78, -1.02, 0.47);
  const dial = drum(-1.02, -0.82, 0.4);
  const top = walls(SHELL, -0.02, 0.05);
  const body = walls(CARTRIDGE, -0.36, -0.02);
  const tube = run(TUBE);
  const needle = shell(0, 0);
  return {
    weight: weight.body,
    weightCap: weight.cap,
    dial: dial.body,
    dialCap: dial.cap,
    stub: run([[-0.82, 0], [-0.3, 0]]),
    stubLit: run([[-0.82, 0], [-0.3, 0]], 0.04),
    tubeEdge: tube,
    tube,
    tubeLit: run(TUBE, 0.045),
    collar: run([shell(-1.16, 0), shell(-0.92, 0)]),
    needle: pathOf([at(shell(-0.16, 0), -0.36), at(needle, -0.5)]),
    bodyLeft: body.left,
    bodyRight: body.right,
    shellLeft: top.left,
    shellRight: top.right,
    shell: flat(SHELL, 0.05),
    slots: run([shell(-0.36, -0.11), shell(0.06, -0.11)], 0.05) + run([shell(-0.36, 0.11), shell(0.06, 0.11)], 0.05),
    finger: run([shell(0.12, -0.24), shell(0.14, -0.5), shell(0.24, -0.66)], 0.03) ,
    shadeDeck: under([[-1.7, 0], ...TUBE], DECK),
    shadeDisc: under(TUBE, VINYL),
    shadeShell: under(SHELL, VINYL, true),
    shadeWeight: under([[-1.78, -0.42], [-0.85, -0.42], [-0.85, 0.42], [-1.78, 0.42]], DECK, true),
    hit: run([[-1.7, 0], ...TUBE, shell(0.3, 0)]),
  };
}
type Bit = keyof ReturnType<typeof armPaths>;

/* ————— the loop: the needle comes up, the arm goes home, the platter stops, and it all starts again ————— */

const LOOP = 9;
const STOP = 1.5;
const RUN_DOWN = 1.4;
const START = 3.65;
const RUN_UP = 0.7;
const DROP = 5.15;
const CUE = DROP - 0.7;
const DOWN = 5.85;
// 33 1/3 turns a minute, in degrees a second. The times above make the loop four whole
// turns with the label upright while it rests, and upright again two turns after the start
const RATE = 200;
const STILL = START + RUN_UP / 2 + 3.6;

const powerAt = (now: number) => {
  if (now < STOP) return 1;
  if (now < START) return Math.max(0, 1 - (now - STOP) / RUN_DOWN);
  return Math.min(1, (now - START) / RUN_UP);
};
const turnAt = (now: number) => {
  if (now < STOP) return -RATE * (RUN_DOWN / 2 + STOP - now);
  if (now < START) return (-RATE * RUN_DOWN * powerAt(now) ** 2) / 2;
  const up = Math.min(now - START, RUN_UP);
  return RATE * (up ** 2 / RUN_UP / 2 + Math.max(0, now - START - RUN_UP));
};

const LEAD_IN = 3.52;
/** the needle creeps in while it plays, through the end of the loop and into the next */
const grooveAt = (now: number) => LEAD_IN - 0.024 * Math.max(0, (now < STOP ? now + LOOP : now) - DOWN);
const poseAt = (now: number): Pose => ({
  swing: mix(HOME, swingTo(grooveAt(now)), now < START ? 1 - during(now, 0.3, 0.95) : during(now, 4.15, 1)),
  lift:
    now < START
      ? during(now, 0.02, 0.36, ease.out) - during(now, 1.18, 0.3)
      : during(now, 3.95, 0.3, ease.out) - during(now, DROP, DOWN - DROP),
});

/* ————— the record ————— */

const GROOVES = Array.from({ length: 34 }, (_, i) => 1.66 + (i * (3.62 - 1.66)) / 33);
const GAPS = [3.64, 3.02, 2.6, 2.12, 1.6];
const wedge = (axis: number, half: number) => {
  const point = (angle: number) => `${(Math.cos(angle) * 4).toFixed(3)} ${(Math.sin(angle) * 4).toFixed(3)}`;
  return [axis, axis + Math.PI].map((a) => `M0 0L${point(a - half)}A4 4 0 0 1 ${point(a + half)}Z`).join("");
};
const SHEEN = Array.from({ length: 11 }, (_, i) => wedge(0.38, 0.05 + i * 0.045));
const COUNTER = Array.from({ length: 6 }, (_, i) => wedge(1.95, 0.03 + i * 0.045));

/* dots round the platter: one dash each, so turning it is one attribute */
const DOTS = 120;
const PITCH = (Math.PI * 2 * PLATTER) / DOTS;
const FACING = (() => {
  const [from, to] = [-42, 132].map((angle) => (angle * Math.PI) / 180) as [number, number];
  return `M${Math.cos(from) * PLATTER} ${Math.sin(from) * PLATTER}A${PLATTER} ${PLATTER} 0 0 1 ${Math.cos(to) * PLATTER} ${Math.sin(to) * PLATTER}`;
})();

/** a round bar in the outline, with its ends closed */
function Bar({ width, ref, core }: { width: number; ref: React.Ref<SVGPathElement>; core: React.Ref<SVGPathElement> }) {
  return (
    <g>
      <path ref={ref} data-tube="edge" fill="none" style={{ strokeWidth: width, strokeLinecap: "round" }} />
      <path ref={core} data-tube="core" fill="none" style={{ strokeWidth: width - 2.2, strokeLinecap: "round" }} />
    </g>
  );
}

/* a sheet this thin is one edge in the outline, not two */
const THIN = 0.001;

/* ————— a key in the deck ————— */

function Key({ x, y, w, d, name, act, parts, cap, children }: {
  x: number;
  y: number;
  w: number;
  d: number;
  name: string;
  act: () => void;
  parts: Parts;
  cap: (el: SVGGElement | null) => void;
  children?: React.ReactNode;
}) {
  const id = React.useId();
  // in the outline the well is the foot of the key, so the two never run side by side
  const room = useOutline() ? 0 : 0.05;
  const well = ringOf({ x: x - room, y: y - room, w: w + room * 2, d: d + room * 2, r: 0.09 + room * 0.8 });
  return (
    <g>
      <path d={extrude(well, DECK, 0, VIEW).top} fill="#1b1b1d" />
      <clipPath id={id}>
        <path d={extrude(well, DECK, 1, VIEW).fill} />
      </clipPath>
      <g clipPath={`url(#${id})`} {...parts.press(name, act)}>
        <path d={extrude(well, DECK, 0.2, VIEW).fill} fill="transparent" />
        <g ref={cap}>
          <Block x={x} y={y} w={w} d={d} r={0.09} z={DECK - 0.1} h={0.3} bevel={0} paint="steel" />
          <OnFace face="top" at={[x, y, DECK + 0.2]} data-paint="steel">
            {children}
          </OnFace>
        </g>
      </g>
    </g>
  );
}

/** breaks a title where its two lines come out most even: a label is wider than one line of it */
function inTwo(title: string) {
  const words = title.split(/\s+/);
  if (words.length < 2) return [title];
  const breaks = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const longest = (pair: string[]) => Math.max(...pair.map((line) => line.length));
  return breaks.reduce((best, pair) => (longest(pair) < longest(best) ? pair : best));
}

export function TheTurntable({
  title = "Slow Mornings",
  artist = "Juno Hale",
  brand = "Alder Audio",
  accent = "#d9582b",
  playing = true,
  outline = false,
  ...rest
}: TheTurntableProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const bits = React.useRef<Partial<Record<Bit, SVGPathElement | null>>>({});
  const cores = React.useRef<Partial<Record<Bit, SVGPathElement | null>>>({});
  const leverCore = React.useRef<SVGPathElement>(null);
  const disc = React.useRef<SVGGElement>(null);
  const dots = React.useRef<SVGGElement>(null);
  const smear = React.useRef<SVGPathElement>(null);
  const sleeve = React.useRef<SVGGElement>(null);
  const caps = React.useRef<Record<string, SVGGElement | null>>({});
  const fader = React.useRef<SVGGElement>(null);
  const lever = React.useRef<SVGPathElement>(null);
  const leverTip = React.useRef<SVGPathElement>(null);
  const lamps = React.useRef<Record<string, SVGGElement | null>>({});
  const parts = useParts();
  const id = React.useId();
  // what the hand has done to the platter: how fast it may go, and how far that has put it from the loop
  const hand = React.useRef({ last: STILL, off: false, fast: false, power: 1, drift: 0, from: null as (Pose & { at: number }) | null });

  const pose = (now: number): Pose => {
    const loop = poseAt(now);
    const { from } = hand.current;
    if (!from || now < from.at || now > from.at + 0.7) return loop;
    return {
      swing: mix(from.swing, loop.swing, during(now, from.at + 0.1, 0.55)),
      lift: mix(from.lift, loop.lift, during(now, from.at, 0.26, ease.out)),
    };
  };

  const jump = useTimeline({
    frame,
    duration: LOOP,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      const one = hand.current;
      const passed = now < one.last - LOOP / 2 ? now + LOOP - one.last : now - one.last;
      const dt = Math.min(0.1, Math.max(0, passed));
      const full = one.fast ? 1.35 : 1;
      // the deck's own start button brings back a platter that was stopped by hand
      if (one.off && one.last < START && now >= START) {
        one.off = false;
        one.power = full;
      }
      one.last = now;
      const wanted = one.off ? 0 : full;
      one.power = one.power < wanted ? Math.min(wanted, one.power + dt / RUN_UP) : Math.max(wanted, one.power - dt / RUN_DOWN);
      const speed = powerAt(now) * one.power;
      one.drift += RATE * powerAt(now) * (one.power - 1) * dt;
      if (one.power === 1) {
        // back in step, too slowly to notice
        one.drift -= Math.round(one.drift / 360) * 360;
        const back = 45 * dt * powerAt(now);
        one.drift = Math.abs(one.drift) <= back ? 0 : one.drift - Math.sign(one.drift) * back;
      }
      const turn = turnAt(now) + one.drift;

      // a finger drags the record on its mat; the platter under it keeps going
      disc.current?.setAttribute("transform", `rotate(${(turn - parts.at("vinyl") * 34).toFixed(2)})`);
      dots.current?.setAttribute("stroke-dashoffset", (-(((turn % 360) * Math.PI) / 180) * PLATTER).toFixed(4));
      if (dots.current) dots.current.style.opacity = outline ? "1" : String(1 - 0.62 * Math.min(1, speed));
      if (smear.current) smear.current.style.opacity = String(0.34 * Math.min(1, speed));

      const { swing, lift } = pose(now);
      const held = lift + parts.at("arm") * 0.42 * (1 - lift * 0.6);
      const paths = armPaths({ swing, lift: held });
      const still = armPaths({ swing, lift }).hit;
      for (const [name, el] of Object.entries(bits.current)) el?.setAttribute("d", name === "hit" ? still : paths[name as Bit]);
      for (const [name, el] of Object.entries(cores.current)) el?.setAttribute("d", paths[name as Bit]);

      const tip = iso([10.98, 4.02, DECK + 0.42 + 0.34 * Math.min(1, held)], VIEW);
      const root = iso([10.98, 3.3, DECK + 0.3], VIEW);
      const near: Flat = [mix(root[0], tip[0], 0.62), mix(root[1], tip[1], 0.62)];
      lever.current?.setAttribute("d", pathOf([root, tip]));
      leverCore.current?.setAttribute("d", pathOf([root, tip]));
      leverTip.current?.setAttribute("d", pathOf([near, tip]));

      const tap = (at: number) => during(now, at - 0.1, 0.1, ease.out) - during(now, at + 0.08, 0.2, ease.out);
      place(caps.current.start, VIEW, [0, 0, -0.12 * Math.max(parts.at("start"), tap(STOP), tap(START))]);
      place(caps.current["33"], VIEW, [0, 0, -0.11 * Math.max(parts.at("33"), one.fast ? 0 : 0.45)]);
      place(caps.current["45"], VIEW, [0, 0, -0.11 * Math.max(parts.at("45"), one.fast ? 0.45 : 0)]);
      if (lamps.current["33"]) lamps.current["33"].style.opacity = one.fast ? "0" : "1";
      if (lamps.current["45"]) lamps.current["45"].style.opacity = one.fast ? "1" : "0";
      place(fader.current, VIEW, [0, -0.62 * parts.at("pitch"), 0]);
      place(sleeve.current, VIEW, [0, 0, PULL * parts.at("sleeve")]);
    },
  });

  /** moves the loop, and leaves the platter and the arm where they were to carry on from there */
  const go = (to: number) => {
    if (asksForStillness()) return;
    const one = hand.current;
    one.from = { ...pose(one.last), at: to };
    one.drift += turnAt(one.last) - turnAt(to);
    one.last = to;
    jump(to);
  };
  const resting = () => hand.current.last >= STOP && hand.current.last < START;
  const spinUp = () => {
    hand.current.off = false;
    go(START + RUN_UP * powerAt(hand.current.last));
  };
  const toggle = () => {
    if (resting()) spinUp();
    else hand.current.off = !hand.current.off;
  };
  const cue = () => {
    const { last } = hand.current;
    if (resting()) spinUp();
    else if (last < STOP || last > START + RUN_UP) {
      hand.current.off = false;
      go(CUE);
    }
  };
  const select = (fast: boolean) => () => {
    hand.current.fast = fast;
    // the lamps answer even when nothing is running
    parts.kick(fast ? "45" : "33", 0.01);
  };

  const bit = (name: Bit) => ({
    ref: (el: SVGPathElement | null) => {
      bits.current[name] = el;
    },
  });
  const bar = (name: Bit) => ({
    ...bit(name),
    core: (el: SVGPathElement | null) => {
      cores.current[name] = el;
    },
  });
  const words = [title, artist].map((word) => word.trim()).filter(Boolean).join(" by ");
  const lines = inTwo(title.trim());
  // both lines the same size, whatever each would have fitted at
  const setting = Math.min(0.34, 1.6 / (Math.max(...lines.map((line) => line.length), 1) * 0.55), lines.length > 1 ? 1.2 / (lines[0]!.length * 0.55) : 1);
  const round = { strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A record${words ? `, ${words},` : ""} playing on a turntable${brand.trim() ? ` by ${brand}` : ""}`}>
      <defs>
        <clipPath id={`${id}disc`}>
          <circle r={DISC} />
        </clipPath>
        <clipPath id={`${id}deck`}>
          <path d={extrude(ringOf(BASE), DECK, 0, VIEW).top} />
        </clipPath>
        <clipPath id={`${id}top`}>
          <path d={extrude(ringOf({ x: HUB.x - DISC, y: HUB.y - DISC, w: DISC * 2, d: DISC * 2, r: DISC }, 24), VINYL, 0, VIEW).top} />
        </clipPath>
        <clipPath id={`${id}cover`}>
          <rect x={0.05} y={0.05} width={SLEEVE.w - 0.1} height={SLEEVE.h - 0.1} />
        </clipPath>
        {(["steel", "black"] as const).map((paint) => (
          <linearGradient key={paint} data-paint={paint} id={`${id}${paint}`} x1="0.3" y1="0" x2="0.6" y2="1">
            <stop offset="0" style={{ stopColor: "var(--top)" }} />
            <stop offset="0.22" style={{ stopColor: "var(--rim)" }} />
            <stop offset="0.55" style={{ stopColor: "var(--left)" }} />
            <stop offset="1" style={{ stopColor: "var(--right)" }} />
          </linearGradient>
        ))}
      </defs>

      <Shadow {...BASE} />

      {/* the sleeve, stood up behind the deck */}
      <g ref={sleeve} {...parts.hover("sleeve", FEEL.loose)}>
        <Block x={SLEEVE.x} y={outline ? SLEEVE.y + SLEEVE.d - THIN : SLEEVE.y} w={SLEEVE.w} d={outline ? THIN : SLEEVE.d} r={0.02} h={SLEEVE.h} bevel={0} paint="beige" />
        <OnFace face="left" at={[SLEEVE.x, SLEEVE.y + SLEEVE.d, SLEEVE.h]} data-paint="beige">
          <g clipPath={`url(#${id}cover)`} fill="none" stroke="var(--print)">
            {Array.from({ length: 9 }, (_, i) => (
              <circle key={i} fill="none" cx={SLEEVE.w / 2} cy={6.55} r={0.55 + i * 0.36} strokeWidth={0.2 - i * 0.018} />
            ))}
          </g>
          <Words x={0.6} y={1.12} width={SLEEVE.w - 1.2} size={1.16} weight={760} stretch={104}>
            {title}
          </Words>
          <Words x={0.6} y={2.16} width={SLEEVE.w - 1.2} size={0.74} weight={520} stretch={104}>
            {artist}
          </Words>
        </OnFace>
      </g>

      {[[0.95, D - 0.95], [W - 0.95, 0.95], [W - 0.95, D - 0.95]].map(([x, y]) => (
        <Cylinder key={`${x}${y}`} x={x!} y={y!} radius={0.68} h={0.5} bevel={0} paint="rubber" />
      ))}
      <Block {...BASE} z={0.34} h={SPLIT - 0.34} bevel={0} paint="charcoal" />
      <Block {...BASE} z={SPLIT} h={DECK - SPLIT} bevel={0.15} paint="white" seat />
      {outline ? null : <Seam {...BASE} z={SPLIT + 0.03} />}
      <OnFace face="left" at={[0, D, DECK]} data-paint="white">
        <Words x={0.75} y={0.72} width={5.4} size={0.68} weight={700} stretch={112}>
          {brand}
        </Words>
      </OnFace>

      {/* what is let into the deck: lid hinges, the adapter for singles, the pitch fader */}
      <OnFace face="top" at={[0, 0, DECK]} data-paint="white">
        <Recess face="top" x={0.75} y={0.22} w={0.95} h={0.26} r={0.05} depth={0.12} floor="black" />
        <Recess face="top" x={7.9} y={0.22} w={0.95} h={0.26} r={0.05} depth={0.12} floor="black" />
        <circle data-shade="" cx={0.98} cy={1.5} r={0.55} fill="var(--right)" />
        <circle data-shade="" cx={0.98} cy={1.5} r={0.55} fill="none" stroke="var(--seam)" strokeWidth={0.035} opacity={0.6} />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${i % 4 ? 10.42 : 10.3} ${5.1 + i * 0.36}H10.56`} stroke="var(--print)" strokeWidth={0.035} opacity={outline ? 1 : 0.75} />
        ))}
        <Recess face="top" x={10.72} y={4.9} w={0.2} h={3.28} r={0.1} depth={0.14} floor="black" />
      </OnFace>
      <Cylinder x={0.98} y={1.5} radius={0.47} z={DECK - 0.02} h={0.12} bevel={0} paint="steel" />
      <OnFace face="top" at={[0.98, 1.5, DECK + 0.1]}>
        <circle r={0.11} fill="#1b1b1d" />
      </OnFace>

      {/* shadows on the deck, then the platter that stands over them */}
      <g clipPath={`url(#${id}deck)`}>
        <Cast x={HUB.x - PLATTER + 0.2} y={HUB.y - PLATTER + 0.12} w={PLATTER * 2} d={PLATTER * 2} r={PLATTER} z={DECK} />
        <g data-shade="" stroke="#000" fill="none" style={{ pointerEvents: "none" }}>
          <path {...bit("shadeDeck")} {...round} strokeWidth={BAR * UNIT * 1.5} opacity={0.15} />
          <path {...bit("shadeWeight")} fill="#000" strokeLinejoin="round" strokeWidth={3} opacity={0.15} />
        </g>
      </g>
      <Cylinder x={HUB.x} y={HUB.y} radius={PLATTER} z={DECK + 0.05} h={RIM - DECK - 0.05} bevel={0.08} paint="steel" />
      {[0.17, 0.31, 0.45].map((z, i) => (
        <OnFace key={z} face="top" at={[HUB.x, HUB.y, DECK + z]} data-paint="steel" style={{ pointerEvents: "none" }}>
          {i === 0 ? <path data-shade="" ref={smear} d={FACING} fill="none" stroke="var(--seam)" strokeWidth={0} /> : null}
        </OnFace>
      ))}
      <g ref={dots} fill="none" stroke="#3a3d43" strokeLinecap="round" strokeWidth={outline ? 0.075 : 0.085} strokeDasharray={`0 ${outline ? PITCH * 3 : PITCH}`} style={{ pointerEvents: "none" }}>
        {(outline ? [0.31] : [0.17, 0.31, 0.45]).map((z) => (
          <OnFace key={z} face="top" at={[HUB.x, HUB.y, DECK + z]}>
            <path d={FACING} fill="none" data-tube="dots" style={outline ? { strokeLinecap: "round" } : undefined} />
          </OnFace>
        ))}
      </g>

      {/* the record. The light on it belongs to the room, so only the label turns */}
      <g {...parts.hover("vinyl", FEEL.loose)}>
        {outline ? null : <Cylinder x={HUB.x} y={HUB.y} radius={DISC - 0.1} z={RIM} h={0.06} bevel={0} paint="rubber" />}
        <Cylinder x={HUB.x} y={HUB.y} radius={DISC} z={outline ? VINYL - THIN : VINYL - 0.05} h={outline ? THIN : 0.05} bevel={0} paint="black" />
        <OnFace face="top" at={[HUB.x, HUB.y, VINYL]}>
          <circle data-shade="" r={DISC - 0.02} fill="#161719" />
          <g data-shade="" fill="none" stroke="#3b3d42" strokeWidth={0.016}>
            {GROOVES.map((r, i) => (
              <circle key={r} r={r} opacity={0.5 + ((i * 7) % 5) * 0.1} />
            ))}
          </g>
          <g fill="none" stroke="#0c0c0e" strokeWidth={0.06}>
            {(outline ? GAPS.slice(1) : GAPS).map((r) => (
              <circle key={r} r={r} fill="none" />
            ))}
          </g>
          <g data-shade="" clipPath={`url(#${id}disc)`} fill="#fff" style={{ pointerEvents: "none" }}>
            {SHEEN.map((d) => (
              <path key={d} d={d} opacity={0.026} />
            ))}
            {COUNTER.map((d) => (
              <path key={d} d={d} opacity={0.014} />
            ))}
          </g>
          <circle data-shade="" r={DISC - 0.03} fill="none" stroke="#5a5c63" strokeWidth={0.03} />
          <circle data-shade="" r={LABEL + 0.06} fill="#0e0e10" />
          <g ref={disc} data-paint="accent">
            <circle r={LABEL} fill="var(--left)" />
            <circle data-shade="" r={LABEL - 0.09} fill="none" stroke="var(--print)" strokeWidth={0.025} opacity={0.6} />
            {lines.map((line, i) => (
              <Words key={i} x={-0.84} y={lines.length > 1 ? -0.8 + i * 0.31 : -0.6} width={1.68} size={setting} weight={760} stretch={92} align="middle">
                {line}
              </Words>
            ))}
            <Words x={-1.02} y={0} width={0.72} size={0.2} weight={640} stretch={96}>
              Side A
            </Words>
            <Words x={0.3} y={0} width={0.72} size={0.2} weight={640} stretch={96} align="end">
              33 rpm
            </Words>
            <Words x={-0.84} y={0.56} width={1.68} size={0.33} weight={600} stretch={92} align="middle">
              {artist}
            </Words>
          </g>
        </OnFace>
      </g>
      <Cylinder x={HUB.x} y={HUB.y} radius={0.09} z={VINYL} h={0.18} bevel={0} paint="steel" />
      <g data-shade="" clipPath={`url(#${id}top)`} stroke="#000" style={{ pointerEvents: "none" }}>
        <path {...bit("shadeDisc")} {...round} strokeWidth={BAR * UNIT * 1.3} opacity={0.42} />
        <path {...bit("shadeShell")} strokeWidth={2} strokeLinejoin="round" opacity={0.45} />
      </g>

      {/* the lamp that lights the dots */}
      <Cylinder x={0.62} y={6.55} radius={0.36} z={DECK} h={0.62} bevel={0} paint="charcoal" seat />
      <OnFace face="top" at={[0.62, 6.55, DECK + 0.62]}>
        <Lamp x={0} y={0} r={0.11} color="#ef4a35" />
      </OnFace>

      {/* start and stop, and the two speeds */}
      <Key x={0.42} y={7.44} w={1.08} d={1.16} name="start" act={toggle} parts={parts} cap={(el) => { caps.current.start = el; }}>
        <Words x={0.1} y={0.4} width={0.88} size={0.26} weight={650} align="middle">
          Start
        </Words>
        <path d="M0.3 0.6H0.78" stroke="var(--print)" strokeWidth={0.03} opacity={outline ? 1 : 0.6} />
        <Words x={0.1} y={0.8} width={0.88} size={0.26} weight={650} align="middle">
          Stop
        </Words>
      </Key>
      {["33", "45"].map((name, i) => (
        <React.Fragment key={name}>
          <Key x={1.8 + i * 0.7} y={8.2} w={0.56} d={0.4} name={name} act={select(name === "45")} parts={parts} cap={(el) => { caps.current[name] = el; }}>
            <Words x={0.04} y={0.2} width={0.48} size={0.28} weight={680} align="middle">
              {name}
            </Words>
          </Key>
          <OnFace face="top" at={[2.08 + i * 0.7, 8.84, DECK]} data-paint="white">
            <Lamp x={0} y={0} r={0.055} color="#ef4a35" ref={(el) => { lamps.current[name] = el; }} />
          </OnFace>
        </React.Fragment>
      ))}

      {/* the arm's base, the lever that raises it, and the post it sleeps on */}
      <Cylinder x={PIVOT.x} y={PIVOT.y} radius={1.02} z={DECK} h={0.2} bevel={0} paint="steel" seat />
      <Cylinder x={PIVOT.x} y={PIVOT.y} radius={0.8} z={DECK + 0.2} h={0.3} bevel={0} paint="charcoal" seat />
      <Cylinder x={PIVOT.x} y={PIVOT.y} radius={0.5} z={DECK + 0.5} h={0.42} bevel={0} paint="steel" seat />
      <Cylinder x={10.98} y={3.3} radius={0.17} z={DECK} h={0.34} bevel={0} paint="charcoal" seat />
      <g data-paint="steel" {...round}>
        {outline ? <Bar width={4} ref={lever} core={leverCore} /> : <path ref={lever} stroke="var(--left)" strokeWidth={0.09 * UNIT} />}
        <path data-shade="" ref={leverTip} stroke="#232427" strokeWidth={0.15 * UNIT} />
      </g>
      <Cylinder x={POST.x} y={POST.y} radius={0.24} z={DECK} h={0.14} bevel={0} paint="charcoal" seat />
      <Cylinder x={POST.x} y={POST.y} radius={0.1} z={DECK + 0.14} h={0.86} bevel={0} paint="steel" />
      <Block x={POST.x - 0.24} y={POST.y - 0.1} w={0.48} d={0.2} r={0.04} z={DECK + 0.94} h={0.17} bevel={0} paint="charcoal" />
      {outline ? null : <Block x={POST.x - 0.24} y={POST.y - 0.1} w={0.09} d={0.2} r={0.03} z={DECK + 1.1} h={0.17} bevel={0} paint="charcoal" />}

      <g {...parts.hover("pitch", FEEL.solid)}>
        <path d={extrude(ringOf({ x: 10.5, y: 5.4, w: 0.64, d: 2.1, r: 0.1 }), DECK, 0.3, VIEW).fill} fill="transparent" />
        <g ref={fader}>
          <Block x={10.55} y={6.3} w={0.54} d={0.48} r={0.07} z={DECK + 0.03} h={0.26} bevel={0.06} paint="charcoal" seat />
          <OnFace face="top" at={[10.55, 6.3, DECK + 0.29]}>
            <path d="M0.08 0.24H0.46" stroke="#f1f0ec" strokeWidth={0.05} />
          </OnFace>
        </g>
      </g>

      <g data-hot="press" onPointerEnter={() => parts.to("arm", 1, FEEL.heavy)} onPointerLeave={() => parts.to("arm", 0, FEEL.heavy)} onClick={cue}>
        <g style={{ pointerEvents: "none" }}>
          <g data-paint="steel">
            <path {...bit("weight")} fill={`url(#${id}steel)`} stroke="var(--seam)" strokeWidth={0.6} />
            <path {...bit("weightCap")} fill="var(--left)" stroke="var(--rim)" strokeWidth={0.7} />
          </g>
          <g data-paint="black">
            <path {...bit("dial")} fill={`url(#${id}black)`} />
            <path {...bit("dialCap")} fill="var(--left)" stroke="var(--rim)" strokeWidth={0.6} />
          </g>
          <g data-paint="steel" {...round}>
            {outline ? <Bar width={0.24 * UNIT} {...bar("stub")} /> : null}
            <path data-shade="" {...(outline ? {} : bit("stub"))} stroke="var(--right)" strokeWidth={0.24 * UNIT} />
            <path data-shade="" {...bit("stubLit")} stroke="var(--top)" strokeWidth={0.1 * UNIT} />
          </g>
          <Cylinder x={PIVOT.x} y={PIVOT.y} radius={0.4} z={DECK + 0.92} h={0.62} bevel={0.08} paint="charcoal" />
          <OnFace face="top" at={[PIVOT.x, PIVOT.y, DECK + 1.54]} data-paint="steel">
            <circle r={0.17} fill="var(--left)" />
            <path d="M-0.1 0H0.1" stroke="var(--seam)" strokeWidth={0.05} />
          </OnFace>
          <g data-paint="steel" {...round}>
            <path {...bit("needle")} stroke="var(--rim)" strokeWidth={0.05 * UNIT} />
          </g>
          <g data-paint="grey">
            <path {...bit("bodyLeft")} fill="var(--left)" />
            <path {...bit("bodyRight")} fill="var(--right)" />
          </g>
          <g data-paint="steel">
            <g {...round}>
              {outline ? <Bar width={BAR * UNIT + 1} {...bar("tube")} /> : null}
              <path data-shade="" {...bit("tubeEdge")} stroke="var(--seam)" strokeWidth={BAR * UNIT + 1} />
              <path data-shade="" {...(outline ? {} : bit("tube"))} stroke="var(--left)" strokeWidth={BAR * UNIT} />
              <path data-shade="" {...bit("tubeLit")} stroke="var(--rim)" strokeWidth={BAR * UNIT * 0.36} />
              <path {...bit("finger")} fill="none" stroke="var(--left)" strokeWidth={0.07 * UNIT} />
            </g>
            <path data-shade="" {...bit("collar")} stroke="#2a2b2e" strokeWidth={0.27 * UNIT} />
            <path data-shade="" {...bit("shellLeft")} fill="var(--left)" />
            <path data-shade="" {...bit("shellRight")} fill="var(--right)" />
            <path {...bit("shell")} fill="var(--top)" stroke="var(--rim)" strokeWidth={0.6} />
            <path data-shade="" {...bit("slots")} {...round} stroke="var(--seam)" strokeWidth={0.06 * UNIT} />
          </g>
        </g>
        <path data-tube="hit" {...bit("hit")} {...round} stroke="transparent" strokeWidth={0.8 * UNIT} style={{ pointerEvents: "stroke" }} />
      </g>
      {outline ? null : <Block x={POST.x + 0.15} y={POST.y - 0.1} w={0.09} d={0.2} r={0.03} z={DECK + 1.1} h={0.17} bevel={0} paint="charcoal" />}
    </Figure>
  );
}
