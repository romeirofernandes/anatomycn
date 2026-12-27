"use client";

import * as React from "react";
import {
  Cast,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  place,
  Shadow,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, insetPlan, iso, pathOf, ringOf, type Flat, type Plane, type Point3, type Projection } from "@/components/anatomy/iso-kit";
import { spring, type Spring } from "@/components/anatomy/react/live";

export type TheZipProps = FigureBaseProps & {
  /** the big line on the card inside */
  title?: string;
  /** the small line under it */
  note?: string;
  /** woven into the label on the front */
  brand?: string;
};

/*
  A canvas pouch the size of a paperback, 150 x 108 x 20 mm, with a number 10
  brass zip set into its face and a printed card inside. One unit is 12 mm: the
  chain is 10 mm across, a tooth every 4.3 mm, the slider 18 mm long.
*/
const W = 12.4;
const D = 9;
const TOP = 1.7;
const WELT = 0.62;
const ROUND = 1.25;

const LINE = 3.9;
const TRACK = { from: 1.25, to: 10.9 };
const SHUT = 2.35;
const WIDE = 9.15;
const PART = 1.3;
const PITCH = 0.36;

const CARD = { x: 2.15, w: 5.5, d: 4.5, r: 0.14 };
const LABEL = { x: 1.75, y: 6.85, w: 3, d: 1.06 };

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (t: number) => ((k) => k * k * (3 - 2 * k))(clamp(t));
const at3 = (value: number) => Math.round(value * 1000) / 1000;

/* the card: flat in the dark, then up through the opening with its foot still in the pouch */
const cardPose = (out: number) => ({
  at: [CARD.x, mix(LINE - 0.15, LINE - 1.35, out), mix(TOP - 0.3, TOP + 2.55, out)] as Point3,
  tilt: mix(0.08, 0.92, out),
});

const VIEW = viewOf(
  [
    [0, D, 0.2],
    [W, 0, 0.6],
    [W, D, 0],
    [0, 0, TOP - 0.2],
    [CARD.x, LINE - 1.35, TOP + 3.1],
  ],
  26,
);

/* ————— any flat plane in the world, as an SVG matrix ————— */

const planeOf = (at: Point3, u: Point3, v: Point3, view: Projection) => {
  const [ox, oy] = iso(at, view);
  const [ux, uy] = iso([at[0] + u[0], at[1] + u[1], at[2] + u[2]], view);
  const [vx, vy] = iso([at[0] + v[0], at[1] + v[1], at[2] + v[2]], view);
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map((value) => value.toFixed(3)).join(" ")})`;
};

/* ————— solids built up in thin levels: the pillow of the pouch, the cast slider ————— */

type Level = { d: string; lift: number };

const blend = (a: string, share: number, b: string) => `color-mix(in oklab, ${a} ${at3(share)}%, ${b})`;

/** `turn` is where the wall goes from facing left to facing right, across the screen */
function Levels({ levels, turn, dim = 0 }: { levels: Level[]; turn: readonly [number, number, number, number]; dim?: number }) {
  const id = React.useId();
  // in lines the pile has one edge: all of it stroked, then all of it covered but for the outside half
  if (useOutline())
    return [true, false].map((edge) =>
      levels.map(({ d }, i) => (
        <path key={`${edge}${i}`} d={d} data-tube="edge" fill={edge ? "none" : "var(--top)"} style={edge ? { strokeWidth: 2.3 } : { stroke: "none" }} />
      )),
    );
  const [a, b, c, d] = turn;
  return levels.map(({ d: path, lift }, i) => (
    <React.Fragment key={i}>
      <linearGradient id={`${id}${i}`} gradientUnits="userSpaceOnUse" x1={a} x2={d} y1={0} y2={0}>
        {([[b, "var(--left)"], [c, "var(--right)"]] as const).map(([at, tone]) => (
          <stop key={tone} offset={(at - a) / (d - a)} style={{ stopColor: blend("var(--seam)", dim * 100, blend("var(--top)", lift * 100, tone)) }} />
        ))}
      </linearGradient>
      <path d={path} fill={`url(#${id}${i})`} />
    </React.Fragment>
  ));
}

const POUCH = (() => {
  // cloth pulls in between its corners, and less so further up
  const ring = (inset: number, pull: number): Plane[] => {
    const plan = { ...insetPlan({ x: 0, y: 0, w: W, d: D, r: 0 }, inset), r: 1.15 - inset * 0.2 };
    const corners = ringOf(plan, 10);
    return corners
      .flatMap((a, i): Plane[] => {
        const b = corners[(i + 1) % corners.length]!;
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
        return Array.from({ length: steps }, (_, k) => [mix(a[0], b[0], k / steps), mix(a[1], b[1], k / steps)]);
      })
      .map(([x, y]): Plane => {
        const [u, v] = [(x / W) * 2 - 1, (y / D) * 2 - 1];
        return [x - Math.sign(u) * pull * u ** 4 * (1 - v * v), y - Math.sign(v) * pull * v ** 4 * (1 - u * u)];
      });
  };
  const lay = (points: Plane[], z: number) => pathOf(points.map(([x, y]) => iso([x, y, z], VIEW)), true);
  const roll = (part: number) => {
    const angle = (part * Math.PI) / 2;
    return lay(ring(ROUND * (1 - Math.cos(angle)), 0.17 * (1 - part * 0.7)), WELT + (TOP - WELT) * Math.sin(angle));
  };
  const side = (x: number, y: number) => iso([x, y, 0], VIEW)[0];
  // the near half of the stitching: along the back it would run into the edge
  const seen = (part: number) => {
    const angle = (part * Math.PI) / 2;
    const points = ring(ROUND * (1 - Math.cos(angle)), 0.17 * (1 - part * 0.7)).filter(([x, y]) => x / W + y / D > 0.96);
    return pathOf(points.map(([x, y]) => iso([x, y, WELT + (TOP - WELT) * Math.sin(angle)], VIEW)));
  };
  return {
    under: Array.from({ length: 12 }, (_, i) => ({ d: lay(ring(0.55 * (1 - i / 11) ** 2, 0.17), (WELT * i) / 11), lift: 0 })),
    over: Array.from({ length: 22 }, (_, i) => ({ d: roll(i / 21), lift: Math.sin(((i / 21) * Math.PI) / 2) ** 1.5 })),
    welt: lay(ring(0, 0.17), WELT),
    stitch: roll(0.36),
    sewn: seen(0.36),
    face: roll(0.7),
    turn: [side(0, D), side(W - 1.4, D), side(W, D - 1.4), side(W, 0)] as const,
  };
})();

/* the slider seen from above: shoulders where the two rows come in, one narrow tail */
const SLIDER = (() => {
  const half: Plane[] = [[-0.86, 0.2], [-0.74, 0.6], [-0.2, 0.68], [0.5, 0.5], [0.8, 0.36]];
  let ring: Plane[] = [...half, ...half.map(([x, y]): Plane => [x, -y]).reverse()].reverse();
  for (let i = 0; i < 3; i++)
    ring = ring.flatMap((a, k): Plane[] => {
      const b = ring[(k + 1) % ring.length]!;
      return [[mix(a[0], b[0], 0.22), mix(a[1], b[1], 0.22)], [mix(a[0], b[0], 0.78), mix(a[1], b[1], 0.78)]];
    });
  const sized = (inset: number) => ring.map(([x, y]): Plane => [x * (1 - inset / 0.8), LINE + y * (1 - inset / 0.62)]);
  const wall = (from: number, h: number, inset: number) => extrude(sized(inset), TOP + from, h, VIEW).fill;
  const side = (x: number, y: number) => iso([x, LINE + y, 0], VIEW)[0];
  return {
    // two plates and the dark channel the tapes run through between them
    lower: [{ d: wall(0, 0.09, 0), lift: 0 }],
    channel: extrude(sized(0.07), TOP + 0.09, 0.12, VIEW).fill,
    upper: [
      { d: wall(0.2, 0.17, 0), lift: 0 },
      ...[0.25, 0.5, 0.75, 1].map((part) => {
        const angle = (part * Math.PI) / 2;
        return { d: wall(0.37, 0.09 * Math.sin(angle), 0.09 * (1 - Math.cos(angle))), lift: part ** 1.2 };
      }),
    ],
    rim: extrude(sized(0.09), TOP + 0.4599, 0.0001, VIEW).crease,
    // for the line drawing
    lid: extrude(sized(0.09), TOP + 0.46, 0, VIEW).top,
    turn: [side(-0.8, 0.6), side(0.45, 0.5), side(0.8, 0.2), side(0.5, -0.5)] as const,
  };
})();

/* ————— the opening: how far each tape has moved off the line at x ————— */

const partAt = (x: number, nose: number) => PART * smooth((x - TRACK.from - 0.1) / 1.9) * smooth((nose - x) / 2.5);
const slopeAt = (x: number, nose: number) => (partAt(x + 0.02, nose) - partAt(x - 0.02, nose)) / 0.04;
const alongIn = (steps: number) => Array.from({ length: steps + 1 }, (_, i) => mix(TRACK.from, TRACK.to, i / steps));
const ALONG = alongIn(44);
/* a thin line shows its corners where a cloth edge does not */
const FINE = alongIn(110);

/** a line that runs `off` outside the edge of one tape; side is 1 for the near one */
const beside = (nose: number, side: 1 | -1, off: number, along = ALONG): Flat[] =>
  along.map((x) => {
    const slope = slopeAt(x, nose);
    const size = Math.hypot(1, slope);
    return [x - (slope * off) / size, LINE + side * (partAt(x, nose) + off / size)];
  });
const line = (points: Flat[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${at3(x)} ${at3(y)}`).join("");

const EDGE = 0.2;
const TAPE = 0.72;
const HEM = EDGE + TAPE;
const STRIPS = { lip: EDGE, tape: EDGE + TAPE / 2, cord: EDGE + 0.05, shade: HEM - 0.02, hem: HEM + 0.24, fold: HEM + 0.01, stitch: HEM + 0.24, fall: HEM + 0.5 };
type Strip = keyof typeof STRIPS;

const TOOTH =
  "M-.07 -.07Q-.07 -.13 -.02 -.13H.02Q.07 -.13 .07 -.07V.07L.098 .14V.36Q.098 .41 .05 .41H-.05Q-.098 .41 -.098 .36V.14L-.07 .07Z";
const TEETH = Array.from({ length: Math.floor((TRACK.to - TRACK.from - 0.9) / PITCH) }, (_, i) => TRACK.from + 0.5 + i * PITCH);
/* half as many in lines, each a little wider, so two rows can mesh without closing up */
const FEWER = TEETH.filter((_, i) => i % 2 === 0);
const BROAD = "M-.11 -.07Q-.11 -.14 -.04 -.14H.04Q.11 -.14 .11 -.07V.07L.15 .14V.36Q.15 .42 .09 .42H-.09Q-.15 .42 -.15 .36V.14L-.11 .07Z";
/* on a line that keeps its width whatever the face does, dashes are in screen units */
const DASH = "4.5 3";
const RISE = [0, 0.04, 0.08, 0.12];
const lifted = (z: number) => `translate(${at3(-1.2247 * z)} ${at3(-1.2247 * z)})`;

/** One tape, its hem, its stitching and its row of teeth, on the plane of the pouch's face. */
function Side({ side, strip, tooth }: { side: "far" | "near"; strip: (name: Strip) => (el: SVGPathElement | null) => void; tooth: (i: number, k: number) => (el: SVGGElement | null) => void }) {
  const id = React.useId();
  const outline = useOutline();
  return (
    <>
    <g clipPath={`url(#${id})`}>
      <clipPath id={id}>
        <path d={POUCH.face} />
      </clipPath>
      <OnFace face="top" at={[0, 0, TOP]} fill="none" strokeLinejoin="round">
        <path ref={strip("fall")} data-shade="" fill="none" stroke="#3a2f1c" strokeWidth={0.34} opacity={0.1} />
      </OnFace>
    </g>
    <OnFace face="top" at={[0, 0, TOP]} fill="none" strokeLinejoin="round">
      <g data-paint="charcoal">
        <path ref={strip("tape")} data-shade="" fill="none" stroke={side === "far" ? "var(--left)" : "color-mix(in oklab, var(--left) 70%, var(--top))"} strokeWidth={TAPE} />
        {outline ? <path ref={strip("lip")} fill="none" /> : null}
        <path ref={strip("cord")} data-shade="" fill="none" stroke="var(--top)" strokeWidth={0.12} />
      </g>
      <path ref={strip("shade")} data-shade="" fill="none" stroke="#000000" strokeWidth={0.2} opacity={0.32} />
      <g data-paint="beige">
        <path ref={strip("hem")} data-shade="" fill="none" stroke="color-mix(in oklab, var(--top) 82%, var(--rim))" strokeWidth={0.48} />
        <path ref={strip("fold")} fill="none" stroke={side === "far" ? "var(--right)" : "var(--rim)"} strokeWidth={0.05} />
        <path ref={strip("stitch")} fill="none" stroke="var(--seam)" strokeWidth={0.055} strokeDasharray={outline ? DASH : "0.2 0.12"} opacity={outline ? 1 : 0.85} />
      </g>
      <g data-paint="brass">
        {RISE.map((z, k) => outline && k < 3 ? null : (
          <g key={z} transform={lifted(z)}>
            {(outline ? FEWER : TEETH).map((_, i) => (
              <g key={i} ref={tooth(i, k)}>
                <path d={outline ? BROAD : TOOTH} fill={k === 3 ? "var(--top)" : k ? "color-mix(in oklab, var(--right) 82%, var(--left))" : "var(--seam)"} />
                {k === 3 ? <path data-shade="" d="M-.045 .1V-.06M-.065 .2V.35" stroke="var(--rim)" strokeWidth={0.035} strokeLinecap="round" /> : null}
              </g>
            ))}
          </g>
        ))}
      </g>
    </OnFace>
    </>
  );
}

/* ————— the puller: a brass link through the bridge, and a leather tongue ————— */

const HINGE: Point3 = [0.14, LINE, TOP + 0.6];
const LINK = "M-.13 -.2Q-.13 -.34 .02 -.34H.86V.34H.02Q-.13 .34 -.13 .2ZM.04 -.19V.19H.6V-.19Z";
const TONGUE = "M.62 -.33Q.62 -.4 .7 -.41L2.3 -.47Q2.76 -.47 2.76 0Q2.76 .47 2.3 .47L.7 .41Q.62 .4 .62 .33ZM2.28 -.14A.14 .14 0 1 0 2.28 .14A.14 .14 0 1 0 2.28 -.14Z";
const SEWN = "M.76 -.29L2.28 -.34Q2.62 -.34 2.62 0Q2.62 .34 2.28 .34L.76 .29Z";
/* further in from the edge, for the line drawing */
const SEWN_IN = "M.84 -.2L1.98 -.24V.24L.84 .2Z";
const THICK = [0, 0.045, 0.09, 0.135];
const LYING = -0.17;
const BACK = 2.2;

const tabPlane = (angle: number, k: number) => {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  // past edge-on the reader sees the other side of it, so the pile is dealt the other way
  const z = 0.612 * -sin + 0.5 * cos > 0 ? THICK[k]! : THICK[THICK.length - 1 - k]!;
  return planeOf([HINGE[0] - sin * z, HINGE[1], HINGE[2] + cos * z], [cos, 0, sin], [0, 1, 0], VIEW);
};

/* where a hand would reach: still, while the puller moves inside it */
const REACH = pathOf(
  ([[-0.9, 0.7, 0], [0.8, 0.55, 0], [3, 0.6, -0.1], [3, -0.6, 0.1], [2.7, -0.6, 1.1], [0.4, -0.6, 1.1], [-0.9, -0.7, 0.4]] as Point3[]).map(([x, y, z]) =>
    iso([x, LINE + y, TOP + z], VIEW),
  ),
  true,
);

/* ————— the loop ————— */

const DROP = 1.6;
const CLOSE = 2.05;
const CLOSED = CLOSE + 1.35;
const OPEN = 4.35;
const OPENED = OPEN + 1.5;
const LIFT = OPENED - 0.2;
const DURATION = 8.6;
const STILL = 7.4;

type Pose = { open: number; out: number; swing: number };

const poseAt = (now: number): Pose => ({
  open: 1 - during(now, CLOSE, CLOSED - CLOSE) + during(now, OPEN, OPENED - OPEN),
  out: 1 - during(now, DROP, 0.5) + during(now, LIFT, 0.75, ease.out),
  // thrown back to be pulled shut, then it falls over by its own weight
  swing: during(now, CLOSE - 0.35, 0.5) - during(now, CLOSED - 0.1, 0.75, ease.settle),
});
const room = (open: number) => smooth((open - 0.82) / 0.18);
const LET_GO = [60, 15.5] as const;

export function TheZip({
  title = "You're in",
  note = "Early access opens today",
  brand = "Fieldwork",
  accent = "#a9672f",
  playing = true,
  outline = false,
  ...rest
}: TheZipProps) {
  const id = React.useId();
  const frame = React.useRef<HTMLDivElement>(null);
  const hole = React.useRef<SVGPathElement>(null);
  const window_ = React.useRef<SVGPathElement>(null);
  const card = React.useRef<SVGGElement>(null);
  const cardEdge = React.useRef<SVGPathElement>(null);
  const cardCast = React.useRef<SVGGElement>(null);
  const slider = React.useRef<SVGGElement>(null);
  const tabCast = React.useRef<SVGGElement>(null);
  const label = React.useRef<SVGGElement>(null);
  const labelCast = React.useRef<SVGPathElement>(null);
  const tab = React.useRef<(SVGGElement | null)[]>([]);
  const strips = React.useRef<Record<string, SVGPathElement | null>>({});
  const teeth = React.useRef<Record<string, { el: SVGGElement; was: string }>>({});
  const drawn = React.useRef<number | null>(null);

  const parts = useParts();
  const [hand] = React.useState(() => ({
    /** where the reader holds the slider, or null */
    held: null as number | null,
    from: null as { x: number; y: number; open: number; moved: boolean } | null,
    now: STILL,
    shown: poseAt(STILL),
    // what is left between the loop and where a hand put things
    off: { open: { at: 0, rate: 0 }, out: { at: 0, rate: 0 }, swing: { at: 0, rate: 0 } } as Record<keyof Pose, Spring>,
  }));
  const [clocked] = React.useState(() => ({
    ...parts,
    step: (dt: number) => {
      let moving = parts.step(dt);
      for (const one of Object.values(hand.off)) if (!spring(one, 0, dt, ...LET_GO)) moving = true;
      return moving;
    },
  }));

  const along = outline ? FINE : ALONG;
  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts: clocked,
    draw: (now) => {
      hand.now = now;
      const auto = poseAt(now);
      const want: Pose = hand.held === null ? auto : { open: hand.held, out: room(hand.held), swing: 0 };
      const open = clamp(want.open + hand.off.open.at);
      const pose: Pose = {
        open,
        out: Math.min(clamp(want.out + hand.off.out.at), room(open)),
        swing: want.swing + hand.off.swing.at,
      };
      hand.shown = pose;
      const tug = parts.at("tug");
      const x = clamp(mix(SHUT, WIDE, open) + (open > 0.5 ? 0.1 : 0.16) * tug * (hand.held === null ? 1 : 0), SHUT, WIDE + 0.1);
      const nose = x - 0.36;

      if (drawn.current !== nose) {
        drawn.current = nose;
        const [far, near] = [beside(nose, -1, EDGE, along), beside(nose, 1, EDGE, along)];
        hole.current?.setAttribute("d", `${line(far)}${line(near.reverse()).replace("M", "L")}Z`);
        for (const [side, sign] of [["far", -1], ["near", 1]] as const) {
          for (const name of Object.keys(STRIPS) as Strip[]) strips.current[side + name]?.setAttribute("d", line(beside(nose, sign, STRIPS[name], along)));
          (outline ? FEWER : TEETH).forEach((tx, i) => {
            const cx = tx + (sign > 0 ? PITCH / (outline ? 1 : 2) : 0);
            const angle = Math.atan(slopeAt(cx, nose));
            const [cos, sin] = [at3(Math.cos(angle)), at3(Math.sin(angle))];
            const text = `matrix(${cos} ${sign * sin} ${-sin} ${sign * cos} ${at3(cx)} ${at3(LINE + sign * partAt(cx, nose))})`;
            for (let k = 0; k < RISE.length; k++) {
              const one = teeth.current[`${side}${i}.${k}`];
              if (one && one.was !== text) one.el.setAttribute("transform", (one.was = text));
            }
          });
        }
      }

      const out = pose.out + (parts.at("card") * 0.13 - parts.at("push") * 0.3) * pose.out;
      const { at, tilt } = cardPose(out);
      const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
      card.current?.setAttribute("transform", planeOf(at, [1, 0, 0], [0, cos, -sin], VIEW));
      if (card.current) card.current.style.visibility = open < 0.03 ? "hidden" : "visible";
      cardEdge.current?.setAttribute("transform", `translate(${at3(0.05 * (1 - out * 0.4))} 0.04)`);
      if (cardCast.current) cardCast.current.style.opacity = String(clamp(out));
      // seen through the opening until it comes up out of it
      const lens = beside(nose, 1, EDGE).filter(([px]) => px <= nose + 0.1).map(([px, py]) => iso([px, py, TOP], VIEW));
      const roof: Flat[] =
        out > 0.02
          ? [[1500, lens.at(-1)![1]], [1500, -900], [-900, -900], [-900, lens[0]![1]]]
          : beside(nose, -1, EDGE).filter(([px]) => px <= nose + 0.1).map(([px, py]) => iso([px, py, TOP], VIEW)).reverse();
      window_.current?.setAttribute("d", pathOf([...lens, ...roof], true));

      place(slider.current, VIEW, [x, 0, 0]);
      const angle = mix(LYING, BACK, clamp(pose.swing + parts.at("lead"), -0.04, 1.05)) + tug * 0.2 * (1 - clamp(pose.swing));
      tab.current.forEach((el, k) => el?.setAttribute("transform", tabPlane(angle, k)));
      if (tabCast.current) {
        tabCast.current.setAttribute("transform", planeOf([HINGE[0] + 0.12, LINE + 0.12, TOP + 0.01], [Math.cos(angle), 0, 0], [0, 1, 0], VIEW));
        tabCast.current.style.opacity = String(clamp(1 - (angle - LYING) * 0.7, 0.25, 1));
      }

      // further than this and the reader sees it edge on
      const flap = 0.02 + 0.16 * parts.at("label");
      label.current?.setAttribute("transform", planeOf([LABEL.x, LABEL.y, TOP + 0.02], [1, 0, 0], [0, Math.cos(flap), Math.sin(flap)], VIEW));
      if (labelCast.current) labelCast.current.style.opacity = String(0.3 - 0.12 * clamp(parts.at("label")));
    },
  });

  /** changes what drives the figure without anything on it jumping */
  const over = (held: number | null, to = hand.now) => {
    const want = held === null ? poseAt(to) : { open: held, out: room(held), swing: 0 };
    for (const key of ["open", "out", "swing"] as const) hand.off[key] = { at: hand.shown[key] - want[key], rate: 0 };
    hand.held = held;
    if (held === null) jump(to);
  };
  const toggle = () => {
    const { now } = hand;
    const opens = (now >= CLOSE && now < CLOSED) || (now >= CLOSED && now < OPEN);
    const resting = now < DROP || now >= LIFT || (now >= CLOSED && now < OPEN);
    if (resting) over(null, opens ? OPEN : DROP);
    else over(null, opens ? STILL : CLOSED + 0.3);
  };

  const grab = (event: React.PointerEvent<SVGGElement>) => {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    hand.from = { x: event.clientX, y: event.clientY, open: hand.shown.open, moved: false };
    parts.to("tug", 1, FEEL.solid);
  };
  const drag = (event: React.PointerEvent<SVGGElement>) => {
    const { from } = hand;
    if (!from || !frame.current) return;
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
    if (!from.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      from.moved = true;
      over(from.open);
    }
    const scale = 640 / frame.current.clientWidth;
    const [ox, oy] = iso([0, 0, 0], VIEW);
    const [ax, ay] = iso([WIDE - SHUT, 0, 0], VIEW);
    const [rx, ry] = [ax - ox, ay - oy];
    const next = clamp(from.open + ((dx * rx + dy * ry) * scale) / (rx * rx + ry * ry));
    const step = next - (hand.held ?? next);
    hand.held = next;
    // the puller goes ahead of the hand, whichever way that is
    if (Math.abs(step) > 0.002) parts.to("lead", step < 0 ? 1 : 0, FEEL.heavy);
    else parts.to("tug", 1);
  };
  const drop = () => {
    const { from } = hand;
    if (!from) return;
    hand.from = null;
    parts.to("lead", 0, FEEL.heavy);
    if (from.moved) over(null, hand.shown.open > 0.5 ? STILL - 0.4 : CLOSED + 0.7 - 0.3);
    else toggle();
  };

  const words = [title, note].filter((word) => word.trim()).join(". ");
  const strip = (side: string) => (name: Strip) => (el: SVGPathElement | null) => {
    strips.current[side + name] = el;
  };
  const tooth = (side: string) => (i: number, k: number) => (el: SVGGElement | null) => {
    const key = `${side}${i}.${k}`;
    if (el) teeth.current[key] = teeth.current[key]?.el === el ? teeth.current[key] : { el, was: "" };
    else delete teeth.current[key];
    drawn.current = null;
  };

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A zipped pouch${brand.trim() ? ` by ${brand}` : ""}, opening on a card${words ? ` that says: ${words}` : ""}`}>
      <defs>
        <clipPath id={`${id}w`}>
          <path ref={window_} />
        </clipPath>
        <clipPath id={`${id}n`}>
          <path d={pathOf(([[-9, LINE], [30, LINE], [30, 30], [-9, 30]] as Flat[]).map(([x, y]) => iso([x, y, TOP], VIEW)), true)} />
        </clipPath>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0b0a" />
          <stop offset="1" stopColor="#2b2824" />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.52" stopColor="#2a241a" stopOpacity={0} />
          <stop offset="0.95" stopColor="#2a241a" stopOpacity={0.42} />
        </linearGradient>
      </defs>

      <Shadow x={0.3} y={0.3} w={W - 0.6} d={D - 0.6} r={1.2} />
      <g data-paint="beige">
        <Levels levels={POUCH.under} turn={POUCH.turn} dim={0.16} />
        {/* the two halves are sewn together round a cord */}
        <path data-shade="" d={POUCH.welt} fill="none" stroke="var(--seam)" strokeWidth={6.4} opacity={0.75} />
        <path data-shade="" d={POUCH.welt} fill="none" stroke="color-mix(in oklab, var(--left) 72%, var(--right))" strokeWidth={4.8} />
        <path data-shade="" d={POUCH.welt} fill="none" stroke="var(--top)" strokeWidth={1.4} transform="translate(-0.4 -1)" />
        <Levels levels={POUCH.over} turn={POUCH.turn} />
        <path data-shade="" d={POUCH.stitch} fill="none" stroke="var(--rim)" strokeWidth={1.4} strokeDasharray="6 3.6" transform="translate(0 1)" opacity={0.6} />
        <path d={outline ? POUCH.sewn : POUCH.stitch} fill="none" stroke="var(--seam)" strokeWidth={1.4} strokeDasharray="6 3.6" opacity={outline ? 1 : 0.75} />
      </g>

      {/* the label is sewn along its top edge only */}
      {brand.trim() ? (
        <>
          <OnFace face="top" at={[LABEL.x, LABEL.y, TOP]}>
            <path ref={labelCast} d={`M0 0H${LABEL.w + 0.07}V${LABEL.d + 0.09}H0.05Z`} data-shade="" fill="#000000" opacity={0.3} />
          </OnFace>
          <g {...parts.hover("label", FEEL.loose)}>
            <OnFace face="top" at={[LABEL.x, LABEL.y, TOP]}>
              <path d={`M-0.1 -0.6H${LABEL.w + 0.1}V${LABEL.d + 0.1}H-0.1Z`} fill="transparent" />
            </OnFace>
            <g ref={label} data-paint="charcoal">
              <rect width={LABEL.w} height={LABEL.d} rx={0.05} fill="var(--left)" />
              <path d={`M0.14 0.14H${LABEL.w - 0.14}`} data-shade="" stroke="var(--print)" strokeWidth={0.05} strokeDasharray="0.15 0.1" opacity={0.75} />
              <Words x={0.28} y={0.62} width={LABEL.w - 0.56} size={0.56} weight={680} stretch={108} align="middle">
                {brand}
              </Words>
            </g>
          </g>
        </>
      ) : null}

      <OnFace face="top" at={[0, 0, TOP]}>
        <path ref={hole} fill={`url(#${id}h)`} />
      </OnFace>
      <Side side="far" strip={strip("far")} tooth={tooth("far")} />
      <End x={TRACK.from - 0.42} stop={[TRACK.from + 0.17, 0.2]} />

      <g ref={cardCast}>
        <Cast x={CARD.x + 0.5} y={LINE - 1.5} w={CARD.w} d={1.6} z={TOP} />
      </g>
      <g clipPath={`url(#${id}w)`}>
        <g {...parts.hover("card", FEEL.loose)} onPointerDown={() => parts.to("push", 1, FEEL.solid)} onPointerUp={() => parts.to("push", 0)} onPointerOut={() => parts.to("push", 0)}>
          <g ref={card} data-paint="paper">
            <path ref={cardEdge} data-shade="" d={`M0 0H${CARD.w}V${CARD.d}H0Z`} fill="var(--seam)" />
            <rect className="figure-edge" width={CARD.w} height={CARD.d} rx={CARD.r} fill="var(--left)" />
            <Words x={0.5} y={1.06} width={CARD.w - 1} size={1.12} weight={740} stretch={108}>
              {title}
            </Words>
            <Words x={0.5} y={2.06} width={CARD.w - 1} size={0.56} weight={540} stretch={102}>
              {note}
            </Words>
            <rect width={CARD.w} height={CARD.d} rx={CARD.r} fill={`url(#${id}c)`} data-shade="" style={{ pointerEvents: "none" }} />
          </g>
        </g>
      </g>

      <Side side="near" strip={strip("near")} tooth={tooth("near")} />
      {/* the near half again, over the near tape; the card stands in front of the far half */}
      <g clipPath={`url(#${id}n)`}>
        <End x={TRACK.from - 0.42} stop={[TRACK.from + 0.17, 0.2]} />
      </g>
      <End x={TRACK.to - 0.12} stop={[TRACK.to - 0.42, 0.24]} />

      <g
        ref={slider}
        data-hot="press"
        style={{ touchAction: "none", cursor: "grab" }}
        onPointerEnter={() => parts.to("tug", 1, FEEL.solid)}
        onPointerLeave={() => hand.from || parts.to("tug", 0, FEEL.solid)}
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <path d={REACH} fill="transparent" />
        <Cast x={-0.75} y={LINE - 0.5} w={1.75} d={1.3} z={TOP} />
        <g ref={tabCast}>
          <path d={TONGUE} fill="#000000" opacity={0.26} data-shade="" />
        </g>
        <g data-paint="brass">
          <Levels levels={SLIDER.lower} turn={SLIDER.turn} dim={0.15} />
          <path d={SLIDER.channel} fill="var(--seam)" data-shade="" />
          <Levels levels={SLIDER.upper} turn={SLIDER.turn} />
          {outline ? <path d={SLIDER.lid} /> : null}
          <path className="figure-rim" d={SLIDER.rim} />
        </g>
        {THICK.map((_, k) => outline && k < 2 ? null : (
          <g
            key={k}
            ref={(el) => {
              tab.current[k] = el;
            }}
          >
            {k === 1 || k === 2 ? <path data-paint="brass" d={LINK} fillRule="evenodd" fill={k === 2 ? "var(--top)" : "var(--right)"} /> : null}
            <g data-paint="accent">
              <path data-shade={k < 3 ? "" : undefined} d={TONGUE} fillRule="evenodd" fill={k === 3 ? "var(--left)" : k ? "var(--right)" : "var(--seam)"} />
              {k === 3 ? (
                <>
                  <path d={TONGUE} data-shade="" fill="none" stroke="var(--rim)" strokeWidth={0.025} opacity={0.6} />
                  {outline ? <circle cx={2.28} r={0.14} fill="var(--left)" /> : null}
                  <path d={outline ? SEWN_IN : SEWN} fill="none" stroke="var(--rim)" strokeWidth={0.05} strokeDasharray={outline ? DASH : "0.15 0.09"} opacity={outline ? 1 : 0.85} />
                </>
              ) : null}
            </g>
          </g>
        ))}
        <Upright x={-0.42} z={TOP + 0.44} w={0.92} h={0.4} r={0.17} front={LINE + 0.13} back={LINE - 0.13} bevel={0.05} paint="brass" />
      </g>
    </Figure>
  );
}

/** What holds the chain at one end: a stop pinched on the tape, and a folded tab of cloth sewn over it. */
function End({ x, stop: [from, w] }: { x: number; stop: readonly [number, number] }) {
  const view = useView();
  const outline = useOutline();
  // the far tab is a little narrower in lines, to stay off the edge of the pouch, and hides its stop
  const first = outline && x < TRACK.from;
  const slim = first ? 0.18 : 0;
  const ring = ringOf({ x: from, y: LINE - 0.36, w, d: 0.72, r: 0.06 });
  return (
    <>
      <g data-paint="brass" data-shade={first ? "" : undefined}>
        <path d={extrude(ring, TOP, 0.16, view).fill} fill="var(--right)" />
        <path d={extrude(ring, TOP + 0.16, 0, view).top} fill="var(--top)" />
      </g>
      <OnFace face="top" at={[x, LINE - HEM - 0.5, TOP]} data-paint="beige">
        <rect x={0.05} y={0.05} width={0.56} height={HEM * 2 + 1} rx={0.06} fill="#000000" opacity={0.25} data-shade="" />
        <rect x={slim} width={0.54 - slim} height={HEM * 2 + 1} rx={0.06} fill="color-mix(in oklab, var(--top) 82%, var(--rim))" stroke="var(--right)" strokeWidth={0.03} />
        <path d={`M${0.27 + slim / 2} 0.14V${HEM * 2 + 0.86}`} stroke="var(--seam)" strokeWidth={0.055} strokeDasharray={outline ? DASH : "0.2 0.12"} opacity={outline ? 1 : 0.85} />
      </OnFace>
    </>
  );
}
