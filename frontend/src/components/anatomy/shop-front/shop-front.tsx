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
  FEEL,
  type Feel,
  Figure,
  type FigureBaseProps,
  Glare,
  OnFace,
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

export type ShopFrontProps = FigureBaseProps & {
  /** the raised letters on the fascia */
  name?: string;
  /** signwritten on the glass */
  line?: string;
  /** the two sides of the sign on the door */
  open?: string;
  closed?: string;
  /** chalked on the board outside, over as many as four lines */
  board?: string;
};

/*
  An architect's model of a high-street shop: a painted timber front 4.35 m wide
  and 3.2 m to the cornice, with a 1050 mm door, a shallow canvas awning and an
  850 x 1100 mm pavement board. One unit is 250 mm of the real shop.
*/
const W = 17.4;
const F = 4;
const TOP = 12.9;
const PAVING = { x: -0.7, y: -0.4, w: W + 1.4, d: 10.2, h: 0.7 };
const GLASS = { x: 1.5, w: 9, z: 1.6, h: 7.8, deep: 1.8 };
const DOOR = { x: 11.8, w: 4.2, z: 0.3, h: 8, set: 0.35 };
const FASCIA = { z: 10.35, h: 1.95, y: F + 0.3 };

/* the awning: how far the canvas comes out of its box, and how far it falls on the way */
const AWN = { x: 0.5, w: W - 1, y: F + 0.55, z: 9.95, out: 2.1, fall: 0.65, bar: 0.22, skirt: 0.85 };
const STRIPES = 13;
const STRIPE = AWN.w / STRIPES;
const LINK = 1.37;

const BOARD = { x: 2.7, y: 6.9, w: 3.5, long: 4.5, lean: 0.21, thick: 0.18 };

const VIEW = viewOf([...cornersOf(PAVING.x, PAVING.y, -PAVING.h, PAVING.w, PAVING.d, PAVING.h), ...cornersOf(0, 0, 0, W, F + 0.6, TOP)], 24);
const at = (point: Point3) => iso(point, VIEW);
const quad = (...points: Point3[]) => pathOf(points.map(at), true);
/** a plane from its corner and where one unit along and one unit down it land */
const planeOf = (corner: Point3, along: Point3, down: Point3) => {
  const [o, u, v] = [at(corner), at(along), at(down)];
  return `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], ...o].map((value) => value.toFixed(3)).join(" ")})`;
};
/** what one unit toward the reader does to something drawn on the front */
const NEARER: Flat = [-1, 0.8165];

/** An opening in the front, as a clip for what stands behind it. */
const openingOf = ({ x, w, z, h }: { x: number; w: number; z: number; h: number }) => quad([x, F, z], [x + w, F, z], [x + w, F, z + h], [x, F, z + h]);
const WINDOW = openingOf(GLASS);
const DOORWAY = openingOf(DOOR);

/* ————— the canvas ————— */

const SCALLOP = `M0 0H${STRIPE}V${AWN.skirt - 0.34}Q${STRIPE} ${AWN.skirt} ${STRIPE / 2} ${AWN.skirt}T0 ${AWN.skirt - 0.34}Z`;
const CREAM = { "--top": "#f7f3e8", "--left": "#e9e3d3", "--right": "#bdb5a2" } as React.CSSProperties;
const WIND: Feel = [26, 10];

/** The near edge of the awning when it is `out` of the way open, 0 to 1. */
const edgeOf = (out: number): Point3 => [0, AWN.out * out, -AWN.fall * out];

/** A folding arm, in its own upright plane: the elbow hangs under the line from wall to bar. */
const armOf = (x: number, out: number) => {
  const [y0, z0] = [F + 0.3, 9.72];
  const [, dy, dz] = edgeOf(out);
  const [y1, z1] = [AWN.y + dy + 0.12, AWN.z - 0.16 + dz];
  const span = Math.hypot(y1 - y0, z1 - z0);
  const drop = Math.sqrt(Math.max(0, LINK ** 2 - (span / 2) ** 2));
  const [ny, nz] = [(z1 - z0) / span, -(y1 - y0) / span];
  const elbow: Point3 = [x, (y0 + y1) / 2 + ny * drop, (z0 + z1) / 2 + nz * drop];
  return { d: pathOf([at([x, y0, z0]), at(elbow), at([x, y1, z1])]), elbow: at(elbow) };
};

/** how far one scallop swings out as a breath of wind goes along the skirt */
const flutter = (wind: number, i: number) => 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, wind))) * Math.sin(10 * wind - i * 0.72);

/* ————— the pavement board ————— */

/* rough widths in ems: enough to choose where a line breaks; <Words> measures the rest */
const widthOf = (text: string) =>
  [...text].reduce((sum, letter) => sum + (/[ilj.,'!|:;]/.test(letter) ? 0.3 : /[MWmw@%]/.test(letter) ? 0.9 : /[A-Z0-9&]/.test(letter) ? 0.7 : letter === " " ? 0.26 : 0.58), 0);

const CHALK = { x: 0.52, y: 0.62, w: BOARD.w - 1.04, h: 2.9, most: 1.12 };
/** One to four lines, whichever lets the words be biggest. */
function setLines(text: string) {
  let best = { lines: [] as string[], size: 0 };
  const attempt = (lines: string[], rest: string[]) => {
    if (!rest.length) {
      const size = Math.min(CHALK.most, CHALK.w / Math.max(...lines.map(widthOf)), CHALK.h / lines.length);
      if (size > best.size + 0.01) best = { lines, size };
    } else if (lines.length < 4) rest.forEach((_, i) => attempt([...lines, rest.slice(0, i + 1).join(" ")], rest.slice(i + 1)));
  };
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length) attempt([], words);
  return best;
}

/** The board's two leaves, tipped back on the far one by `rock` radians. */
function boardAt(rock: number) {
  const { x, y, w, long, lean, thick } = BOARD;
  const spread = Math.sin(lean) * long;
  const tall = Math.cos(lean) * long;
  const far = y - spread;
  const turn = (py: number, pz: number, px = x): Point3 => {
    const [s, c] = [Math.sin(rock), Math.cos(rock)];
    return [px, far + (py - far) * c - pz * s, (py - far) * s + pz * c];
  };
  const [ty, tz] = [Math.cos(lean) * thick, Math.sin(lean) * thick];
  const r = x + w;
  return {
    face: planeOf(turn(y + ty, tall + tz), turn(y + ty, tall + tz, x + 1), turn(y + ty + Math.sin(lean), tall + tz - Math.cos(lean))),
    side: quad(turn(y + ty, tall + tz, r), turn(y + spread + ty, tz, r), turn(y + spread, 0, r), turn(y, tall, r)),
    cap: quad(turn(y + ty, tall + tz), turn(y + ty, tall + tz, r), turn(y, tall, r), turn(y, tall)),
    back: quad(turn(y, tall), turn(y, tall, r), turn(far, 0, r), turn(far, 0)),
    farSide: quad(turn(y, tall, r), turn(far, 0, r), turn(far - ty, tz, r), turn(y - ty, tall + tz, r)),
    farCap: quad(turn(y, tall), turn(y, tall, r), turn(y - ty, tall + tz, r), turn(y - ty, tall + tz)),
    chain: pathOf([at(turn(y - spread * 0.62, tall * 0.38, r)), at(turn(y + spread * 0.62, tall * 0.38, r))]),
  };
}
type BoardPart = keyof ReturnType<typeof boardAt>;

/* ————— the door ————— */

/** The leaf, hung on its right and swung into the shop by `turn` radians. */
const leafAt = (turn: number) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const on = (u: number, z: number): Point3 => [DOOR.x + DOOR.w - (DOOR.w - u) * c, F - DOOR.set - (DOOR.w - u) * s, z];
  const top = DOOR.z + DOOR.h;
  return planeOf(on(0, top), on(1, top), on(0, top - 1));
};
const SIGN = { x: DOOR.w / 2, hook: 2.55, top: 0.8, w: 2.8, h: 1.44 };

/* ————— the day ————— */

const LEAVE = 2.7;
const SHUT = LEAVE + 0.45;
const START = 4.85;
const LIT = START + 1.2;
const FLIP = LIT + 0.35;
const WRITE = FLIP + 0.5;
const STROKE = 0.3;
/* the longest the chalk can take */
const CHALKED = STROKE * 4;
const DURATION = WRITE + CHALKED + 0.9;

export function ShopFront({
  name = "Acme Store",
  line = "Everyday goods",
  open = "Open",
  closed = "Closed",
  board = "New in this week",
  accent = "#2f7457",
  playing = true,
  outline = false,
  ...rest
}: ShopFrontProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const clock = React.useRef(0);
  const root = React.useRef<SVGGElement>(null);
  const id = React.useId();
  const parts = useParts();
  const { lines, size } = setLines(board);

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: WRITE + CHALKED + 0.2,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const all = (part: string) => root.current?.querySelectorAll<SVGElement>(`[data-part="${part}"]`) ?? [];
      const set = (part: string, key: string, value: string) => all(part).forEach((el) => el.setAttribute(key, value));

      // the awning
      const out = 1 - during(now, SHUT, 1.15) + during(now, START, 1.5);
      const [, dy, dz] = edgeOf(out);
      all("edge").forEach((el) => place(el, VIEW, [0, dy, dz]));
      set("canvas", "transform", planeOf([AWN.x, AWN.y, AWN.z], [AWN.x + 1, AWN.y, AWN.z], [AWN.x, AWN.y + dy + 0.02, AWN.z + dz]));
      [AWN.x - 0.12, AWN.x + AWN.w + 0.12].forEach((x, i) => {
        const arm = armOf(x, out);
        set(`arm${i}`, "d", arm.d);
        set(`elbow${i}`, "transform", `translate(${arm.elbow[0].toFixed(2)} ${arm.elbow[1].toFixed(2)})`);
      });
      set("shade", "transform", `scale(1 ${(0.7 + 2.5 * out).toFixed(3)})`);
      all("under").forEach((el) => (el.style.opacity = out.toFixed(3)));
      // the skirt keeps going for a moment when the arms stop
      const breath = during(now, START + 0.95, 1.5, ease.linear);
      all("scallop").forEach((el, i) => {
        const swing = flutter(parts.at("awning"), i) + flutter(breath, i) * 0.6;
        const [s, c] = [Math.sin(swing), Math.cos(swing)];
        el.setAttribute("transform", `matrix(1 0 ${(NEARER[0] * s).toFixed(4)} ${(c + NEARER[1] * s).toFixed(4)} ${(i * STRIPE).toFixed(4)} 0)`);
      });

      // the lights
      const lit = 1 - during(now, SHUT, 0.4) + during(now, LIT, 0.55, ease.out);
      all("night").forEach((el) => (el.style.opacity = (1 - lit).toFixed(3)));
      all("light").forEach((el) => (el.style.opacity = lit.toFixed(3)));

      // the door, and the sign that hangs on it
      set("leaf", "transform", leafAt(parts.at("door") * 0.34));
      const turn = Math.PI * (during(now, LEAVE, 0.75) + during(now, FLIP, 1, ease.settle));
      const [s, c] = [Math.sin(turn), Math.cos(turn)];
      set("sway", "transform", `translate(${SIGN.x} ${SIGN.hook}) rotate(${(parts.at("sign") * 7 - parts.at("door") * 2.5).toFixed(2)})`);
      set("sign", "transform", `matrix(${(c + NEARER[0] * s).toFixed(4)} ${(NEARER[1] * s).toFixed(4)} 0 1 0 0)`);
      const front = c - s > 0;
      all("front").forEach((el) => (el.style.display = front ? "" : "none"));
      all("back").forEach((el) => (el.style.display = front ? "none" : ""));

      // the board
      const leaves = boardAt(parts.at("board") * 0.075);
      (Object.keys(leaves) as BoardPart[]).forEach((part) => set(`board-${part}`, part === "face" ? "transform" : "d", leaves[part]));
      const wiped = during(now, LEAVE + 0.2, 0.35, ease.linear);
      const written = now < START ? 1 - wiped : 1;
      all("chalk").forEach((el, i) => {
        const drawn = now < START ? 1 : during(now, WRITE + i * STROKE, STROKE + 0.06, ease.linear);
        el.setAttribute("width", String(drawn && CHALK.w * drawn + 0.2));
      });
      all("words").forEach((el) => fade(el, written, outline));
    },
  });
  // a shop already on its way to opening is left to open
  const again = () => {
    parts.kick("awning", 1.2, WIND);
    if (playing && (clock.current < LEAVE || clock.current >= WRITE)) jump(LEAVE);
  };

  const spoken = [name, line, open, board].filter(Boolean).join(", ");
  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A small shop opening for the day: ${spoken}`}>
      <defs>
        <clipPath id={`${id}window`}>
          <path d={WINDOW} />
        </clipPath>
        <clipPath id={`${id}door`}>
          <path d={DOORWAY} />
        </clipPath>
        {/* the lamps are aimed at what is for sale: the wall behind it is lit, the glass above stays dark enough to read */}
        <radialGradient id={`${id}pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd894" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ffd894" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}warm`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe2ae" />
          <stop offset="1" stopColor="#e2a65a" />
        </linearGradient>
        <radialGradient id={`${id}spill`} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} gradientTransform="translate(8.7 0) scale(7.7 4.2)">
          <stop offset="0" stopColor="#ffdc9e" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffdc9e" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}fold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity={0.3} />
          <stop offset="0.16" stopColor="#000000" stopOpacity={0.05} />
          <stop offset="0.8" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.07} />
        </linearGradient>
        <linearGradient id={`${id}drop`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity={0.32} />
          <stop offset="0.3" stopColor="#000000" stopOpacity={0} />
        </linearGradient>
      </defs>

      <g ref={root}>
        <Pavement spill={`${id}spill`} />
        <Building />

        {/* the display behind the glass */}
        <g clipPath={`url(#${id}window)`}>
          <Display pool={`${id}pool`} />
          <path data-shade="" data-part="night" d={WINDOW} fill="#0d1218" fillOpacity={0.74} />
        </g>
        <OnFace face="left" at={[GLASS.x, F, GLASS.z + GLASS.h]} data-paint="charcoal" style={{ pointerEvents: "none" }}>
          <g clipPath={`url(#${id}pane)`}>
            <clipPath id={`${id}pane`}>
              <rect width={GLASS.w} height={GLASS.h} />
            </clipPath>
            <Glare w={GLASS.w} h={GLASS.h} from={0.6} />
          </g>
          <rect width={GLASS.w} height={GLASS.h} fill="none" stroke="var(--seam)" strokeWidth={0.08} />
          <rect x={0} y={1.3} width={GLASS.w} height={0.2} fill="var(--left)" />
          <path data-shade="" d={`M0 1.3H${GLASS.w}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
          <Words x={0.5} y={GLASS.h - 3.78} width={GLASS.w - 1} size={1.02} weight={660} stretch={104} align="middle" style={{ fill: "#fffaf0", opacity: 1 }}>
            {line}
          </Words>
        </OnFace>

        {/* the doorway, the door in it, and the sign on the door */}
        <g {...parts.hover("door", FEEL.heavy)} onClick={again} style={{ cursor: "pointer" }}>
          <g clipPath={`url(#${id}door)`}>
            <Doorway warm={`${id}warm`} />
            <g data-part="leaf">
              <Leaf warm={`${id}warm`} />
            </g>
          </g>
          <path d={DOORWAY} fill="none" stroke="#121315" strokeWidth={0.9} />
          <path d={DOORWAY} fill="transparent" />
          <g data-part="leaf" {...parts.hover("sign", FEEL.loose)}>
            <g data-part="sway" data-paint="paper">
              <g data-part="sign">
                <path d={`M${-SIGN.w / 2 + 0.3} ${SIGN.top + 0.16}L0 0L${SIGN.w / 2 - 0.3} ${SIGN.top + 0.16}`} fill="none" stroke="#f8f0de" strokeWidth={0.08} />
                <rect data-shade="" x={-SIGN.w / 2 + 0.1} y={SIGN.top + 0.1} width={SIGN.w} height={SIGN.h} rx={0.16} fill="#000000" opacity={0.3} />
                <rect className="figure-edge" x={-SIGN.w / 2} y={SIGN.top} width={SIGN.w} height={SIGN.h} rx={0.16} fill="var(--left)" />
                <g data-part="front">
                  <SignFace>{open}</SignFace>
                </g>
                <g data-part="back" transform="scale(-1 1)">
                  <SignFace>{closed}</SignFace>
                </g>
              </g>
              <circle r={0.11} data-paint="brass" fill="var(--top)" />
            </g>
          </g>
        </g>

        {/* the shade the awning throws on the front */}
        <OnFace face="left" at={[0, F + 0.02, 9.75]} style={{ pointerEvents: "none" }}>
          <rect data-shade="" data-part="shade" width={W} height={1} fill="#000000" opacity={0.24} />
        </OnFace>

        <Fascia name={name} />

        <g {...parts.hover("awning", WIND)} onClick={again} style={{ cursor: "pointer" }}>
          <Arm end={0} />
          <Block x={AWN.x} y={F} w={AWN.w} d={0.55} r={0.08} z={9.72} h={0.5} bevel={0.05} paint="charcoal" />
          <g data-part="canvas">
            {Array.from({ length: STRIPES }, (_, i) => (
              <g key={i} data-paint={i % 2 ? "paper" : "accent"} style={i % 2 ? CREAM : undefined}>
                <rect x={i * STRIPE} width={STRIPE + (i < STRIPES - 1 ? 0.02 : 0)} height={1} fill="var(--top)" />
              </g>
            ))}
            <rect data-shade="" width={AWN.w} height={1} fill={`url(#${id}fold)`} />
          </g>
          <Arm end={1} />
          <g data-part="edge">
            <Block x={AWN.x} y={AWN.y} w={AWN.w} d={0.22} r={0.03} z={AWN.z - AWN.bar} h={AWN.bar} bevel={0.03} paint="white" />
            <OnFace face="left" at={[AWN.x, AWN.y + 0.22, AWN.z - (outline ? AWN.bar : 0.12)]}>
              {Array.from({ length: STRIPES }, (_, i) => (
                <g key={i} data-part="scallop" data-paint={i % 2 ? "paper" : "accent"} style={i % 2 ? CREAM : undefined}>
                  <path d={SCALLOP} fill="var(--left)" />
                  <path data-shade="" d={SCALLOP} fill={`url(#${id}drop)`} />
                </g>
              ))}
            </OnFace>
          </g>
        </g>

        <g {...parts.hover("board", FEEL.solid)} onClick={again} style={{ cursor: "pointer" }}>
          <Cast x={BOARD.x - 0.25} y={BOARD.y - 0.7} w={BOARD.w} d={2} r={0.1} z={0} />
          <g data-paint="cardboard">
            <path data-part="board-farCap" fill="var(--top)" />
            <path data-part="board-farSide" fill="var(--right)" />
            <path data-part="board-back" fill="color-mix(in oklab, var(--right) 55%, #1b130b)" />
            {outline ? null : <path data-part="board-chain" fill="none" stroke="#c0a468" strokeWidth={1.1} />}
            <path data-part="board-side" fill="var(--right)" />
            <path data-part="board-cap" fill="var(--rim)" />
            <g data-part="board-face">
              <rect width={BOARD.w} height={BOARD.long} fill="var(--left)" />
              <path data-shade="" d={`M0.02 0.03H${BOARD.w}`} stroke="var(--rim)" strokeWidth={0.06} />
              {/* the rails butt against the stiles */}
              <path
                data-shade=""
                d={`M0.3 0V0.3M${BOARD.w - 0.3} 0V0.3M0.3 ${BOARD.long - 0.62}V${BOARD.long}M${BOARD.w - 0.3} ${BOARD.long - 0.62}V${BOARD.long}`}
                stroke="var(--seam)"
                strokeWidth={0.04}
                opacity={0.7}
              />
              <g data-paint="black">
                <rect x={0.3} y={0.3} width={BOARD.w - 0.6} height={BOARD.long - 0.92} fill="var(--left)" stroke="#000000" strokeWidth={0.05} />
                <path data-shade="" d={`M0.33 ${BOARD.long - 0.6}H${BOARD.w - 0.3}`} stroke="#e8cda6" strokeWidth={0.05} opacity={0.8} />
                <g data-part="words">
                  {lines.map((_, i) => (
                    <clipPath key={i} id={`${id}line${i}`}>
                      <rect data-part="chalk" x={CHALK.x - 0.1} y={-1} width={CHALK.w + 0.2} height={BOARD.long + 2} />
                    </clipPath>
                  ))}
                  {lines.map((text, i) => (
                    <g key={i} clipPath={`url(#${id}line${i})`}>
                      <Words x={CHALK.x} y={CHALK.y + CHALK.h / 2 + 0.02 + (i - (lines.length - 1) / 2) * size * 1.04} width={CHALK.w} size={size} weight={620} stretch={100} align="middle">
                        {text}
                      </Words>
                    </g>
                  ))}
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </Figure>
  );
}

/* ————— what stands still ————— */

const Pavement = React.memo(function Pavement({ spill }: { spill: string }) {
  const { x, y, w, d, h } = PAVING;
  const outline = useOutline();
  const kerb = d - 1.1;
  const joints = `M0 ${kerb}H${w}M0 ${kerb - 2.4}H${w}${[4.7, 9.4, 14.1].map((a) => `M${a} ${kerb - 2.4}V${kerb}`).join("")}${[2.35, 7.05, 11.75, 16.45].map((a) => `M${a} ${kerb - 4.3}V${kerb - 2.4}`).join("")}`;
  return (
    <>
      <Shadow x={x} y={y} w={w} d={d} r={0.15} />
      <Block x={x} y={y} w={w} d={d} r={0.12} z={-h} h={h} bevel={0.07} paint="grey" />
      <OnFace face="top" at={[x, y, 0]} data-paint="grey">
        <path d={outline ? `M0 ${kerb}H${w}` : joints} fill="none" stroke="var(--seam)" strokeWidth={0.05} opacity={outline ? 1 : 0.5} />
        <path data-shade="" d={joints} transform="translate(0.05 0.05)" fill="none" stroke="var(--rim)" strokeWidth={0.04} opacity={0.5} />
      </OnFace>
      <g data-part="under">
        <Cast x={1} y={F} w={W - 1.6} d={2.4} z={0} />
      </g>
      <g data-part="light" data-shade="">
        <OnFace face="top" at={[0, F, 0]}>
          <path d="M1 0H16.4A7.7 4.2 0 0 1 1 0Z" fill={`url(#${spill})`} />
        </OnFace>
      </g>
    </>
  );
});

const Building = React.memo(function Building() {
  const outline = useOutline();
  const deep = F - 0.4;
  return (
    <>
      <Block x={0} y={0} w={W} d={deep} r={0.05} h={TOP} bevel={0.05} paint="white" seat />
      <OnFace face="top" at={[0, 0, TOP]} data-paint="white">
        <Recess face="top" x={0.5} y={0.5} w={W - 1} h={deep - 1} r={0.03} depth={0.35} floor="grey" />
      </OnFace>
      {/* a hatch and a vent on the roof */}
      <Block x={3} y={1.05} w={2} d={1.5} r={0.05} z={TOP - 0.35} h={0.42} bevel={0.05} paint="white" seat />
      <Block x={3.2} y={1.25} w={1.6} d={1.1} r={0.04} z={TOP + 0.07} h={0.1} bevel={0.03} paint="glass" />
      <Cylinder x={13.6} y={1.8} radius={0.36} z={TOP - 0.35} h={0.6} bevel={0.03} paint="steel" seat />
      <Cylinder x={13.6} y={1.8} radius={0.52} z={TOP + 0.3} h={0.16} bevel={0.05} paint="steel" />
      {/* the side: a downpipe on its brackets, and an air brick */}
      <OnFace face="right" at={[W, deep, TOP]} data-paint="white">
        {outline ? null : <path d={`M0 ${TOP - 0.9}H${deep}`} stroke="var(--seam)" strokeWidth={0.05} opacity={0.6} />}
        <Recess face="right" x={0.7} y={TOP - 2.1} w={1} h={0.56} r={0.04} depth={0.05} floor="charcoal">
          {outline ? null : <path d="M0 0.19H1M0 0.38H1M0.33 0V0.56M0.67 0V0.56" stroke="#8a877f" strokeWidth={0.07} />}
        </Recess>
      </OnFace>
      <Cylinder x={W + 0.18} y={0.75} radius={0.2} z={0} h={TOP - 1.5} bevel={0} paint="charcoal" />
      {[2.6, 7].map((z) => (
        <Cylinder key={z} x={W + 0.18} y={0.75} radius={0.27} z={z} h={0.24} bevel={0.03} paint="charcoal" />
      ))}
      <Block x={W} y={0.38} w={0.56} d={0.74} r={0.05} z={TOP - 1.7} h={0.8} bevel={0.04} paint="charcoal" />

      {/* the timber front, in one coat of paint */}
      <Block x={0} y={deep} w={W} d={0.4} r={0.03} h={FASCIA.z + 0.4} bevel={0.02} paint="charcoal" seat />
      <Block x={DOOR.x - 0.3} y={F} w={DOOR.w + 0.6} d={0.75} r={0.06} h={DOOR.z} bevel={0.05} paint="white" seat />
      <Pilaster x={0} />
      <OnFace face="left" at={[0, F, 0]} data-paint="charcoal">
        {/* three panels under the glass */}
        {[0, 1, 2].map((i) => (
          <Recess key={i} face="left" x={GLASS.x + i * 3.07} y={-1.18} w={2.86} h={0.78} r={0.02} depth={outline ? 0 : 0.07} paint="charcoal" floor="charcoal" />
        ))}
      </OnFace>
      <Pilaster x={W - 1} />
    </>
  );
});

const Pilaster = ({ x }: { x: number }) => (
  <>
    <Block x={x} y={F} w={1} d={0.2} r={0.03} h={FASCIA.z} bevel={0.04} paint="charcoal" />
    <Block x={x - 0.02} y={F} w={1.04} d={0.34} r={0.03} h={0.9} bevel={0.06} paint="charcoal" />
  </>
);

/** The window bed, its back wall and four things for sale. */
const Display = React.memo(function Display({ pool }: { pool: string }) {
  const outline = useOutline();
  const { x, w, z, h, deep } = GLASS;
  const back = F - deep;
  const r = x + w + 3;
  return (
    <>
      {/* in lines, only where the wall meets the bed: its corner would run through the words */}
      <path d={outline ? WINDOW : quad([x, back, z], [r, back, z], [r, back, z + h], [x, back, z + h])} fill="#7d5736" />
      <path data-shade="" d={quad([x, F, z], [x, back, z], [x, back, z + h], [x, F, z + h])} fill="#6b4a2e" />
      <path d={outline ? pathOf([at([x, back, z]), at([r, back, z])]) : quad([x, F, z], [r, F, z], [r, back, z], [x, back, z])} fill="#c79a66" />
      <g data-shade="" data-part="light">
        <OnFace face="left" at={[x, back, z + h]}>
          <ellipse cx={w / 2 - 0.6} cy={h + 0.8} rx={6.4} ry={3.6} fill={`url(#${pool})`} />
        </OnFace>
      </g>
      {/* two boxes, one on the other */}
      <Cast x={x + 0.1} y={back + 0.55} w={2.1} d={1.1} z={z} />
      <Block x={x + 0.2} y={back + 0.4} w={2} d={1.15} r={0.04} z={z} h={0.95} bevel={0.04} paint="cardboard" />
      <Block x={x + 0.45} y={back + 0.55} w={1.45} d={0.85} r={0.04} z={z + 0.95} h={0.6} bevel={0.04} paint="white" seat />
      <Block x={x + 0.4} y={back + 0.5} w={1.55} d={0.95} r={0.04} z={z + 1.5} h={0.24} bevel={0.04} paint="white" />
      {/* a paper carrier */}
      <Cast x={x + 2.8} y={back + 0.6} w={1.4} d={0.9} z={z} />
      <Handle y={back + 0.62} x={x + 2.9} z={z + 1.7} />
      <Block x={x + 2.85} y={back + 0.6} w={1.4} d={0.7} r={0.02} z={z} h={1.7} bevel={0} paint="paper" />
      <path data-shade="" d={quad([x + 2.91, back + 0.66, z + 1.7], [x + 4.19, back + 0.66, z + 1.7], [x + 4.19, back + 1.24, z + 1.7], [x + 2.91, back + 1.24, z + 1.7])} fill="#b9ad97" />
      <Handle y={back + 1.3} x={x + 2.9} z={z + 1.7} />
      {/* two jars */}
      <Cast x={x + 4.65} y={back + 0.65} w={1.7} d={0.8} z={z} />
      <Cylinder x={x + 5.1} y={back + 0.85} radius={0.42} z={z} h={1.15} bevel={0.1} paint="white" />
      <Cylinder x={x + 5.1} y={back + 0.85} radius={0.36} z={z + 1.15} h={0.26} bevel={0.05} paint="brass" />
      {outline ? null : (
        <>
          <Cylinder x={x + 5.95} y={back + 1.05} radius={0.36} z={z} h={0.75} bevel={0.1} paint="charcoal" />
          <Cylinder x={x + 5.95} y={back + 1.05} radius={0.31} z={z + 0.75} h={0.22} bevel={0.05} paint="brass" />
        </>
      )}
      <Plant x={x + 7.1} y={back + 0.9} z={z} />
    </>
  );
});

const Handle = ({ x, y, z }: { x: number; y: number; z: number }) => (
  <OnFace face="left" at={[x, y, z]}>
    <path d="M0.4 0.02V-0.22Q0.4 -0.48 0.65 -0.48Q0.9 -0.48 0.9 -0.22V0.02" fill="none" stroke="#a98a5e" strokeWidth={0.07} />
  </OnFace>
);

const LEAVES = [
  { turn: -58, long: 1.05, dark: true },
  { turn: 58, long: 1.05, dark: true },
  { turn: -30, long: 1.3, dark: false },
  { turn: 32, long: 1.3, dark: true },
  { turn: 2, long: 1.5, dark: false },
];
const Plant = ({ x, y, z }: { x: number; y: number; z: number }) => {
  const [px, py] = at([x, y, z + 0.8]);
  const k = Math.hypot(at([1, 0, 0])[0] - at([0, 0, 0])[0], at([1, 0, 0])[1] - at([0, 0, 0])[1]);
  return (
    <>
      <Cast x={x - 0.6} y={y - 0.35} w={1.1} d={0.9} z={z} />
      <Cylinder x={x} y={y} radius={0.5} z={z} h={0.82} bevel={0.05} paint="white" />
      <g transform={`translate(${px} ${py}) scale(${k})`}>
        {LEAVES.map(({ turn, long, dark }) => (
          <g key={turn} transform={`rotate(${turn})`}>
            <path d={`M0 0.05C-0.34 ${-long * 0.35} -0.26 ${-long * 0.8} 0 ${-long}C0.26 ${-long * 0.8} 0.34 ${-long * 0.35} 0 0.05Z`} fill={dark ? "#4c6e4a" : "#64885c"} />
            <path data-shade="" d={`M0 0V${-long * 0.86}`} stroke="#2f4a33" strokeWidth={0.04} opacity={0.55} />
          </g>
        ))}
      </g>
    </>
  );
};

/** What the door opens on: a lit floor and the wall beyond it. */
const Doorway = React.memo(function Doorway({ warm }: { warm: string }) {
  const { x, w, z, h, set } = DOOR;
  const inside = F - set;
  const far = inside - 3;
  return (
    <>
      <path d={DOORWAY} fill="#33291f" />
      <path data-part="light" data-shade="" d={DOORWAY} fill={`url(#${warm})`} />
      <path d={quad([x, F, z], [x + w + 4, F, z], [x + w + 4, far, z], [x, far, z])} fill="#a87d4f" />
      <path data-shade="" data-part="night" d={DOORWAY} fill="#0d1218" fillOpacity={0.7} />
      {/* the frame's own thickness */}
      <g data-paint="charcoal">
        <path data-shade="" d={quad([x, F, z], [x, inside, z], [x, inside, z + h], [x, F, z + h])} fill="var(--right)" />
        <path data-shade="" d={quad([x, F, z], [x + w, F, z], [x + w, inside, z], [x, inside, z])} fill="var(--top)" />
      </g>
    </>
  );
});

/** The door itself, with its top left corner at 0 0. */
const Leaf = React.memo(function Leaf({ warm }: { warm: string }) {
  const outline = useOutline();
  const { w, h } = DOOR;
  const pane = { x: 0.62, y: 0.62, w: w - 1.24, h: 5.1 };
  return (
    <g data-paint="charcoal">
      <rect width={w} height={h} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.05} />
      <path data-shade="" d={`M0.03 0V${h}`} stroke="var(--rim)" strokeWidth={0.06} opacity={0.7} />
      <rect {...{ x: pane.x, y: pane.y, width: pane.w, height: pane.h }} fill="#2a211a" stroke="var(--seam)" strokeWidth={0.08} />
      <g data-shade="" data-part="light">
        <rect {...{ x: pane.x, y: pane.y, width: pane.w, height: pane.h }} fill={`url(#${warm})`} opacity={0.82} />
      </g>
      <path data-shade="" d={`M${pane.x + 1.9} ${pane.y}H${pane.x + pane.w}V${pane.y + 2.6}L${pane.x + 0.6} ${pane.y + pane.h}H${pane.x}V${pane.y + 3.9}Z`} fill="#ffffff" opacity={0.1} />
      <path data-shade="" d={`M${pane.x} ${pane.y + pane.h + 0.05}H${pane.x + pane.w}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.6} />
      {/* kicking plate */}
      <g data-paint="brass">
        <rect x={0.3} y={h - 1.16} width={w - 0.6} height={0.86} rx={0.04} fill="var(--left)" />
        <path data-shade="" d={`M0.32 ${h - 1.14}H${w - 0.32}`} stroke="var(--rim)" strokeWidth={0.05} />
        {outline ? null : [0.52, w - 0.52].map((x) => <Screw key={x} x={x} y={h - 0.73} r={0.08} turn={x * 40} />)}
        {/* pull */}
        <rect data-shade="" x={0.27} y={3.5} width={0.2} height={2} rx={0.1} fill="#000000" opacity={0.4} />
        <rect x={0.19} y={3.4} width={0.2} height={2} rx={0.1} fill="var(--top)" />
      </g>
    </g>
  );
});

const SignFace = ({ children }: { children: string }) => (
  <Words x={-SIGN.w / 2 + 0.28} y={SIGN.top + SIGN.h / 2 + 0.01} width={SIGN.w - 0.56} size={1.04} weight={720} stretch={104} align="middle">
    {children}
  </Words>
);

/** A folding arm at one end of the awning. */
const Arm = ({ end }: { end: 0 | 1 }) => {
  const d = armOf(AWN.x, 1).d;
  return useOutline() ? (
    <g>
      <path data-part={`arm${end}`} d={d} data-tube="edge" fill="none" style={{ strokeWidth: 4 }} />
      <path data-part={`arm${end}`} d={d} data-tube="core" fill="none" style={{ strokeWidth: 1.8 }} />
    </g>
  ) : (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path data-part={`arm${end}`} d={d} stroke="#4c5057" strokeWidth={4} />
      <path data-part={`arm${end}`} d={d} stroke="#c6cace" strokeWidth={2.4} />
      <circle data-part={`elbow${end}`} r={2.6} fill="#dfe1e4" stroke="#4c5057" strokeWidth={0.9} />
    </g>
  );
};

/* the letters are cut from board and stand off the fascia: their thickness, back to front */
const CUT = [0.02, 0.06, 0.1, 0.14];

const Fascia = React.memo(function Fascia({ name }: { name: string }) {
  const outline = useOutline();
  const { y, z, h } = FASCIA;
  const letters = (key: number, by: number, style?: React.CSSProperties) => (
    <g key={key} transform={`translate(${NEARER[0] * by} ${NEARER[1] * by})`} data-shade={style ? "" : undefined}>
      <Words x={1.5} y={h / 2 - 0.08} width={W - 3} size={1.86} weight={760} stretch={110} align="middle" style={style}>
        {name}
      </Words>
    </g>
  );
  return (
    <>
      <Block x={-0.06} y={F - 0.4} w={W + 0.12} d={0.7} r={0.03} z={z} h={h} bevel={0.05} paint="charcoal" />
      {outline ? null : <Block x={-0.3} y={F - 0.55} w={W + 0.6} d={1.05} r={0.04} z={z + h} h={0.26} bevel={0.05} paint="charcoal" />}
      <Block x={-0.45} y={F - 0.6} w={W + 0.9} d={1.25} r={0.04} z={z + h + 0.26} h={0.3} bevel={0.06} paint="charcoal" />
      <OnFace face="left" at={[0, y, z + h]} data-paint="paper" style={{ pointerEvents: "none" }}>
        <rect data-shade="" x={0} width={W} height={0.2} fill="#000000" opacity={0.3} />
        <rect data-shade="" x={0.4} y={0.32} width={W - 0.8} height={h - 0.56} fill="none" stroke="#121315" strokeWidth={0.05} opacity={0.8} />
        <g transform="translate(0.12 0.14)">{letters(-1, 0, { fill: "#000000", opacity: 0.4 })}</g>
        {CUT.map((by, i) => letters(i, by, { fill: "#8d8676", opacity: 1 }))}
        {outline ? letters(9, 0) : <g>{letters(9, 0.17, { fill: "#f7f3e8", opacity: 1 })}</g>}
      </OnFace>
    </>
  );
});
