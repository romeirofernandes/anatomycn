"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  during,
  ease,
  type Feel,
  Figure,
  type FigureBaseProps,
  Glare,
  LiveText,
  OnFace,
  type Parts,
  place,
  Recess,
  Screw,
  Shadow,
  Tube,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { cameraOf, extrude, insetPlan, iso, pathOf, ringOf, type Flat, type Plane } from "@/components/anatomy/iso-kit";

export type KeypadProps = FigureBaseProps & {
  /** up to six; the last one is the accent key, and a key without a word is a blank cap */
  keys?: string[];
  /** what the display says between rounds */
  resting?: string;
  brand?: string;
};

const KEYS = ["Plan", "Write", "Design", "Review", "Share", "Ship"];

/*
  A desk macro pad of the Work Louder Creator Micro kind: 110 x 100 x 32 mm,
  milled aluminium on a dark base, 31 x 28 mm caps with 4 mm of travel, a 23 mm
  knob. One unit is 10 mm.
*/
const W = 11;
const D = 10;
const R = 1;
const BASE = 0.42;
const DECK = 1.7;
const TOP = 3.2;
const STEP = 3.3;
const SUNK = 0.12;
const PLATE = DECK - SUNK;

const CAP = { w: 3.1, d: 2.76, r: 0.3, h: 0.98, taper: 0.21, roll: 0.12, z: PLATE + 0.66 };
const TRAVEL = 0.46;
const COLUMN = CAP.w + 0.25;
const ROW = CAP.d + 0.25;
const capAt = (i: number): Plane => [0.6 + (i % 3) * COLUMN, STEP + 0.32 + Math.floor(i / 3) * ROW];

const KNOB = { x: 0.6 + CAP.w / 2, y: STEP / 2, r: 1.14, z: TOP + 0.1, h: 1.12 };
const GLASS = { x: 0.6 + COLUMN, y: 0.72, w: COLUMN + CAP.w, h: STEP - 1.44, depth: 0.09 };
const MARGIN = 0.46;
const PIP = { w: 0.32, h: 0.28, gap: 0.1 };
const MAP = PIP.w * 3 + PIP.gap * 2;

/* the lead comes round the back corner and lies beside the pad */
const LEAD: Plane[] = [
  [8.2, 0.4],
  [9.4, -0.9],
  [11.2, -0.75],
  [12.5, 0.7],
  [12.75, 2.5],
  [12.95, 4.1],
  [13.3, 5.5],
];
const CORD = 0.2;
const PLUG = { x: 13.3, y: 5.95 };

const VIEW = viewOf(
  [
    ...cornersOf(0.3, 0.3, 0, W - 0.6, D - 0.6, TOP),
    [W, 0, 0],
    [0, D, 0],
    [W, D, -0.25],
    [KNOB.x, KNOB.y, KNOB.z + KNOB.h + 0.7],
    [12.7, 0.2, 0],
    [PLUG.x + 0.5, PLUG.y + 2.5, 0],
  ],
  26,
);
const K = cameraOf(VIEW).k;

/* ————— solids the kit has no shape for ————— */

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
const lift = (ring: Plane[], z: number) => ring.map(([x, y]) => iso([x, y, z], VIEW));

/** The point of a ring that is closest to the reader. */
const nearest = (ring: Plane[], z: number) => {
  const [x, y] = ring.reduce((a, b) => (b[0] + b[1] > a[0] + a[1] ? b : a));
  return iso([x, y, z], VIEW);
};

const blend = (a: string, share: number, b: string) => `color-mix(in oklab, ${a} ${share}%, ${b})`;

/** One tone on the left wall, one on the right, and the turn of the corner between them. */
function Turn({ id, box: [x, y, w, d], r, up = 0 }: { id: string; box: [number, number, number, number]; r: number; up?: number }) {
  const on = (px: number, py: number) => iso([px, py, 0], VIEW)[0];
  const [a, b, c, e] = [on(x, y + d), on(x + w - r, y + d), on(x + w, y + d - r), on(x + w, y)];
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a} x2={e} y1={0} y2={0}>
      <stop offset={(b - a) / (e - a)} style={{ stopColor: blend("var(--top)", up, "var(--left)") }} />
      <stop offset={(c - a) / (e - a)} style={{ stopColor: blend("var(--top)", up, "var(--right)") }} />
    </linearGradient>
  );
}

const ROLL = [0.25, 0.5, 0.75, 1];

/* the raised half of the case: round at the back like the rest of it, square where it steps down */
const BRIDGE = (() => {
  const soft = 0.14;
  const ring = (by: number): Plane[] => {
    const corner = (cx: number, cy: number, r: number, from: number) =>
      Array.from({ length: 11 }, (_, i): Plane => {
        const a = ((from + i * 9) * Math.PI) / 180;
        return [cx + (r - by) * Math.cos(a), cy + (r - by) * Math.sin(a)];
      });
    const f = 0.16;
    return [...corner(W - R, R, R, -90), ...corner(W - f, STEP - f, f, 0), ...corner(f, STEP - f, f, 90), ...corner(R, R, R, 180)];
  };
  const levels = ROLL.map((part) => {
    const angle = (part * Math.PI) / 2;
    return { part, ring: ring(soft * (1 - Math.cos(angle))), up: soft * Math.sin(angle) };
  });
  const flank: Plane[] = ring(0).filter(([x, y]) => x > W - 0.31 && y < STEP - 0.15);
  const last = levels.at(-1)!;
  const side = ring(0).filter(([x, y]) => x > W - 0.06 && y < STEP);
  return {
    walls: extrude(ring(0), DECK, TOP - soft - DECK, VIEW).fill,
    // for the outline: the whole height, one top edge and the corner nearest the reader
    line: extrude(ring(0), DECK, TOP - DECK, VIEW),
    side: pathOf([...lift(side, DECK - 0.35), ...lift(side, TOP).reverse()], true),
    corner: pathOf([iso([W - 0.05, STEP - 0.05, TOP], VIEW), iso([W - 0.05, STEP - 0.05, DECK], VIEW)]),
    // the side wall runs on down past the step, all one piece with the lower half
    flank: pathOf([...lift(flank, DECK - 0.35), ...lift(flank, TOP - soft).reverse()], true),
    foot: pathOf([iso([0.16, STEP, DECK], VIEW), iso([W - 0.16, STEP, DECK], VIEW)]),
    bands: levels.map(({ part, ring, up }) => ({ part, d: extrude(ring, TOP - soft, up, VIEW).fill })),
    top: extrude(last.ring, TOP, 0, VIEW).top,
    rim: extrude(last.ring, TOP - 0.001, 0.001, VIEW).crease,
  };
})();

function Bridge() {
  const id = React.useId();
  const box: [number, number, number, number] = [0, 0, W, STEP];
  if (useOutline())
    return (
      <g data-paint="steel">
        <path d={BRIDGE.line.fill} fill="var(--left)" />
        <path d={BRIDGE.side} fill="var(--right)" style={{ "--line": "transparent" } as React.CSSProperties} />
        <path d={BRIDGE.line.top} fill="var(--top)" />
        <path d={BRIDGE.corner} fill="none" stroke="var(--seam)" />
      </g>
    );
  return (
    <g data-paint="steel">
      <Turn id={`${id}w`} box={box} r={0.16} />
      <path d={BRIDGE.walls} fill={`url(#${id}w)`} />
      <path d={BRIDGE.flank} fill="var(--right)" />
      {BRIDGE.bands.map(({ part, d }) => (
        <React.Fragment key={part}>
          <Turn id={`${id}${part}`} box={box} r={0.16} up={part * 92} />
          <path d={d} fill={`url(#${id}${part})`} />
        </React.Fragment>
      ))}
      <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0.7">
        <stop offset="0" style={{ stopColor: blend("var(--top)", 80, "var(--rim)") }} />
        <stop offset="1" style={{ stopColor: blend("var(--top)", 90, "var(--left)") }} />
      </linearGradient>
      <path d={BRIDGE.top} fill={`url(#${id}t)`} />
      <path className="figure-rim" d={BRIDGE.rim} />
      <path className="figure-seat" d={BRIDGE.foot} />
    </g>
  );
}

/* ————— a key: the switch stays put, the cap rides on it ————— */

const FACE = { w: CAP.w - (CAP.taper + CAP.roll) * 2, d: CAP.d - (CAP.taper + CAP.roll) * 2 };

const shapeOf = (i: number) => {
  const [x, y] = capAt(i);
  const plan = { x, y, w: CAP.w, d: CAP.d, r: CAP.r };
  const shoulder = { ...insetPlan(plan, CAP.taper), r: 0.42 };
  const edge = CAP.z + CAP.h - CAP.roll;
  const skirt = lift(ringOf(plan, 8), CAP.z);
  const levels = ROLL.map((part) => {
    const angle = (part * Math.PI) / 2;
    return { part, ring: ringOf(insetPlan(shoulder, CAP.roll * (1 - Math.cos(angle))), 8), up: CAP.roll * Math.sin(angle) };
  });
  const last = levels.at(-1)!;
  return {
    walls: pathOf(hullOf([...skirt, ...lift(ringOf(shoulder, 8), edge)]), true),
    hit: pathOf(hullOf([...skirt, ...lift(last.ring, CAP.z + CAP.h)]), true),
    hem: extrude(ringOf(plan, 8), CAP.z, 0.001, VIEW).crease,
    bands: levels.map(({ part, ring, up }) => ({ part, d: extrude(ring, edge, up, VIEW).fill })),
    top: extrude(last.ring, CAP.z + CAP.h, 0, VIEW).top,
    corner: pathOf([nearest(last.ring, CAP.z + CAP.h), nearest(ringOf(plan, 8), CAP.z)]),
    rim: extrude(last.ring, CAP.z + CAP.h, 0.001, VIEW).crease,
  };
};
const SHAPES = KEYS.map((_, i) => shapeOf(i));

function Key({ i, word, size, accent, parts, act, cap }: {
  i: number;
  word: string;
  size: number;
  accent: boolean;
  parts: Parts;
  act: () => void;
  cap: (el: SVGGElement | null) => void;
}) {
  const id = React.useId();
  const [x, y] = capAt(i);
  const shape = SHAPES[i]!;
  const box: [number, number, number, number] = [x, y, CAP.w, CAP.d];
  const inset = CAP.taper + CAP.roll;
  const outline = useOutline();
  return (
    <g {...parts.press(`key${i}`, act)}>
      {outline ? null : <Block x={x + 0.3} y={y + 0.3} w={CAP.w - 0.6} d={CAP.d - 0.6} r={0.16} z={PLATE} h={0.13} bevel={0} paint="black" />}
      <Block x={x + 0.4} y={y + 0.4} w={CAP.w - 0.8} d={CAP.d - 0.8} r={0.12} z={outline ? PLATE : PLATE + 0.13} h={outline ? 0.63 : 0.5} bevel={0} paint="grey" />
      <path d={shape.hit} fill="transparent" />
      <g ref={cap} data-paint={accent ? "accent" : "white"}>
        <Turn id={`${id}w`} box={box} r={CAP.r} up={6} />
        <path d={outline ? shape.hit : shape.walls} fill={`url(#${id}w)`} />
        <path data-shade="" d={shape.hem} fill="none" stroke="var(--seam)" strokeWidth={0.8} opacity={0.4} />
        {shape.bands.map(({ part, d }) => (
          <React.Fragment key={part}>
            <Turn id={`${id}${part}`} box={box} r={0.6} up={part * 90} />
            <path data-shade="" d={d} fill={`url(#${id}${part})`} />
          </React.Fragment>
        ))}
        {outline ? (
          <>
            <path d={shape.top} fill="var(--top)" />
            <path d={shape.corner} fill="none" stroke="var(--seam)" />
          </>
        ) : null}
        <OnFace face="top" at={[x + inset, y + inset, CAP.z + CAP.h]}>
          {/* the dish: the wall nearest the light is the one in shade */}
          <linearGradient id={`${id}d`} x1="0" y1="0.35" x2="1" y2="0.65">
            <stop offset="0" style={{ stopColor: blend("var(--top)", 80, "var(--right)") }} />
            <stop offset="0.3" style={{ stopColor: blend("var(--top)", 94, "var(--left)") }} />
            <stop offset="0.72" style={{ stopColor: "var(--top)" }} />
            <stop offset="1" style={{ stopColor: blend("var(--top)", 45, "var(--rim)") }} />
          </linearGradient>
          <rect data-shade="" x={0.05} y={0.05} width={FACE.w - 0.1} height={FACE.d - 0.1} rx={0.3} fill={`url(#${id}d)`} />
          <Words x={0.12} y={FACE.d / 2 + 0.05} width={FACE.w - 0.24} size={size} weight={740} stretch={word.length > 6 ? 86 : 104} align="middle">
            {word}
          </Words>
        </OnFace>
        <path className="figure-rim" d={shape.rim} />
      </g>
    </g>
  );
}

/* ————— the knob ————— */

const TEETH = 64;
/* few enough in the outline that each cut is its own line */
const FEW = 36;
/** The knurl the reader can see, turned by `angle`. */
const knurlOf = (angle: number, shift: number, teeth = TEETH) =>
  Array.from({ length: teeth }, (_, i) => {
    const a = ((i + shift) / teeth) * Math.PI * 2 + angle;
    const [nx, ny] = [Math.cos(a), Math.sin(a)];
    if (nx + ny < (teeth === FEW ? 0.6 : 0.12)) return "";
    const [px, py] = [KNOB.x + KNOB.r * nx, KNOB.y + KNOB.r * ny];
    return pathOf([iso([px, py, KNOB.z + 0.14], VIEW), iso([px, py, KNOB.z + KNOB.h - 0.2], VIEW)]);
  }).join("");

/* ————— the lead ————— */

const smooth = (points: Plane[], sway: number) => {
  const out: Plane[] = [];
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]!;
  const steps = 14;
  for (let i = 0; i < points.length - 1; i++)
    for (let k = 0; k < steps + (i === points.length - 2 ? 1 : 0); k++) {
      const t = k / steps;
      const one = (axis: 0 | 1) => {
        const [p, q, r, s] = [at(i - 1)[axis], at(i)[axis], at(i + 1)[axis], at(i + 2)[axis]];
        return 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3);
      };
      const along = (i + t) / (points.length - 1);
      out.push([one(0) + Math.sin(Math.PI * along) ** 2 * sway * 0.34, one(1)]);
    }
  return out;
};
const fine = (points: Flat[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");

const leadOf = (sway: number) => {
  const flat = smooth(LEAD, sway);
  const mid = lift(flat, CORD);
  const half = CORD * K * 0.82;
  // two sets of threads crossing over each other, evenly spaced along the lead
  let [weave, since] = ["", 0];
  mid.forEach(([x, y], i) => {
    const next = mid[i + 1];
    if (!next) return;
    const length = Math.hypot(next[0] - x, next[1] - y);
    const [ux, uy] = [(next[0] - x) / length, (next[1] - y) / length];
    for (; since < length; since += 4.2) {
      const [px, py] = [x + ux * since, y + uy * since];
      for (const side of [1, -1])
        weave += fine([
          [px - ux * 2.6 - uy * half * side, py - uy * 2.6 + ux * half * side],
          [px + ux * 2.6 + uy * half * side, py + uy * 2.6 - ux * half * side],
        ]);
    }
    since -= length;
  });
  return { d: fine(mid), ground: fine(lift(flat, 0)), weave };
};
const LEAD_AT_REST = leadOf(0);

const SWAY: Feel = [95, 8];
const TWIST: Feel = [150, 13];

/* ——— time: nobody taps a row of keys like a metronome, and the last one is meant ——— */
const TAPS = [0.95, 1.72, 2.4, 3.2, 3.86, 4.9];
const tapsOf = (count: number) => (count > 1 ? [...TAPS.slice(0, count - 1), TAPS[count - 2]! + 1.04] : TAPS.slice(0, count));
const STROKE = 0.09;
const HOLD = 3.6;

export function Keypad({
  keys = KEYS,
  resting = "What's next?",
  brand = "Acme",
  accent = "#f2602b",
  playing = true,
  outline = false,
  ...rest
}: KeypadProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const caps = React.useRef<(SVGGElement | null)[]>([]);
  const pips = React.useRef<(SVGRectElement | null)[]>([]);
  const knob = React.useRef<SVGGElement>(null);
  const mark = React.useRef<SVGGElement>(null);
  const cuts = React.useRef<(SVGPathElement | null)[]>([]);
  const lead = React.useRef<SVGGElement>(null);
  const ground = React.useRef<SVGPathElement>(null);
  const drawn = React.useRef({ angle: 0, sway: 0 });
  /* the key somebody pressed by hand, until the next round starts */
  const chosen = React.useRef<number | null>(null);
  const parts = useParts();
  const teeth = outline ? FEW : TEETH;

  const words = KEYS.map((_, i) => keys[i]?.trim() ?? "");
  const named = words.flatMap((word, i) => (word ? [i] : []));
  const last = named.at(-1) ?? KEYS.length - 1;
  const taps = tapsOf(named.length);
  const done = (taps.at(-1) ?? 0.6) + STROKE;
  const clear = done + HOLD;
  const duration = clear + 0.75;

  const [shown, setShown] = React.useState<number | null>(named.length ? last : null);
  const showing = React.useRef(shown);

  const jump = useTimeline({
    frame,
    duration,
    still: done + 1,
    playing,
    parts,
    draw: (now) => {
      if (now < done || now >= clear) chosen.current = null;
      let on: number | null = null;
      named.forEach((key, turn) => {
        if (now >= taps[turn]! + STROKE * 0.7 && now < clear + 0.12) on = key;
      });
      on = chosen.current ?? on;
      if (on !== showing.current) {
        showing.current = on;
        setShown(on);
      }
      pips.current.forEach((pip, i) => {
        if (pip) pip.style.opacity = i === on ? "1" : "0";
      });

      caps.current.forEach((cap, i) => {
        const turn = named.indexOf(i);
        const at = taps[turn];
        const held = i === last ? 0.2 : 0.07;
        const own = at === undefined ? 0 : during(now, at, STROKE, ease.out) - during(now, at + STROKE + held, 0.2, ease.out);
        place(cap, VIEW, [0, 0, -TRAVEL * Math.min(1, Math.max(0, own, parts.at(`key${i}`)))]);
      });

      // a jog wheel: a flick clears the display, and it comes back to centre
      const flick = during(now, clear - 0.12, 0.3, ease.out) - during(now, clear + 0.2, 0.5);
      const angle = flick * 1.1 + parts.at("turn") * 0.9;
      place(knob.current, VIEW, [0, 0, -0.09 * Math.max(0, parts.at("knob"))]);
      if (angle !== drawn.current.angle) {
        drawn.current.angle = angle;
        cuts.current.forEach((cut, i) => cut?.setAttribute("d", knurlOf(angle, i * 0.42, teeth)));
      }
      mark.current?.setAttribute("transform", `rotate(${(angle * 180) / Math.PI})`);

      const sway = parts.at("lead");
      if (sway !== drawn.current.sway) {
        drawn.current.sway = sway;
        const next = leadOf(sway);
        lead.current?.querySelectorAll("path").forEach((el) => el.setAttribute("d", el.dataset.weave === undefined ? next.d : next.weave));
        ground.current?.setAttribute("d", next.ground);
      }
    },
  });

  const show = (i: number) => {
    if (!words[i]) return;
    chosen.current = i;
    jump(done + 0.3);
  };
  const again = () => jump(clear - 0.12);

  // one size for the whole set, unless a long word has to give way on its own cap
  const longest = Math.max(1, ...words.map((word) => word.length));
  const size = Math.min(0.86, Math.max(0.74, (FACE.w - 0.2) / (longest * 0.56)));
  const cord = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A desk keypad${brand ? ` by ${brand}` : ""} with keys pressed one after another: ${named.map((i) => words[i]).join(", ")}. Its display reads ${resting}`}
      layer={
        <LiveText
          face="top"
          at={[GLASS.x + MARGIN, GLASS.y + 0.1, TOP - GLASS.depth]}
          width={GLASS.w - MARGIN * 2 - MAP - 0.9}
          height={GLASS.h - 0.2}
          size={0.98}
          weight={660}
          stretch={104}
        >
          {shown === null ? resting : words[shown] || resting}
        </LiveText>
      }
    >
      <Shadow x={0} y={0} w={W} d={D} r={R} />
      <path ref={ground} data-shade="" d={LEAD_AT_REST.ground} {...cord} stroke="var(--shadow)" strokeWidth={CORD * 2 * K} opacity={0.34} transform="translate(0 3)" style={{ filter: "blur(2.5px)" }} />

      {/* the lead, and the plug at the far end of it */}
      <g {...parts.hover("lead", SWAY)}>
        <g ref={lead} data-paint="charcoal">
          {outline ? (
            <Tube d={LEAD_AT_REST.d} width={CORD * 2 * K} />
          ) : (
            <>
              <path d={LEAD_AT_REST.d} {...cord} stroke="var(--seam)" strokeWidth={CORD * 2 * K} />
              <path d={LEAD_AT_REST.d} {...cord} stroke="var(--left)" strokeWidth={CORD * 1.8 * K} />
              <path d={LEAD_AT_REST.d} {...cord} stroke="var(--top)" strokeWidth={CORD * 0.9 * K} transform="translate(-0.8 -1.6)" />
              <path data-weave="" d={LEAD_AT_REST.weave} {...cord} stroke="var(--rim)" strokeWidth={0.8} opacity={0.6} />
            </>
          )}
        </g>
        <path data-tube="hit" d={LEAD_AT_REST.d} {...cord} stroke="transparent" strokeWidth={26} />
      </g>
      <Block x={PLUG.x - 0.24} y={PLUG.y - 0.55} w={0.48} d={0.7} r={0.2} z={0.02} h={0.42} bevel={0} paint="rubber" />
      <Block x={PLUG.x - 0.55} y={PLUG.y} w={1.1} d={1.75} r={0.24} h={0.6} bevel={0.2} paint="charcoal" />
      <Block x={PLUG.x - 0.41} y={PLUG.y + 1.72} w={0.82} d={0.66} r={0.1} z={0.17} h={0.26} bevel={0.1} paint="steel" />
      <OnFace face="left" at={[PLUG.x - 0.41, PLUG.y + 2.38, 0.43]} data-paint="glass">
        <rect x={0.09} y={0.07} width={0.64} height={0.12} rx={0.06} fill="var(--right)" />
      </OnFace>

      <Cylinder x={1.1} y={D - 1.1} radius={0.6} z={-0.22} h={0.4} bevel={0} paint="rubber" />
      <Cylinder x={W - 1.1} y={1.1} radius={0.6} z={-0.22} h={0.4} bevel={0} paint="rubber" />
      <Cylinder x={W - 1.1} y={D - 1.1} radius={0.6} z={-0.22} h={0.4} bevel={0} paint="rubber" />

      <Block x={0.07} y={0.07} w={W - 0.14} d={D - 0.14} r={R - 0.07} h={BASE} bevel={0} paint="charcoal" />
      <Block x={0} y={0} w={W} d={D} r={R} z={BASE} h={DECK - BASE} bevel={0.12} paint="steel" />
      <OnFace face="top" at={[0.32, STEP - 0.6, DECK]}>
        <Recess face="top" w={W - 0.64} h={D - STEP + 0.28} r={0.68} depth={SUNK} paint="steel" floor="charcoal" />
      </OnFace>
      <Bridge />

      <OnFace face="left" at={[0, D, DECK]} data-paint="steel">
        <Words x={0.98} y={0.66} width={5} size={0.72} weight={740} stretch={112} finish="engrave">
          {brand}
        </Words>
      </OnFace>

      {/* the side: the power slider, and the screws that hold the base on */}
      <OnFace face="right" at={[W, D, TOP]} data-paint="steel">
        <Recess face="right" x={7.3} y={0.78} w={1.24} h={0.46} r={0.23} depth={0.12} paint="steel" floor="black">
          <g data-paint="charcoal">
            <rect x={0.72} y={0.08} width={0.5} height={0.42} rx={0.14} fill="var(--top)" />
            <path d={outline ? "M0.97 0.2V0.4" : "M0.88 0.18V0.4M0.97 0.18V0.4M1.06 0.18V0.4"} stroke="var(--seam)" strokeWidth={0.035} />
          </g>
        </Recess>
        <Screw x={1.5} y={2.16} r={0.15} turn={24} />
        <Screw x={D - 1.5} y={2.16} r={0.15} turn={63} />
      </OnFace>

      <OnFace face="top" at={[GLASS.x, GLASS.y, TOP]}>
        <Recess face="top" w={GLASS.w} h={GLASS.h} r={0.26} depth={GLASS.depth} paint="steel" floor="glass">
          <Glare w={GLASS.w} h={GLASS.h} from={0.62} />
          {/* a plan of the pad, with the key that was pressed lit */}
          <g transform={`translate(${GLASS.w - MARGIN - MAP} ${GLASS.h / 2 - PIP.h - PIP.gap / 2})`}>
            {KEYS.map((_, i) => {
              const spot = { x: (i % 3) * (PIP.w + PIP.gap), y: Math.floor(i / 3) * (PIP.h + PIP.gap), width: PIP.w, height: PIP.h, rx: 0.07 };
              // smaller in the outline, so two neighbours never share a line
              if (outline) Object.assign(spot, { x: spot.x + 0.04, y: spot.y + 0.03, width: PIP.w - 0.08, height: PIP.h - 0.06, rx: 0.03 });
              return (
                <React.Fragment key={i}>
                  <rect {...spot} fill="var(--print)" opacity={outline ? 1 : 0.2} />
                  <rect
                    {...spot}
                    data-paint={outline ? "accent" : undefined}
                    ref={(el) => {
                      pips.current[i] = el;
                    }}
                    fill={i === last ? "var(--accent)" : "var(--print)"}
                  />
                </React.Fragment>
              );
            })}
          </g>
        </Recess>
      </OnFace>

      <Cast x={KNOB.x - KNOB.r + 0.3} y={KNOB.y - KNOB.r + 0.12} w={KNOB.r * 2} d={KNOB.r * 2} r={KNOB.r} z={TOP} />
      <OnFace face="top" at={[KNOB.x, KNOB.y, TOP]} data-paint="steel">
        <circle data-shade="" r={KNOB.r + 0.12} fill="var(--seam)" opacity={0.8} />
      </OnFace>
      <g {...parts.press("knob", again)}>
        <g {...parts.hover("turn", TWIST)}>
          <g data-shade="">
            <Cylinder x={KNOB.x} y={KNOB.y} radius={KNOB.r + 0.06} z={TOP} h={0.12} bevel={0} paint="black" />
          </g>
          <g ref={knob}>
            <Cylinder x={KNOB.x} y={KNOB.y} radius={KNOB.r} z={KNOB.z} h={KNOB.h} bevel={0.14} paint="charcoal" />
            <g data-paint="charcoal" fill="none" strokeLinecap="round">
              {["var(--seam)", "var(--rim)"].map((stroke, i) => (
                <path
                  key={stroke}
                  ref={(el) => {
                    cuts.current[i] = el;
                  }}
                  data-shade={i ? "" : undefined}
                  d={knurlOf(0, i * 0.42, teeth)}
                  stroke={stroke}
                  strokeWidth={i ? 0.7 : 1.3}
                  opacity={i ? 0.5 : 0.75}
                />
              ))}
            </g>
            <OnFace face="top" at={[KNOB.x, KNOB.y, KNOB.z + KNOB.h]} data-paint="charcoal">
              <circle r={0.82} fill="var(--left)" />
              <circle data-shade="" r={0.82} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.5} />
              <g ref={mark}>
                <path d="M0.34 0H0.66" stroke="var(--print)" strokeWidth={0.12} strokeLinecap="round" />
              </g>
            </OnFace>
          </g>
        </g>
      </g>

      {KEYS.map((_, i) => (
        <Key
          key={i}
          i={i}
          word={words[i]!}
          size={size}
          accent={i === last}
          parts={parts}
          act={() => show(i)}
          cap={(el) => {
            caps.current[i] = el;
          }}
        />
      ))}
    </Figure>
  );
}
