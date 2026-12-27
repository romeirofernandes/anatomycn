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
  mix,
  OnFace,
  type Paint,
  place,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import {
  extrude,
  insetPlan,
  iso,
  pathOf,
  ringOf,
  sideMatrix,
  topMatrix,
  towardViewer,
  type Flat,
  type Plane,
  type Point3,
  type Projection,
} from "@/components/anatomy/iso-kit";

export type PassportProps = FigureBaseProps & {
  name?: string;
  role?: string;
  /** what the stamp says */
  stamp?: string;
  date?: string;
  /** whose document it is: the header, and the plate on the stamp */
  brand?: string;
  /** the captions over the name, the role and the date */
  fields?: string[];
};

const FIELDS = ["Name", "Role", "Issued"];

/*
  A passport-size booklet, 125 x 88 mm a page, open flat with its spine away from
  the reader, and a steel self-inking stamp with a turned beech handle: 62 x 36 mm
  of rubber, 95 mm tall. One unit is 10 mm.
*/
const W = 12.5;
const PAGE = 8.8;
const D = PAGE * 2;
const COVER = 0.1;
const TOP = 0.44;
const CORNER = 0.34;

const FOOT = { x: -3.6, y: -2.25, w: 7.2, d: 4.5, r: 0.5 };
const FRAME = { x: -3.35, y: -1.95, w: 6.7, d: 3.9, r: 0.26 };
const FOOT_H = 0.55;
const FRAME_H = 4.3;
const COLLAR = FRAME_H + 0.2;
const TRAVEL = 1;
const GRIP = COLLAR + TRAVEL + 0.1;
const GRIP_H = 3.9;
const TALL = GRIP + GRIP_H;

/** where the stamp waits, where it lands, and how high it is carried */
const HOME: Plane = [5.7, -3.9];
const MARK: Plane = [6.3, 4.15];
const CARRY = 1.3;
/** nobody holds a stamp dead square */
const TURN = -14;

const VIEW = viewOf(
  [
    ...cornersOf(-0.18, -0.18, 0, W + 0.36, D + 0.36, COVER),
    ...cornersOf(HOME[0] - 3.9, HOME[1] - 2, 0, 7.8, 4, 1),
    // at the top of its lift the handle may use a little of the margin
    [HOME[0], HOME[1], TALL + CARRY * 0.6],
  ],
  24,
);
const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);

/* the stamp has a camera of its own: the same one, walked round by its turn */
const STAMP: Projection = { ...VIEW, origin: at(HOME[0], HOME[1], 0), azimuth: 45 - TURN };
const on = (x: number, y: number, z: number) => iso([x, y, z], STAMP);

/* ————————————————————————————— the booklet ————————————————————————————— */

/** pages roll down into the spine */
const heightAt = (y: number) => COVER + (TOP - COVER) * (1 - 0.74 * (1 - Math.min(1, Math.abs(y - PAGE) / 1.15)) ** 2.2);

const ROLL = Array.from({ length: 11 }, (_, i) => (i / 10) * 1.15);
/** from the spine out along one side, round both corners, and back to the spine */
function leaf(side: 1 | -1) {
  const edge = side > 0 ? D : 0;
  const down = ROLL.map((by) => PAGE + side * by);
  const arc = (left: boolean) =>
    Array.from({ length: 7 }, (_, i): Plane => {
      const a = (i / 6) * (Math.PI / 2);
      const [cx, cy] = [left ? CORNER : W - CORNER, edge - side * CORNER];
      return [cx + (left ? -1 : 1) * CORNER * Math.cos(a), cy + side * CORNER * Math.sin(a)];
    });
  const left = [...down.map((y): Plane => [0, y]), ...arc(true)];
  const right = [...arc(false).reverse(), ...down.reverse().map((y): Plane => [W, y])];
  return { left, right };
}
const over = (points: Plane[], part = 1) => points.map(([x, y]) => at(x, y, mix(COVER, heightAt(y), part)));
const [FAR, NEAR] = [leaf(-1), leaf(1)];
const sheetOf = ({ left, right }: typeof FAR) => pathOf([...over(left), ...over(right)], true);
const FAR_TOP = sheetOf(FAR);
const NEAR_TOP = sheetOf(NEAR);
/** the edges of the pages the reader can see */
const EDGE = {
  far: FAR.right.slice(3),
  near: [...NEAR.left.slice(-4), ...NEAR.right],
};
const wallOf = (points: Plane[]) => pathOf([...over(points), ...over(points, 0).reverse()], true);

/** the engine-turned rose printed under a page, so it can't be copied */
const ROSE = Array.from({ length: 6 }, (_, k) => {
  const points = Array.from({ length: 145 }, (_, i) => {
    const a = (i / 144) * Math.PI * 2;
    const r = 2.35 + 0.95 * Math.cos(8 * a + (k * Math.PI * 2) / 6);
    return `${i ? "L" : "M"}${(r * 1.35 * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  });
  return `${points.join("")}Z`;
}).join("");

/* ————————————————————————————— the strip a machine reads ————————————————————————————— */

const LENGTH = 44;
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f']/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<")
    .replace(/^<+|<+$/g, "");
const pad = (text: string, length: number) => text.slice(0, length).padEnd(length, "<");
/** the real check digit: weights of 7, 3 and 1 */
const check = (text: string) =>
  [...text].reduce((sum, one, i) => sum + (one === "<" ? 0 : parseInt(one, 36)) * [7, 3, 1][i % 3]!, 0) % 10;

function strip(name: string, role: string, date: string, brand: string) {
  const words = plain(name).split("<");
  const last = words.pop() ?? "";
  const house = pad(plain(brand), 3);
  const number = String([...plain(name + role)].reduce((sum, one) => (sum * 31 + one.charCodeAt(0)) % 90000000, 7) + 10000000);
  const serial = `${house[0] === "<" ? "P" : house[0]}${number}`;
  const day = pad(plain(date).replace(/</g, ""), 9);
  const body = `${serial}${check(serial)}${house}${day}${check(day)}${pad(plain(role), LENGTH - 24)}`;
  return { serial, lines: [pad(`P<${house}${last}<<${words.join("<")}`, LENGTH), `${body}${check(body)}`] };
}

/* ————————————————————————————— the stamp's own solids ————————————————————————————— */

const BANDS = [0.25, 0.5, 0.75, 1];

/** the kit's block, for a camera that isn't the figure's */
function Solid({ x, y, w, d, r, z, h, bevel, paint }: { x: number; y: number; w: number; d: number; r: number; z: number; h: number; bevel: number; paint: Paint }) {
  const outline = useOutline();
  const id = React.useId();
  const shape = React.useMemo(() => {
    const plan = { x, y, w, d, r };
    const steps = r > 0.6 ? 12 : 6;
    const ring = ringOf(plan, steps);
    const [vx, vy] = towardViewer(STAMP);
    const stops: { px: number; lit: number }[] = [];
    ring.forEach(([ax, ay], i) => {
      const [bx, by] = ring[(i + 1) % ring.length]!;
      const length = Math.hypot(bx - ax, by - ay);
      if (length < 1e-6) return;
      const [nx, ny] = [(by - ay) / length, -(bx - ax) / length];
      if (nx * vx + ny * vy <= 1e-6) return;
      const lit = Math.min(1, Math.max(0, (ny - nx) / 2 + 0.5));
      const [a, b] = [on(ax, ay, 0)[0], on(bx, by, 0)[0]];
      if (length > 1) stops.push({ px: a, lit }, { px: b, lit });
      else stops.push({ px: (a + b) / 2, lit });
    });
    stops.sort((p, q) => p.px - q.px);
    const roll = (part: number) => {
      const a = (part * Math.PI) / 2;
      return { ring: ringOf(insetPlan(plan, bevel * (1 - Math.cos(a))), steps), z: z + h - bevel + bevel * Math.sin(a) };
    };
    const last = roll(1);
    const k = Math.min(r, w / 2, d / 2) * (1 - Math.SQRT1_2);
    return {
      stops,
      walls: extrude(ring, z, h - bevel, STAMP).fill,
      bands: BANDS.map((part) => extrude(roll(part).ring, z + h - bevel, roll(part).z - (z + h - bevel), STAMP).fill),
      top: extrude(last.ring, last.z, 0, STAMP).top,
      rim: extrude(last.ring, last.z - 0.001, 0.001, STAMP).crease,
      whole: extrude(ring, z, h, STAMP),
      near: r < Math.min(w, d) * 0.3 ? pathOf([on(x + w - k, y + d - k, z), on(x + w - k, y + d - k, z + h)]) : "",
    };
  }, [x, y, w, d, r, z, h, bevel]);

  if (outline)
    return (
      <g data-paint={paint}>
        <path d={shape.whole.fill} fill="var(--left)" />
        <path d={shape.whole.top} fill="var(--top)" />
        {shape.near ? <path d={shape.near} fill="none" /> : null}
      </g>
    );
  const [from, to] = [shape.stops[0]!.px, shape.stops.at(-1)!.px];
  const tones = (name: string, lift: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={from} x2={to} y1={0} y2={0}>
      {shape.stops.map(({ px, lit }, i) => (
        <stop
          key={i}
          offset={(px - from) / (to - from)}
          style={{ stopColor: `color-mix(in oklab, var(--top) ${lift * 100}%, color-mix(in oklab, var(--left) ${Math.round(lit * 100)}%, var(--right)))` }}
        />
      ))}
    </linearGradient>
  );
  return (
    <g data-paint={paint}>
      {tones("w", 0)}
      {BANDS.map((part, i) => (
        <React.Fragment key={i}>{tones(`b${i}`, part ** 1.2 * 0.94)}</React.Fragment>
      ))}
      <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0.7">
        <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--top) 86%, var(--rim))" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--top) 90%, var(--left))" }} />
      </linearGradient>
      <path d={shape.walls} fill={`url(#${id}w)`} />
      {shape.bands.map((d1, i) => (
        <path key={i} d={d1} fill={`url(#${id}b${i})`} />
      ))}
      <path d={shape.top} fill={`url(#${id}t)`} />
      <path className="figure-rim" d={shape.rim} />
    </g>
  );
}

const Post = ({ radius, ...rest }: { radius: number; z: number; h: number; bevel: number; paint: Paint }) => (
  <Solid x={-radius} y={-radius} w={radius * 2} d={radius * 2} r={radius} {...rest} />
);

/* the handle, as a turner would mark it out: height, then radius */
const TURNED: Plane[] = [
  [0.3, 0.8], [0.46, 0.86], [0.62, 0.76], [0.86, 0.58], [1.24, 0.5], [1.7, 0.58], [2.2, 0.86], [2.7, 1.14], [3.1, 1.26], [3.45, 1.17], [3.72, 0.86], [3.86, 0.46], [3.9, 0.02],
];
const UNIT_X = (on(1, 0, 0)[0] - on(0, 0, 0)[0]) / Math.sin(((45 - TURN) * Math.PI) / 180);
const AXIS = on(0, 0, 0)[0];

/** everything a spinning profile covers: the widest of its rings at every height on screen */
function turned(profile: Plane[]) {
  const rings: { y: number; a: number }[] = [];
  for (let i = 0; i < profile.length - 1; i++) {
    const [p0, p1, p2, p3] = [profile[Math.max(0, i - 1)]!, profile[i]!, profile[i + 1]!, profile[Math.min(profile.length - 1, i + 2)]!];
    for (let k = 0; k <= 60; k++) {
      const t = k / 60;
      const [z, r] = [0, 1].map(
        (n) => 0.5 * (2 * p1[n]! + (p2[n]! - p0[n]!) * t + (2 * p0[n]! - 5 * p1[n]! + 4 * p2[n]! - p3[n]!) * t * t + (3 * p1[n]! - p0[n]! - 3 * p2[n]! + p3[n]!) * t ** 3),
      ) as [number, number];
      rings.push({ y: on(0, 0, GRIP + z)[1], a: Math.max(0, r) * UNIT_X });
    }
  }
  const [low, high] = [Math.min(...rings.map((one) => one.y - one.a / 2)), Math.max(...rings.map((one) => one.y + one.a / 2))];
  const side: Flat[] = Array.from({ length: 91 }, (_, i) => {
    // closer together at the ends, where the outline turns fastest
    const y = mix(low, high, (1 - Math.cos((i / 90) * Math.PI)) / 2);
    const half = Math.max(0, ...rings.map((one) => (one.a ? one.a * Math.sqrt(Math.max(0, 1 - ((y - one.y) / (one.a / 2)) ** 2)) : 0)));
    return [half, y];
  });
  const line = [...side.map(([half, y]): Flat => [AXIS + half, y]), ...side.map(([half, y]): Flat => [AXIS - half, y]).reverse()];
  // finer than the kit's tenth of a pixel, which shows on a curve this gentle
  return `M${line.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`;
}
const HANDLE = turned(TURNED);

/** the near half of a ring round the handle */
const groove = (z: number, r: number) => {
  const y = on(0, 0, GRIP + z)[1];
  const a = r * UNIT_X;
  return `M${AXIS - a} ${y}A${a} ${a / 2} 0 0 0 ${AXIS + a} ${y}`;
};

function Handle() {
  const id = React.useId();
  const outline = useOutline();
  const [y0, y1] = [on(0, 0, GRIP + GRIP_H)[1], on(0, 0, GRIP + 0.3)[1]];
  const wide = 1.26 * UNIT_X;
  const waist = 0.88 * UNIT_X;
  const across = (name: string, half: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={AXIS - half} x2={AXIS + half} y1={0} y2={half * 0.35}>
      <stop offset="0" stopColor="#c08e55" />
      <stop offset="0.2" stopColor="#dbae76" />
      <stop offset="0.4" stopColor="#d8a96f" />
      <stop offset="0.75" stopColor="#ad7b46" />
      <stop offset="1" stopColor="#8a5d32" />
    </linearGradient>
  );
  return (
    <g data-paint="cardboard">
      {across("wide", wide)}
      {across("waist", waist)}
      <linearGradient id={`${id}low`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={mix(y0, y1, 0.34)} y2={mix(y0, y1, 0.74)}>
        <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
        <stop offset="1" stopColor="#ffffff" />
      </linearGradient>
      <mask id={`${id}mask`} maskUnits="userSpaceOnUse" x={AXIS - 80} y={y0 - 60} width={160} height={240}>
        <rect x={AXIS - 80} y={y0 - 60} width={160} height={240} fill={`url(#${id}low)`} style={outline ? { stroke: "none" } : undefined} />
      </mask>
      {/* the underside of the grip turns away from the light */}
      <linearGradient id={`${id}under`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={mix(y0, y1, 0.3)} y2={mix(y0, y1, 0.92)}>
        <stop offset="0" stopColor="#4c2c10" stopOpacity={0} />
        <stop offset="0.5" stopColor="#4c2c10" stopOpacity={0.34} />
        <stop offset="1" stopColor="#4c2c10" stopOpacity={0} />
      </linearGradient>
      <radialGradient id={`${id}shine`}>
        <stop offset="0" stopColor="#fff6e6" stopOpacity={0.85} />
        <stop offset="0.35" stopColor="#ffeed2" stopOpacity={0.36} />
        <stop offset="1" stopColor="#ffeed2" stopOpacity={0} />
      </radialGradient>
      <path d={HANDLE} fill={`url(#${id}wide)`} />
      <g data-shade="">
        <path d={HANDLE} fill={`url(#${id}waist)`} mask={`url(#${id}mask)`} />
        <path d={HANDLE} fill={`url(#${id}under)`} />
        <ellipse cx={AXIS - wide * 0.3} cy={mix(y0, y1, 0.13)} rx={wide * 0.6} ry={wide * 0.46} transform={`rotate(-22 ${AXIS - wide * 0.3} ${mix(y0, y1, 0.13)})`} fill={`url(#${id}shine)`} />
        <path d={groove(0.7, 0.71)} fill="none" stroke="#6d431d" strokeWidth={1.1} opacity={0.75} />
        <path d={groove(0.66, 0.73)} fill="none" stroke="#f0cd9b" strokeWidth={0.8} opacity={0.6} />
      </g>
    </g>
  );
}

/** the rod only exists above its collar */
const ROD = (() => {
  const [x, y] = on(0, 0, COLLAR);
  const a = 0.42 * UNIT_X;
  return `M${x - a} ${y}A${a} ${a / 2} 0 0 0 ${x + a} ${y}H${x + 90}V-900H${x - 90}V${y}Z`;
})();

const ROD_FOOT = (() => {
  const [x, y] = on(0, 0, COLLAR);
  const a = 0.4 * UNIT_X;
  return `M${x - a} ${y}A${a} ${a / 2} 0 0 0 ${x + a} ${y}`;
})();

const WINDOW = { x0: -2.75, x1: 2.75, z0: 0.8, z1: 2.66, y: FRAME.y + FRAME.d, deep: 1.5 };

/** through the window in the frame: the ink pad, and the rubber that swings down past it */
function Works({ ref }: { ref: React.Ref<SVGGElement> }) {
  const id = React.useId();
  const outline = useOutline();
  const { x0, x1, z0, z1, y, deep } = WINDOW;
  const hole = pathOf([on(x0, y, z1), on(x1, y, z1), on(x1, y, z0), on(x0, y, z0)], true);
  const face = (x: number, yy: number, z: number) => sideMatrix([x, yy], z, STAMP, "left");
  return (
    <g>
      <clipPath id={id}>
        <path d={hole} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={hole} fill="#17181a" />
        <path data-shade="" d={pathOf([on(x0, y, z0), on(x1, y, z0), on(x1, y - deep, z0), on(x0, y - deep, z0)], true)} fill="#2b2d31" />
        <path data-shade="" d={pathOf([on(x0, y, z0), on(x0, y - deep, z0), on(x0, y - deep, z1), on(x0, y, z1)], true)} fill="#222427" />
        <g ref={ref}>
          <g transform={face(-2.45, y - 0.7, 2.02)} data-paint="grey">
            <rect width={4.9} height={0.86} fill="var(--left)" />
            <rect data-shade="" width={4.9} height={0.1} fill="var(--top)" />
            <rect data-shade="" y={0.66} width={4.9} height={0.2} fill="#1b1b1d" />
          </g>
        </g>
        <g transform={face(-2.6, y - 0.22, z1 + 0.2)} data-paint="accent">
          <rect width={5.2} height={0.72} rx={0.06} fill="var(--left)" />
          <rect data-shade="" y={0.62} width={5.2} height={0.1} fill="var(--right)" />
        </g>
      </g>
      <path d={hole} fill="none" stroke="#4c5057" strokeWidth={1.1} strokeLinejoin="round" />
      {outline ? null : <path data-shade="" d={pathOf([on(x0, y, z0), on(x1, y, z0), on(x1, y, z1)])} fill="none" stroke="#ffffff" strokeWidth={0.9} opacity={0.75} transform="translate(0.4 0.9)" />}
    </g>
  );
}

/* ————————————————————————————— ink ————————————————————————————— */

/* ink on paper is a shade deeper than the colour in the pad */
const WET = "color-mix(in oklab, var(--accent) 88%, #14100a)";
const INK = { w: 6.2, h: 3.6 };

function Mark({ word, date }: { word: string; date: string }) {
  const outline = useOutline();
  const ink = { fill: WET };
  const line = { fill: "none", stroke: WET } as const;
  const dated = date.trim() !== "";
  return (
    <g>
      <rect x={-INK.w / 2} y={-INK.h / 2} width={INK.w} height={INK.h} rx={0.42} strokeWidth={0.15} {...line} />
      <rect x={-INK.w / 2 + 0.25} y={-INK.h / 2 + 0.25} width={INK.w - 0.5} height={INK.h - 0.5} rx={0.24} strokeWidth={0.045} {...line} />
      <Words x={-2.5} y={dated ? -0.42 : 0} width={5} size={1.32} exact weight={800} stretch={104} align="middle" style={ink}>
        {word}
      </Words>
      {dated ? (
        <>
          <path d="M-2.35 0.42H2.35" strokeWidth={0.045} {...line} />
          <Words x={-2.3} y={0.94} width={4.6} size={outline ? 0.6 : 0.62} exact weight={680} stretch={106} align="middle" style={ink}>
            {date}
          </Words>
        </>
      ) : null}
    </g>
  );
}

/* ————————————————————————————— the timing ————————————————————————————— */

const HIT = 1.38;
const HOME_AT = 3.3;
const STILL = 3.9;
const DURATION = 7.6;

const FLAP = 2.5;
const HINGE: [Point3, Point3] = [[W - FLAP, 0, TOP], [W, FLAP, TOP]];

export function Passport({
  name = "Robin Hale",
  role = "Founding member",
  stamp = "Approved",
  date = "12 Oct 2026",
  brand = "Acme",
  fields = FIELDS,
  accent = "#2f56c9",
  playing = true,
  outline = false,
  ...rest
}: PassportProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const els = React.useRef<Record<string, SVGElement | null>>({});
  const hold = (key: string) => (el: SVGElement | null) => {
    els.current[key] = el;
  };
  const clock = React.useRef(STILL);
  const id = React.useId();
  const parts = useParts();

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const get = (key: string) => els.current[key] ?? null;

      const go = during(now, 0.28, 0.82) - during(now, 2.2, 0.86);
      const high =
        CARRY * during(now, 0.08, 0.5) -
        (CARRY - TOP) * during(now, HIT - 0.2, 0.2, ease.in) +
        (CARRY - TOP) * during(now, 1.98, 0.46) -
        CARRY * during(now, HOME_AT - 0.7, 0.7);
      const push = during(now, HIT - 0.02, 0.13, ease.out) - during(now, 1.76, 0.3);
      const by: Point3 = [(MARK[0] - HOME[0]) * go, (MARK[1] - HOME[1]) * go, high];
      // the pages are a cushion: they give under the blow
      const give = 0.1 * push;
      place(get("stamp"), VIEW, [by[0], by[1], by[2] - give]);
      place(get("hit"), VIEW, by);
      const pressed = Math.max(push, 0.55 * Math.max(0, parts.at("hand")));
      place(get("handle"), VIEW, [0, 0, -TRAVEL * pressed]);
      // the ferrule comes down over the line where the rod goes in
      get("collar")?.style.setProperty("visibility", pressed > 0.4 ? "hidden" : "");
      place(get("rubber"), VIEW, [0, 0, -0.62 * pressed]);
      place(get("pin"), VIEW, [0, 0, -TRAVEL * pressed]);
      const [px, py] = on(FOOT.x + FOOT.w, FOOT.y + FOOT.d, 0);
      get("rock")?.setAttribute("transform", `rotate(${(3.4 * parts.at("rock") * (1 - Math.min(1, high * 2 + go * 4))).toFixed(3)} ${px.toFixed(2)} ${py.toFixed(2)})`);

      const floor = TOP * Math.min(1, Math.max(0, (go - 0.25) * 4));
      const clear = Math.max(0, high - floor) / CARRY;
      for (const key of ["shadow", "near-shadow"]) place(get(key), VIEW, [by[0] + clear * 0.7, by[1] + clear * 0.7, floor]);
      get("near-shadow")?.style.setProperty("opacity", (1 - Math.min(1, clear * 1.6)).toFixed(3));
      get("shadow")?.style.setProperty("opacity", mix(0.75, 1, clear).toFixed(3));

      place(get("far"), VIEW, [0, 0, -give]);
      fade(get("ink"), now < HIT ? 1 - during(now, 0, 0.34, ease.linear) : 1, outline);

      // the corner lifts under a finger, and flutters when the stamp comes down
      const puff = during(now, HIT, 0.16, ease.out) - during(now, HIT + 0.16, 0.5);
      const lift = Math.max(0, parts.at("page") + 0.3 * puff);
      const flap = get("flap");
      if (flap) {
        const turn = lift * 0.82;
        const reach = FLAP / Math.SQRT2;
        const point = (part: number, aside: number): Flat => {
          const out = (reach * part * Math.cos(turn)) / Math.SQRT2;
          return at(W - FLAP / 2 + out + aside, FLAP / 2 - out + aside, TOP + reach * part * Math.sin(turn));
        };
        const [a, b] = [iso(HINGE[0], VIEW), iso(HINGE[1], VIEW)];
        const [flatTip, tip] = [at(W, 0, TOP), point(1, 0)];
        const toward = (from: Flat): Flat => [mix(from[0], flatTip[0], 0.5), mix(from[1], flatTip[1], 0.5)];
        const near = (from: Flat): Flat => {
          const c = toward(from);
          return [mix(tip[0], c[0], 0.16), mix(tip[1], c[1], 0.16)];
        };
        const p = ([x, y]: Flat) => `${x.toFixed(2)} ${y.toFixed(2)}`;
        const d = `M${p(a)}Q${p(toward(a))} ${p(near(a))}Q${p(tip)} ${p(near(b))}Q${p(toward(b))} ${p(b)}`;
        flap.style.display = lift < 0.04 ? "none" : "";
        get("flap-face")?.setAttribute("d", `${d}Z`);
        get("flap-edge")?.setAttribute("d", d);
        get("flap-gloom")?.style.setProperty("opacity", (0.3 * Math.min(1, lift)).toFixed(3));
        const curl = get("curl");
        curl?.setAttribute("x1", String((a[0] + b[0]) / 2));
        curl?.setAttribute("y1", String((a[1] + b[1]) / 2));
        curl?.setAttribute("x2", String(tip[0]));
        curl?.setAttribute("y2", String(tip[1]));
      }

      const sheen = parts.at("card");
      get("sheen")?.setAttribute("transform", `translate(${mix(-7, 15, sheen).toFixed(3)} 0)`);
    },
  });

  // pressed on its way, the stamp already coming down is the answer
  const again = () => {
    if (clock.current >= HOME_AT || clock.current < 0.05) jump(0);
  };

  const { serial, lines } = strip(name, role, date, brand);
  const soft = outline ? "ink" : "soft";
  const spine = (from: number, to: number) => ({ gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: from, y2: to, gradientTransform: topMatrix([0, 0], TOP, VIEW) }) as const;
  const values = [name, role, date];
  const cornerX = at(W, D, 0)[0];
  const [leftX, rightX] = [at(0, D, 0)[0], at(W, 0, 0)[0]];
  const spoken = [name, role, `${stamp} ${date}`.trim()].filter(Boolean).join(", ");

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`${brand ? `${brand} passport` : "A passport"} being stamped: ${spoken}`}>
      <defs>
        <linearGradient id={`${id}far`} {...spine(PAGE - 1.5, PAGE)}>
          <stop offset="0" stopColor="#3a372f" stopOpacity={0} />
          <stop offset="0.55" stopColor="#3a372f" stopOpacity={0.09} />
          <stop offset="1" stopColor="#3a372f" stopOpacity={0.42} />
        </linearGradient>
        <linearGradient id={`${id}near`} {...spine(PAGE, PAGE + 1.4)}>
          <stop offset="0" stopColor="#3a372f" stopOpacity={0.34} />
          <stop offset="0.4" stopColor="#3a372f" stopOpacity={0.07} />
          <stop offset="1" stopColor="#3a372f" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}wall`} data-paint="paper" gradientUnits="userSpaceOnUse" x1={leftX} x2={rightX} y1={0} y2={0}>
          <stop offset={0} stopColor="#efede7" />
          <stop offset={(cornerX - leftX) / (rightX - leftX) - 0.01} stopColor="#e9e6df" />
          <stop offset={(cornerX - leftX) / (rightX - leftX) + 0.01} stopColor="#c9c5bb" />
          <stop offset={1} stopColor="#cfcbc2" />
        </linearGradient>
        <linearGradient id={`${id}curl`} ref={hold("curl") as React.Ref<SVGLinearGradientElement>} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fdfcfa" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dedbd3" />
        </linearGradient>
        <linearGradient id={`${id}sheen`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={0.75} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}photo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe4e8" />
          <stop offset="1" stopColor="#c6cdd3" />
        </linearGradient>
        <linearGradient id={`${id}person`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#77828c" />
          <stop offset="1" stopColor="#525c66" />
        </linearGradient>
        <clipPath id={`${id}page`}>
          <path d={NEAR_TOP} />
        </clipPath>
        <clipPath id={`${id}rod`}>
          <path d={ROD} />
        </clipPath>
        <clipPath id={`${id}frame`}>
          <rect width={3.15} height={4.05} rx={0.14} />
        </clipPath>
      </defs>

      <Shadow x={-0.18} y={-0.18} w={W + 0.36} d={D + 0.36} r={0.45} />
      {outline ? (
        <path d={extrude(ringOf({ x: -0.3, y: -0.3, w: W + 0.6, d: D + 0.6, r: 0.55 }), 0, 0, VIEW).top} />
      ) : (
        <Block x={-0.18} y={-0.18} w={W + 0.36} d={D + 0.36} r={0.45} h={COVER} bevel={0.03} paint="charcoal" />
      )}

      {/* the far page: fresh, and where the stamp lands */}
      <g data-paint="paper">
        <path d={wallOf(EDGE.far)} fill={`url(#${id}wall)`} />
        {outline ? null : [0.3, 0.62].map((part) => <path key={part} d={pathOf(over(EDGE.far, part))} fill="none" stroke="var(--seam)" strokeWidth={0.7} opacity={0.8} />)}
        <g ref={hold("far") as React.Ref<SVGGElement>} {...parts.hover("page", FEEL.loose)} onClick={again} style={{ cursor: "pointer" }}>
          <path className="figure-edge" d={FAR_TOP} fill="#fcfbf8" />
          <OnFace face="top" at={[0, 0, TOP]} style={{ pointerEvents: "none" }}>
            <g data-shade="" fill="none" stroke="#6b7f92">
              <path d={ROSE} transform={`translate(${W / 2} 4.05)`} strokeWidth={0.03} opacity={0.22} />
            </g>
          </OnFace>
          <path data-shade="" d={FAR_TOP} fill={`url(#${id}far)`} style={{ pointerEvents: "none" }} />
          <g ref={hold("ink") as React.Ref<SVGGElement>} style={{ pointerEvents: "none" }}>
            <OnFace face="top" at={[0, 0, TOP]}>
              <g transform={`translate(${MARK[0]} ${MARK[1]}) rotate(${TURN})`}>
                <Mark word={stamp} date={date} />
              </g>
            </OnFace>
          </g>
          <g ref={hold("flap") as React.Ref<SVGGElement>} style={{ pointerEvents: "none" }}>
            <path data-shade="" ref={hold("flap-gloom") as React.Ref<SVGPathElement>} d={pathOf([iso(HINGE[0], VIEW), at(W - CORNER, 0, TOP), at(W - 0.1, 0.1, TOP), at(W, CORNER, TOP), iso(HINGE[1], VIEW)], true)} fill="#2a261f" />
            <path ref={hold("flap-face") as React.Ref<SVGPathElement>} fill={`url(#${id}curl)`} style={{ "--line": "transparent" } as React.CSSProperties} />
            <path className="figure-edge" ref={hold("flap-edge") as React.Ref<SVGPathElement>} fill="none" />
          </g>
        </g>
      </g>

      {/* the near page: who it belongs to */}
      <g data-paint="paper" {...parts.hover("card", FEEL.heavy)}>
        <path d={wallOf(EDGE.near)} fill={`url(#${id}wall)`} />
        {outline ? null : [0.3, 0.62].map((part) => <path key={part} d={pathOf(over(EDGE.near, part))} fill="none" stroke="var(--seam)" strokeWidth={0.7} opacity={0.8} />)}
        <path className="figure-edge" d={NEAR_TOP} fill="#f6f8f8" />
        <OnFace face="top" at={[0, PAGE, TOP]}>
          <Words x={0.75} y={1.42} width={7.2} size={1.02} weight={780} stretch={108}>
            {brand}
          </Words>
          <Words x={8.5} y={1.46} width={3.25} size={0.56} weight={560} stretch={106} align="end" tone={soft}>
            {serial}
          </Words>

          <g transform="translate(0.75 2.3)">
            <g clipPath={`url(#${id}frame)`}>
              <rect width={3.15} height={4.05} rx={0.14} fill={`url(#${id}photo)`} style={outline ? { stroke: "none" } : undefined} />
              <path d="M0.12 4.4C0.12 3.28 0.72 2.86 1.575 2.86S3.03 3.28 3.03 4.4Z" fill={`url(#${id}person)`} />
              <ellipse cx={1.575} cy={1.62} rx={0.74} ry={0.92} fill={`url(#${id}person)`} />
            </g>
            <rect width={3.15} height={4.05} rx={0.14} fill="none" stroke="#8d979f" strokeWidth={0.04} />
          </g>

          {values.map((value, i) => (
            <React.Fragment key={i}>
              <Words x={4.65} y={2.5 + i * 1.5} width={7.1} size={0.4} weight={560} stretch={106} tone={soft}>
                {fields[i] ?? ""}
              </Words>
              <Words x={4.65} y={3.06 + i * 1.5} width={7.1} size={i ? 0.72 : 0.82} weight={i ? 620 : 740} stretch={104}>
                {value}
              </Words>
            </React.Fragment>
          ))}

          <path d={`M0 6.82H${W}`} stroke="#8d979f" strokeWidth={0.035} opacity={outline ? 1 : 0.55} />
          {lines.map((line, i) => (
            <text
              key={i}
              x={0.75}
              y={7.6 + i * 0.66}
              textLength={11}
              style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', fontSize: "0.44px", fontWeight: 560, opacity: 0.88 }}
            >
              {line}
            </text>
          ))}
        </OnFace>
        <path data-shade="" d={NEAR_TOP} fill={`url(#${id}near)`} />
        {/* laminate: the light runs across it */}
        <g data-shade="" clipPath={`url(#${id}page)`} style={{ pointerEvents: "none" }}>
          <OnFace face="top" at={[0, PAGE, TOP]}>
            <g ref={hold("sheen") as React.Ref<SVGGElement>}>
              <path d={`M0 0H3.4L0.4 ${PAGE}H-3Z`} fill={`url(#${id}sheen)`} />
            </g>
          </OnFace>
        </g>
      </g>

      {/* the stamp */}
      <g ref={hold("shadow") as React.Ref<SVGGElement>}>
        <path className="figure-shadow" d={extrude(ringOf(FOOT), 0, 0, STAMP).top} transform="translate(-2 9)" style={{ filter: "blur(9px)" }} />
      </g>
      <g ref={hold("near-shadow") as React.Ref<SVGGElement>}>
        <path className="figure-shadow" data-close="" d={extrude(ringOf(FOOT), 0, 0, STAMP).top} transform="translate(0 2)" />
      </g>
      <g ref={hold("stamp") as React.Ref<SVGGElement>}>
        <g ref={hold("rock") as React.Ref<SVGGElement>}>
          <Solid {...FOOT} z={0} h={FOOT_H} bevel={0.14} paint="charcoal" />
          <Solid {...FRAME} z={FOOT_H} h={FRAME_H - FOOT_H} bevel={0.09} paint="steel" />
          <Works ref={hold("rubber") as React.Ref<SVGGElement>} />
          <g transform={sideMatrix([FRAME.x, FRAME.y + FRAME.d], FRAME_H, STAMP, "left")} data-paint="steel">
            <Words x={0.7} y={0.86} width={FRAME.w - 1.4} size={0.86} weight={760} stretch={110} align="middle" finish={outline ? "print" : "engrave"}>
              {brand}
            </Words>
          </g>
          {/* the pin that turns the rubber, in its slot */}
          <g transform={sideMatrix([FRAME.x + FRAME.w, FRAME.y + FRAME.d], FRAME_H, STAMP, "right")} data-paint="steel">
            <rect x={FRAME.d / 2 - 0.2} y={1.1} width={0.4} height={1.62} rx={0.2} fill="#1d1f22" />
            <path data-shade="" d={`M${FRAME.d / 2 + 0.2} 1.3V2.52A0.2 0.2 0 0 1 ${FRAME.d / 2} 2.72`} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.7} />
          </g>
          <g ref={hold("pin") as React.Ref<SVGGElement>}>
            <g transform={sideMatrix([FRAME.x + FRAME.w, FRAME.y + FRAME.d], FRAME_H, STAMP, "right")} data-paint="steel">
              <circle cx={FRAME.d / 2} cy={1.36} r={0.36} fill="var(--right)" stroke="var(--seam)" strokeWidth={0.05} />
              <circle data-shade="" cx={FRAME.d / 2 - 0.04} cy={1.32} r={0.25} fill="var(--top)" />
            </g>
          </g>

          <Post radius={0.95} z={FRAME_H} h={COLLAR - FRAME_H} bevel={0.07} paint="charcoal" />
          <g clipPath={`url(#${id}rod)`}>
            <g ref={hold("handle") as React.Ref<SVGGElement>}>
              <Post radius={0.4} z={COLLAR - 0.4} h={GRIP - COLLAR + 0.6} bevel={0.01} paint="steel" />
              <Post radius={0.82} z={GRIP} h={0.36} bevel={0.05} paint="steel" />
              <Handle />
            </g>
          </g>
          {outline ? <path ref={hold("collar") as React.Ref<SVGPathElement>} d={ROD_FOOT} fill="none" /> : <path ref={hold("collar") as React.Ref<SVGPathElement>} data-shade="" d={ROD_FOOT} fill="none" stroke="#050506" strokeWidth={1.2} opacity={0.7} />}
        </g>
      </g>
      <g ref={hold("hit") as React.Ref<SVGGElement>}>
        <path
          d={pathOf([on(-3.6, 2.25, 0), on(3.6, 2.25, 0), on(3.6, -2.25, 0), on(3.35, -1.95, FRAME_H), [AXIS + 32, on(0, 0, GRIP)[1]], [AXIS + 32, on(0, 0, TALL)[1] - 6], [AXIS - 32, on(0, 0, TALL)[1] - 6], [AXIS - 32, on(0, 0, GRIP)[1]], on(-3.35, -1.95, FRAME_H), on(-3.6, 0, FOOT_H)], true)}
          fill="transparent"
          data-hot="press"
          onPointerEnter={() => parts.to("rock", 1, FEEL.loose)}
          onPointerDown={() => parts.to("hand", 1, FEEL.key)}
          onPointerUp={() => parts.to("hand", 0, FEEL.solid)}
          onPointerCancel={() => parts.to("hand", 0, FEEL.solid)}
          onPointerLeave={() => {
            parts.to("rock", 0, FEEL.loose);
            parts.to("hand", 0, FEEL.solid);
          }}
          onClick={again}
        />
      </g>
    </Figure>
  );
}
