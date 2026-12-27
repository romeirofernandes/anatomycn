"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Screw,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type TheSafeProps = FigureBaseProps & {
  /** engraved on the maker's plate, and printed on the label inside the door */
  brand?: string;
  /** what is kept in it: up to four boxes, from the bottom up */
  contents?: string[];
};

const CONTENTS = ["Customer data", "Signing keys", "Backups"];

/*
  A freestanding fire safe of the SentrySafe and Phoenix kind: 460 mm wide, 470
  deep with its door and 550 tall, walls and door filled, the door on two outside
  knuckles. One unit is 50 mm.
*/
const W = 9.2;
const D = 8.4;
const FOOT = 0.45;
const H = 10.6;
const TOP = FOOT + H;

/** the opening in the front, and the room behind it */
const MOUTH = { x0: 0.75, x1: 8.45, z0: FOOT + 0.75, z1: TOP - 0.75 };
const ROOM = 6.4;

/** the door is a slab over the whole front, with a plug behind it that fills the mouth */
const SLAB = 0.95;
const REVEAL = 0.07;
const PLUG = { u0: 1, u1: 8.18, z0: MOUTH.z0 + 0.22, z1: MOUTH.z1 - 0.22, deep: 0.75 };
/** in lines the slab takes up the reveal, so that shut, its edge and the body's are one line */
const backOf = (outline: boolean) => SLAB + (outline ? REVEAL : 0);
const PIN = { x: 0, y: D + REVEAL + SLAB + 0.12, off: 0.12 };
const WIDE = (101 * Math.PI) / 180;
const EDGE_ON = Math.PI / 4;

const PLATE = { x: 2, y: 1.12, w: 5.2, h: 1.36 };
const DIAL = { u: W / 2, z: TOP - 4.6, flange: 1.34, r: 1.12, knob: 0.5 };
const WHEEL = { u: W / 2, z: TOP - 7.95, hub: 0.46, reach: 1.62, n: 0.62, rod: 0.15, ball: 0.29 };

const BOLTS = [PLUG.z1 - 1.5, (PLUG.z0 + PLUG.z1) / 2, PLUG.z0 + 1.5];
const BOLT = { r: 0.33, n: -SLAB - PLUG.deep / 2, drawn: 0.2, thrown: 0.8 };

const SHELF = { z: 5.42, h: 0.22, front: D - 0.95 };
const BOX = { x: 1.05, y: D - 1.1 - 4.9, w: 6.1, d: 4.9, h: 1.82 };
const FRONT = BOX.y + BOX.d;
const CARD = { x: 0.36, y: 0.32, w: 5.38, h: 1.2 };

/** a point on the door: `u` from the hinge, `n` out of its face, `z` up, with the door `open` radians */
const onDoor = ([u, n, z]: Point3, open: number): Point3 => {
  const [c, s] = [Math.cos(open), Math.sin(open)];
  const out = n - PIN.off;
  return [PIN.x + u * c - out * s, PIN.y + u * s + out * c, z];
};

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, W, D + SLAB, TOP),
    ...[0.35, 0.5, 0.65, 0.8, 1].flatMap((part) => [0, TOP].map((z) => onDoor([W, 0, z], WIDE * part))),
  ],
  24,
);
const ORIGIN = iso([0, 0, 0], VIEW);
/** pixels in one unit seen square on: the width of a rod or a ball, whichever way it points */
const K = (ORIGIN[1] - iso([0, 0, 1], VIEW)[1]) / Math.cos(Math.PI / 6);

const f2 = (value: number) => value.toFixed(2);
const seen = (point: Point3, open: number) => iso(onDoor(point, open), VIEW);

/* ————— flat parts of the door: a plane is an origin and its two directions ————— */

type Lay = { o: Point3; a: Point3; b: Point3 };
const matrixOf = ({ o, a, b }: Lay, open: number) => {
  const [ox, oy] = seen(o, open);
  const [ax, ay] = seen([o[0] + a[0], o[1] + a[1], o[2] + a[2]], open);
  const [bx, by] = seen([o[0] + b[0], o[1] + b[1], o[2] + b[2]], open);
  return `matrix(${[ax - ox, ay - oy, bx - ox, by - oy].map((v) => v.toFixed(4)).join(" ")} ${f2(ox)} ${f2(oy)})`;
};
const DOWN: Point3 = [0, 0, -1];
const outer = (u: number, n: number, z: number): Lay => ({ o: [u, n, z], a: [1, 0, 0], b: DOWN });
const inner = (u: number, n: number, z: number): Lay => ({ o: [u, n, z], a: [-1, 0, 0], b: DOWN });
const lid = (u: number, n: number, z: number): Lay => ({ o: [u, n, z], a: [1, 0, 0], b: [0, -1, 0] });
const end = (u: number, n: number, z: number): Lay => ({ o: [u, n, z], a: [0, -1, 0], b: DOWN });

/** how much light a wall of the door gets as it comes round, the way the kit lights walls */
const LIT = {
  outer: (open: number) => Math.cos(open) + Math.sin(open),
  inner: (open: number) => -Math.cos(open) - Math.sin(open),
  end: (open: number) => Math.sin(open) - Math.cos(open),
};
type Side = keyof typeof LIT;
const litOf = (side: Side, open: number) => `${f2(Math.min(1, Math.max(0, LIT[side](open) / 2 + 0.5)) * 100)}%`;
const WALL = "color-mix(in oklab, var(--left) var(--lit), var(--right))";

/* ————— round parts of the door ————— */

const TURN = Array.from({ length: 32 }, (_, i) => (i / 32) * Math.PI * 2);
type Bar = { at: Point3; axis: "u" | "n"; r: number; long: number };

/** The outline of a round bar from any side, and the line its shading runs along. */
function barOf({ at: [u, n, z], axis, r, long }: Bar, open: number) {
  const ring = TURN.map((t) => {
    const [c, s] = [Math.cos(t) * r, Math.sin(t) * r];
    return seen(axis === "n" ? [u + c, n, z + s] : [u, n + c, z + s], open);
  });
  const [cx, cy] = seen([u, n, z], open);
  const [tx, ty] = seen(axis === "n" ? [u, n + long, z] : [u + long, n, z], open);
  const [sx, sy] = [tx - cx, ty - cy];
  const area = ring.reduce((sum, [x, y], i) => {
    const [bx, by] = ring[(i + 1) % ring.length]!;
    return sum + x * by - bx * y;
  }, 0);
  const points = ring.map(([x, y], i): Flat => {
    const [ax, ay] = ring[(i + ring.length - 1) % ring.length]!;
    const [bx, by] = ring[(i + 1) % ring.length]!;
    const ahead = ((by - ay) * sx - (bx - ax) * sy) * Math.sign(area) > 0;
    return ahead ? [x + sx, y + sy] : [x, y];
  });
  const size = Math.hypot(sx, sy) || 1;
  const [px, py] = [(-sy / size) * r * K, (sx / size) * r * K];
  // always from the lit side, up and to the left
  const way = py + px * 0.4 > 0 ? -1 : 1;
  return { d: pathOf(points, true), x1: f2(cx + px * way), y1: f2(cy + py * way), x2: f2(cx - px * way), y2: f2(cy - py * way) };
}

type Turning = (open: number, throwing: number) => void;
const Hinged = React.createContext<Set<Turning> | null>(null);

/** Everything on the door registers how it follows the swing; `draw` calls them all. */
function useHinged(follow: Turning) {
  const all = React.useContext(Hinged)!;
  const latest = React.useRef(follow);
  React.useLayoutEffect(() => {
    latest.current = follow;
  });
  React.useLayoutEffect(() => {
    const one: Turning = (open, throwing) => latest.current(open, throwing);
    all.add(one);
    return () => void all.delete(one);
  }, [all]);
}

/** artwork on one plane of the door */
function OnDoor({ lay, side, children, ...rest }: { lay: Lay; side?: Side } & React.ComponentPropsWithoutRef<"g">) {
  const el = React.useRef<SVGGElement>(null);
  useHinged((open) => {
    el.current?.setAttribute("transform", matrixOf(lay, open));
    if (side) el.current?.style.setProperty("--lit", litOf(side, open));
  });
  return (
    <g ref={el} {...rest}>
      {children}
    </g>
  );
}

const STEEL_BAR = [
  ["0", "color-mix(in oklab, var(--left) 70%, var(--right))"],
  ["0.22", "var(--rim)"],
  ["0.46", "var(--left)"],
  ["0.8", "var(--right)"],
  ["1", "color-mix(in oklab, var(--right) 55%, var(--seam))"],
] as const;

function Round({ bar, paint = "steel", shift }: { bar: Bar; paint?: Paint; shift?: (throwing: number) => number }) {
  const id = React.useId();
  const path = React.useRef<SVGPathElement>(null);
  const shade = React.useRef<SVGLinearGradientElement>(null);
  useHinged((open, throwing) => {
    const { d, ...line } = barOf(shift ? { ...bar, long: shift(throwing) } : bar, open);
    path.current?.setAttribute("d", d);
    for (const [name, value] of Object.entries(line)) shade.current?.setAttribute(name, value);
  });
  return (
    <g data-paint={paint}>
      <linearGradient id={id} ref={shade} gradientUnits="userSpaceOnUse">
        {STEEL_BAR.map(([offset, stopColor]) => (
          <stop key={offset} offset={offset} style={{ stopColor }} />
        ))}
      </linearGradient>
      <path ref={path} d="" fill={`url(#${id})`} />
    </g>
  );
}

/** a bolt in the door's edge: its collar, the bar, and the turned end */
function Bolt({ z }: { z: number }) {
  const tip = React.useRef<SVGGElement>(null);
  useHinged((open, throwing) => {
    tip.current?.setAttribute("transform", matrixOf(end(PLUG.u1 + mix(BOLT.drawn, BOLT.thrown, throwing), BOLT.n, z), open));
  });
  return (
    <>
      <OnDoor lay={end(PLUG.u1, BOLT.n, z)}>
        <circle data-shade="" r={BOLT.r + 0.07} fill="#000" opacity={0.55} />
      </OnDoor>
      <Round bar={{ at: [PLUG.u1, BOLT.n, z], axis: "u", r: BOLT.r, long: 0 }} shift={(throwing) => mix(BOLT.drawn, BOLT.thrown, throwing)} />
      <g ref={tip} data-paint="steel">
        <circle r={BOLT.r} fill="var(--rim)" />
        <circle data-shade="" r={BOLT.r - 0.045} fill="var(--left)" />
      </g>
    </>
  );
}

/* ————— the dial's face ————— */

const marks = (every: number, from: number, to: number) =>
  Array.from({ length: 100 / every }, (_, i) => {
    const angle = (i * every * Math.PI) / 50;
    const [s, c] = [Math.sin(angle), -Math.cos(angle)];
    return `M${f2(s * from)} ${f2(c * from)}L${f2(s * to)} ${f2(c * to)}`;
  }).join("");
const FINE = marks(2, DIAL.r - 0.05, DIAL.r - 0.15);
const TENS = marks(10, DIAL.r - 0.05, DIAL.r - 0.24);
/* in lines, short enough to stay clear of the numbers */
const LINE_TENS = marks(10, DIAL.r - 0.05, DIAL.r - 0.15);
const GRIP = Array.from({ length: 28 }, (_, i) => {
  const [c, s] = [Math.cos((i / 28) * Math.PI * 2), Math.sin((i / 28) * Math.PI * 2)];
  return `M${f2(c * DIAL.knob)} ${f2(s * DIAL.knob)}L${f2(c * (DIAL.knob - 0.09))} ${f2(s * (DIAL.knob - 0.09))}`;
}).join("");

/* ————— the room inside ————— */

const quad = (points: Point3[]) => pathOf(points.map((point) => iso(point, VIEW)), true);
const { x0, x1, z0, z1 } = MOUTH;
const BACK = D - ROOM;
const OPENING = quad([[x0, D, z1], [x1, D, z1], [x1, D, z0], [x0, D, z0]]);
const FLOOR = quad([[x0, D, z0], [x1, D, z0], [x1, BACK, z0], [x0, BACK, z0]]);
const SIDE = quad([[x0, D, z1], [x0, BACK, z1], [x0, BACK, z0], [x0, D, z0]]);
const REAR = quad([[x0, BACK, z1], [x1, BACK, z1], [x1, BACK, z0], [x0, BACK, z0]]);

/** the back panel's depth, and the hand hold in the side */
const BACKING = 0.9;
const GRASP = { x: (D - BACKING) / 2 - 1.2, y: 2.5, w: 2.4, h: 0.86 };
const OUTLINE = pathOf(([[0.1, D - 0.1, TOP], [0.1, 0.1, TOP], [W - 0.12, 0.1, TOP], [W, 0.13, TOP - 0.12], [W, 0.13, FOOT + 0.05], [W, D - 0.2, FOOT + 0.05]] as Point3[]).map((point) => iso(point, VIEW)));

/** a line pressed into sheet metal: the groove, and the light on its far lip */
function Pressed({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const box = { x, y, width: w, height: h, rx: 0.2, fill: "none" };
  return (
    <>
      <rect data-shade="" {...box} stroke="var(--rim)" strokeWidth={0.04} opacity={0.35} transform="translate(0.03 0.05)" />
      <rect {...box} stroke="var(--seam)" strokeWidth={0.055} />
    </>
  );
}

function Joint({ d, by }: { d: string; by: string }) {
  return (
    <>
      <path data-shade="" d={d} stroke="var(--rim)" strokeWidth={0.04} opacity={0.45} transform={`translate(${by})`} />
      <path d={d} stroke="var(--seam)" strokeWidth={0.06} />
    </>
  );
}

function DocumentBox({ z, paint, label, slide }: { z: number; paint: Paint; label: string; slide: React.Ref<SVGGElement> }) {
  return (
    <g ref={slide}>
      <Block {...BOX} r={0.06} z={z} bevel={0.05} paint={paint} seat />
      <OnFace face="left" at={[BOX.x, FRONT, z + BOX.h]} data-paint="steel">
        <rect data-shade="" x={CARD.x - 0.05} y={CARD.y - 0.02} width={CARD.w + 0.12} height={CARD.h + 0.12} rx={0.07} fill="#000" opacity={0.3} />
        <rect data-shade="" x={CARD.x - 0.08} y={CARD.y - 0.08} width={CARD.w + 0.16} height={CARD.h + 0.16} rx={0.07} fill="var(--left)" />
        <path data-shade="" d={`M${CARD.x - 0.04} ${CARD.y - 0.05}h${CARD.w + 0.08}`} stroke="var(--rim)" strokeWidth={0.05} />
        <g data-paint="paper">
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={0.03} fill="var(--left)" />
          <path data-shade="" d={`M${CARD.x} ${CARD.y + 0.025}h${CARD.w}`} stroke="#000" strokeWidth={0.05} opacity={0.28} />
          <Words x={CARD.x + 0.26} y={CARD.y + CARD.h / 2} width={CARD.w - 0.52} size={0.94} weight={640} stretch={100}>
            {label}
          </Words>
        </g>
      </OnFace>
    </g>
  );
}

/* ————— the loop, in seconds ————— */

const SHUT = 1.7;
const SWING = 1.45;
const LOCK = SHUT + SWING + 0.05;
const SPIN = 0.62;
const SCRAMBLE = LOCK + SPIN - 0.05;
const DIALLED = 4.5;
const UNLOCK = 6.15;
const OPEN = UNLOCK + SPIN + 0.02;
const LOOP = 10.4;
const STILL = OPEN + SWING + 0.6;

/* a heavy door: slow to start, slow to stop. The same both ways, so a click can turn it round */
const heavy = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const TURNS = [390, -235, 125] as const;
const SET = TURNS[0] + TURNS[1] + TURNS[2];

export function TheSafe({ brand = "Acme", contents = CONTENTS, accent = "#a83a2c", playing = true, outline = false, ...rest }: TheSafeProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const door = React.useRef<SVGGElement>(null);
  const plug = React.useRef<SVGGElement>(null);
  const slab = React.useRef<SVGGElement>(null);
  const works = React.useRef<SVGGElement>(null);
  const faces = React.useRef<{ out: SVGGElement | null; in: SVGGElement | null }>({ out: null, in: null });
  const gaps = React.useRef<(SVGRectElement | null)[]>([]);
  const dials = React.useRef<(SVGGElement | null)[]>([]);
  const rods = React.useRef<(SVGGElement | null)[]>([]);
  const cast = React.useRef<SVGGElement>(null);
  const ground = React.useRef<SVGPathElement>(null);
  const gloom = React.useRef<SVGPathElement>(null);
  const slides = React.useRef<(SVGGElement | null)[]>([]);
  const clock = React.useRef(STILL);
  const drawn = React.useRef({ open: -1, throwing: -1 });
  const flipped = React.useRef(false);
  const [hinged] = React.useState(() => new Set<Turning>());
  const id = React.useId();
  const parts = useParts();

  const kept = contents.slice(0, 4);
  const named = brand.trim() !== "";

  const jump = useTimeline({
    frame,
    duration: LOOP,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const flip = parts.at("flip");
      const wide = 1 - during(now, SHUT, SWING, heavy) + during(now, OPEN, SWING, heavy);
      const open = WIDE * Math.min(1.02, Math.max(0, mix(wide, 1 - wide, flip)));
      const free = 1 - during(now, LOCK, SPIN) + during(now, UNLOCK, SPIN);
      // with the door open, a hand near it throws the bolts to show them off
      const throwing = Math.max(1 - free, parts.at("door") * Math.min(1, open / WIDE) ** 4);

      if (open !== drawn.current.open || throwing !== drawn.current.throwing) {
        drawn.current = { open, throwing };
        hinged.forEach((follow) => follow(open, throwing));
        // past edge-on the reader is on the inside, and the door is drawn the other way about
        const inside = open > EDGE_ON;
        const order = inside ? [works.current, slab.current, plug.current] : [plug.current, slab.current, works.current];
        if (door.current && door.current.lastElementChild !== order[2]) order.forEach((one) => one && door.current!.append(one));
        if (faces.current.out) faces.current.out.style.display = inside ? "none" : "";
        if (faces.current.in) faces.current.in.style.display = inside ? "" : "none";
        // until the plug is clear of the mouth it is only seen through it
        if (open < 0.09) plug.current?.setAttribute("clip-path", `url(#${id}mouth)`);
        else plug.current?.removeAttribute("clip-path");
        gaps.current.forEach((gap) => gap && (gap.style.opacity = String(Math.max(0, 1 - open / 0.05))));
        ground.current?.setAttribute(
          "d",
          pathOf(([[0, 0], [W, 0], [W, -SLAB - PLUG.deep], [0, -SLAB - PLUG.deep]] as const).map(([u, n]) => seen([u, n, 0], open)), true),
        );
        if (gloom.current) gloom.current.style.opacity = String(0.75 * (1 - open / WIDE));
      }

      const turned =
        TURNS[0] * during(now, DIALLED, 0.62) +
        TURNS[1] * during(now, DIALLED + 0.68, 0.46) +
        TURNS[2] * during(now, DIALLED + 1.2, 0.36) +
        SET * (now < DIALLED ? 1 - during(now, SCRAMBLE, 0.7) : 0) +
        parts.at("dial") * 21.6;
      dials.current.forEach((dial) => dial?.setAttribute("transform", `rotate(${f2(turned)})`));

      const wheel = Math.PI / 2 - free * (Math.PI * 4) / 3 - parts.at("wheel") * 0.42;
      cast.current?.setAttribute("transform", `rotate(${f2((-wheel * 180) / Math.PI)})`);
      const hub = seen([WHEEL.u, WHEEL.n, WHEEL.z], open);
      for (let i = 0; i < 3; i++) {
        const angle = wheel + (i * Math.PI * 2) / 3;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const far = seen([WHEEL.u + c * WHEEL.reach, WHEEL.n, WHEEL.z + s * WHEEL.reach], open);
        // in lines a spoke starts at the hub's side, so its edges never cross the hub
        const root = outline ? seen([WHEEL.u + c * WHEEL.hub, WHEEL.n, WHEEL.z + s * WHEEL.hub], open) : hub;
        const toward = c * (Math.cos(open) + Math.sin(open)) * 0.612 + s * 0.5 > 0;
        [rods.current[i], rods.current[i + 3]].forEach((rod, copy) => {
          if (!rod) return;
          rod.style.display = toward === (copy === 1) ? "" : "none";
          for (let part = 0; part < 3; part++) {
            const lift = outline ? 0 : [0, -0.035, -0.075][part]! * K;
            const line = rod.children[part]!;
            line.setAttribute("x1", f2(root[0] + lift * 0.5));
            line.setAttribute("y1", f2(root[1] + lift));
            line.setAttribute("x2", f2(far[0] + lift * 0.5));
            line.setAttribute("y2", f2(far[1] + lift));
          }
          rod.children[3]!.setAttribute("transform", `translate(${f2(far[0])} ${f2(far[1])})`);
        });
      }

      slides.current.forEach((box, i) => place(box, VIEW, [0, parts.at(`box${i}`) * 0.34, 0]));
    },
  });

  React.useEffect(() => {
    if (!playing || !flipped.current) return;
    flipped.current = false;
    parts.to("flip", 0, FEEL.heavy);
  }, [playing, parts]);

  const work = () => {
    if (!playing) {
      flipped.current = !flipped.current;
      parts.to("flip", flipped.current ? 1 : 0, [46, 13]);
      return;
    }
    const now = clock.current;
    if (now >= OPEN + SWING || now < SHUT) jump(SHUT);
    // caught on its way: it turns round from exactly where it is
    else if (now >= OPEN) jump(SHUT + OPEN + SWING - now);
    else if (now < SHUT + SWING) jump(OPEN + SHUT + SWING - now);
    else if (now < LOCK) jump(OPEN);
    else if (now < SCRAMBLE) jump(UNLOCK + LOCK + SPIN - now);
    else if (now >= SCRAMBLE + 0.7 && now < DIALLED) jump(DIALLED);
  };

  const spoken = `A safe${named ? ` by ${brand}` : ""} opening on ${kept.filter((one) => one.trim()).join(", ") || "an empty shelf"}`;
  const paintOf = (i: number): Paint => (i === Math.min(2, kept.length - 1) ? "accent" : "beige");
  const zOf = (i: number) => (i < 2 ? z0 : SHELF.z + SHELF.h) + (i % 2) * BOX.h;
  const box = (i: number) => (
    <g key={i} {...parts.hover(`box${i}`, FEEL.solid)}>
      <DocumentBox z={zOf(i)} paint={paintOf(i)} label={kept[i]!} slide={(el) => { slides.current[i] = el; }} />
      <path
        d={quad([[BOX.x, FRONT, zOf(i) + BOX.h], [BOX.x + BOX.w, FRONT, zOf(i) + BOX.h], [BOX.x + BOX.w, FRONT, zOf(i)], [BOX.x, FRONT, zOf(i)]])}
        fill="transparent"
      />
    </g>
  );
  const ph = PLUG.z1 - PLUG.z0;
  const pw = PLUG.u1 - PLUG.u0;
  const back = backOf(outline);
  const deep = SLAB + PLUG.deep - back;

  return (
    <Hinged.Provider value={hinged}>
      <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={spoken}>
        <defs>
          <clipPath id={`${id}mouth`}>
            <path d={OPENING} />
          </clipPath>
          <linearGradient id={`${id}sheet`} x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.07} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.015} />
            <stop offset="1" stopColor="#000" stopOpacity={0.12} />
          </linearGradient>
          <linearGradient data-paint="brass" id={`${id}brass`} x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0" style={{ stopColor: "var(--top)" }} />
            <stop offset="1" style={{ stopColor: "var(--left)" }} />
          </linearGradient>
          <linearGradient data-paint="steel" id={`${id}turned`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" style={{ stopColor: "var(--top)" }} />
            <stop offset="0.5" style={{ stopColor: "var(--left)" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--left) 62%, var(--right))" }} />
          </linearGradient>
          <radialGradient data-paint="steel" id={`${id}ball`} cx="0.36" cy="0.3" r="0.75">
            <stop offset="0" style={{ stopColor: "var(--rim)" }} />
            <stop offset="0.4" style={{ stopColor: "var(--left)" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 60%, var(--seam))" }} />
          </radialGradient>
          <radialGradient id={`${id}soft`}>
            <stop offset="0.55" stopColor="#000" stopOpacity={0.5} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}deep`} gradientUnits="userSpaceOnUse" x1={iso([x0, D, 0], VIEW)[0]} x2={iso([x1, D, 0], VIEW)[0]} y1={0} y2={0}>
            <stop offset="0" stopColor="#000" stopOpacity={0.12} />
            <stop offset="0.6" stopColor="#000" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id={`${id}lintel`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity={0.5} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </linearGradient>
        </defs>

        <Shadow x={0} y={0} w={W} d={D} r={0.3} />
        <path ref={ground} className="figure-shadow" data-close="" transform="translate(0 5)" style={{ opacity: "calc(var(--shadow-strength) * 0.8)" }} />
        {[[0.95, D - 0.95], [W - 0.95, 0.95], [W - 0.95, D - 0.95]].map(([x, y]) => (
          <Cylinder key={`${x}${y}`} x={x!} y={y!} radius={0.52} h={FOOT + 0.1} bevel={0} paint="rubber" />
        ))}
        <Block x={0} y={0} w={W} d={D} r={0.14} z={FOOT} h={H} bevel={0.09} paint="charcoal" />

        {/* the shell is one folded sheet, pressed for stiffness, with the back panel let in behind it */}
        <OnFace face="top" at={[0, 0, TOP]} data-paint="charcoal">
          <Pressed x={0.62} y={BACKING + 0.5} w={W - 1.24} h={D - BACKING - 1.12} />
          <Joint d={`M0.05 ${BACKING}H${W - 0.05}`} by="0 0.05" />
        </OnFace>
        <OnFace face="right" at={[W, D, TOP]} data-paint="charcoal">
          <Pressed x={0.62} y={0.62} w={D - BACKING - 1.12} h={H - 1.24} />
          <Joint d={`M${D - BACKING} 0.05V${H - 0.05}`} by="0.05 0" />
          {/* a hand hold: it takes two people to move one of these */}
          <Recess face="right" x={GRASP.x} y={GRASP.y} w={GRASP.w} h={GRASP.h} r={0.3} depth={0.42} paint="charcoal" floor="glass" />
          <path data-shade="" d={`M${GRASP.x + 0.3} ${GRASP.y + GRASP.h + 0.04}h${GRASP.w - 0.6}`} stroke="var(--rim)" strokeWidth={0.05} strokeLinecap="round" opacity={0.6} />
        </OnFace>
        {/* the far edges, caught by the light behind, so the body never sinks into a dark page */}
        <path data-shade="" d={OUTLINE} data-paint="charcoal" fill="none" stroke="var(--rim)" strokeWidth={0.9} strokeLinejoin="round" opacity={0.55} />

        {/* the front frame: a heat seal let into it, round the mouth */}
        <OnFace face="left" at={[0, D, TOP]} data-paint="charcoal">
          <rect data-shade="" x={x0 - 0.36} y={TOP - z1 - 0.36} width={x1 - x0 + 0.72} height={z1 - z0 + 0.72} rx={0.24} fill="none" stroke="var(--rim)" strokeWidth={0.04} opacity={0.35} transform="translate(0.02 0.1)" />
          <rect x={x0 - 0.36} y={TOP - z1 - 0.36} width={x1 - x0 + 0.72} height={z1 - z0 + 0.72} rx={0.24} fill="none" stroke="var(--seam)" strokeWidth={0.15} />
        </OnFace>

        {/* the room, and what is kept in it */}
        <g clipPath={`url(#${id}mouth)`} data-paint="grey">
          <path d={REAR} fill="var(--left)" />
          <path d={SIDE} fill="var(--right)" />
          <path d={FLOOR} fill="var(--top)" />
          <path data-shade="" d={OPENING} fill={`url(#${id}deep)`} />
          {kept.slice(0, 2).map((_, i) => box(i))}
          <Block x={x0} y={BACK} w={x1 - x0} d={SHELF.front - BACK} r={0.02} z={SHELF.z} h={SHELF.h} bevel={0.03} paint="grey" />
          {kept.slice(2).map((_, i) => box(i + 2))}
          <OnFace face="left" at={[x0, D, z1]}>
            <rect data-shade="" width={x1 - x0} height={1.7} fill={`url(#${id}lintel)`} style={{ pointerEvents: "none" }} />
            <path data-shade="" d={`M0 ${z1 - z0}V0H${x1 - x0}`} fill="none" stroke="#000" strokeWidth={0.1} opacity={0.6} />
          </OnFace>
          <path data-shade="" ref={gloom} d={OPENING} fill="#08090a" style={{ opacity: 0, pointerEvents: "none" }} />
        </g>
        <OnFace face="left" at={[x0, D, z1]} data-paint="charcoal">
          <path data-shade="" d={`M0 ${z1 - z0}H${x1 - x0}V0`} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
        </OnFace>

        {outline ? <path d={OPENING} fill="none" /> : null}

        {/* the arms that carry the hinge pins */}
        {[TOP - 2.6, FOOT + 1.3].map((z) => (
          <Block key={z} x={-0.02} y={D} w={0.3} d={PIN.y - D} r={0.02} z={z + 0.32} h={0.66} bevel={0.03} paint="charcoal" />
        ))}

        <g ref={door} {...parts.hover("door", FEEL.solid)} data-hot="press" onClick={work}>
          <g ref={plug} data-paint="grey">
            <OnDoor lay={lid(PLUG.u0, -back, PLUG.z1)}>
              <rect width={pw} height={deep} fill="var(--top)" />
            </OnDoor>
            <OnDoor lay={end(PLUG.u1, -back, PLUG.z1)} side="end">
              <rect width={deep} height={ph} fill={WALL} />
              <path data-shade="" d={`M0.03 0V${ph}`} stroke="#000" strokeWidth={0.09} opacity={0.4} />
            </OnDoor>
            {[...BOLTS].reverse().map((z) => (
              <Bolt key={z} z={z} />
            ))}
            <g ref={(el) => { faces.current.in = el; }}>
              <OnDoor lay={inner(PLUG.u1, -SLAB - PLUG.deep, PLUG.z1)} side="inner">
                <rect width={pw} height={ph} fill={WALL} />
                <rect data-shade="" width={pw} height={ph} fill={`url(#${id}sheet)`} />
                <path data-shade="" d={`M0 ${ph}V0H${pw}`} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
                {/* the cover over the boltwork */}
                <rect data-shade="" x={0.5} y={0.5} width={pw - 1} height={ph - 1} rx={0.16} fill="none" stroke="var(--rim)" strokeWidth={0.04} opacity={0.5} transform="translate(0.02 0.05)" />
                <rect x={0.5} y={0.5} width={pw - 1} height={ph - 1} rx={0.16} fill="none" stroke="var(--seam)" strokeWidth={0.05} />
                {[0.95, pw - 0.95].map((x) => [0.95, ph / 2, ph - 0.95].map((y) => <Screw key={`${x}${y}`} x={x} y={y} r={0.15} turn={(x * 37 + y * 23) % 90} />))}
                <g transform={`translate(${pw / 2 - 2.15} 1.75)`} data-paint="paper">
                  <rect y={named ? 0 : 1.06} width={4.3} height={named ? 2.5 : 1.6} rx={0.1} fill="var(--right)" />
                  <Words x={0.3} y={0.72} width={3.7} size={0.92} weight={740} stretch={108} align="middle">
                    {brand}
                  </Words>
                  {named ? <path d="M0.3 1.32h3.7" stroke="var(--print)" strokeWidth={0.04} opacity={outline ? 1 : 0.5} /> : null}
                  <Words x={0.3} y={1.64} width={3.7} size={0.34} weight={600} align="middle">
                    Fire resistant 60 min
                  </Words>
                  <Words x={0.3} y={2.08} width={3.7} size={0.34} weight={600} align="middle" tone={outline ? "ink" : "soft"}>
                    Class 350 to 927 °C
                  </Words>
                </g>
              </OnDoor>
            </g>
          </g>

          <g ref={slab} data-paint="charcoal">
            <OnDoor lay={lid(0, 0, TOP)}>
              <rect width={W} height={back} fill="var(--top)" />
              <rect data-shade="" ref={(el) => { gaps.current[0] = el; }} y={SLAB} width={W} height={REVEAL + 0.03} fill="var(--seam)" />
            </OnDoor>
            <OnDoor lay={end(W, 0, TOP)} side="end">
              <rect width={back} height={H} fill={WALL} />
              <rect data-shade="" ref={(el) => { gaps.current[1] = el; }} x={SLAB} width={REVEAL + 0.03} height={H} fill="var(--seam)" />
              <path data-shade="" d={`M0 0H${SLAB}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
            </OnDoor>
            <g ref={(el) => { faces.current.out = el; }}>
              <OnDoor lay={outer(0, 0, TOP)} side="outer">
                <rect width={W} height={H} fill={WALL} />
                <rect data-shade="" width={W} height={H} fill={`url(#${id}sheet)`} />
                <path data-shade="" d={`M0 0H${W}V${H}`} fill="none" stroke="var(--rim)" strokeWidth={0.055} opacity={0.75} />
                <path data-shade="" d={`M0 0V${H}H${W}`} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.4} />
                {/* a pressed border */}
                <Pressed x={0.5} y={0.5} w={W - 1} h={H - 1} />

                {named ? (
                  <>
                    <g data-paint="brass">
                      <rect data-shade="" x={PLATE.x - 0.01} y={PLATE.y + 0.03} width={PLATE.w + 0.08} height={PLATE.h + 0.07} rx={0.17} fill="#000" opacity={0.5} />
                      <rect x={PLATE.x} y={PLATE.y} width={PLATE.w} height={PLATE.h} rx={0.15} fill={`url(#${id}brass)`} />
                      <rect data-shade="" x={PLATE.x + 0.025} y={PLATE.y + 0.025} width={PLATE.w - 0.05} height={PLATE.h - 0.05} rx={0.13} fill="none" stroke="var(--rim)" strokeWidth={0.05} />
                      <Words x={PLATE.x + 0.72} y={PLATE.y + PLATE.h / 2} width={PLATE.w - 1.44} size={0.96} weight={720} stretch={110} align="middle" finish={outline ? "print" : "engrave"}>
                        {brand}
                      </Words>
                    </g>
                    {[PLATE.x + 0.36, PLATE.x + PLATE.w - 0.36].map((x, i) => (
                      <Screw key={x} x={x} y={PLATE.y + PLATE.h / 2} r={0.13} turn={28 + i * 41} />
                    ))}
                  </>
                ) : null}
                <circle data-shade="" cx={DIAL.u + 0.2} cy={TOP - DIAL.z + 0.3} r={DIAL.flange * 1.22} fill={`url(#${id}soft)`} />
                <circle data-shade="" cx={WHEEL.u + 0.2} cy={TOP - WHEEL.z + 0.3} r={0.95} fill={`url(#${id}soft)`} />
                <g transform={`translate(${WHEEL.u + 0.42} ${TOP - WHEEL.z + 0.55})`} data-shade="" opacity={0.26}>
                  <g ref={cast}>
                    {[0, 120, 240].map((turn) => (
                      <g key={turn} transform={`rotate(${-turn})`}>
                        <path d={`M0 0H${WHEEL.reach}`} stroke="#000" strokeWidth={0.3} />
                        <circle cx={WHEEL.reach} r={0.3} />
                      </g>
                    ))}
                  </g>
                </g>
              </OnDoor>
            </g>
            {/* the inside of the slab, round the plug */}
            <InsideOfSlab />
          </g>

          <g ref={works}>
            {[FOOT + 1.3, TOP - 2.6].map((z) => (
              <g key={z}>
                <Cylinder x={PIN.x} y={PIN.y} radius={0.28} z={z} h={0.62} bevel={0} paint="steel" />
                <Cylinder x={PIN.x} y={PIN.y} radius={0.28} z={z + (outline ? 0.62 : 0.65)} h={0.62} bevel={0} paint="steel" />
              </g>
            ))}

            <g {...parts.hover("dial", FEEL.loose)}>
              <Round bar={{ at: [DIAL.u, 0, DIAL.z], axis: "n", r: DIAL.flange, long: 0.16 }} paint="black" />
              <OnDoor lay={outer(DIAL.u, 0.16, DIAL.z)} data-paint="black">
                <circle r={DIAL.flange} fill="var(--left)" />
                <circle data-shade="" r={DIAL.flange - 0.025} fill="none" stroke="var(--rim)" strokeWidth={0.05} />
                <path d={outline ? `M0 ${-DIAL.r - 0.05}V${-DIAL.flange + 0.05}` : `M0 ${-DIAL.r - 0.02}l-0.1 -0.17h0.2Z`} fill="#f2f1ec" />
              </OnDoor>
              <Round bar={{ at: [DIAL.u, 0.16, DIAL.z], axis: "n", r: DIAL.r, long: 0.2 }} />
              <OnDoor lay={outer(DIAL.u, 0.36, DIAL.z)} data-paint="steel">
                <circle r={DIAL.r} fill="var(--rim)" />
                <circle data-shade="" r={DIAL.r - 0.03} fill={`url(#${id}turned)`} />
                <g ref={(el) => { dials.current[0] = el; }}>
                  <path data-shade="" d={FINE} stroke="var(--seam)" strokeWidth={0.022} />
                  <path d={outline ? LINE_TENS : TENS} stroke="var(--print)" strokeWidth={0.04} />
                  {Array.from({ length: 10 }, (_, i) => (
                    <text key={i} transform={`rotate(${i * 36})`} y={-DIAL.r + 0.42} textAnchor="middle" style={{ fontSize: 0.23, fontWeight: 700, fontStretch: "92%" }}>
                      {i * 10}
                    </text>
                  ))}
                </g>
                <circle data-shade="" cx={0.07} cy={0.1} r={DIAL.knob + 0.14} fill={`url(#${id}soft)`} />
              </OnDoor>
              <Round bar={{ at: [DIAL.u, 0.36, DIAL.z], axis: "n", r: DIAL.knob, long: 0.5 }} />
              <OnDoor lay={outer(DIAL.u, 0.86, DIAL.z)} data-paint="steel">
                <circle r={DIAL.knob} fill="var(--rim)" />
                <circle data-shade="" r={DIAL.knob - 0.03} fill={`url(#${id}turned)`} />
                <g ref={(el) => { dials.current[1] = el; }}>
                  <path data-shade="" d={GRIP} stroke="var(--seam)" strokeWidth={0.035} />
                  <path d={`M0 ${-DIAL.knob + 0.16}v0.2`} stroke="var(--seam)" strokeWidth={0.07} strokeLinecap="round" />
                </g>
              </OnDoor>
            </g>

            <g {...parts.hover("wheel", FEEL.heavy)} data-paint="steel">
              <OnDoor lay={outer(WHEEL.u, WHEEL.n, WHEEL.z)}>
                <circle r={WHEEL.reach + WHEEL.ball} fill="transparent" />
              </OnDoor>
              <Round bar={{ at: [WHEEL.u, 0, WHEEL.z], axis: "n", r: WHEEL.hub + 0.24, long: 0.14 }} />
              <OnDoor lay={outer(WHEEL.u, 0.14, WHEEL.z)}>
                <circle r={WHEEL.hub + 0.24} fill="var(--rim)" />
                <circle data-shade="" r={WHEEL.hub + 0.21} fill={`url(#${id}turned)`} />
              </OnDoor>
              {[0, 1, 2].map((i) => <Rod key={i} ball={`${id}ball`} set={(el) => { rods.current[i] = el; }} />)}
              <Round bar={{ at: [WHEEL.u, 0.14, WHEEL.z], axis: "n", r: WHEEL.hub, long: 0.78 }} />
              <OnDoor lay={outer(WHEEL.u, 0.92, WHEEL.z)}>
                <circle r={WHEEL.hub} fill="var(--rim)" />
                <circle data-shade="" r={WHEEL.hub - 0.04} fill={`url(#${id}turned)`} />
                <circle r={0.2} fill="none" stroke="var(--seam)" strokeWidth={0.035} opacity={outline ? 1 : 0.6} />
              </OnDoor>
              {[3, 4, 5].map((i) => <Rod key={i} ball={`${id}ball`} set={(el) => { rods.current[i] = el; }} />)}
            </g>
          </g>
        </g>
      </Figure>
    </Hinged.Provider>
  );
}

function InsideOfSlab() {
  const back = backOf(useOutline());
  const el = React.useRef<SVGGElement>(null);
  useHinged((open) => {
    if (el.current) el.current.style.display = open > EDGE_ON ? "" : "none";
  });
  return (
    <g ref={el}>
      <OnDoor lay={inner(W, -back, TOP)} side="inner">
        <rect width={W} height={H} fill={WALL} />
        <rect data-shade="" x={W - PLUG.u1 - 0.12} y={TOP - PLUG.z1 - 0.12} width={PLUG.u1 - PLUG.u0 + 0.24} height={PLUG.z1 - PLUG.z0 + 0.24} rx={0.1} fill="#000" opacity={0.4} />
        <path data-shade="" d={`M0 ${H}V0H${W}`} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
      </OnDoor>
    </g>
  );
}

/** One spoke. A round bar looks the same width from anywhere, so it is a line with a width. */
function Rod({ set, ball }: { set: (el: SVGGElement | null) => void; ball: string }) {
  const outline = useOutline();
  return (
    <g ref={set}>
      <line data-tube={outline ? "edge" : undefined} stroke="color-mix(in oklab, var(--right) 70%, var(--seam))" strokeWidth={WHEEL.rod * 2 * K} />
      <line data-tube={outline ? "core" : undefined} stroke="var(--left)" strokeWidth={outline ? WHEEL.rod * 2 * K - 2.2 : WHEEL.rod * 1.35 * K} />
      <line data-shade="" stroke="var(--rim)" strokeWidth={WHEEL.rod * 0.45 * K} />
      <circle r={WHEEL.ball * K} fill={`url(#${ball})`} />
    </g>
  );
}
