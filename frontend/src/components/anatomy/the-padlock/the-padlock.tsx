"use client";

import * as React from "react";
import {
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  place,
  Shadow,
  Tube,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, insetPlan, iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type ThePadlockProps = FigureBaseProps & {
  /** cut into the brass, where the maker signs it */
  brand?: string;
  /** the small line under it */
  grade?: string;
};

/*
  A solid brass padlock with the proportions of an Abus 65/50, keyed from the
  front: a body 50 x 42 x 19 mm, an 8 mm shackle with 24 mm clear inside it, and
  a key with a 20 mm moulded head. One unit is 5 mm.
*/
const W = 10;
const D = 3.8;
const H = 8.4;
const ROUND = 0.72;
const CUT = 0.26;

const BAR = 1.6;
const HOLE = 0.94;
const MID = D / 2;
const HEEL = 1.8;
const SPAN = 6.4;
const RISE = 2.4; // straight leg above the body, before the bend starts
const TOE = 1.6; // how much of the short leg is inside the body when shut
const LIFT = 1.95;
const SWING = 1.08;

const LOCK = { x: 5, z: 2.52 };
const LOCK_Y = H - LOCK.z;
const HEAD = { from: 1.35, length: 4, wide: 3.7, thick: 0.62 };

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, W, D, H),
    [LOCK.x, D + HEAD.from + HEAD.length, 0.3],
    [LOCK.x - 1.85, D + HEAD.from + HEAD.length - 1, LOCK.z],
    [HEEL + 1.7, MID - 3, H + LIFT + RISE + SPAN / 2 + BAR / 2],
    [HEEL + 3.8, MID - 6.6, H + LIFT + 4],
  ],
  28,
);

const [OX, OY] = iso([0, 0, 0], VIEW);
/** pixels to a unit, for the width of a round bar: the same from any side */
const K = (OY - iso([0, 0, 1], VIEW)[1]) / Math.cos(Math.PI / 6);
const blend = (a: string, share: number, b: string) => `color-mix(in oklab, var(--${a}) ${Math.round(share)}%, var(--${b}))`;

/* ————— the body: milled from a bar, with its front edge cut at 45 degrees ————— */

const FRONT = (() => {
  const plan = { x: 0, y: 0, w: W, d: H, r: ROUND };
  const outer = ringOf(plan, 10);
  const inner = ringOf(insetPlan(plan, CUT), 10);
  const facets = outer.flatMap((a, i) => {
    const j = (i + 1) % outer.length;
    const b = outer[j]!;
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (size < 1e-6) return [];
    const [nx, nz] = [(b[1] - a[1]) / size, -(b[0] - a[0]) / size];
    const lit = Math.max(0, 0.46 - nx * 0.22 + nz * 0.46);
    const quad: Flat[] = [
      iso([a[0], D - CUT, a[1]], VIEW),
      iso([b[0], D - CUT, b[1]], VIEW),
      iso([inner[j]![0], D, inner[j]![1]], VIEW),
      iso([inner[i]![0], D, inner[i]![1]], VIEW),
    ];
    const fill = lit > 0.6 ? blend("rim", ((lit - 0.6) / 0.32) * 85, "top") : blend("left", (lit / 0.6) * 100, "right");
    return [{ d: pathOf(quad, true), fill }];
  });
  return { facets, face: pathOf(inner.map(([x, z]) => iso([x, D, z], VIEW)), true) };
})();

/* ————— the shackle: a round bar is a line as thick as it is, from any side,
         and its shading is thinner lines laid nearer the light ————— */

const STEEL: [share: number, tone: string][] = [
  [0, blend("right", 78, "left")],
  [0.1, blend("right", 72, "seam")],
  [0.26, "var(--right)"],
  [0.44, "var(--left)"],
  [0.64, "var(--top)"],
  [0.8, "var(--rim)"],
];
const STROKES = 17;
const TUBE = Array.from({ length: STROKES }, (_, i) => {
  const t = i / (STROKES - 1);
  const next = Math.max(1, STEEL.findIndex(([share]) => share > t * 0.8 - 1e-9 && share > 0));
  const [[a, from], [b, to]] = [STEEL[next - 1]!, STEEL[next]!];
  const wide = 0.98 - 0.86 * t;
  const off = Math.max(0, t - 0.1) * 0.27;
  return {
    tone: `color-mix(in oklab, ${to} ${Math.round(((t * 0.8 - a) / (b - a)) * 100)}%, ${from})`,
    width: wide * BAR * K,
    move: `translate(${(-off * 0.86 * BAR * K).toFixed(2)} ${(-off * 0.6 * BAR * K).toFixed(2)})`,
  };
});

const n = (value: number) => value.toFixed(2);

/** the bend, and a little of the straight on both sides of it */
const bendAt = (lift: number, swing: number) => {
  const [ux, uy] = [Math.cos(swing), -Math.sin(swing)];
  const at = (along: number, up: number) => iso([HEEL + ux * along, MID + uy * along, H + RISE + lift + up], VIEW).map(n).join(" ");
  const r = SPAN / 2;
  const k = r * 0.5523;
  return `M${at(0, -0.7)}L${at(0, 0)}C${at(0, k)} ${at(r - k, r)} ${at(r, r)}C${at(r + k, r)} ${at(SPAN, k)} ${at(SPAN, 0)}L${at(SPAN, -0.7)}`;
};

/* both legs are drawn at the heel and moved from there */
const [HX, HY] = iso([HEEL, MID, H], VIEW);
const up = (z: number) => HY - z * K * Math.cos(Math.PI / 6);
const R = (BAR / 2) * K;
const legShape = (foot: number, notch: boolean) => {
  const y = up(foot);
  const [a, b] = [up(foot + 1.14), up(foot + 0.5)];
  const bite = notch ? `V${a}A${R * 0.5} ${(b - a) / 2} 0 0 1 ${HX - R} ${b}` : "";
  return `M${HX - R} ${up(RISE)}${bite}V${y}A${R} ${R / 2} 0 0 0 ${HX + R} ${y}V${up(RISE)}Z`;
};
/** the same leg in lines: open at the top, where the bend carries on */
const legLine = (foot: number, notch: boolean) => {
  const r = R - 0.55;
  const y = up(foot);
  const [a, b] = [up(foot + 1.14), up(foot + 0.5)];
  const bite = notch ? `V${a}A${R * 0.5} ${(b - a) / 2} 0 0 1 ${HX - r} ${b}` : "";
  return `M${HX - r} ${up(RISE)}${bite}V${y}A${r} ${r / 2} 0 0 0 ${HX + r} ${y}V${up(RISE)}`;
};
/** the cut wall of the notch, between its silhouette and its near edge */
const biteFloor = (foot: number) => {
  const [a, b] = [up(foot + 1.14), up(foot + 0.5)];
  return `M${HX - R} ${a}A${R * 0.5} ${(b - a) / 2} 0 0 1 ${HX - R} ${b}A${R * 0.95} ${(b - a) / 2} 0 0 0 ${HX - R} ${a}Z`;
};
/** what can be seen of something standing in a hole: nothing below its near lip */
const mouthAt = (x: number, inset = 0) => {
  const [cx, cy] = iso([x, MID, H], VIEW);
  const r = HOLE * K - inset;
  return `M${cx - r} ${cy}A${r} ${r / 2} 0 0 0 ${cx + r} ${cy}V-200H${cx - r}Z`;
};

function Leg({ foot, notch = false }: { foot: number; notch?: boolean }) {
  const id = React.useId();
  if (useOutline())
    return (
      <>
        <path d={legLine(foot, notch)} fill="var(--left)" />
        {notch ? <path d={`M${HX - R + 0.55} ${up(foot + 0.5)}A${R * 0.95} ${0.32 * K * Math.cos(Math.PI / 6)} 0 0 0 ${HX - R + 0.55} ${up(foot + 1.14)}`} fill="none" /> : null}
      </>
    );
  return (
    <>
      <clipPath id={id}>
        <path d={legShape(foot, notch)} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {TUBE.map(({ tone, width, move }, i) => (
          <path key={i} d={`M${HX} ${up(foot - 1)}V${up(RISE + 0.6)}`} transform={move} style={{ stroke: tone, strokeWidth: width }} fill="none" />
        ))}
        {notch ? (
          <path d={`M${HX - R} ${up(foot) - 1.2}A${R} ${R / 2} 0 0 0 ${HX + R} ${up(foot) - 1.2}`} fill="none" stroke="var(--rim)" strokeWidth={1} opacity={0.6} />
        ) : null}
      </g>
      {notch ? <path d={biteFloor(foot)} style={{ fill: blend("seam", 60, "right") }} /> : null}
    </>
  );
}

/* ————— the key: flat artwork, stacked through its thickness ————— */

type Turned = { origin: Point3; along: Point3; across: Point3; out: Point3 };
const add = (p: Point3, q: Point3, by: number): Point3 => [p[0] + q[0] * by, p[1] + q[1] * by, p[2] + q[2] * by];

/** artwork x runs up the key toward its head, y across it */
const layMatrix = ({ origin, along, across, out }: Turned, depth: number) => {
  const [ox, oy] = iso(add(origin, out, depth), VIEW);
  const [ax, ay] = iso(along, VIEW);
  const [bx, by] = iso(across, VIEW);
  return `matrix(${n(ax - OX)} ${n(ay - OY)} ${n(bx - OX)} ${n(by - OY)} ${n(ox)} ${n(oy)})`;
};

/** in the lock: 0 upright, a quarter turn clockwise when it has let go */
const inLock = (turn: number): Turned & { front: boolean } => {
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  const front = 0.612 * c - 0.5 * s > 0;
  return { origin: [LOCK.x, D, LOCK.z], along: [0, 1, 0], across: [-s, 0, -c], out: front ? [c, 0, -s] : [-c, 0, s], front };
};

const ringPath = (ring: Plane[]) => `M${ring.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`;
const EYE = { x: HEAD.from + HEAD.length - 0.95, r: 0.42 };
const eye = (r: number) => `M${EYE.x - r} 0a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const headPath = (by: number) =>
  ringPath(ringOf(insetPlan({ x: HEAD.from, y: -HEAD.wide / 2, w: HEAD.length, d: HEAD.wide, r: 1.35 }, by), 9)) + eye(EYE.r + by * 0.6);

const LAYERS = 15;
const HEAD_LAYERS = Array.from({ length: LAYERS }, (_, i) => {
  const at = (i / (LAYERS - 1)) * 2 - 1;
  const past = Math.max(0, (Math.abs(at) - 0.45) / 0.55);
  return { depth: (at * HEAD.thick) / 2, d: headPath(0.24 * (1 - Math.sqrt(1 - past * past))), lift: at > 0 ? past : 0 };
});

const NECK = `M0 -0.72H${HEAD.from + 0.3}V0.72H0Z`;

const NECK_LAYERS = Array.from({ length: 11 }, (_, i) => (i - 5) * 0.04);

/**
 * Flat artwork with a thickness, in lines, from whatever side it is seen: every
 * layer in ink, then every layer again in the page colour a line's width smaller,
 * then the near face the same way.
 */
function LineStack({ d, depths, pose, layers, children }: { d: string; depths: number[]; pose: Turned; layers: (el: SVGGElement, depth: number) => () => void; children?: React.ReactNode }) {
  const near = depths.at(-1)!;
  const passes = [
    ...depths.map((depth) => ({ depth, tone: "var(--line)", width: 3.1 })),
    ...depths.map((depth) => ({ depth, tone: "var(--ground)", width: 0.8 })),
    { depth: near, tone: "var(--line)", width: 3.1 },
    { depth: near, tone: "var(--ground)", width: 0.8 },
  ];
  return passes.map(({ depth, tone, width }, i) => (
    <g key={i} ref={(el) => (el ? layers(el, depth) : undefined)} transform={layMatrix(pose, depth)}>
      <path d={d} data-tube="" fillRule="evenodd" vectorEffect="non-scaling-stroke" style={{ fill: tone, stroke: tone, strokeWidth: width, strokeLinejoin: "round" }} />
      {i === passes.length - 1 ? children : null}
    </g>
  ));
}

function KeyArt({ pose, layers }: { pose: Turned; layers: (el: SVGGElement, depth: number) => () => void }) {
  const id = React.useId();
  if (useOutline())
    return (
      <>
        <g data-paint="steel">
          <LineStack d={NECK} depths={NECK_LAYERS} pose={pose} layers={layers}>
            <path d={`M${HEAD.from + 0.2} 0.2H0`} fill="none" />
          </LineStack>
        </g>
        <g data-paint="accent">
          <LineStack d={headPath(0)} depths={HEAD_LAYERS.map(({ depth }) => depth)} pose={pose} layers={layers}>
            <rect x={HEAD.from + 0.55} y={-1.05} width={1.45} height={2.1} rx={0.5} fill="none" />
          </LineStack>
        </g>
      </>
    );
  return (
    <>
      <g data-paint="steel">
        {NECK_LAYERS.map((depth, i) => (
          <g key={depth} ref={(el) => (el ? layers(el, depth) : undefined)} transform={layMatrix(pose, depth)}>
            <path
              d={NECK}
              vectorEffect="non-scaling-stroke"
              strokeWidth={1.2}
              strokeLinejoin="round"
              style={i === NECK_LAYERS.length - 1 ? { fill: "var(--key-face, var(--top))" } : { fill: "var(--key-edge, var(--right))", stroke: "var(--key-edge, var(--right))" }}
            />
            {i === NECK_LAYERS.length - 1 ? (
              <>
                {/* the milled groove that makes it this lock's key */}
                <path d={`M${HEAD.from + 0.2} 0.16H0`} stroke="var(--seam)" strokeWidth={0.17} opacity={0.75} />
                <path d={`M${HEAD.from + 0.2} 0.27H0`} stroke="var(--rim)" strokeWidth={0.05} />
                <path d={NECK} fill="none" stroke="var(--rim)" strokeWidth={0.04} opacity={0.8} />
              </>
            ) : null}
          </g>
        ))}
      </g>
      <g data-paint="accent">
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0.35" style={{ stopColor: "var(--key-edge, var(--right))" }} />
          <stop offset="0.9" style={{ stopColor: "var(--left)" }} />
        </linearGradient>
        {HEAD_LAYERS.map(({ depth, d, lift }, i) => (
          <g key={depth} ref={(el) => (el ? layers(el, depth) : undefined)} transform={layMatrix(pose, depth)}>
            {/* the stroke closes the gaps between layers when the key is seen edge on */}
            <path d={d} fillRule="evenodd" fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth={1.2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {lift ? <path d={d} fillRule="evenodd" style={{ fill: "var(--key-face, var(--top))", opacity: Math.min(1, lift * 1.02) }} /> : null}
            {i === LAYERS - 1 ? (
              <>
                {/* a shallow thumb rest, and the eye for a ring */}
                <rect x={HEAD.from + 0.55} y={-1.05} width={1.45} height={2.1} rx={0.5} fill="var(--seam)" opacity={0.16} />
                <rect x={HEAD.from + 0.55} y={-1.05} width={1.45} height={2.1} rx={0.5} fill="none" stroke="var(--rim)" strokeWidth={0.045} opacity={0.38} />
                <path d={d} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.65} />
              </>
            ) : null}
          </g>
        ))}
      </g>
    </>
  );
}

/* ————— the loop ————— */

const TURN = 0.5;
const FREE = 0.98; // the bolt lets go
const OUT = 1.3;
const BACK = 4;
const PUSH = 4.62;
const CLICK = 4.82;
const LOOP = 8;
const STILL = 6.2;

const swingOf = (now: number) =>
  now < BACK ? during(now, OUT, 1.05, (t) => 1 - (1 - t) ** 3 * (1 + 3 * t * (t < 0.5 ? 0 : t - 0.5))) : 1 - during(now, BACK, 0.66);

function poseAt(now: number) {
  const turn = during(now, TURN, 0.5) - during(now, CLICK + 0.03, 0.4, ease.out);
  const sprung = during(now, FREE, 0.42, ease.settle);
  const lift = now < PUSH ? sprung : 1 - during(now, PUSH, CLICK - PUSH, (t) => t * t);
  // steel hitting steel: one short knock
  const after = now - CLICK;
  const knock = after > 0 && after < 0.4 ? 0.09 * Math.exp(-13 * after) * Math.abs(Math.sin(26 * after)) : 0;
  return { turn, lift: lift * LIFT + knock, swing: swingOf(now) };
}

/** the moment between two times when the shackle has swung this far */
const whenSwung = (far: number, from: number, to: number) => {
  let [a, b] = [from, to];
  const rising = swingOf(to) > swingOf(from);
  for (let i = 0; i < 18; i++) {
    const half = (a + b) / 2;
    if (swingOf(half) < far === rising) a = half;
    else b = half;
  }
  return a;
};

export function ThePadlock({ brand = "Acme", grade = "Solid brass 50", accent = "#2459b8", playing = true, outline = false, ...rest }: ThePadlockProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const heel = React.useRef<SVGGElement>(null);
  const toe = React.useRef<SVGGElement>(null);
  const inHole = React.useRef<SVGGElement>(null);
  const bends = React.useRef<(SVGPathElement | null)[]>([]);
  const reach = React.useRef<SVGPathElement>(null);
  const plug = React.useRef<SVGGElement>(null);
  const key = React.useRef<SVGGElement>(null);
  const layers = React.useRef(new Map<SVGGElement, number>());
  const flatShade = React.useRef<SVGPathElement>(null);
  const edgeShade = React.useRef<SVGPathElement>(null);
  const time = React.useRef(STILL);
  const drawn = React.useRef("");
  const parts = useParts();
  const id = React.useId();

  const jump = useTimeline({
    frame,
    duration: LOOP,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      time.current = now;
      const pose = poseAt(now);

      // shut, it only has the slack of the bolt; open, it swings freely
      const open = Math.min(1, pose.swing * 3);
      const rattle = parts.at("rattle");
      const lift = Math.max(0, pose.lift + (parts.at("shackle") * 0.13 + Math.abs(rattle) * 0.1) * (1 - open));
      const swing = pose.swing * SWING + rattle * mix(0.035, 0.07, open) - parts.at("shackle") * 0.1 * open;
      const bend = bendAt(lift, swing);
      if (drawn.current !== bend) {
        drawn.current = bend;
        bends.current.forEach((el) => el?.setAttribute("d", bend));
        place(heel.current, VIEW, [0, 0, lift]);
        place(toe.current, VIEW, [Math.cos(swing) * SPAN, -Math.sin(swing) * SPAN, lift]);
        // past the lip it is no longer in the hole, and may pass in front of it
        if (lift > TOE) inHole.current?.removeAttribute("clip-path");
        else inHole.current?.setAttribute("clip-path", `url(#${id}toe)`);
      }
      reach.current?.setAttribute("d", bendAt(pose.lift, pose.swing * SWING));

      const turn = (pose.turn + parts.at("key") * 0.24 * (1 - 2 * pose.turn)) * (Math.PI / 2);
      const at = inLock(turn);
      layers.current.forEach((depth, el) => el.setAttribute("transform", layMatrix(at, depth)));
      plug.current?.setAttribute("transform", `rotate(${n((turn * 180) / Math.PI)})`);
      const [s, c] = [Math.sin(turn), Math.cos(turn)];
      // the side the reader sees starts in shade and ends up facing the light
      key.current?.style.setProperty("--key-face", at.front ? blend("right", 72 + 28 * s, "left") : blend("top", 100 * s * s, "left"));
      key.current?.style.setProperty("--key-edge", at.front ? blend("top", 100 * c * c, "left") : blend("right", 100 * s * s, "left"));
      if (flatShade.current) flatShade.current.style.opacity = String(0.36 * Math.max(0, s));
      if (edgeShade.current) edgeShade.current.style.opacity = String(0.36 * Math.max(0, c));
    },
  });

  const toggle = () => {
    const now = time.current;
    const isOpen = now >= FREE && now < BACK;
    if (!playing) return jump(isOpen ? STILL : 3);
    if (now >= OUT && now < BACK) jump(whenSwung(swingOf(now), BACK, PUSH + 0.04));
    else if (now >= BACK && now < PUSH) jump(whenSwung(swingOf(now), OUT, OUT + 1.05));
    else if (now < TURN || now >= CLICK + 0.3) jump(TURN);
  };
  const rattled = (by: number) => parts.kick("rattle", by, [1500, 13]);
  const shackle = parts.hover("shackle", FEEL.solid);
  const hold = { cursor: "pointer" } as const;
  const words = [brand, grade].filter((word) => word.trim()).join(", ");
  const resting = poseAt(STILL);
  const bend = bendAt(resting.lift, 0);
  const floorOf = (x: number, y: number, w: number, d: number, r: number) => extrude(ringOf({ x, y, w, d, r }), 0, 0, VIEW).top;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A brass padlock being unlocked with its key and shut again${words ? `: ${words}` : ""}`}>
      <defs>
        <clipPath id={`${id}heel`}>
          <path d={mouthAt(HEEL, outline ? 0.6 : 0)} />
        </clipPath>
        <clipPath id={`${id}toe`}>
          <path d={mouthAt(HEEL + SPAN, outline ? 0.6 : 0)} />
        </clipPath>
        <clipPath id={`${id}face`}>
          <path d={FRONT.face} />
        </clipPath>
        <linearGradient id={`${id}polish`} gradientUnits="userSpaceOnUse" x1={iso([0, D, H], VIEW)[0]} x2={iso([W, D, 0], VIEW)[0]} y1={iso([0, D, H], VIEW)[1]} y2={iso([W, D, 0], VIEW)[1]} data-paint="brass">
          <stop offset="0" style={{ stopColor: blend("top", 80, "left") }} />
          <stop offset="0.3" style={{ stopColor: blend("top", 25, "left") }} />
          <stop offset="0.46" style={{ stopColor: blend("top", 70, "left") }} />
          <stop offset="0.6" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" style={{ stopColor: blend("left", 80, "right") }} />
        </linearGradient>
        <linearGradient id={`${id}bore`} x1="0.1" y1="0.1" x2="0.8" y2="0.8" data-paint="brass">
          <stop offset="0" style={{ stopColor: blend("right", 70, "seam") }} />
          <stop offset="0.55" style={{ stopColor: "#1d1407" }} />
          <stop offset="1" style={{ stopColor: "#0d0903" }} />
        </linearGradient>
        <radialGradient id={`${id}soft`}>
          <stop offset="0.35" stopColor="#2a1a02" stopOpacity={0.5} />
          <stop offset="1" stopColor="#2a1a02" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}plug`} x1="0.1" y1="0" x2="0.9" y2="1" data-paint="steel">
          <stop offset="0" style={{ stopColor: "var(--top)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" style={{ stopColor: blend("right", 60, "left") }} />
        </linearGradient>
        <radialGradient id={`${id}pin`} cx="0.36" cy="0.3" r="0.75" data-paint="brass">
          <stop offset="0" style={{ stopColor: "var(--rim)" }} />
          <stop offset="0.4" style={{ stopColor: "var(--top)" }} />
          <stop offset="1" style={{ stopColor: "var(--right)" }} />
        </radialGradient>
      </defs>

      <Shadow x={0.2} y={0} w={W - 0.4} d={D} r={0.3} />
      <path ref={edgeShade} className="figure-shadow" data-close="" d={floorOf(LOCK.x - 0.3, D + HEAD.from, 0.6, HEAD.length, 0.3)} />
      <path ref={flatShade} className="figure-shadow" data-close="" d={floorOf(LOCK.x - HEAD.wide / 2, D + HEAD.from, HEAD.wide, HEAD.length, 1.3)} />

      <g {...parts.press("body", toggle)} onPointerDown={() => rattled(9)}>
        <Upright x={0} z={0} w={W} h={H} r={ROUND} front={outline ? D : D - CUT} back={0} bevel={0.02} paint="brass" />
        <g data-paint="brass" data-shade="">
          {FRONT.facets.map(({ d, fill }, i) => (
            <path key={i} d={d} style={{ fill, stroke: fill, strokeWidth: 0.4 }} />
          ))}
          <path d={FRONT.face} fill={`url(#${id}polish)`} />
          <path className="figure-rim" d={FRONT.face} style={{ opacity: 0.4 }} />
        </g>

        {/* the pins that hold the bolt, ground flush with the side */}
        <OnFace face="right" at={[W, D, H]} data-paint="brass">
          {[1.7, H - 1.7].map((y) => (
            <g key={y} transform={`translate(${MID} ${y})`}>
              <circle r={0.36} fill="var(--seam)" opacity={outline ? 1 : 0.7} />
              <circle r={0.31} data-shade="" style={{ fill: blend("right", 72, "left") }} />
              <path data-shade="" d="M-0.24 0.22A0.33 0.33 0 0 0 0.24 0.22" fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
            </g>
          ))}
        </OnFace>

        <OnFace face="top" at={[0, 0, H]} data-paint="brass">
          {[HEEL, HEEL + SPAN].map((x) => (
            <g key={x} transform={`translate(${x} ${MID})`}>
              <circle r={HOLE + 0.11} data-shade="" fill="var(--right)" />
              <circle r={HOLE + 0.08} data-shade="" cx={0.03} cy={0.03} fill="var(--rim)" />
              <circle r={HOLE} fill={`url(#${id}bore)`} />
            </g>
          ))}
          {/* the other leg's shade falls past the end of the body */}
          <path d={`M${HEEL + 0.6} ${MID - 0.76}h1.1a0.76 0.76 0 0 1 0 1.52h-1.1a1 1 0 0 0 0 -1.52Z`} fill="var(--seam)" opacity={0.2} data-shade="" />
        </OnFace>

        <g clipPath={`url(#${id}face)`}>
          <OnFace face="left" at={[0, D, H]} data-paint="brass">
            <Words x={0.9} y={1.78} width={W - 1.8} size={1.9} weight={760} stretch={112} align="middle" finish={outline ? "print" : "engrave"}>
              {brand}
            </Words>
            <Words x={1.4} y={3.28} width={W - 2.8} size={0.74} weight={640} stretch={110} align="middle" finish={outline ? "print" : "engrave"}>
              {grade}
            </Words>
            {[1, W - 1].map((x) => (
              <g key={x} transform={`translate(${x} ${H - 1})`}>
                <circle r={0.33} data-shade="" cx={0.03} cy={0.04} fill="var(--seam)" opacity={0.75} />
                <circle r={0.29} fill={`url(#${id}pin)`} />
              </g>
            ))}
            <g transform={`translate(${LOCK.x} ${LOCK_Y})`}>
              {/* the bore for the cylinder, the cylinder, and the plug that turns in it */}
              <circle r={1.6} fill="var(--right)" />
              <circle r={1.57} data-shade="" cx={0.03} cy={0.05} fill="var(--rim)" />
              <circle r={1.5} data-shade="" fill="var(--seam)" />
              <g data-paint="steel">
                <circle r={1.44} data-shade="" fill={`url(#${id}plug)`} />
                <circle r={1.4} data-shade="" fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.8} />
                <circle r={1.09} fill="var(--seam)" />
                <circle r={1.03} data-shade="" fill={`url(#${id}plug)`} />
                <g ref={plug}>
                  <path data-shade="" d="M-0.27 -0.84H0.27V-0.1L0.36 0.02V0.3L0.27 0.42V0.84H-0.27V0.3L-0.18 0.18V-0.06L-0.27 -0.18Z" fill="#0c0d0f" />
                </g>
              </g>
              <ellipse data-shade="" cx={0.5} cy={0.95} rx={1.9} ry={1.5} fill={`url(#${id}soft)`} />
            </g>
          </OnFace>
        </g>
      </g>

      <g {...parts.press("key", toggle, FEEL.solid)}>
        <g ref={key}>
          <KeyArt
            pose={inLock(0)}
            layers={(el, depth) => {
              const all = layers.current;
              all.set(el, depth);
              return () => all.delete(el);
            }}
          />
        </g>
      </g>

      {/* everything of the shackle is above the body, so it is drawn after it */}
      <g
        data-paint="steel"
        {...shackle}
        onPointerEnter={() => {
          shackle.onPointerEnter();
          rattled(26);
        }}
        onClick={toggle}
        style={hold}
      >
        {/* the bend first: the legs cover its square ends */}
        {outline ? (
          <Tube
            d={bend}
            width={BAR * K}
            ref={(el) => {
              bends.current[0] = el;
            }}
            core={(el) => {
              bends.current[1] = el;
            }}
          />
        ) : null}
        {(outline ? [] : TUBE).map(({ tone, width, move }, i) => (
          <path
            key={i}
            ref={(el) => {
              bends.current[i] = el;
            }}
            d={bend}
            transform={move}
            fill="none"
            style={{ stroke: tone, strokeWidth: width, pointerEvents: "none" }}
          />
        ))}
        <g ref={inHole} clipPath={`url(#${id}toe)`}>
          <g ref={toe}>
            <Leg foot={-TOE} notch />
          </g>
        </g>
        <g clipPath={`url(#${id}heel)`}>
          <g ref={heel}>
            <Leg foot={-LIFT - 1} />
          </g>
        </g>
        <path ref={reach} d={bend} fill="none" stroke="transparent" strokeWidth={BAR * K * 1.35} style={{ pointerEvents: "stroke" }} />
      </g>
    </Figure>
  );
}
