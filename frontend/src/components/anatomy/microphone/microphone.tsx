"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  during,
  ease,
  faceMatrix,
  fade,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Shadow,
  Tube,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { insetPlan, iso, pathOf, ringOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type MicrophoneProps = FigureBaseProps & {
  /** what is being said, set over one or two lines */
  line?: string;
  /** the show, or whoever is speaking */
  show?: string;
  /** the words on the light */
  sign?: string;
  /** the maker's plate on the microphone */
  brand?: string;
};

/*
  A broadcast dynamic microphone of the Shure SM7B kind, 64 mm across and about
  175 long, on a short sprung desk arm, with a caption recorder 175 mm wide next
  to it. One unit is 14 mm.
*/
const BOX = { x: 7.3, y: 1.5, w: 12.6, d: 4.3, z: 0.24, h: 5.5, r: 0.75 };
const FRONT = BOX.y + BOX.d;
const TOP = BOX.z + BOX.h;
const GLASS = { x: 0.5, y: 0.5, w: 8.7, h: 4.5, r: 0.3 };
const SIGN = { x: BOX.x + 6, y: BOX.y + 1.05, w: 5.8, d: 1.9, h: 1.95 };
const LADDER = { x: 9.6, y: 0.56, w: 0.5, h: 4.38 };
const KNOB = { x: 11.5, y: 1.6, r: 0.62 };
const MUTE = { x: 11.5, y: 3.9, r: 0.62 };

const MIC = { x: 2.3, y: 1.2, z: 7.2 };
const PITCH = 8;
const BODY = 2.12;
const FOAM = { from: 2.55, to: 7.5, r: 2.42, roll: 1.05 };
const BASE = { x: MIC.x, y: 7.1, r: 3.1, h: 0.62 };
const STRAP = { x: MIC.x + 2.42, t: 0.26, half: 0.52, low: MIC.z - 2.75 };
const ARM = { x: MIC.x + 0.74, y0: BASE.y - 0.2, z0: 1.75, y1: MIC.y + 0.25, z1: 2.95, gap: 0.92 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const AXIS: Point3 = [0, Math.cos(radians(PITCH)), Math.sin(radians(PITCH))];
const onAxis = (s: number, up = 0, x = MIC.x): Point3 => [x, MIC.y + AXIS[1] * s - AXIS[2] * up, MIC.z + AXIS[2] * s + AXIS[1] * up];

const VIEW = viewOf(
  [
    ...cornersOf(BOX.x + 0.2, BOX.y + 0.2, 0, BOX.w - 0.4, BOX.d - 0.4, TOP),
    ...cornersOf(SIGN.x, SIGN.y, TOP, SIGN.w, SIGN.d, SIGN.h),
    ...[-1, 1].flatMap((side) => [onAxis(-5.6, side * 1.6), onAxis(FOAM.to, side * 2, MIC.x - 1.4)]),
    [BASE.x - BASE.r * 0.71, BASE.y + BASE.r * 0.71, 0],
    [BASE.x + BASE.r * 0.71, BASE.y + BASE.r * 0.71, 0],
  ],
  26,
);
const at = (point: Point3) => iso(point, VIEW);
const trace = (points: Point3[], closed = false) => pathOf(points.map(at), closed);

/* ————— turned parts: anything round, on an axis of its own ————— */

const add = (a: Point3, b: Point3, by = 1): Point3 => [a[0] + b[0] * by, a[1] + b[1] * by, a[2] + b[2] * by];
const cross = (a: Point3, b: Point3): Point3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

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

const toneOf = ([nx, ny, nz]: Point3) => {
  const [up, left, right] = [Math.max(0, nz) ** 2, Math.max(0, ny) ** 2, Math.max(0, nx) ** 2];
  const dark = Math.max(0, -nz) ** 2 + Math.max(0, -ny) ** 2 * 0.6 + Math.max(0, -nx) ** 2 * 0.3;
  const share = (value: number, of: number) => Math.round((value / (of || 1)) * 1000) / 10;
  const flat = `color-mix(in oklab, var(--left) ${share(left, left + right)}%, var(--right))`;
  const lit = `color-mix(in oklab, var(--top) ${share(up, up + left + right)}%, ${flat})`;
  return `color-mix(in oklab, ${lit} ${share(up + left + right, up + left + right + dark)}%, color-mix(in oklab, var(--right) 70%, var(--seam)))`;
};

type Lathe = { center: Point3; axis: Point3 };
/** a point on the skin: `s` along the axis, `angle` round it */
const skin = ({ center, axis }: Lathe, s: number, r: number, angle: number): Point3 => {
  const side: Point3 = Math.abs(axis[0]) > 0.5 ? [0, -1, 0] : [1, 0, 0];
  const up = cross(side, axis);
  return add(add(add(center, axis, s), side, Math.cos(angle) * r), up, Math.sin(angle) * r);
};
const ringAt = (on: Lathe, s: number, r: number, steps = 44) => Array.from({ length: steps }, (_, i) => at(skin(on, s, r, (i / steps) * Math.PI * 2)));

/** The light across a round part: one gradient over its width. `tilt` leans the skin toward the end. */
function lightOf(on: Lathe, r: number, tilt: number) {
  const o = at(on.center);
  const a = at(add(on.center, on.axis));
  const length = Math.hypot(a[0] - o[0], a[1] - o[1]);
  const q: Flat = [-(a[1] - o[1]) / length, (a[0] - o[0]) / length];
  const across = (angle: number) => {
    const p = at(skin(on, 0, r, angle));
    return (p[0] - o[0]) * q[0] + (p[1] - o[1]) * q[1];
  };
  const [c, s] = [across(0), across(Math.PI / 2)];
  const peak = Math.atan2(s, c);
  const reach = Math.hypot(c, s);
  const normal = (angle: number) => skin({ center: [0, 0, 0], axis: on.axis }, 0, 1, angle);
  const toward = ([x, y, z]: Point3) => x * 0.612 + y * 0.612 + z * 0.5;
  const way = toward(normal(peak + Math.PI / 2)) > 0 ? 1 : -1;
  const stops = Array.from({ length: 9 }, (_, i) => {
    const turn = (i / 8) * Math.PI;
    const n = normal(peak + way * turn).map((value, k) => value * Math.cos(tilt) + on.axis[k]! * Math.sin(tilt)) as Point3;
    return { at: Math.round((1 - Math.cos(turn)) * 500) / 10, tone: toneOf(n) };
  });
  return { x1: o[0] + q[0] * reach, y1: o[1] + q[1] * reach, x2: o[0] - q[0] * reach, y2: o[1] - q[1] * reach, stops };
}

/* a soft shoulder needs many bands to look smooth, a small edge only a few */
const rollsOf = (roll: number) => Array.from({ length: roll > 0.5 ? 19 : 3 }, (_, i) => i / (roll > 0.5 ? 18 : 2));

/** A round part from `from` to `to`, its near end rolled over by `roll` and closed. */
const Turned = React.memo(function Turned({ on, from, to, r, back = r, roll = 0.08, paint, tint }: { on: Lathe; from: number; to: number; r: number; back?: number; roll?: number; paint: Paint; tint?: React.CSSProperties }) {
  const id = React.useId();
  const outline = useOutline();
  const levels = React.useMemo(
    () =>
      rollsOf(roll).map((part) => {
        const angle = (part * Math.PI) / 2;
        const ring = { s: to - roll + roll * Math.sin(angle), r: r - roll * (1 - Math.cos(angle)) };
        return { angle, ring, light: lightOf(on, ring.r, angle) };
      }),
    [on, to, r, roll],
  );
  const wall = React.useMemo(() => hullOf([...ringAt(on, from, back), ...levels.flatMap(({ ring }) => ringAt(on, ring.s, ring.r))]), [on, from, back, levels]);
  const last = levels.at(-1)!;
  const end = pathOf(ringAt(on, last.ring.s, last.ring.r), true);
  if (outline)
    return (
      <g data-paint={paint}>
        <path d={roll > 0.5 ? wall : hullOf([...ringAt(on, from, back), ...ringAt(on, to, r)])} />
        <path d={roll > 0.5 ? pathOf(ringAt(on, last.ring.s, last.ring.r - 0.1), true) : pathOf(ringAt(on, to, r), true)} />
      </g>
    );
  return (
    <g data-paint={paint} style={tint}>
      {levels.map(({ light: { stops, ...line } }, i) => (
        <linearGradient key={i} id={`${id}${i}`} gradientUnits="userSpaceOnUse" {...line}>
          {stops.map((stop, k) => (
            <stop key={k} offset={`${stop.at}%`} style={{ stopColor: stop.tone }} />
          ))}
        </linearGradient>
      ))}
      <path d={wall} fill={`url(#${id}0)`} />
      {levels.slice(1).map(({ ring }, i) => (
        <path key={i} d={hullOf(levels.slice(i + 1).flatMap((one) => ringAt(on, one.ring.s, one.ring.r)).concat(ringAt(on, ring.s, ring.r)))} fill={`url(#${id}${i + 1})`} />
      ))}
      <path d={end} style={{ fill: toneOf(on.axis) }} />
    </g>
  );
});

const matrixOf = (o: Point3, a: Point3, b: Point3) => {
  const [p, u, v] = [at(o), at(add(o, a)), at(add(o, b))];
  return `matrix(${[u[0] - p[0], u[1] - p[1], v[0] - p[0], v[1] - p[1], ...p].map((value) => value.toFixed(4)).join(" ")})`;
};

/** A small turn in the plane both the arm and the microphone swing in, about a point of it, then a move. */
function swing([x, y, z]: Point3, degrees: number, [dy, dz]: Flat = [0, 0]) {
  const [sin, cos] = [Math.sin(radians(degrees)), Math.cos(radians(degrees))];
  const o = at([x, y, z]);
  const [u, v] = [at([x, y + 1, z]), at([x, y, z + 1])].map((p) => [p[0] - o[0], p[1] - o[1]] as Flat) as [Flat, Flat];
  const [u2, v2]: [Flat, Flat] = [
    [u[0] * cos + v[0] * sin, u[1] * cos + v[1] * sin],
    [v[0] * cos - u[0] * sin, v[1] * cos - u[1] * sin],
  ];
  const det = u[0] * v[1] - u[1] * v[0];
  const m = [
    (u2[0] * v[1] - v2[0] * u[1]) / det,
    (u2[1] * v[1] - v2[1] * u[1]) / det,
    (v2[0] * u[0] - u2[0] * v[0]) / det,
    (v2[1] * u[0] - u2[1] * v[0]) / det,
  ] as const;
  const e = o[0] - m[0] * o[0] - m[2] * o[1] + u[0] * dy + v[0] * dz;
  const f = o[1] - m[1] * o[0] - m[3] * o[1] + u[1] * dy + v[1] * dz;
  return `matrix(${m.map((value) => value.toFixed(5)).join(" ")} ${e.toFixed(2)} ${f.toFixed(2)})`;
}

/* ————— the microphone ————— */

const BARREL: Lathe = { center: [MIC.x, MIC.y, MIC.z], axis: AXIS };
const SLOTS = Array.from({ length: 13 }, (_, i) => radians(-62 + i * 15));
const slot = (angle: number, half: number, from: number, to: number, r = BODY) =>
  trace([skin(BARREL, from, r, angle - half), skin(BARREL, to, r, angle - half), skin(BARREL, to, r, angle + half), skin(BARREL, from, r, angle + half)], true);
/** the half of a ring the reader sees */
const girdle = (s: number, r = BODY) =>
  trace(
    Array.from({ length: 72 }, (_, i) => radians(i * 5 - 130))
      .filter((angle) => {
        const [x, y, z] = skin({ center: [0, 0, 0], axis: AXIS }, 0, 1, angle);
        return x * 0.612 + y * 0.612 + z * 0.5 > 0;
      })
      .map((angle) => skin(BARREL, s, r, angle)),
  );
/* black foam: softer than black plastic, and lighter where the light falls on it */
const FOAM_TINT = { "--top": "#484a50", "--left": "#2b2c30", "--right": "#1f2023", "--seam": "#101113" } as React.CSSProperties;
const PLATE = { from: -2.2, to: -4.52, h: 0.94 };

const Capsule = React.memo(function Capsule({ brand }: { brand: string }) {
  const outline = useOutline();
  const plate = matrixOf(onAxis(PLATE.from, PLATE.h / 2, MIC.x + BODY + 0.03), [0, -AXIS[1], -AXIS[2]], [0, AXIS[2], -AXIS[1]]);
  const long = PLATE.from - PLATE.to;
  return (
    <>
      <Turned on={BARREL} from={-6.2} to={-5.1} r={0.62} paint="steel" />
      {outline ? null : <Turned on={BARREL} from={-5.45} to={-4.75} r={BODY - 0.1} back={1.5} paint="black" />}
      <Turned on={BARREL} from={-4.8} to={2.3} r={BODY} paint="charcoal" />
      <g data-paint="charcoal">
        <path data-shade="" className="figure-seam" d={girdle(-4.78)} opacity={0.8} />
        {outline ? null : <path className="figure-seam" d={girdle(0.82)} />}
        <path className="figure-seam" data-lip="" d={girdle(0.87)} />
        {SLOTS.filter((_, i) => !outline || (i % 2 === 0 && i > 1 && i < 11)).map((angle) => (
          <React.Fragment key={angle}>
            <path data-shade="" d={slot(angle - 0.02, 0.07, 1.16, 1.98)} fill="var(--rim)" opacity={0.4} />
            <path d={slot(angle, 0.062, 1.16, 1.98)} fill="var(--seam)" />
          </React.Fragment>
        ))}
      </g>
      <Turned on={BARREL} from={2.25} to={2.62} r={BODY + 0.14} paint="steel" />
      <Turned on={BARREL} from={FOAM.from} to={FOAM.to} r={FOAM.r} back={FOAM.r - 0.12} roll={FOAM.roll} paint="black" tint={FOAM_TINT} />
      {brand ? (
        <g transform={plate} data-paint="steel">
          <rect data-shade="" x={-0.03} y={0.03} width={long + 0.04} height={PLATE.h} rx={0.14} fill="#000000" opacity={0.5} />
          <rect width={long} height={PLATE.h} rx={0.13} fill="var(--left)" />
          <Words x={0.22} y={PLATE.h / 2} width={long - 0.44} size={0.66} weight={720} stretch={110} align="middle">
            {brand}
          </Words>
        </g>
      ) : null}
    </>
  );
});

/* the bracket: a bent steel strap, seen from its front edge and its near side */
const BEND = 0.7;
const strapEdge = (() => {
  const outer = STRAP.x + STRAP.t;
  const round = (r: number, x: number) =>
    Array.from({ length: 9 }, (_, i): Flat => {
      const angle = radians((-90 * i) / 8);
      return [x - BEND + Math.cos(angle) * r, STRAP.low + BEND + Math.sin(angle) * r];
    });
  return { out: round(BEND, outer), in: round(BEND - STRAP.t, outer) };
})();
const NEAR = MIC.y + STRAP.half;
const FAR = MIC.y - STRAP.half;
const Strap = {
  under: trace([...([[MIC.x - 2.6, STRAP.low + STRAP.t], [STRAP.x, STRAP.low + STRAP.t]] as Flat[]).map(([x, z]): Point3 => [x, NEAR, z]), [STRAP.x, FAR, STRAP.low + STRAP.t], [MIC.x - 2.6, FAR, STRAP.low + STRAP.t]], true),
  edge: trace(([[STRAP.x, STRAP.low + BEND], [STRAP.x, MIC.z], [STRAP.x + STRAP.t, MIC.z], [STRAP.x + STRAP.t, STRAP.low + BEND]] as Flat[]).map(([x, z]): Point3 => [x, NEAR, z]), true),
  foot: trace(
    ([
      [MIC.x - 2.6, STRAP.low + STRAP.t],
      ...[...strapEdge.in].reverse(),
      ...strapEdge.out,
      [MIC.x - 2.6, STRAP.low],
    ] as Flat[]).map(([x, z]): Point3 => [x, NEAR, z]),
    true,
  ),
  bend: strapEdge.out.slice(1).map((b, i) => {
    const a = strapEdge.out[i]!;
    return { d: trace([[a[0], NEAR, a[1]], [a[0], FAR, a[1]], [b[0], FAR, b[1]], [b[0], NEAR, b[1]]], true), z: i / 8 };
  }).slice(0, 5),
};
const tongue = (x: number): Point3[] => [
  [x, NEAR, STRAP.low + BEND],
  ...Array.from({ length: 17 }, (_, i): Point3 => {
    const angle = (i / 16) * Math.PI;
    return [x, MIC.y + Math.cos(angle) * STRAP.half, MIC.z + Math.sin(angle) * STRAP.half];
  }),
  [x, FAR, STRAP.low + BEND],
];
const SIDEWAYS: Lathe = { center: [STRAP.x, MIC.y, MIC.z], axis: [1, 0, 0] };

/* in lines the strap is one piece: its front edge open at the bend, its side a closed face */
const SIDE_LINES = trace([...tongue(STRAP.x).slice(0, 9), ...tongue(STRAP.x + STRAP.t).slice(8), [STRAP.x + STRAP.t, NEAR, STRAP.low + BEND]]);

/** The part of the bracket that runs under the microphone. */
const Foot = React.memo(function Foot() {
  const outline = useOutline();
  return (
    <g data-paint="steel">
      <path d={Strap.under} fill="var(--top)" />
      {Strap.bend.map(({ d, z }, i) => {
        const tone = `color-mix(in oklab, var(--right) ${100 - z * 60}%, var(--seam))`;
        return <path key={i} d={d} data-shade="" strokeWidth={0.5} style={{ fill: tone, stroke: tone }} />;
      })}
      {outline ? <path d={hullOf(strapEdge.out.slice(0, 6).flatMap(([x, z]): Point3[] => [[x, NEAR, z], [x, FAR, z]]).map(at))} /> : null}
      <path d={Strap.foot} fill="var(--left)" />
    </g>
  );
});

/** the part of the bracket nearer than the microphone, and the knob that locks it */
const Yoke = React.memo(function Yoke() {
  const outline = useOutline();
  const x = STRAP.x + STRAP.t;
  if (outline)
    return (
      <g data-paint="steel">
        <path d={hullOf([...tongue(STRAP.x), ...tongue(x)].map(at))} data-shade="" />
        <path d={SIDE_LINES} />
        <path d={trace([[x, NEAR, STRAP.low + BEND], ...tongue(x), [x, FAR, STRAP.low + BEND]])} fill="none" />
        <Turned on={SIDEWAYS} from={STRAP.t} to={1.05} r={0.6} paint="black" />
      </g>
    );
  return (
    <g data-paint="steel">
      <path d={hullOf([...tongue(STRAP.x), ...tongue(x)].map(at))} fill="var(--top)" />
      <path d={Strap.edge} fill="var(--left)" />
      <path d={trace(tongue(x), true)} fill="var(--right)" />
      <path className="figure-rim" d={trace(tongue(x).slice(0, 14))} />
      <Turned on={SIDEWAYS} from={STRAP.t} to={0.44} r={0.74} roll={0.03} paint="steel" />
      <Turned on={SIDEWAYS} from={0.44} to={1.08} r={0.6} roll={0.1} paint="black" />
    </g>
  );
});

/* ————— the arm: two rods that stay parallel, and the spring that carries the weight ————— */

const rod = (up: number, from = 0, to = 1): Point3[] =>
  [from, to].map((t): Point3 => [ARM.x, mix(ARM.y0, ARM.y1, t), mix(ARM.z0, ARM.z1, t) + up]);
const RODS = [0, ARM.gap].map((up) => trace(rod(up)));
const coil = (turns: number) => {
  const [a, b] = rod(ARM.gap / 2, 0.16, 0.7).map(at) as [Flat, Flat];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dy);
  const side: Flat = [(-dy / length) * 4.1, (dx / length) * 4.1];
  const step = 1 / turns;
  return Array.from({ length: turns }, (_, i) => {
    const [p, q] = [(i + 0.15) * step, (i + 0.85) * step];
    return `M${(a[0] + dx * p + side[0]).toFixed(1)} ${(a[1] + dy * p + side[1]).toFixed(1)}L${(a[0] + dx * q - side[0]).toFixed(1)} ${(a[1] + dy * q - side[1]).toFixed(1)}`;
  }).join("");
};
const COIL = coil(17);
const COIL_LINES = coil(11);
const HOOKS = trace(rod(ARM.gap / 2, 0.03, 0.97));

const Bar = ({ d, width, paint }: { d: string; width: number; paint: Paint }) =>
  useOutline() ? (
    <Tube d={d} width={width} />
  ) : (
    <g data-paint={paint} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="var(--seam)" strokeWidth={width} />
      <path d={d} stroke="var(--right)" strokeWidth={width - 1} />
      <path d={d} stroke="var(--left)" strokeWidth={width * 0.5} transform="translate(-0.5 -0.8)" />
      <path d={d} stroke="var(--rim)" strokeWidth={width * 0.18} transform="translate(-0.7 -1.3)" />
    </g>
  );

const Arm = React.memo(function Arm() {
  const outline = useOutline();
  return (
    <>
      <Bar d={RODS[0]!} width={6} paint="steel" />
      {outline ? null : <path data-paint="steel" d={HOOKS} fill="none" stroke="var(--seam)" strokeWidth={1.6} />}
      {outline ? (
        <path d={COIL_LINES} fill="none" />
      ) : (
        <g data-paint="steel" fill="none" strokeLinecap="round">
          <path d={COIL} stroke="var(--seam)" strokeWidth={3} />
          <path d={COIL} stroke="var(--left)" strokeWidth={1.7} />
        </g>
      )}
      <Bar d={RODS[1]!} width={6} paint="steel" />
      {[0, ARM.gap].flatMap((up) => rod(up)).map((pin) => (
        <g key={pin.join()} transform={faceMatrix("right", add(pin, [0.16, 0, 0]), VIEW)} data-paint="charcoal">
          <circle r={0.27} fill="var(--right)" />
          <circle data-shade="" r={0.27} fill="none" stroke="var(--rim)" strokeWidth={0.04} />
        </g>
      ))}
    </>
  );
});

/* ————— a voice ————— */

type Beat = { at: number; length: number; loud: number };
type Voice = { words: { at: number }[]; beats: Beat[]; length: number };

const noise = (i: number) => {
  const value = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

/** One beat to a syllable, a short gap between words, a breath after a stop. */
function voiceOf(words: string[]): Voice {
  const beats: Beat[] = [];
  const starts: { at: number }[] = [];
  let now = 0;
  words.forEach((word, w) => {
    starts.push({ at: now });
    const count = Math.min(5, word.match(/[aeiouy]+/gi)?.length ?? 1);
    for (let i = 0; i < count; i++) {
      // the first syllable of a longer word carries it, and small words are swallowed
      const loud = (word.length < 4 ? 0.5 : i === 0 ? 0.95 : 0.62) * (0.78 + noise(beats.length + w) * 0.28);
      const length = 0.13 + Math.min(0.1, word.length * 0.012) * (i === count - 1 ? 1.2 : 0.8);
      beats.push({ at: now, length, loud });
      now += length;
    }
    now += /[.!?]$/.test(word) ? 0.42 : /[,;:]$/.test(word) ? 0.26 : 0.055;
  });
  const last = beats.at(-1);
  const end = last ? last.at + last.length : 0;
  // nobody talks for longer than the loop has room for
  const pace = Math.min(1.15, 3.7 / (end || 1));
  return {
    words: starts.map((one) => ({ at: one.at * pace })),
    beats: beats.map((one) => ({ at: one.at * pace, length: one.length * pace, loud: one.loud })),
    length: end * pace,
  };
}

/** How loud it is: a syllable opens fast and trails off. */
const levelAt = (voice: Voice, now: number) =>
  voice.beats.reduce((most, { at: from, length, loud }) => {
    const t = (now - from) / length;
    if (t <= 0 || t > 2.2) return most;
    return Math.max(most, loud * (t < 0.3 ? Math.sin((t / 0.3) * (Math.PI / 2)) : Math.exp(-(t - 0.3) * 2.1)));
  }, 0);

/* ————— the caption: one size for every line, measured ————— */

const EDGE = 0.55;
const ROOM = GLASS.w - EDGE * 2;
const BIGGEST = 0.78;

function inTwo(words: string[]) {
  const all = words.join(" ");
  if (all.length <= 17) return [words];
  let best = [words];
  let least = Infinity;
  for (let i = 1; i < words.length; i++) {
    const [a, b] = [words.slice(0, i), words.slice(i)];
    // a touch longer above than below reads best
    const longest = Math.max(a.join(" ").length, b.join(" ").length + 0.5);
    if (longest < least) [best, least] = [[a, b], longest];
  }
  return best;
}

const Caption = React.memo(function Caption({ words, hold }: { words: string[]; hold: (i: number, el: SVGTSpanElement | null) => void }) {
  const group = React.useRef<SVGGElement>(null);
  const lines = React.useMemo(() => inTwo(words), [words]);
  React.useLayoutEffect(() => {
    const fit = () => {
      const all = [...(group.current?.querySelectorAll("text") ?? [])];
      all.forEach((one) => (one.style.fontSize = "100px"));
      const longest = Math.max(...all.map((one) => one.getComputedTextLength() / 100), 0.01);
      all.forEach((one) => (one.style.fontSize = `${Math.min(BIGGEST, ROOM / longest)}px`));
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [lines]);
  let count = 0;
  return (
    <g ref={group} data-finish="glow" style={{ color: "var(--print)" }}>
      {lines.map((line, row) => (
        <text key={row} x={EDGE} y={lines.length > 1 ? 2.87 + row * 0.95 : 3.34} dy="0.35em" style={{ fontSize: BIGGEST, fontWeight: 620 }}>
          {line.map((word, i) => {
            const at = count++;
            return (
              <tspan key={i} ref={(el) => hold(at, el)}>
                {i ? ` ${word}` : word}
              </tspan>
            );
          })}
        </text>
      ))}
    </g>
  );
});

/* ————— the loop ————— */

const LIGHT = 0.3;
const TALK = 0.85;
const HOLD = 3.6;
const CLEAR = 0.55;
const BARS = 31;
const SEGMENTS = 9;
const WAVE = { y: 1.72, half: 0.44 };
const segmentColour = (i: number) => (i > 7 ? "#ff4a3d" : i > 5 ? "#ffb42e" : "#3fd07a");
const clockOf = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, "0")}`;

const CABLE = (sway: number, [x, y, z]: Point3) => {
  const points: Point3[] = [[x, y, z], [x + 0.1, y - 2.1, z - 0.5], [x + 3.5 + sway, y - 2.4 - sway * 0.4, 5.6], [9.1, 1.4, 4.2]];
  const [a, b, c, d] = points.map(at) as [Flat, Flat, Flat, Flat];
  return `M${a}C${b} ${c} ${d}`;
};
const TAIL = onAxis(-6.1);

export function Microphone({
  line = "Good ideas start with a good conversation.",
  show = "The Morning Talk",
  sign = "On air",
  brand = "Acme",
  accent = "#e5352b",
  playing = true,
  outline = false,
  ...rest
}: MicrophoneProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const mic = React.useRef<SVGGElement>(null);
  const yoke = React.useRef<SVGGElement>(null);
  const under = React.useRef<SVGGElement>(null);
  const arm = React.useRef<SVGGElement>(null);
  const cables = React.useRef<(SVGPathElement | null)[]>([]);
  const lit = React.useRef<SVGGElement>(null);
  const spill = React.useRef<SVGGElement>(null);
  const dark = React.useRef<SVGPathElement>(null);
  const legend = React.useRef<SVGGElement>(null);
  const bars = React.useRef<(SVGLineElement | null)[]>([]);
  const segments = React.useRef<(SVGRectElement | null)[]>([]);
  const said = React.useRef<(SVGTSpanElement | null)[]>([]);
  const timer = React.useRef<SVGGElement>(null);
  const mute = React.useRef<SVGGElement>(null);
  const mark = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  // how much had been said when somebody pressed mute
  const cut = React.useRef(Infinity);
  const id = React.useId();
  const parts = useParts();

  const words = React.useMemo(() => line.trim().split(/\s+/).filter(Boolean), [line]);
  const voice = React.useMemo(() => voiceOf(words), [words]);
  const done = TALK + voice.length;
  const off = done + HOLD;
  const duration = off + CLEAR;
  const hold = React.useCallback((i: number, el: SVGTSpanElement | null) => {
    said.current[i] = el;
  }, []);

  const jump = useTimeline({
    frame,
    duration,
    still: done + 0.75,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      if (now < off) cut.current = Infinity;
      const spoken = Math.min(now - TALK, cut.current, voice.length);
      const gone = during(now, off + 0.12, 0.25, ease.out);

      const light = now < off ? during(now, LIGHT, 0.12, ease.out) : 1 - during(now, off, 0.2, ease.out);
      if (dark.current) dark.current.style.opacity = String((1 - light) * 0.6);
      if (lit.current) lit.current.style.opacity = String(light);
      if (legend.current) legend.current.style.opacity = String(outline ? 1 : mix(0.5, 1, light));
      if (spill.current) spill.current.style.opacity = String(light);

      words.forEach((_, i) => {
        const el = said.current[i];
        if (el) el.style.fillOpacity = String(during(spoken, voice.words[i]!.at, 0.14, ease.out) * (1 - gone));
      });
      for (let i = 0; i < BARS; i++) {
        const el = bars.current[i];
        const when = ((i + 0.35) / BARS) * voice.length;
        const loud = Math.max(levelAt(voice, when), levelAt(voice, when + 0.04) * 0.8) * (0.6 + noise(i) * 0.5);
        const up = during(spoken, when, 0.16, ease.out) * (1 - gone);
        const half = Math.max(0.012, WAVE.half * Math.min(1, loud ** 1.35 * 1.25 + 0.08) * up);
        el?.setAttribute("y1", (WAVE.y - half).toFixed(3));
        el?.setAttribute("y2", (WAVE.y + half).toFixed(3));
        if (el) el.style.opacity = String(mix(0.32, 1, Math.min(1, up * 1.5)));
      }
      // a meter jumps up and falls back slowly
      const live = now < off && spoken > 0 ? now - TALK : -1;
      const loud = live < 0 ? 0 : [0, 0.05, 0.1, 0.15, 0.2, 0.25].reduce((most, ago) => Math.max(most, levelAt(voice, live - ago) * (1 - ago * 2.4)), 0);
      const height = light * (0.9 + loud * (SEGMENTS - 0.6));
      segments.current.forEach((el, i) => fade(el, Math.min(1, Math.max(0, height - i)), outline));
      const text = timer.current?.querySelector("text");
      const reads = clockOf(gone > 0.5 ? 0 : Math.max(0, now < off ? now - TALK : spoken));
      if (text && text.textContent !== reads) text.textContent = reads;

      const push = (from: number) => during(now, from, 0.09, ease.out) - during(now, from + 0.16, 0.2, ease.out);
      place(mute.current, VIEW, [0, -0.17 * Math.max(parts.at("mute"), push(LIGHT - 0.12), now >= off ? 1 - during(now, off + 0.1, 0.2, ease.out) : 0), 0]);
      mark.current?.setAttribute("transform", `rotate(${parts.at("knob") * 38})`);

      // the arm gives, the microphone rides on it and turns in its bracket
      const give = parts.at("arm") * 3.4;
      const reach = ARM.y1 - ARM.y0;
      const dip: Flat = [0, reach * Math.sin(radians(give))];
      arm.current?.setAttribute("transform", swing([ARM.x, ARM.y0, ARM.z0 + ARM.gap / 2], give));
      const carried = swing([MIC.x, MIC.y, MIC.z], 0, dip);
      yoke.current?.setAttribute("transform", carried);
      under.current?.setAttribute("transform", carried);
      const turn = parts.at("mic") * 5;
      mic.current?.setAttribute("transform", swing([MIC.x, MIC.y, MIC.z], turn, dip));
      const tail: Point3 = [TAIL[0], TAIL[1], TAIL[2] - radians(turn) * 6.1 + dip[1]];
      const d = CABLE(parts.at("mic") * 0.5 - parts.at("arm") * 0.4, tail);
      cables.current.forEach((el) => el?.setAttribute("d", d));
    },
  });

  const again = () => {
    if (clock.current >= off || clock.current < LIGHT) return;
    cut.current = Math.max(0, clock.current - TALK);
    jump(off);
  };

  const glow = at([SIGN.x + SIGN.w / 2, SIGN.y + SIGN.d, TOP + SIGN.h / 2]);
  const lip = 0.12;
  // in lines it stands on the case itself: the plate under it is thinner than two lines
  const foot = outline ? 0 : 0.2;
  const lens = (
    <Block x={SIGN.x} y={SIGN.y} w={SIGN.w} d={SIGN.d} r={0.42} z={TOP + foot} h={SIGN.h - foot} bevel={0.2} paint="accent" />
  );
  const spokenLabel = [show, sign, line, brand].filter((one) => one.trim()).join(". ");

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A microphone and a recorder writing down what is said: ${spokenLabel}`}>
      <defs>
        <radialGradient id={`${id}glow`} data-paint="accent">
          <stop offset="0.2" style={{ stopColor: "var(--accent)", stopOpacity: 0.34 }} />
          <stop offset="0.6" style={{ stopColor: "var(--accent)", stopOpacity: 0.09 }} />
          <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id={`${id}core`} data-paint="accent">
          <stop offset="0" style={{ stopColor: "var(--rim)", stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: "var(--rim)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>

      <Shadow x={BASE.x - BASE.r} y={BASE.y - BASE.r} w={BASE.r * 2} d={BASE.r * 2} r={BASE.r} />
      <Shadow x={BOX.x} y={BOX.y} w={BOX.w} d={BOX.d} r={BOX.r} />

      {outline ? (
        <Tube ref={(el) => void (cables.current[0] = el)} core={(el) => void (cables.current[1] = el)} width={6} />
      ) : (
        <g data-paint="charcoal" fill="none" strokeLinecap="round">
          <path ref={(el) => void (cables.current[0] = el)} stroke="var(--seam)" strokeWidth={6} />
          <path ref={(el) => void (cables.current[1] = el)} stroke="var(--right)" strokeWidth={4.6} />
          <path ref={(el) => void (cables.current[2] = el)} stroke="var(--rim)" strokeWidth={1.2} transform="translate(-0.9 -0.9)" />
        </g>
      )}

      {/* the stand */}
      <Turned on={STAND} from={0} to={BASE.h} r={BASE.r} roll={0.14} paint="charcoal" />
      <Turned on={STAND} from={BASE.h} to={BASE.h + 0.3} r={0.95} roll={0.06} paint="steel" />
      <Block x={BASE.x - 0.55} y={BASE.y - 0.75} w={1.1} d={1.15} r={0.3} z={BASE.h + 0.3} h={2.15} bevel={0.1} paint="charcoal" />
      <g ref={under}>
        <Block x={MIC.x - 0.5} y={MIC.y - 0.5} w={1} d={1.05} r={0.28} z={ARM.z1 - 0.6} h={STRAP.low - ARM.z1 + 0.6} bevel={0.06} paint="charcoal" />
        <Foot />
      </g>
      <g ref={arm}>
        <Arm />
      </g>
      <g {...parts.hover("arm", FEEL.loose)}>
        <path d={trace(rod(ARM.gap / 2, -0.1, 1.05))} fill="none" stroke="transparent" strokeWidth={34} />
      </g>

      <g {...parts.hover("mic", FEEL.loose)} onClick={() => parts.kick("arm", 5, FEEL.loose)} style={{ cursor: "pointer" }}>
        <path d={hullOf([...ringAt(BARREL, -5.3, BODY), ...ringAt(BARREL, FOAM.to, FOAM.r)])} fill="transparent" />
        <g ref={mic}>
          <Capsule brand={brand.trim()} />
        </g>
        <g ref={yoke}>
          <Yoke />
        </g>
      </g>

      {/* the recorder */}
      {FEET.map((foot, i) => (
        <Turned key={i} on={foot} from={0} to={BOX.z + 0.1} r={0.6} paint="rubber" />
      ))}
      <Block {...BOX} bevel={0.3} />
      <OnFace face="right" at={[BOX.x + BOX.w, FRONT, TOP]} data-paint="white">
        {Array.from({ length: outline ? 4 : 6 }, (_, i) => (
          <Recess key={i} face="right" x={1.25 + i * (outline ? 0.55 : 0.36)} y={1.7} w={0.18} h={2.1} r={0.09} depth={0.07} floor="black" />
        ))}
      </OnFace>

      <OnFace face="left" at={[BOX.x, FRONT, TOP]} data-paint="white">
        <Recess face="left" {...GLASS} depth={0.12} floor="glass">
          <Words x={EDGE} y={0.66} width={ROOM - 1.6} size={0.54} weight={560} finish="glow" tone="soft">
            {show}
          </Words>
          <g ref={timer}>
            <Words x={EDGE + ROOM - 1.3} y={0.66} width={1.3} size={0.54} weight={560} align="end" finish="glow" style={{ fontVariantNumeric: "tabular-nums" }}>
              0:00
            </Words>
          </g>
          <g stroke="var(--print)" strokeWidth={0.12} strokeLinecap="round">
            {Array.from({ length: BARS }, (_, i) => {
              const x = EDGE + 0.06 + (i * (ROOM - 0.12)) / (BARS - 1);
              return <line key={i} ref={(el) => void (bars.current[i] = el)} x1={x} x2={x} y1={WAVE.y} y2={WAVE.y} fill="none" />;
            })}
          </g>
          <Caption words={words} hold={hold} />
          <Glare w={GLASS.w} h={GLASS.h} from={0.68} />
        </Recess>

        <Recess face="left" {...LADDER} r={0.14} depth={0.08} floor="black">
          {Array.from({ length: SEGMENTS }, (_, i) => {
            const step = (LADDER.h - 0.2) / SEGMENTS;
            const box = { x: 0.13, y: LADDER.h - 0.1 - (i + 1) * step + 0.05, width: LADDER.w - 0.22, height: step - 0.1, rx: 0.05 };
            return (
              <g key={i}>
                <rect {...box} data-shade="" fill={`color-mix(in oklab, ${segmentColour(i)} 20%, #0b0b0c)`} />
                <rect ref={(el) => void (segments.current[i] = el)} {...box} fill={segmentColour(i)} />
              </g>
            );
          })}
        </Recess>
        <circle cx={KNOB.x} cy={KNOB.y} r={KNOB.r + 0.1} data-shade="" fill="var(--seam)" opacity={0.55} />
        <circle cx={MUTE.x} cy={MUTE.y} r={MUTE.r + 0.1} data-shade="" fill="var(--seam)" opacity={0.7} />
      </OnFace>
      <g {...parts.hover("knob", FEEL.solid)}>
        <Turned on={DIAL} from={0} to={0.42} r={KNOB.r} roll={0.1} paint="charcoal" />
        <OnFace face="left" at={[BOX.x + KNOB.x, FRONT + 0.42, TOP - KNOB.y]} data-paint="charcoal">
          <g ref={mark}>
            <path d="M0 -0.46V-0.2" stroke="var(--print)" strokeWidth={0.1} strokeLinecap="round" fill="none" />
          </g>
        </OnFace>
      </g>
      <g {...parts.press("mute", again)}>
        <path d={hullOf([...ringAt(PUSH, 0, MUTE.r), ...ringAt(PUSH, 0.3, MUTE.r)])} fill="transparent" />
        <g ref={mute}>
          <Turned on={PUSH} from={-0.05} to={0.3} r={MUTE.r} roll={0.08} paint="grey" />
          <OnFace face="left" at={[BOX.x + MUTE.x, FRONT + 0.3, TOP - MUTE.y]} data-paint="grey">
            <g fill="none" stroke="var(--print)" strokeWidth={0.07} strokeLinecap="round">
              <rect x={-0.12} y={-0.36} width={0.24} height={0.42} rx={0.12} fill="var(--print)" stroke="none" />
              <path d="M-0.24 -0.08A0.24 0.24 0 0 0 0.24 -0.08M0 0.17V0.33" />
            </g>
          </OnFace>
        </g>
      </g>

      {/* the light */}
      <g ref={spill} data-shade="" style={{ pointerEvents: "none" }}>
        <ellipse cx={glow[0]} cy={glow[1]} rx={135} ry={92} fill={`url(#${id}glow)`} />
      </g>
      {outline ? null : <Block x={SIGN.x - lip} y={SIGN.y - lip} w={SIGN.w + lip * 2} d={SIGN.d + lip * 2} r={0.5} z={TOP - 0.02} h={0.26} bevel={0} paint="charcoal" seat />}
      {lens}
      <g ref={lit}>
        <OnFace face="left" at={[SIGN.x, SIGN.y + SIGN.d, TOP + SIGN.h]} data-paint="accent">
          <ellipse data-shade="" cx={SIGN.w / 2} cy={SIGN.h / 2 - 0.05} rx={SIGN.w / 2 - 0.4} ry={0.72} fill={`url(#${id}core)`} />
        </OnFace>
      </g>
      <path ref={dark} data-shade="" d={UNLIT} fill="#17171a" />
      <OnFace face="left" at={[SIGN.x, SIGN.y + SIGN.d, TOP + SIGN.h]} data-paint="accent">
        <g ref={legend}>
          <Words x={0.5} y={0.95} width={SIGN.w - 1} size={1.04} weight={760} stretch={112} align="middle">
            {sign}
          </Words>
        </g>
      </OnFace>
    </Figure>
  );
}

/* what the light covers: laid over it, dark, while it is off */
const UNLIT = hullOf(
  // it follows the rolled edge: how far in, and how far down from the top
  [[0, SIGN.h - 0.2], [0, 0.2], [0.03, 0.1], [0.06, 0.06], [0.1, 0.03], [0.2, 0]].flatMap(([by, down]) =>
    ringOf(insetPlan({ ...SIGN, r: 0.42 }, by!)).map(([x, y]) => at([x, y, TOP + SIGN.h - down!])),
  ),
);
const STAND: Lathe = { center: [BASE.x, BASE.y, 0], axis: [0, 0, 1] };
const FEET = ([[BOX.x + 1.2, FRONT - 0.8], [BOX.x + BOX.w - 0.9, BOX.y + 0.9], [BOX.x + BOX.w - 0.9, FRONT - 0.8]] as Flat[]).map(
  ([x, y]): Lathe => ({ center: [x, y, 0], axis: [0, 0, 1] }),
);
const DIAL: Lathe = { center: [BOX.x + KNOB.x, FRONT, TOP - KNOB.y], axis: [0, 1, 0] };
const PUSH: Lathe = { center: [BOX.x + MUTE.x, FRONT, TOP - MUTE.y], axis: [0, 1, 0] };
