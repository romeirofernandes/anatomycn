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
  Lamp,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Screw,
  Shadow,
  Upright,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, ringOf, type Point3 } from "@/components/anatomy/iso-kit";

export type InstantCameraProps = FigureBaseProps & {
  /** what they said, short: it is set as large as the picture allows */
  quote?: string;
  name?: string;
  role?: string;
  /** the maker's name on top of the camera */
  brand?: string;
};

/*
  A box instant camera of the Polaroid Now kind: 150 mm wide, 112 deep, 94 high.
  One unit is 12 mm. The print keeps the proportions of the real 88 x 107 mm one
  but is drawn a fifth larger, or nobody could read it.
*/
const W = 12.5;
const D = 9.3;
const H = 7.8;
const DECK = 2.65;
const FRONT = 7.35;
const ROUND = 1.05;
/* the film box is a touch wider than the shell that sits on it */
const SKIRT = 0.16;
const SLOT = 1.36;

const PRINT = { x: 1.75, w: 9, h: 10.9, side: 0.46, top: 0.62 };
const PICTURE = PRINT.w - PRINT.side * 2;
const MARGIN = 0.58;
const REST = D + 0.75;
const TURN = -0.05;

const LENS = { x: 6.5, z: 5.2 };
const RING = { from: 8.42, to: 9.16, r: 2.26 };
const NOSE = 9.52;
const BUTTON = { x: 10.85, z: 4.32, r: 0.68 };
const FLASH = { x: 9.72, y: 0.62, w: 2.24, h: 1.36 };

const VIEW = viewOf([...cornersOf(-SKIRT, -0.2, 0, W + SKIRT * 2, D, H), ...cornersOf(PRINT.x, REST, 0, PRINT.w, PRINT.h + 0.3, 0)], 26);

const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);

/* the top shell stops at the deck; the print and its shadow start at the front */
const SHELL = pathOf([at(-30, FRONT, DECK), at(W, FRONT, DECK), at(W, -30, DECK), [900, -900], [-900, -900]], true);
const below = (z: number) => pathOf([at(-40, D, z), at(60, D, z), [at(60, D, z)[0], 1500], [at(-40, D, z)[0], 1500]], true);
const OUTSIDE = below(SLOT);
const GROUND = below(0);

/* ————— the print ————— */

type Pose = { y: number; z: number; /** how far its front edge hangs below its back one */ sag: number; turn: number };

const poseOf = ({ y, z, sag, turn }: Pose) => {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const mid = PRINT.x + PRINT.w / 2;
  // it turns about the middle of its back edge
  return (u: number, v: number): Point3 => [mid + (u - PRINT.w / 2) * cos - v * sin, y + (u - PRINT.w / 2) * sin + v * cos, z - (sag * v) / PRINT.h];
};
const matrixOf = (pose: Pose) => {
  const on = poseOf(pose);
  const [o, u, v] = [iso(on(0, 0), VIEW), iso(on(1, 0), VIEW), iso(on(0, 1), VIEW)];
  return `matrix(${u[0] - o[0]} ${u[1] - o[1]} ${v[0] - o[0]} ${v[1] - o[1]} ${o[0]} ${o[1]})`;
};
const outlineOf = (pose: Pose) => {
  const on = poseOf(pose);
  return pathOf([on(0, 0), on(PRINT.w, 0), on(PRINT.w, PRINT.h), on(0, PRINT.h)].map((p) => iso(p, VIEW)), true);
};
const RESTING: Pose = { y: REST, z: 0.05, sag: 0, turn: TURN };
const PRINT_HIT = outlineOf(RESTING);

/* ————— the run: press, flash, motor, drop, develop ————— */

const LEAVE = 0.42;
const FIRE = 0.12;
const EJECT = 0.8;
const MOTOR = 1.45;
const DROP = EJECT + MOTOR;
const LANDED = DROP + 0.36;
const DEVELOP = 2;
const DONE = LANDED + 0.1 + DEVELOP;
const DURATION = 8;

/* a small motor: straight up to speed, steady, and a short stop */
const motor = (t: number) => {
  const ramp = 0.16;
  const top = 1 / (1 - ramp);
  if (t < ramp) return (top * t * t) / (2 * ramp);
  if (t > 1 - ramp) return 1 - (top * (1 - t) ** 2) / (2 * ramp);
  return top * (t - ramp / 2);
};

const printAt = (now: number): Pose => {
  if (now < LEAVE) {
    const up = during(now, 0, LEAVE, ease.in);
    return { ...RESTING, y: REST + up * 1.1, z: 0.05 + up * 1.4 };
  }
  const out = during(now, EJECT, MOTOR, motor) * PRINT.h;
  const fall = during(now, DROP, LANDED - DROP, (t) => t * t * (3 - 2 * t));
  // the further out it is, the more it hangs from the lip
  const slope = (0.112 * out) / PRINT.h;
  const back = out - PRINT.h;
  return {
    y: mix(D + back, REST, fall),
    z: mix(SLOT - slope * back, 0.05, fall),
    sag: slope * PRINT.h * (1 - fall),
    turn: TURN * fall,
  };
};

/* ————— the quote ————— */

const LEADING = 1.13;
const ROOM = { w: PICTURE - MARGIN * 2, h: PICTURE - MARGIN * 2 };
const BIGGEST = 1.55;

const wide = (text: string) =>
  [...text].reduce((sum, char) => sum + (/[ilj.,:;'’!|I]/.test(char) ? 0.28 : /[ftr\s-]/.test(char) ? 0.36 : /[mwMW@%]/.test(char) ? 0.88 : /[A-Z]/.test(char) ? 0.68 : 0.57), 0);

/** The evenest way to set words on `count` lines. */
function breakInto(words: string[], count: number): string[] | null {
  type Way = { cost: number; lines: string[] };
  let ways: (Way | null)[] = words.map((_, end) => {
    const line = words.slice(0, end + 1).join(" ");
    return { cost: costOf(line), lines: [line] };
  });
  for (let row = 1; row < count; row++) {
    ways = words.map((_, end) => {
      let best: Way | null = null;
      for (let from = row; from <= end; from++) {
        const before = ways[from - 1];
        const line = words.slice(from, end + 1).join(" ");
        const cost = (before?.cost ?? Infinity) + costOf(line);
        if (before && (!best || cost < best.cost)) best = { cost, lines: [...before.lines, line] };
      }
      return best;
    });
  }
  return ways.at(-1)?.lines ?? null;
}

/* a sentence that starts in the middle of a line reads worse than an uneven edge */
const midSentence = (line: string) => /[.!?] /.test(line);
const costOf = (line: string) => wide(line) ** 2 * (midSentence(line) ? 1.4 : 1);

/** Breaks a quote where it can be set largest. */
function setQuote(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  let best: { lines: string[]; size: number } = { lines: [], size: 1 };
  let most = 0;
  for (let count = 1; count <= Math.min(words.length, 7); count++) {
    const lines = breakInto(words, count);
    if (!lines) continue;
    const size = Math.min(BIGGEST, ROOM.w / Math.max(...lines.map(wide)), ROOM.h / (count * LEADING));
    const score = size * 0.88 ** lines.filter(midSentence).length;
    if (score > most) [best, most] = [{ lines, size }, score];
  }
  return best;
}

/** The lines share one size, measured, so that none is set smaller than its neighbours. */
function Quote({ children }: { children: string }) {
  const group = React.useRef<SVGGElement>(null);
  const { lines, size } = React.useMemo(() => setQuote(children), [children]);
  React.useLayoutEffect(() => {
    const fit = () => {
      const all = [...(group.current?.querySelectorAll("text") ?? [])];
      all.forEach((one) => (one.style.fontSize = "100px"));
      const longest = Math.max(...all.map((one) => one.getComputedTextLength() / 100), 0.01);
      all.forEach((one) => (one.style.fontSize = `${Math.min(size, ROOM.w / longest)}px`));
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [lines, size]);
  const first = PICTURE / 2 - ((lines.length - 1) / 2) * size * LEADING;
  return (
    <g ref={group}>
      {lines.map((line, i) => (
        <text key={i} x={MARGIN} y={first + i * size * LEADING} dy="0.35em" style={{ fontSize: size, fontWeight: 660, fill: "#fbf7ee" }}>
          {line}
        </text>
      ))}
    </g>
  );
}

/* ————— pieces ————— */

/** A cylinder on its side, its face to the reader. */
function Barrel({ r, from, to, bevel, paint }: { r: number; from: number; to: number; bevel: number; paint: Paint }) {
  return <Upright x={LENS.x - r} z={LENS.z - r} w={r * 2} h={r * 2} r={r} back={from} front={to} bevel={bevel} paint={paint} />;
}

/** A parting line round the shell at depth `y`, over the top and down the side. */
function Girdle({ y }: { y: number }) {
  const view = useView();
  const outline = useOutline();
  const line = ringOf({ x: 0, y: 0, w: W, d: H, r: ROUND }, 12).filter(([x, z]) => x > ROUND * 0.35 && z > DECK && (z >= H - ROUND || x >= W - 0.01));
  const d = pathOf([...line.sort((a, b) => a[0] - b[0] || b[1] - a[1]).map(([x, z]) => iso([x, y, z], view)), iso([W, y, DECK], view)]);
  return (
    <g data-paint="white">
      <path className="figure-seam" fill="none" d={d} opacity={outline ? 1 : 0.75} />
      <path className="figure-seam" data-lip="" d={d} transform="translate(-0.9 0.5)" />
    </g>
  );
}

/* the ribs of the focus ring, seen edge on; `turn` in degrees */
const RIBS = 60;
const LINE_RIBS = 40;
/** `edge` is how near the outline of the ring a rib may come: they bunch up there */
const ribsAt = (turn: number, count = RIBS, edge = 0.03) =>
  Array.from({ length: count }, (_, i) => {
    const angle = ((i * 360) / count + turn) * (Math.PI / 180);
    const [x, z] = [Math.cos(angle), Math.sin(angle)];
    if (x * 0.612 + z * 0.5 < edge) return "";
    return pathOf([at(LENS.x + x * RING.r, RING.from + 0.12, LENS.z + z * RING.r), at(LENS.x + x * RING.r, RING.to - 0.12, LENS.z + z * RING.r)]);
  }).join("");

const TICKS = Array.from({ length: 24 }, (_, i) => {
  const angle = (i * Math.PI) / 12;
  const [x, y] = [Math.cos(angle), Math.sin(angle)];
  return `M${x * 1.72} ${y * 1.72}L${x * (i % 3 ? 1.8 : 1.88)} ${y * (i % 3 ? 1.8 : 1.88)}`;
}).join("");

/* in lines, one to the hour, and the top one left out for the dot */
const LINE_TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6;
  const [x, y] = [Math.cos(angle), Math.sin(angle)];
  return i === 9 ? "" : `M${x * 1.74} ${y * 1.74}L${x * 1.88} ${y * 1.88}`;
}).join("");

/** What is inside the nose: black steps going down to a coated front element. */
function Glass() {
  const id = React.useId();
  if (useOutline())
    return (
      <g>
        <circle r={1.56} />
        <circle cx={0.18} cy={-0.147} r={1.14} />
        <circle cx={0.24} cy={-0.196} r={0.42} />
      </g>
    );
  const steps = [
    { r: 1.56, depth: 0, fill: "#050506" },
    { r: 1.5, depth: 0.05, fill: "#2b2c30" },
    { r: 1.42, depth: 0.14, fill: "#111214" },
    { r: 1.36, depth: 0.18, fill: "#303237" },
    { r: 1.27, depth: 0.28, fill: "#08090a" },
  ];
  return (
    <g>
      <clipPath id={`${id}c`}>
        <circle r={1.56} />
      </clipPath>
      <radialGradient id={`${id}g`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#04060a" />
        <stop offset="0.36" stopColor="#0a1120" />
        <stop offset="0.72" stopColor="#1b2c4c" />
        <stop offset="0.93" stopColor="#33507c" />
        <stop offset="1" stopColor="#101a2c" />
      </radialGradient>
      <linearGradient id={`${id}h`} x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity={0.92} />
        <stop offset="1" stopColor="#cfe0ff" stopOpacity={0.16} />
      </linearGradient>
      <linearGradient id={`${id}v`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0.3" stopColor="#9a7bd0" stopOpacity={0} />
        <stop offset="1" stopColor="#a58be0" stopOpacity={0.6} />
      </linearGradient>
      <g clipPath={`url(#${id}c)`}>
        {steps.map(({ r, depth, fill }) => (
          <circle key={r} cx={depth} cy={-0.8165 * depth} r={r} fill={fill} />
        ))}
        <g transform="translate(0.28 -0.2286)">
          <circle r={1.2} fill={`url(#${id}g)`} />
          <circle r={1.2} fill={`url(#${id}v)`} />
          <circle cx={0.1} cy={-0.08} r={0.62} fill="none" stroke="#5b7bb0" strokeWidth={0.025} opacity={0.6} />
          <circle cx={0.14} cy={-0.11} r={0.36} fill="#020305" />
          {/* a window, bent by the glass */}
          <path d="M-0.86 -0.3A0.92 0.92 0 0 1 -0.22 -0.88L-0.12 -0.5A0.52 0.52 0 0 0 -0.47 -0.19Z" fill={`url(#${id}h)`} />
          <path d="M0.4 0.78A0.88 0.88 0 0 0 0.76 0.44" fill="none" stroke="#dfe9ff" strokeWidth={0.07} strokeLinecap="round" opacity={0.55} />
        </g>
      </g>
    </g>
  );
}

const ink = "#24324f";

export function InstantCamera({
  quote = "Set up in a day. Loved ever since.",
  name = "Robin Hale",
  role = "Studio owner",
  brand = "Acme",
  accent = "#d93a2b",
  playing = true,
  outline = false,
  ...rest
}: InstantCameraProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const print = React.useRef<SVGGElement>(null);
  const sheet = React.useRef<SVGGElement>(null);
  const shade = React.useRef<SVGPathElement>(null);
  const tone = React.useRef<SVGGElement>(null);
  const words = React.useRef<SVGGElement>(null);
  const button = React.useRef<SVGGElement>(null);
  const ribs = React.useRef<SVGPathElement>(null);
  const ticks = React.useRef<SVGGElement>(null);
  const tube = React.useRef<SVGRectElement>(null);
  const burst = React.useRef<SVGCircleElement>(null);
  const clock = React.useRef(0);
  // how far the print being taken away had developed
  const taken = React.useRef(1);
  const id = React.useId();
  const parts = useParts();

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: DONE + 0.1,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      if (now > DONE) taken.current = 1;

      const lift = parts.at("print") * during(now, LANDED, 0.2) + (now < LEAVE ? parts.at("print") : 0);
      const pose = printAt(now);
      pose.z += lift * 0.75;
      pose.turn += lift * 0.035;
      pose.sag += lift * 0.3;
      const there = now < LEAVE ? 1 - during(now, 0.08, LEAVE - 0.08, ease.linear) : now > EJECT ? 1 : 0;
      sheet.current?.setAttribute("transform", matrixOf(pose));
      fade(print.current, there, outline);
      if (shade.current) {
        const height = Math.max(0, pose.z - pose.sag / 2);
        shade.current.setAttribute("d", outlineOf({ ...pose, z: 0, sag: 0, y: pose.y + 0.06 + height * 0.12 }));
        shade.current.style.opacity = String(there * mix(0.34, 0.2, Math.min(1, height)));
      }
      const developed = (from: number, length: number) =>
        now < LEAVE ? taken.current : during(now, LANDED + 0.1 + from, length, (t) => t * t * (3 - 2 * t));
      if (tone.current) tone.current.style.opacity = String(developed(0, DEVELOP * 0.75));
      if (words.current) words.current.style.opacity = String(developed(DEVELOP * 0.3, DEVELOP * 0.7));

      const press = Math.max(parts.at("shutter"), during(now, 0, 0.09, ease.out) - during(now, 0.24, 0.2, ease.out));
      place(button.current, VIEW, [0, -0.24 * press, 0]);
      const light = during(now, FIRE, 0.07, ease.out) * (1 - during(now, FIRE + 0.1, 0.55, ease.out));
      if (tube.current) tube.current.style.opacity = String(light);
      if (burst.current) burst.current.style.opacity = String(light);

      const turn = parts.at("lens") * 14;
      ribs.current?.setAttribute("d", outline ? ribsAt(turn, LINE_RIBS, 0.26) : ribsAt(turn));
      ticks.current?.setAttribute("transform", `rotate(${-turn})`);
    },
  });
  // like the real one, it won't take another until this one is out
  const again = () => {
    if (clock.current < LANDED) return;
    taken.current = clock.current > DONE ? 1 : during(clock.current, LANDED + 0.1, DEVELOP * 0.9);
    jump(0);
  };

  // in lines the film box is wider still, so its edge and the shell's stay two lines
  const skirt = outline ? 0.34 : SKIRT;
  const spoken = [name, role].filter(Boolean).join(", ");
  const glow = at(FLASH.x + FLASH.w / 2, FRONT, H - FLASH.y - FLASH.h / 2);

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`An instant camera${brand ? ` by ${brand}` : ""} with a print that says: ${quote}${spoken ? ` From ${spoken}` : ""}`}
    >
      <defs>
        <clipPath id={`${id}shell`}>
          <path d={SHELL} />
        </clipPath>
        <clipPath id={`${id}out`}>
          <path d={OUTSIDE} />
        </clipPath>
        <clipPath id={`${id}ground`}>
          <path d={GROUND} />
        </clipPath>
        <radialGradient id={`${id}burst`}>
          <stop offset="0" stopColor="#fffdf2" stopOpacity={1} />
          <stop offset="0.22" stopColor="#fff6d2" stopOpacity={0.8} />
          <stop offset="0.55" stopColor="#ffefb4" stopOpacity={0.26} />
          <stop offset="1" stopColor="#ffefb4" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}gloss`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.13} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}deck`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2722" stopOpacity={0.42} />
          <stop offset="1" stopColor="#2a2722" stopOpacity={0} />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={1} />

      {/* the film box: a deck in front of the shell, and the slot under it */}
      <Block x={-skirt} y={-0.7} w={W + skirt * 2} d={D + 0.7} r={1} h={DECK} bevel={0.24} />
      <OnFace face="top" at={[0, FRONT, DECK]}>
        <rect data-shade="" x={0.35} width={W - 0.5} height={0.8} fill={`url(#${id}deck)`} opacity={0.5} />
        <rect data-shade="" x={LENS.x - 1.9} width={3.8} height={1.45} rx={0.5} fill={`url(#${id}deck)`} />
      </OnFace>
      <OnFace face="left" at={[0, D, DECK]} data-paint="rubber">
        <rect x={1.12} y={0.84} width={W - 2.24} height={0.92} rx={0.3} fill="var(--top)" stroke="var(--seam)" strokeWidth={0.03} />
        <path data-shade="" d={`M1.42 0.87H${W - 1.42}`} stroke="var(--rim)" strokeWidth={0.04} />
        <rect x={1.42} y={DECK - SLOT - 0.13} width={W - 2.84} height={0.26} rx={0.1} fill="#000" />
        <path data-shade="" d={`M1.52 ${DECK - SLOT + 0.16}H${W - 1.52}`} stroke="var(--rim)" strokeWidth={0.035} opacity={0.8} />
      </OnFace>
      <OnFace face="right" at={[W + skirt, D, DECK]} data-paint="white">
        <Recess face="right" x={2} y={0.95} w={1.9} h={0.66} r={0.2} depth={0.14} floor="charcoal">
          <rect x={0.12} y={0.1} width={0.8} height={0.46} rx={0.1} fill="var(--top)" />
          <path d={outline ? "M0.4 0.22V0.44M0.64 0.22V0.44" : "M0.36 0.2V0.46M0.52 0.2V0.46M0.68 0.2V0.46"} stroke="var(--seam)" strokeWidth={0.05} />
        </Recess>
        <Screw x={7.9} y={1.28} r={0.14} turn={31} />
      </OnFace>

      {/* the shell */}
      <g clipPath={`url(#${id}shell)`}>
        <Upright x={0} z={DECK - 2} w={W} h={H - DECK + 2} r={ROUND} back={0} front={FRONT} bevel={0.3} />
        <Girdle y={1.5} />
        <path className="figure-seat" data-paint="white" d={pathOf([at(0, FRONT, DECK), at(W, FRONT, DECK), at(W, 0, DECK)])} />
      </g>
      {outline ? <path d={pathOf([at(0, FRONT, DECK), at(W, FRONT, DECK), at(W, 0, DECK)])} fill="none" /> : null}
      <OnFace face="top" at={[0, 0, H]} data-paint="white">
        <Words x={1.35} y={6.1} width={4.6} size={1.2} weight={760} stretch={108}>
          {brand}
        </Words>
        {/* shots left, and the self timer */}
        <Recess face="top" x={9.2} y={5.55} w={1.7} h={1.04} r={0.24} depth={0.09} floor="glass">
          {/* in lines, the three that are left */}
          {outline ? (
            <path d="M0.49 0.28V0.76M0.85 0.28V0.76M1.21 0.28V0.76" />
          ) : (
            [0, 1, 2, 3].map((i) => (
              <rect key={i} x={0.3 + i * 0.3} y={0.26} width={0.16} height={0.52} rx={0.05} fill="var(--print)" opacity={i < 3 ? 0.9 : 0.25} />
            ))
          )}
        </Recess>
      </OnFace>
      <OnFace face="right" at={[W, FRONT, H]} data-paint="white">
        <Recess face="right" x={2.5} y={3.3} w={1} h={0.44} r={0.2} depth={0.12} floor="black" />
        <Lamp x={4.05} y={3.52} r={0.1} color="#35b36f" />
        {/* the strap lug */}
        <g transform="translate(3.9 1.65)">
          <circle data-shade="" cx={-0.03} cy={0.06} r={0.5} fill="var(--seam)" opacity={0.35} />
          <g data-paint="steel">
            <circle r={0.44} fill="var(--right)" />
            <circle data-shade="" cx={-0.03} cy={-0.03} r={0.39} fill="var(--left)" />
            <rect x={-0.26} y={-0.1} width={0.52} height={0.2} rx={0.1} fill="var(--seam)" />
          </g>
        </g>
      </OnFace>

      {/* the front, left to right: finder and light sensor, flash, shutter */}
      <OnFace face="left" at={[0, FRONT, H]} data-paint="black">
        <rect x={0.8} y={0.62} width={2.86} height={1.36} rx={0.32} fill="var(--top)" stroke="var(--seam)" strokeWidth={0.04} />
        <Recess face="left" x={1.02} y={0.82} w={1.62} h={0.96} r={0.16} depth={0.14} paint="black" floor="glass">
          <rect width={1.62} height={0.96} rx={0.16} fill="#1c2636" />
          <path data-shade="" d="M0.2 0H0.8L0.4 0.96H-0.2Z" fill="#fff" opacity={0.2} />
          <path data-shade="" d="M0.92 0H1.04L0.64 0.96H0.52Z" fill="#fff" opacity={0.14} />
        </Recess>
        <circle cx={3.14} cy={1.3} r={0.25} fill="var(--seam)" />
        <circle data-shade="" cx={3.14} cy={1.3} r={0.18} fill="#2b1a1c" />
        <circle data-shade="" cx={3.08} cy={1.24} r={0.06} fill="#fff" opacity={0.6} />

        <rect x={FLASH.x - 0.2} y={FLASH.y - 0.1} width={FLASH.w + 0.4} height={FLASH.h + 0.2} rx={0.34} fill="var(--top)" stroke="var(--seam)" strokeWidth={0.04} />
        <Recess face="left" x={FLASH.x} y={FLASH.y + 0.1} w={FLASH.w} h={FLASH.h - 0.2} r={0.2} depth={0.1} paint="black" floor="steel">
          <rect width={FLASH.w} height={FLASH.h} fill="#c9cdd2" />
          <rect data-shade="" x={0.2} y={0.36} width={FLASH.w - 0.4} height={0.34} rx={0.12} fill="#f7f6ee" />
          <path
            d={Array.from({ length: outline ? 6 : 15 }, (_, i) => `M${(i + 1) * (outline ? FLASH.w / 7 : 0.14)} 0V${FLASH.h}`).join("")}
            stroke="#8d939b"
            strokeWidth={0.03}
            opacity={outline ? 1 : 0.55}
          />
          <rect ref={tube} width={FLASH.w} height={FLASH.h} fill="#fffdf4" style={{ opacity: 0 }} />
        </Recess>

        <circle data-shade="" cx={BUTTON.x} cy={H - BUTTON.z} r={BUTTON.r + 0.24} fill="var(--seam)" data-paint="white" opacity={0.5} />
        <circle cx={BUTTON.x} cy={H - BUTTON.z} r={BUTTON.r + 0.2} fill="#1b1b1d" />
      </OnFace>
      <g {...parts.press("shutter")} onClick={again}>
        <g ref={button}>
          <Upright
            x={BUTTON.x - BUTTON.r}
            z={BUTTON.z - BUTTON.r}
            w={BUTTON.r * 2}
            h={BUTTON.r * 2}
            r={BUTTON.r}
            back={FRONT}
            front={FRONT + 0.36}
            bevel={0.12}
            paint="accent"
          />
        </g>
        <OnFace face="left" at={[BUTTON.x, FRONT, BUTTON.z]}>
          <circle cx={-0.15} cy={0.1} r={BUTTON.r + 0.24} fill="transparent" />
        </OnFace>
      </g>

      {/* the print: under the lens, over the lip */}
      <g clipPath={`url(#${id}ground)`}>
        <path ref={shade} className="figure-cast" />
      </g>
      <g clipPath={`url(#${id}out)`}>
        <g ref={print}>
          <g ref={sheet} data-paint="paper">
            <rect data-shade="" x={0.04} y={0.05} width={PRINT.w} height={PRINT.h} rx={0.12} fill="var(--seam)" />
            <rect className="figure-edge" width={PRINT.w} height={PRINT.h} rx={0.12} fill="var(--left)" />
            <g transform={`translate(${PRINT.side} ${PRINT.top})`}>
              <rect width={PICTURE} height={PICTURE} rx={0.06} fill="#a9aeac" />
              <g ref={tone} data-shade="">
                <rect width={PICTURE} height={PICTURE} rx={0.06} fill="#2f4650" />
              </g>
              <rect width={PICTURE} height={PICTURE} rx={0.06} data-shade="" fill={`url(#${id}gloss)`} />
              <g ref={words}>
                <Quote>{quote}</Quote>
              </g>
              <path data-shade="" d={`M0 ${PICTURE}V0H${PICTURE}`} fill="none" stroke="#000" strokeWidth={0.05} opacity={0.22} />
            </g>
            <g style={outline ? undefined : ({ "--print": ink } as React.CSSProperties)}>
              <Words x={PRINT.side + 0.06} y={PRINT.top + PICTURE + (role ? 0.8 : 1.1)} width={PICTURE - 0.12} size={0.92} weight={680}>
                {name}
              </Words>
              <Words x={PRINT.side + 0.06} y={PRINT.top + PICTURE + (name ? 1.64 : 1.1)} width={PICTURE - 0.12} size={0.68} weight={520} tone={outline ? "ink" : "soft"}>
                {role}
              </Words>
            </g>
          </g>
        </g>
      </g>
      <path d={PRINT_HIT} fill="transparent" {...parts.hover("print", FEEL.solid)} />

      {/* the lens, back to front */}
      <g {...parts.hover("lens", FEEL.heavy)}>
        <Barrel r={2.44} from={FRONT} to={FRONT + 0.3} bevel={0.1} paint="white" />
        <Barrel r={2.14} from={FRONT + 0.3} to={RING.from} bevel={0} paint="black" />
        <Barrel r={RING.r} from={RING.from} to={RING.to} bevel={0.07} paint="charcoal" />
        <path ref={ribs} data-paint="black" stroke="var(--seam)" strokeWidth={1.5} strokeLinecap="round" fill="none" />
        <Barrel r={2.06} from={RING.to} to={NOSE} bevel={0.09} paint="black" />
        <OnFace face="left" at={[LENS.x, NOSE, LENS.z]}>
          <g ref={ticks}>
            <path d={outline ? LINE_TICKS : TICKS} stroke="#d9d9d6" strokeWidth={0.035} strokeLinecap="round" opacity={outline ? 1 : 0.75} />
            <circle cx={0} cy={-1.8} r={outline ? 0.09 : 0.075} data-paint="accent" fill="var(--accent)" />
          </g>
          <Glass />
        </OnFace>
      </g>
      <circle data-shade="" ref={burst} cx={glow[0]} cy={glow[1]} r={92} fill={`url(#${id}burst)`} style={{ opacity: 0, pointerEvents: "none" }} />
    </Figure>
  );
}
