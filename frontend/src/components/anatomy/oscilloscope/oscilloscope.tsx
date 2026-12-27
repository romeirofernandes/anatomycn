"use client";

import * as React from "react";
import {
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  Lamp,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Shadow,
  Tube,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, ringOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type OscilloscopeProps = FigureBaseProps & {
  /** the line along the top of the screen */
  title?: string;
  /** what the peak is, and how much */
  reading?: { label: string; value: string };
  /** the two input sockets; the probe is in the first */
  channels?: string[];
  /** the maker's name on the case */
  brand?: string;
};

const READING = { label: "Peak today", value: "2,480" };
const CHANNELS = ["Web", "App"];

/*
  A small service oscilloscope of around 1980: the front is 285 mm wide and
  150 high. One unit is 24 mm. The case is drawn 160 deep, about half of the real
  tube's length, so that the front leads.
*/
const W = 11.8;
const D = 6.4;
const H = 6.5;
const Z = 0.42;
const TOP = Z + H;
const SKIN = 0.14;
/* the front, measured from its top left corner */
const GLASS = { x: 0.62, y: 0.56, w: 8.1, h: 4.76, r: 0.42 };
const CELL = 0.7;
const GRID = { x: 0.55, y: 0.91, w: CELL * 10, h: CELL * 5 };
const ROW = 5.93;
const DIALS = [1.2, 2.92, 4.64].map((y) => ({ x: 10.25, y }));
const DIAL = 0.56;
const SOCKETS = [3.62, 6.42];
const KEY = { x: 10.52, y: ROW, w: 1.12, h: 0.56 };

/* the handle: two straps on pivots, and the grip between them */
const PIVOT = { y: 2.75, z: 4.1 };
const GRIP = { y: 1.15, z: TOP + 0.95 };
const STRAP = { gap: 0.1, t: 0.2, half: 0.36 };

const VIEW = viewOf(
  [
    ...cornersOf(0.1, 0.1, 0, W - 0.2, D - 0.2, TOP),
    [-0.3, GRIP.y, GRIP.z + 0.4],
    [W + 0.3, GRIP.y, GRIP.z + 0.4],
    [2.6, 10.4, 0],
  ],
  26,
);
const at = (point: Point3) => iso(point, VIEW);
const trace = (points: Point3[], closed = false) => pathOf(points.map(at), closed);
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/* two materials the kit has no name for: a case enamelled warm grey, and its paler front.
   The kit's rules only know its own names, so these reach the parts as plain variables */
const CASE = { "--top": "#c6c3bd", "--left": "#aeaba4", "--right": "#87847d", "--rim": "#e9e7e2", "--seam": "#494742", "--print": "#2b2925" } as React.CSSProperties;
const PANEL = { "--top": "#f0eee8", "--left": "#e1ded6", "--right": "#a8a295", "--rim": "#fbf9f3", "--seam": "#6f6a5f", "--print": "#35322c" } as React.CSSProperties;
const ENAMEL = "enamel" as Paint;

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

const ROLLS = [0, 0.5, 1];

/** A round part from `from` to `to`, its near end rolled over by `roll` and closed. */
const Turned = React.memo(function Turned({ on, from, to, r, back = r, roll = 0.08, paint }: { on: Lathe; from: number; to: number; r: number; back?: number; roll?: number; paint: Paint }) {
  const id = React.useId();
  const outline = useOutline();
  const levels = React.useMemo(
    () =>
      ROLLS.map((part) => {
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
        <path d={hullOf([...ringAt(on, from, back), ...ringAt(on, to, r)])} />
        <path d={pathOf(ringAt(on, to, r), true)} />
      </g>
    );
  return (
    <g data-paint={paint}>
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

/** A small turn in the plane the handle swings in, about a point of it. */
function swing([x, y, z]: Point3, degrees: number) {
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
  const e = o[0] - m[0] * o[0] - m[2] * o[1];
  const f = o[1] - m[1] * o[0] - m[3] * o[1];
  return `matrix(${m.map((value) => value.toFixed(5)).join(" ")} ${e.toFixed(2)} ${f.toFixed(2)})`;
}

/* ————— the signal ————— */

/* height at every tenth of the sweep; it carries on past the edge for when the time knob squeezes it */
const SHAPE = [0.12, 0.17, 0.14, 0.23, 0.2, 0.3, 0.49, 0.74, 0.85, 0.74, 0.62, 0.6, 0.62];
const PEAK = 0.8;

/** A smooth line through the points above, flat at every top and bottom so it never overshoots. */
function shape(u: number) {
  const x = Math.min(SHAPE.length - 1.001, Math.max(0, u * 10));
  const i = Math.floor(x);
  const t = x - i;
  const y = (k: number) => SHAPE[Math.min(SHAPE.length - 1, Math.max(0, k))]!;
  const slope = (k: number) => {
    const [a, b] = [y(k) - y(k - 1), y(k + 1) - y(k)];
    return a * b <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, Math.abs(a) * 2.5, Math.abs(b) * 2.5);
  };
  return (
    y(i) * (2 * t ** 3 - 3 * t ** 2 + 1) + slope(i) * (t ** 3 - 2 * t ** 2 + t) + y(i + 1) * (3 * t ** 2 - 2 * t ** 3) + slope(i + 1) * (t ** 3 - t ** 2)
  );
}

const hash = (i: number) => {
  const value = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};
/** Interference: a fast hash, with a spike here and there. */
const hiss = (i: number, seed: number) => {
  const value = hash(i + seed * 71.3) - 0.5;
  return hash(i * 3.1 + seed * 13) > 0.93 ? value * 2.2 : value;
};

type Signal = { head: number; noise: number; rise: number; gain: number; squeeze: number; seed: number };
const POINTS = 146;
const heightAt = (u: number, { rise, gain, squeeze }: Signal) => mix(0.3, shape(u * squeeze), rise) * gain;
/** `grain` is how many points one spike takes: in lines alone, fine noise would clot. */
function waveOf(signal: Signal, grain: number) {
  let d = "";
  const at = (k: number) => hiss(k >> 1, signal.seed + (k & 1) * 5);
  for (let i = 0; i <= POINTS; i++) {
    const u = i / POINTS;
    if (u > signal.head) break;
    const high = heightAt(u, signal) + (signal.noise > 0.001 ? mix(at(Math.floor(i / grain)), at(Math.floor(i / grain) + 1), (i % grain) / grain) * signal.noise : 0);
    d += `${i ? "L" : "M"}${(u * GRID.w).toFixed(3)} ${((1 - Math.min(0.99, Math.max(0.01, high))) * GRID.h).toFixed(3)}`;
  }
  return d;
}

/* ————— the case ————— */

const SLOTS = Array.from({ length: 15 }, (_, i) => i);

/* the back edge of the front moulding, where it stands proud of the case */
const STEP = pathOf(
  ringOf({ x: 0, y: Z, w: W, d: H, r: 0.5 }, 12)
    .map(([x, z]): Point3 => [x, D - 0.7, z])
    .filter(([x, , z]) => (x > W - 0.35 || z > TOP - 0.35) && x > 0.49 && z > Z + 0.49)
    .sort((a, b) => a[0] - a[2] - (b[0] - b[2]))
    .map(at),
);

const Case = React.memo(function Case() {
  const outline = useOutline();
  return (
    <g style={CASE}>
      {outline ? null : <Upright x={0} z={Z} w={W} h={H} r={0.5} back={0} front={0.5} bevel={0.05} paint={ENAMEL} />}
      <Upright x={SKIN} z={Z + SKIN} w={W - SKIN * 2} h={H - SKIN * 2} r={0.42} back={outline ? 0 : 0.5} front={D - 0.7} bevel={0} paint={ENAMEL} />
      <OnFace face="top" at={[0, 0, TOP - SKIN]}>
        {SLOTS.filter((i) => !outline || i % 2 === 0).map((i) => (
          <Recess key={i} face="top" x={2.4 + i * 0.5} y={2.5} w={0.2} h={1.9} r={0.1} depth={0.08} paint={ENAMEL} floor="black" />
        ))}
      </OnFace>
      <OnFace face="right" at={[W - SKIN, D, TOP]}>
        {SLOTS.slice(0, 9).filter((i) => !outline || i % 2 === 0).map((i) => (
          <Recess key={i} face="right" x={1.45 + i * 0.44} y={4.1} w={0.18} h={1.5} r={0.09} depth={0.07} paint={ENAMEL} floor="black" />
        ))}
      </OnFace>
      <Upright x={0} z={Z} w={W} h={H} r={0.5} back={D - 0.7} front={D} bevel={0.1} paint={ENAMEL} />
      <path data-paint={ENAMEL} className="figure-seam" data-shade="" d={STEP} opacity={0.6} />
    </g>
  );
});

const Grid = React.memo(function Grid() {
  const outline = useOutline();
  const { w, h } = GRID;
  if (outline)
    return (
      <path
        fill="none"
        d={
          Array.from({ length: 9 }, (_, i) => `M${(i + 1) * CELL} ${h}v-0.16`).join("") +
          Array.from({ length: 4 }, (_, i) => `M${w} ${(i + 1) * CELL}h-0.16`).join("") +
          `M0 ${CELL * 2}V${h}H${w}V0`
        }
      />
    );
  // the reading has a cell of its own, five wide and two high: no lines run behind the words
  const lines =
    Array.from({ length: 11 }, (_, i) => `M${i * CELL} ${i > 0 && i < 5 ? CELL * 2 : 0}V${h}`).join("") +
    Array.from({ length: 6 }, (_, i) => `M${i === 1 ? CELL * 5 : 0} ${i * CELL}H${w}`).join("");
  const fine =
    Array.from({ length: 50 }, (_, i) => (i % 5 ? `M${(i * CELL) / 5} ${h}v-0.11` : "")).join("") +
    Array.from({ length: 25 }, (_, i) => (i % 5 ? `M${w} ${(i * CELL) / 5}h-0.11` : "")).join("");
  return (
    <g fill="none" stroke="var(--print)" strokeWidth={0.022}>
      <path d={lines} opacity={0.24} />
      <path d={fine} opacity={0.4} />
    </g>
  );
});

/* ————— knobs ————— */

const TURN = 270;
const scaleOf = (marks: number) =>
  Array.from({ length: marks }, (_, i) => {
    const angle = radians(-TURN / 2 + (i / (marks - 1)) * TURN - 90);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    return `M${(c * 0.72).toFixed(3)} ${(s * 0.72).toFixed(3)}L${(c * 0.82).toFixed(3)} ${(s * 0.82).toFixed(3)}`;
  }).join("");
const SCALE = scaleOf(11);
const FEW = scaleOf(7);

const REACH = { skirt: 0.16, cap: 0.62 };
const latheOf = (x: number, y: number): Lathe => ({ center: [x, D, TOP - y], axis: [0, 1, 0] });
const LATHES = DIALS.map(({ x, y }) => latheOf(x, y));

/** The ribs round a cap, as far as the reader can see them, turned by `degrees`. */
function ribs(on: Lathe, degrees: number, count: number) {
  const r = DIAL * 0.86;
  let d = "";
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - radians(degrees);
    // only the side turned to the reader: up, and to the right
    if (Math.cos(angle) * 0.612 + Math.sin(angle) * 0.5 < 0.1) continue;
    d += trace([skin(on, REACH.skirt + 0.06, r, angle), skin(on, REACH.cap - 0.08, r, angle)]);
  }
  return d;
}

const Knob = React.memo(function Knob({ i, hold }: { i: number; hold: (i: number, rib: SVGPathElement | null, mark: SVGGElement | null) => void }) {
  const outline = useOutline();
  const on = LATHES[i]!;
  const rib = React.useRef<SVGPathElement>(null);
  const mark = React.useRef<SVGGElement>(null);
  React.useLayoutEffect(() => {
    hold(i, rib.current, mark.current);
  }, [hold, i, outline]);
  return (
    <>
      {outline ? null : <Turned on={on} from={0} to={REACH.skirt} r={DIAL} roll={0.05} paint="black" />}
      <Turned on={on} from={outline ? 0 : REACH.skirt} to={REACH.cap} r={DIAL * 0.86} roll={0.07} paint="charcoal" />
      <g data-paint="charcoal">
        <path ref={rib} data-shade="" fill="none" stroke="var(--seam)" strokeWidth={0.8} opacity={0.75} />
        <OnFace face="left" at={[on.center[0], D + REACH.cap, on.center[2]]}>
          <circle data-shade="" r={DIAL * 0.62} fill="var(--top)" opacity={0.5} />
          <g ref={mark}>
            <path d="M0 -0.4V-0.12" stroke="var(--print)" strokeWidth={0.085} strokeLinecap="round" fill="none" />
          </g>
        </OnFace>
      </g>
    </>
  );
});

/* ————— the sockets, and the lead ————— */

const JACKS = SOCKETS.map((x) => latheOf(x, ROW));
const HEAD: Point3 = [SOCKETS[0]!, D + 1.75, TOP - ROW];
const TAIL: Point3 = [3.7, 9.75, 0.27];
const PROBE: Lathe = { center: TAIL, axis: [1, 0, 0] };

const Socket = React.memo(function Socket({ on }: { on: Lathe }) {
  const outline = useOutline();
  return (
    <>
      {outline ? null : <Turned on={on} from={0} to={0.1} r={0.42} roll={0.03} paint="steel" />}
      <Turned on={on} from={outline ? 0 : 0.1} to={0.46} r={0.29} roll={0.03} paint="steel" />
      <OnFace face="left" at={[on.center[0], D + 0.46, on.center[2]]}>
        <circle r={outline ? 0.13 : 0.21} fill="#17181a" />
        <circle data-shade="" r={0.075} data-paint="brass" fill="var(--left)" />
      </OnFace>
    </>
  );
});

const Plug = React.memo(function Plug() {
  const outline = useOutline();
  const on = JACKS[0]!;
  return (
    <>
      {outline ? null : <Turned on={on} from={0} to={0.1} r={0.42} roll={0.03} paint="steel" />}
      <Turned on={on} from={outline ? 0 : 0.1} to={0.86} r={0.36} roll={0.06} paint="steel" />
      <Turned on={on} from={0.86} to={1.75} r={0.17} back={0.27} roll={0.04} paint="rubber" />
    </>
  );
});

const Probe = React.memo(function Probe() {
  const outline = useOutline();
  return (
    <>
      <Turned on={PROBE} from={0} to={0.7} r={0.22} back={0.12} roll={0.03} paint="rubber" />
      <Turned on={PROBE} from={0.7} to={2.5} r={0.25} roll={0.04} paint="charcoal" />
      <Turned on={PROBE} from={2.5} to={2.66} r={0.36} roll={0.04} paint="charcoal" />
      <Turned on={PROBE} from={2.66} to={3.55} r={0.12} back={0.22} roll={0.02} paint="charcoal" />
      {outline ? null : <Turned on={PROBE} from={3.55} to={3.9} r={0.02} back={0.05} roll={0.01} paint="steel" />}
    </>
  );
});

/** The lead: out of the plug, down in a slack curve, and round to the probe. `flat` is where its shadow falls. */
const leadOf = (sway: number, flat = false) => {
  const points: Point3[] = [
    HEAD,
    [HEAD[0] - 0.05, HEAD[1] + 1.1, HEAD[2] - 0.12],
    [0.9 + sway * 0.35, 8.9 + sway * 0.25, 0.12],
    [0.75 + sway * 0.5, 9.5 + sway * 0.2, 0.12],
    [0.65 + sway * 0.6, 9.95, 0.12],
    [2.1, TAIL[1], TAIL[2] - 0.12],
    TAIL,
  ];
  const [a, b, c, d, e, f, g] = points.map(([x, y, z]) => at([x, y, flat ? 0 : z]).map((value) => value.toFixed(2)).join(" "));
  return `M${a}C${b} ${c} ${d}S${f} ${g}`.replace(`${d}S`, `${d}C${e} `);
};

/* ————— the handle ————— */

const strapSide = (x: number): Point3[] => {
  const [dy, dz] = [GRIP.y - PIVOT.y, GRIP.z - PIVOT.z];
  const lean = Math.atan2(dz, dy);
  const end = (y: number, z: number, from: number) =>
    Array.from({ length: 13 }, (_, i): Point3 => {
      const angle = lean + from + (i / 12) * Math.PI;
      return [x, y + Math.cos(angle) * STRAP.half, z + Math.sin(angle) * STRAP.half];
    });
  return [...end(PIVOT.y, PIVOT.z, Math.PI / 2), ...end(GRIP.y, GRIP.z, -Math.PI / 2)];
};

const Strap = React.memo(function Strap({ x }: { x: number }) {
  const outer = strapSide(x + STRAP.t);
  const boss: Lathe = { center: [x + STRAP.t, PIVOT.y, PIVOT.z], axis: [1, 0, 0] };
  return (
    <g style={CASE}>
      <g data-paint={ENAMEL}>
        <path d={hullOf([...strapSide(x), ...outer].map(at))} fill="var(--top)" />
        <path d={trace(outer, true)} fill="color-mix(in oklab, var(--right) 86%, var(--left))" />
        <path className="figure-rim" d={trace(outer.slice(9, 20))} />
      </g>
      <Turned on={boss} from={0} to={0.16} r={0.25} roll={0.04} paint="charcoal" />
    </g>
  );
});

const Grip = React.memo(function Grip() {
  const bar: Lathe = { center: [0, GRIP.y, GRIP.z], axis: [1, 0, 0] };
  return (
    <>
      <Turned on={bar} from={-0.12} to={W + 0.12} r={0.22} paint="charcoal" />
      <Turned on={bar} from={1.7} to={W - 1.7} r={0.34} roll={0.08} paint="rubber" />
    </>
  );
});

/* ————— the loop ————— */

const WIPE = 0.4;
const SWEEP = { at: 0.5, length: 1.9 };
const TUNE = { at: 2.35, length: 1.1 };
const DROP = { at: 3.4, length: 0.5 };
const READ = 3.72;
const DURATION = 7.8;
/* where the knobs point: amplitude, time, and the one that cleans the line up */
const REST = [-40, 25, 70];
const NOISY = -80;

export function Oscilloscope({
  title = "Live traffic",
  reading = READING,
  channels = CHANNELS,
  brand = "Acme",
  accent = "#5ee6a0",
  playing = true,
  outline = false,
  ...rest
}: OscilloscopeProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const screen = React.useRef<SVGGElement>(null);
  const line = React.useRef<SVGPathElement>(null);
  const halo = React.useRef<SVGPathElement>(null);
  const beam = React.useRef<SVGCircleElement>(null);
  const marker = React.useRef<SVGGElement>(null);
  const arrow = React.useRef<SVGGElement>(null);
  const cursor = React.useRef<SVGPathElement>(null);
  const label = React.useRef<SVGGElement>(null);
  const value = React.useRef<SVGGElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const key = React.useRef<SVGGElement>(null);
  const cables = React.useRef<(SVGPathElement | null)[]>([]);
  const straps = React.useRef<(SVGGElement | null)[]>([]);
  const grip = React.useRef<SVGGElement>(null);
  const ribbed = React.useRef<(SVGPathElement | null)[]>([]);
  const marks = React.useRef<(SVGGElement | null)[]>([]);
  const clock = React.useRef(0);
  // the moment that is being wiped: the end of the loop, or wherever somebody pressed the key
  const wiped = React.useRef(DURATION);
  const id = React.useId();
  const parts = useParts();
  const hold = React.useCallback((i: number, rib: SVGPathElement | null, mark: SVGGElement | null) => {
    ribbed.current[i] = rib;
    marks.current[i] = mark;
  }, []);

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: 5.2,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      if (now >= WIPE) wiped.current = DURATION;
      const t = now < WIPE ? wiped.current : now;
      const gone = during(now, 0.06, WIPE - 0.1, ease.out) * (now < WIPE ? 1 : 0);

      const tuned = during(t, TUNE.at, TUNE.length);
      const [gain, time, clean] = DIALS.map((_, i) => parts.at(`dial${i}`)) as [number, number, number];
      const turns = [REST[0]! + gain * 38, REST[1]! + time * 38, mix(NOISY, REST[2]!, tuned * (1 - during(now, 0, WIPE) * (now < WIPE ? 1 : 0))) - clean * 32];
      turns.forEach((degrees, i) => {
        marks.current[i]?.setAttribute("transform", `rotate(${degrees.toFixed(2)})`);
        ribbed.current[i]?.setAttribute("d", ribs(LATHES[i]!, degrees, 26));
      });

      const swayed = parts.at("lead");
      const signal: Signal = {
        head: during(t, SWEEP.at, SWEEP.length, ease.linear),
        // moving the lead is heard on the line, until it lies still again
        noise: 0.22 * (1 - tuned) + 0.1 * Math.max(0, clean) + 0.12 * Math.max(0, swayed * (1 - swayed)) * 4 * tuned,
        rise: mix(0.45, 1, tuned),
        gain: 1 - gain * 0.24,
        squeeze: 1 + time * 0.16,
        seed: tuned < 1 ? Math.floor(t * 18) : Math.round(swayed * 7),
      };
      const d = waveOf(signal, outline ? 4 : 1);
      line.current?.setAttribute("d", d);
      halo.current?.setAttribute("d", d);
      if (screen.current) screen.current.style.opacity = String(1 - gone);
      if (beam.current) {
        const on = signal.head > 0 && signal.head < 1;
        const last = d.slice(Math.max(1, d.lastIndexOf("L") + 1)).split(" ");
        beam.current.style.visibility = on && last.length === 2 ? "visible" : "hidden";
        if (last.length === 2) {
          beam.current.setAttribute("cx", last[0]!);
          beam.current.setAttribute("cy", last[1]!);
        }
      }

      const peak = PEAK / signal.squeeze;
      const [px, py] = [peak * GRID.w, (1 - heightAt(peak, signal)) * GRID.h];
      const fell = during(t, DROP.at, DROP.length, ease.settle);
      const seen = during(t, DROP.at, 0.12, ease.out);
      marker.current?.setAttribute("transform", `translate(${px.toFixed(3)} ${py.toFixed(3)})`);
      arrow.current?.setAttribute("transform", `translate(0 ${mix(-0.75, 0, fell).toFixed(3)})`);
      if (marker.current) marker.current.style.opacity = String(seen);
      const grown = during(t, DROP.at + 0.16, 0.4, ease.out);
      cursor.current?.setAttribute("d", `M0 0.2V${Math.max(0.2, (GRID.h - py) * grown).toFixed(3)}`);
      if (label.current) label.current.style.opacity = String(during(t, READ, 0.3, ease.out));
      if (value.current) value.current.style.opacity = String(during(t, READ + 0.12, 0.35, ease.out));
      if (lamp.current) lamp.current.style.opacity = String(now < WIPE ? 1 - gone : during(now, SWEEP.at - 0.05, 0.1, ease.out));

      const pushed = during(now, 0, 0.08, ease.out) - during(now, 0.2, 0.22, ease.out);
      place(key.current, VIEW, [0, -0.15 * Math.max(parts.at("key"), pushed), 0]);
      const lead = leadOf(swayed);
      cables.current.forEach((el) => el?.setAttribute("d", lead));
      cables.current[3]?.setAttribute("d", leadOf(swayed, true));

      const lean = parts.at("handle") * 5;
      straps.current.forEach((el, i) => el?.setAttribute("transform", swing([i ? W + STRAP.gap : -STRAP.gap, PIVOT.y, PIVOT.z], lean)));
      const [s, c] = [Math.sin(radians(lean)), Math.cos(radians(lean))];
      const [dy, dz] = [GRIP.y - PIVOT.y, GRIP.z - PIVOT.z];
      place(grip.current, VIEW, [0, dy * c - dz * s - dy, dy * s + dz * c - dz]);
    },
  });

  const again = () => {
    if (clock.current < WIPE) return;
    wiped.current = clock.current;
    jump(0);
  };

  const names = SOCKETS.map((_, i) => channels[i]?.trim() ?? "");
  // whatever colour somebody brings, a lit line is never darker than this
  const lit = "oklch(from var(--accent) max(l, 0.76) c h)";
  const said = [title, [reading.label, reading.value].filter(Boolean).join(" "), ...names, brand].filter((one) => one.trim()).join(". ");
  const top = [0, D, TOP] as Point3;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`An oscilloscope drawing a live signal and marking its peak: ${said}`}>
      <Shadow x={0.2} y={0.2} w={W - 0.4} d={D - 0.4} r={0.5} />
      {FEET.map((foot) => (
        <Turned key={foot.center.join()} on={foot} from={0} to={Z + 0.1} r={0.48} back={0.42} paint="rubber" />
      ))}

      <g ref={(el) => void (straps.current[0] = el)}>
        <Strap x={-STRAP.gap - STRAP.t} />
      </g>
      <Case />

      <OnFace face="left" at={top}>
        <g data-paint="white" style={outline ? undefined : PANEL}>
          <linearGradient id={`${id}panel`} x1="0" y1="0" x2="0.7" y2="1">
            <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 60%, var(--top))" }} />
            <stop offset="1" style={{ stopColor: "var(--left)" }} />
          </linearGradient>
          <rect data-shade="" x={0.2} y={0.22} width={W - 0.4} height={H - 0.44} rx={0.36} fill="none" stroke="#fffdf6" strokeWidth={0.05} opacity={0.6} />
          <rect x={0.2} y={0.2} width={W - 0.4} height={H - 0.4} rx={0.36} fill={`url(#${id}panel)`} stroke="var(--seam)" strokeWidth={0.04} />

          {brand.trim() ? (
            <Words x={GLASS.x + 0.06} y={ROW} width={2.1} size={0.58} weight={740} stretch={112}>
              {brand}
            </Words>
          ) : null}
          {names.map((name, i) =>
            name ? (
              <Words key={i} x={SOCKETS[i]! + 0.6} y={ROW} width={1.34} size={0.5} weight={620} stretch={104}>
                {name}
              </Words>
            ) : null,
          )}
          {DIALS.map(({ x, y }) => (
            <path key={y} d={outline ? FEW : SCALE} transform={`translate(${x} ${y})`} fill="none" stroke="var(--print)" strokeWidth={0.04} opacity={0.85} />
          ))}
          <Lamp ref={lamp} x={9.45} y={ROW} r={0.13} color={lit} />
        </g>

        {/* the bezel: a moulded frame, standing a little proud */}
        <g data-paint="charcoal">
          <rect data-shade="" x={GLASS.x - 0.24} y={GLASS.y - 0.18} width={GLASS.w + 0.48} height={GLASS.h + 0.48} rx={0.58} fill="#000000" opacity={0.22} />
          <rect data-shade="" x={GLASS.x - 0.22} y={GLASS.y - 0.22} width={GLASS.w + 0.44} height={GLASS.h + 0.44} rx={0.56} fill="var(--left)" />
          <rect data-shade="" x={GLASS.x - 0.2} y={GLASS.y - 0.2} width={GLASS.w + 0.4} height={GLASS.h + 0.4} rx={0.54} fill="none" stroke="var(--rim)" strokeWidth={0.035} opacity={0.8} />
        </g>
        <Recess face="left" {...GLASS} depth={0.12} paint="black" floor="glass">
          <radialGradient id={`${id}tube`} data-paint="glass" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0" stopColor="#16201d" />
            <stop offset="1" stopColor="#0a0e0e" />
          </radialGradient>
          <rect data-shade="" width={GLASS.w} height={GLASS.h} rx={GLASS.r} fill={`url(#${id}tube)`} />
          <Words x={GRID.x} y={0.51} width={GRID.w} size={0.5} weight={560} finish="glow">
            {title}
          </Words>
          <g transform={`translate(${GRID.x} ${GRID.y})`}>
            <Grid />
            <g ref={screen}>
              <path ref={halo} data-shade="" fill="none" stroke="var(--accent)" style={{ stroke: lit }} strokeWidth={0.2} strokeLinejoin="round" strokeLinecap="round" opacity={0.16} />
              <path
                ref={line}
                fill="none"
                stroke="var(--accent)"
                style={{ stroke: lit, "--line-width": 1.7 } as React.CSSProperties}
                strokeWidth={0.075}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle ref={beam} data-shade="" r={0.09} fill="#ffffff" />
              <g ref={marker}>
                <path ref={cursor} fill="none" stroke="var(--print)" strokeWidth={0.03} strokeDasharray="0.09 0.08" opacity={0.75} />
                <circle r={0.115} fill="#0a0e0e" stroke="var(--print)" strokeWidth={0.06} />
                <g ref={arrow}>
                  <path d="M0 -0.2L-0.14 -0.45H0.14Z" fill="var(--print)" />
                </g>
              </g>
              <g ref={label}>
                <Words x={0.2} y={0.36} width={CELL * 5 - 0.4} size={0.44} weight={540} finish="glow">
                  {reading.label}
                </Words>
              </g>
              <g ref={value}>
                <Words x={0.2} y={0.98} width={CELL * 5 - 0.4} size={0.9} weight={640} finish="glow" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {reading.value}
                </Words>
              </g>
            </g>
          </g>
          <Glare w={GLASS.w} h={GLASS.h} from={0.74} />
        </Recess>
      </OnFace>

      {DIALS.map((_, i) => (
        <g key={i} {...parts.hover(`dial${i}`, FEEL.heavy)}>
          <Knob i={i} hold={hold} />
        </g>
      ))}

      <OnFace face="left" at={top}>
        <rect data-shade="" x={KEY.x - KEY.w / 2 - 0.07} y={KEY.y - KEY.h / 2 - 0.07} width={KEY.w + 0.14} height={KEY.h + 0.14} rx={0.16} fill="#2b2925" />
      </OnFace>
      <g {...parts.press("key", again)}>
        <OnFace face="left" at={top}>
          <rect x={KEY.x - KEY.w / 2 - 0.3} y={KEY.y - KEY.h / 2} width={KEY.w + 0.35} height={KEY.h + 0.28} fill="transparent" />
        </OnFace>
        <g ref={key}>
          <Upright x={KEY.x - KEY.w / 2} z={TOP - KEY.y - KEY.h / 2} w={KEY.w} h={KEY.h} r={0.12} back={D} front={D + 0.3} bevel={0.06} paint="charcoal" />
        </g>
      </g>
      <Socket on={JACKS[1]!} />

      {/* the handle */}
      <g {...parts.hover("handle", FEEL.heavy)}>
        <path d={hullOf([...strapSide(W + 0.3), ...strapSide(W + 0.3).slice(13)].map(at))} fill="transparent" />
        <path d={trace([[-0.2, GRIP.y, GRIP.z], [W + 0.3, GRIP.y, GRIP.z]])} fill="none" stroke="transparent" strokeWidth={30} />
        <g ref={grip}>
          <Grip />
        </g>
        <g ref={(el) => void (straps.current[1] = el)}>
          <Strap x={W + STRAP.gap} />
        </g>
      </g>

      {/* the lead */}
      <g {...parts.hover("lead", FEEL.loose)}>
        <path ref={(el) => void (cables.current[3] = el)} className="figure-cast" style={{ fill: "none", stroke: "#000000" }} strokeWidth={6} />
        <path className="figure-cast" style={{ fill: "none", stroke: "#000000" }} strokeWidth={13} d={trace([[TAIL[0] + 0.3, TAIL[1], 0], [TAIL[0] + 3.4, TAIL[1], 0]])} />
        <path d={leadOf(0)} fill="none" stroke="transparent" strokeWidth={26} />
        <Plug />
        {outline ? (
          <Tube ref={(el) => void (cables.current[0] = el)} core={(el) => void (cables.current[1] = el)} width={5} />
        ) : (
          <g data-paint="charcoal" fill="none" strokeLinecap="round">
            <path ref={(el) => void (cables.current[0] = el)} stroke="var(--seam)" strokeWidth={5.2} />
            <path ref={(el) => void (cables.current[1] = el)} stroke="var(--left)" strokeWidth={3.8} />
            <path ref={(el) => void (cables.current[2] = el)} stroke="var(--rim)" strokeWidth={0.9} transform="translate(-0.7 -0.8)" />
          </g>
        )}
        <Probe />
      </g>
    </Figure>
  );
}

const FEET = ([[0.95, D - 0.75], [W - 0.95, 0.9], [W - 0.95, D - 0.75]] as Flat[]).map(([x, y]): Lathe => ({ center: [x, y, 0], axis: [0, 0, 1] }));
