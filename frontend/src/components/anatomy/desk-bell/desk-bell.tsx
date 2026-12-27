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
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Screw,
  Seam,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { circleRing, extrude, iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type DeskBellProps = FigureBaseProps & {
  /** on the sign, always there */
  sign?: string;
  /** on the card that comes up when the bell is rung */
  reply?: string;
  /** the small line along the foot of the sign */
  note?: string;
  /** engraved in the brass plate */
  brand?: string;
};

/*
  A hotel call bell: an 85 mm spun brass dome on a black steel base, 53 mm to the
  top of the plunger. It stands on a walnut counter block, 206 x 96 x 21 mm, with
  an 84 x 40 mm sign that has a slot for a card in its top. One unit is 10 mm.
*/
const WOOD = { x: 0, y: 0, w: 20.6, d: 9.6, r: 0.5, h: 2.1 };
const TOP = WOOD.h;
const BELL = { x: 4.95, y: 4.8, r: 4.25, base: 4.35 };
const RIM = TOP + 0.78;
const LIP = 0.2;
const DOME = { r: 4.12, h: 3, z: RIM + LIP };
const CROWN = DOME.z + DOME.h;
const COLLAR = 0.16;
const CAP = { r: 0.62, z: CROWN + 0.62, wall: 0.2, h: 0.3 };
const TRAVEL = 0.34;

const SIGN = { x: 11.5, y: 3.9, w: 8.2, d: 1.2, r: 0.2, foot: 1.15, h: 4 };
const SIGN_TOP = TOP + SIGN.h;
const SLOT = { x: SIGN.x + 0.3, y: SIGN.y + 0.4, w: SIGN.w - 0.6, d: 0.4 };
const CARD = { x: SIGN.x + 0.45, y: SLOT.y + 0.24, w: SIGN.w - 0.9, h: 3.6 };
const DOWN = 0.16;
const UP = 2.35;

const VIEW = viewOf(
  [
    ...cornersOf(WOOD.x, WOOD.y, -0.2, WOOD.w, WOOD.d, WOOD.h + 0.2),
    ...cornersOf(CARD.x, CARD.y, SIGN_TOP, CARD.w, 0, UP + 0.3),
    [BELL.x, BELL.y, CAP.z + 1.6],
  ],
  24,
);
const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);
const UNIT = at(1, -1, 0)[0] - at(0, 0, 0)[0];
/** screen units to one world unit across the screen */
const PX = UNIT / Math.SQRT2;

/* ————— polished metal —————
   A mirror shows the room, not itself. For any way the surface can face, the
   reflected ray says what is seen there: counter below the horizon, the dark
   line of the horizon, then a bright ceiling. Each contour of the room becomes a
   closed curve on the dome, so the bands bend the way real ones do. */
const EYE: Point3 = [Math.sqrt(0.375), Math.sqrt(0.375), 0.5];
const RAD = Math.PI / 180;
const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Point3): Point3 => {
  const length = Math.hypot(...a);
  return [a[0] / length, a[1] / length, a[2] / length];
};
/** faces the ceiling, as seen from here */
const ZENITH = unit([EYE[0], EYE[1], EYE[2] + 1]);
const SIDE = unit([1, -1, 0]);
const RISE: Point3 = [ZENITH[1] * SIDE[2] - ZENITH[2] * SIDE[1], ZENITH[2] * SIDE[0] - ZENITH[0] * SIDE[2], ZENITH[0] * SIDE[1] - ZENITH[1] * SIDE[0]];

type Turned = { r: number; h: number; z: number; full: number };
/** where a dome faces a given way; `full` over 2 squares its shoulders */
function facing([nx, ny, nz]: Point3, { r, h, z, full }: Turned): Flat {
  const across = Math.hypot(nx, ny);
  const power = 1 / (full - 1);
  const a = (r ** full * across) ** power;
  const b = (h ** full * Math.max(0, nz)) ** power;
  const size = ((a / r) ** full + (b / h) ** full) ** (1 / full);
  const out = across > 1e-6 ? a / size / across : 0;
  return at(BELL.x + nx * out, BELL.y + ny * out, z + b / size);
}

/** the part of the dome that shows anything higher in the room than `height` degrees */
function seenAbove(height: number, dome: Turned) {
  const want = Math.sin(height * RAD);
  const points = Array.from({ length: 96 }, (_, i) => {
    const turn = (i / 96) * Math.PI * 2;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const way = [0, 1, 2].map((k) => SIDE[k]! * c + RISE[k]! * s) as Point3;
    const face = (t: number) => ZENITH.map((v, k) => v * Math.cos(t) + way[k]! * Math.sin(t)) as Point3;
    let [low, high] = [0, Math.PI / 2];
    for (let step = 0; step < 22; step++) {
      const mid = (low + high) / 2;
      const n = face(mid);
      const inside = n[2] >= 0 && dot(n, EYE) >= 0 && 2 * dot(n, EYE) * n[2] - EYE[2] >= want;
      if (inside) low = mid;
      else high = mid;
    }
    return facing(face(low), dome);
  });
  return fine(points);
}

const fine = (points: Flat[]) => `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;

/** a lamp in the room, as a box of directions, bent onto the dome */
function mirrored(dome: Turned, [az0, az1]: Flat, [el0, el1]: Flat) {
  const spot = (az: number, el: number) => {
    const [a, e] = [az * RAD, el * RAD];
    return facing(unit([Math.cos(a) * Math.cos(e) + EYE[0], Math.sin(a) * Math.cos(e) + EYE[1], Math.sin(e) + EYE[2]]), dome);
  };
  const run = (from: Flat, to: Flat) => Array.from({ length: 16 }, (_, i) => spot(mix(from[0], to[0], i / 16), mix(from[1], to[1], i / 16)));
  return fine([...run([az0, el0], [az1, el0]), ...run([az1, el0], [az1, el1]), ...run([az1, el1], [az0, el1]), ...run([az0, el1], [az0, el0])]);
}

/** its outline: up and over where it turns away, back along the front of its foot */
function silhouette(dome: Turned) {
  const over = Array.from({ length: 49 }, (_, i) => {
    const t = (i / 48) * Math.PI;
    return facing([SIDE[0] * Math.cos(t) - EYE[2] * Math.SQRT1_2 * Math.sin(t), SIDE[1] * Math.cos(t) - EYE[2] * Math.SQRT1_2 * Math.sin(t), Math.sqrt(0.75) * Math.sin(t)], dome);
  });
  const front = Array.from({ length: 49 }, (_, i) => {
    const t = (135 - (i / 48) * 180) * RAD;
    return at(BELL.x + dome.r * Math.cos(t), BELL.y + dome.r * Math.sin(t), dome.z);
  });
  return fine([...over, ...front]);
}

type Rgb = [number, number, number];
const ROOM: [number, Rgb][] = [
  [-30, [190, 139, 62]],
  [-14, [150, 101, 38]],
  [-3, [92, 58, 18]],
  [0, [84, 52, 15]],
  [3, [176, 128, 52]],
  [16, [212, 167, 86]],
  [38, [243, 215, 148]],
  [58, [233, 198, 121]],
  [90, [216, 175, 95]],
];
const blend = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => mix(v, b[i]!, t)) as Rgb;
const css = (c: Rgb) => `rgb(${c.map(Math.round).join(" ")})`;
function roomAt(height: number): Rgb {
  const i = Math.max(1, ROOM.findIndex(([h]) => h >= height));
  const [[h0, a], [h1, b]] = [ROOM[i - 1]!, ROOM[i]!];
  return blend(a, b, (height - h0) / (h1 - h0));
}
/** the light is on the left */
const across = (c: Rgb) => [blend(c, [255, 240, 200], 0.2), c, blend(c, [74, 44, 12], 0.34)].map(css);

function domeOf(dome: Turned, steps: number) {
  const heights = Array.from({ length: steps }, (_, i) => mix(-28, 86, i / (steps - 1)));
  return { body: silhouette(dome), bands: heights.map((h) => ({ d: seenAbove(h, dome), tones: across(roomAt(h)) })) };
}

const BIG: Turned = { ...DOME, full: 2.3 };
const BIG_ART = domeOf(BIG, 58);
/** in lines the dome runs straight into its rim, or the edges would crowd */
const BIG_LINE = silhouette({ ...BIG, r: BELL.r });
const SMALL: Turned = { r: CAP.r, h: CAP.h, z: CAP.z + CAP.wall, full: 2.2 };
const SMALL_ART = domeOf(SMALL, 14);
const WINDOW = [mirrored(BIG, [146, 172], [30, 62]), mirrored(BIG, [176, 204], [30, 62])];
const STRIP = mirrored(BIG, [-42, -30], [12, 60]);

function Mirror({ art, dome }: { art: ReturnType<typeof domeOf>; dome: Turned }) {
  const id = React.useId();
  const [from, to] = [at(BELL.x, BELL.y, 0)[0] - dome.r * PX * 1.0, at(BELL.x, BELL.y, 0)[0] + dome.r * PX];
  const slope = (key: string, tones: string[]) => (
    <linearGradient key={key} id={key} gradientUnits="userSpaceOnUse" x1={from} x2={to} y1={0} y2={0}>
      {tones.map((tone, i) => (
        <stop key={i} offset={[0, 0.45, 1][i]} stopColor={tone} />
      ))}
    </linearGradient>
  );
  return (
    <>
      {slope(`${id}o`, across(ROOM[0]![1]))}
      <path d={art.body} fill={`url(#${id}o)`} />
      <g data-shade="">
        {art.bands.map((band, i) => (
          <React.Fragment key={i}>
            {slope(`${id}${i}`, band.tones)}
            <path d={band.d} fill={`url(#${id}${i})`} />
          </React.Fragment>
        ))}
      </g>
    </>
  );
}

/* a turned edge shows the same room squeezed into upright stripes */
const STRIPES: [number, string][] = [
  [0, "#8a6126"],
  [0.1, "#d9b468"],
  [0.24, "#fff1c9"],
  [0.36, "#e3bf77"],
  [0.56, "#b58843"],
  [0.72, "#6b4717"],
  [0.84, "#a87b36"],
  [0.93, "#d8b068"],
  [1, "#7a5420"],
];

function Turning({ r, z, h, open = true }: { r: number; z: number; h: number; open?: boolean }) {
  const id = React.useId();
  const body = React.useMemo(() => extrude(circleRing(BELL.x, BELL.y, r, 72), z, h, VIEW), [r, z, h]);
  const x = at(BELL.x, BELL.y, 0)[0];
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x - r * PX} x2={x + r * PX} y1={0} y2={0}>
        {STRIPES.map(([offset, tone]) => (
          <stop key={offset} offset={offset} stopColor={tone} />
        ))}
      </linearGradient>
      <path d={body.fill} fill={`url(#${id})`} />
      <path d={body.top} fill="#e2bd73" data-shade={open ? undefined : ""} />
    </>
  );
}

/* ————— the rest ————— */

/** oiled walnut, which the kit has no paint for */
const WALNUT = { "--top": "#7c5339", "--left": "#66412b", "--right": "#432919", "--rim": "#b98f6c", "--seam": "#22120a" } as React.CSSProperties;
const walnut = "walnut" as Paint;

/* a card only exists above its slot */
const ABOVE = (() => {
  const y = SLOT.y + SLOT.d;
  const [a, b] = [at(-20, y, SIGN_TOP), at(50, y, SIGN_TOP)];
  // in lines the lip of the slot has to stay whole
  return (up: number) => pathOf([[a[0], a[1] - up], [b[0], b[1] - up], [b[0], -900], [a[0], -900]], true);
})();
const CORNER = 0.28;
const sheet = `M0 ${CARD.h}V${CORNER}A${CORNER} ${CORNER} 0 0 1 ${CORNER} 0H${CARD.w - CORNER}A${CORNER} ${CORNER} 0 0 1 ${CARD.w} ${CORNER}V${CARD.h}Z`;

/* sound goes out as a ball, and a ball is a circle from anywhere. Only the top of
   it is drawn, behind everything, so it never runs along the side of the dome */
const HEART = at(BELL.x, BELL.y, DOME.z + 0.9);
const WAVES = [0, 0.2, 0.42];
const ARC = `M${-Math.sin(0.86)} ${-Math.cos(0.86)}A1 1 0 0 1 ${Math.sin(0.86)} ${-Math.cos(0.86)}`;
/** as far as the frame has room for */
const FAR = HEART[1] - 5;

function Bell({ dome, plunger, glints }: { dome: React.Ref<SVGGElement>; plunger: React.Ref<SVGGElement>; glints: React.Ref<SVGGElement> }) {
  const outline = useOutline();
  const id = React.useId();
  return (
    <>
      <Cylinder x={BELL.x} y={BELL.y} radius={outline ? BELL.r : BELL.base} z={TOP} h={0.44} bevel={0.16} paint="black" seat />
      <g data-shade="">
        <Cylinder x={BELL.x} y={BELL.y} radius={3.5} z={TOP + 0.44} h={0.34} bevel={0} paint="rubber" />
      </g>
      <g ref={dome} data-paint="brass">
        <Turning r={BELL.r} z={RIM} h={LIP} open={false} />
        {outline ? <path d={BIG_LINE} fill="var(--top)" /> : <Mirror art={BIG_ART} dome={BIG} />}
        <g ref={glints} data-shade="">
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.96} />
            <stop offset="1" stopColor="#fff3d2" stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3d2" stopOpacity={0.15} />
            <stop offset="1" stopColor="#fff3d2" stopOpacity={0.75} />
          </linearGradient>
          {WINDOW.map((d) => (
            <path key={d} d={d} fill={`url(#${id}w)`} />
          ))}
          <path d={STRIP} fill={`url(#${id}s)`} />
        </g>
        <Turning r={0.86} z={CROWN - 0.06} h={COLLAR + 0.06} />
        <g ref={plunger}>
          <Turning r={0.3} z={CROWN + COLLAR - (outline ? 0 : 0.02)} h={CAP.z - CROWN - COLLAR + 0.02} />
          <Turning r={CAP.r} z={CAP.z} h={CAP.wall} />
          <Mirror art={SMALL_ART} dome={SMALL} />
        </g>
      </g>
    </>
  );
}

const DROP = { start: 0, length: 0.5 };
const STRIKE = 1.55;
const RAISE = { start: STRIKE + 0.42, length: 0.75 };
const STILL = 3.7;
const DURATION = 7.4;

export function DeskBell({
  sign = "Ring for help",
  reply = "Here in 2 minutes",
  note = "Front desk",
  brand = "Acme",
  accent = "#1f6b52",
  playing = true,
  outline = false,
  ...rest
}: DeskBellProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const dome = React.useRef<SVGGElement>(null);
  const glints = React.useRef<SVGGElement>(null);
  const plunger = React.useRef<SVGGElement>(null);
  const card = React.useRef<SVGGElement>(null);
  const waves = React.useRef<(SVGPathElement | null)[]>([]);
  const lift = React.useRef(1);
  /** how far up the card was when somebody rang early: it goes back from there */
  const held = React.useRef(0);
  const clip = React.useId();
  const parts = useParts();

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      const since = now - STRIKE;
      const press = Math.max(parts.at("plunger"), during(now, STRIKE - 0.13, 0.13, ease.in) - during(now, STRIKE + 0.05, 0.3, ease.out));
      place(plunger.current, VIEW, [0, 0, -TRAVEL * press]);

      const ring = since > 0 && since < 1.4 ? Math.exp(-4.2 * since) * (1 - since / 1.4) : 0;
      const shake = ring * Math.sin(since * 58);
      const [px, py] = at(BELL.x, BELL.y, RIM);
      dome.current?.setAttribute("transform", `rotate(${(shake * 1.15).toFixed(3)} ${px.toFixed(1)} ${py.toFixed(1)})`);
      glints.current?.setAttribute("transform", `translate(${(-shake * 2.6).toFixed(2)} 0)`);

      waves.current.forEach((wave, i) => {
        const t = Math.min(1, Math.max(0, (since - WAVES[i]!) / 1.25));
        wave?.setAttribute("transform", `translate(${HEART[0].toFixed(1)} ${HEART[1].toFixed(1)}) scale(${mix(PX * 3.2, FAR, 1 - (1 - t) ** 2).toFixed(2)})`);
        fade(wave, t <= 0 || t >= 1 ? 0 : (1 - t) ** 1.2, outline);
      });

      if (now < STRIKE) held.current = 0;
      const raised =
        now < STRIKE
          ? 1 - during(now, DROP.start, DROP.length)
          : now < RAISE.start
            ? held.current * (1 - during(now, STRIKE, 0.34))
            : during(now, RAISE.start, RAISE.length, ease.settle);
      lift.current = raised;
      const peek = parts.at("card") * mix(0.32, 0.2, Math.min(1, raised));
      place(card.current, VIEW, [0, 0, mix(DOWN, UP, raised) + peek - CARD.h]);
    },
  });
  const strike = () => {
    const from = lift.current;
    jump(STRIKE);
    held.current = Math.min(1, from);
  };

  const inner = { x: 0.7, w: SIGN.w - 1.4 };

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A desk bell from ${brand}. ${note}. The sign says: ${sign}. It rings and a card comes up: ${reply}`}>
      <defs>
        <clipPath id={clip}>
          <path d={ABOVE(outline ? 0.8 : 0)} />
        </clipPath>
      </defs>

      {WAVES.map((_, i) => (
        <path
          key={i}
          ref={(el) => {
            waves.current[i] = el;
          }}
          d={ARC}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          stroke="#bd9147"
          strokeWidth={1.8}
          style={{ pointerEvents: "none" }}
        />
      ))}

      <Shadow {...WOOD} />
      {[[0.9, WOOD.d - 0.9], [WOOD.w - 0.9, 0.9], [WOOD.w - 0.9, WOOD.d - 0.9]].map(([x, y]) => (
        <Cylinder key={`${x}${y}`} x={x!} y={y!} radius={0.55} z={-0.2} h={0.4} bevel={0.04} paint="rubber" />
      ))}
      <g style={WALNUT}>
        <Block {...WOOD} bevel={0.2} paint={walnut} />
        <Seam {...WOOD} z={0.34} paint={walnut} />
        {/* a groove for a pen */}
        <OnFace face="top" at={[SIGN.x, 6.75, TOP]}>
          <Recess face="top" w={SIGN.w} h={0.95} r={0.47} depth={outline ? 0 : 0.2} paint={walnut} floor={walnut}>
            <linearGradient id={`${clip}g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1c0e06" stopOpacity={0.62} />
              <stop offset="0.55" stopColor="#1c0e06" stopOpacity={0.12} />
              <stop offset="1" stopColor="#1c0e06" stopOpacity={0} />
            </linearGradient>
            <rect data-shade="" x={-0.3} y={-0.25} width={SIGN.w + 0.6} height={0.95} fill={`url(#${clip}g)`} />
          </Recess>
        </OnFace>
      </g>
      <OnFace face="left" at={[0, WOOD.d, TOP]} data-paint="brass">
        <rect data-shade="" x={BELL.x - 2.95} y={0.41} width={5.96} height={1.2} rx={0.1} fill="#25140a" opacity={0.6} />
        <Plate x={BELL.x - 3} y={0.36} w={6} h={1.2} />
        <Screw x={BELL.x - 2.62} y={0.96} r={0.13} turn={18} />
        <Screw x={BELL.x + 2.62} y={0.96} r={0.13} turn={71} />
        <Words x={BELL.x - 2.1} y={0.96} width={4.2} size={0.82} weight={680} stretch={112} align="middle" finish={outline ? "print" : "engrave"}>
          {brand}
        </Words>
      </OnFace>

      <Cast x={BELL.x - 4.1} y={BELL.y - 4.3} w={8.9} d={8.7} r={4.35} z={TOP} />
      <Cast x={SIGN.x + 0.1} y={SIGN.y + 0.1} w={SIGN.w + 0.3} d={SIGN.d + 0.3} r={0.3} z={TOP} />

      <g {...parts.press("plunger", strike)}>
        <Bell dome={dome} plunger={plunger} glints={glints} />
      </g>

      <g {...parts.hover("card", FEEL.loose)} onClick={strike} style={{ cursor: "pointer" }}>
        <Block x={SIGN.x} y={SIGN.y} w={SIGN.w} d={SIGN.d} r={SIGN.r} z={TOP} h={SIGN.foot} bevel={0} paint="accent" seat />
        <Block x={SIGN.x} y={SIGN.y} w={SIGN.w} d={SIGN.d} r={SIGN.r} z={TOP + SIGN.foot} h={SIGN.h - SIGN.foot} bevel={0.12} />
        <OnFace face="top" at={[SLOT.x, SLOT.y, SIGN_TOP]}>
          <Recess face="top" w={SLOT.w} h={SLOT.d} r={0.08} depth={outline ? 0 : 0.3} floor="black" />
        </OnFace>
        <g clipPath={`url(#${clip})`}>
          <g ref={card} data-paint="paper">
            <OnFace face="left" at={[CARD.x, CARD.y - 0.07, SIGN_TOP + CARD.h]} data-shade="">
              <path d={sheet} fill="var(--right)" />
            </OnFace>
            <OnFace face="left" at={[CARD.x, CARD.y, SIGN_TOP + CARD.h]}>
              <path className="figure-edge" d={sheet} fill="var(--left)" />
              <Words x={0.55} y={1.16} width={CARD.w - 1.1} size={1.02} weight={680} stretch={104} align="middle">
                {reply}
              </Words>
            </OnFace>
          </g>
        </g>
        <OnFace face="left" at={[SIGN.x, SIGN.y + SIGN.d, SIGN_TOP]} data-paint="white">
          <Words x={inner.x} y={(SIGN.h - SIGN.foot) / 2 + 0.05} width={inner.w} size={1.32} weight={740} stretch={104} align="middle">
            {sign}
          </Words>
        </OnFace>
        <OnFace face="left" at={[SIGN.x, SIGN.y + SIGN.d, TOP + SIGN.foot]} data-paint="accent">
          <Words x={inner.x} y={SIGN.foot / 2} width={inner.w} size={0.64} weight={600} stretch={108} align="middle">
            {note}
          </Words>
        </OnFace>
      </g>
    </Figure>
  );
}

/** a brass plate, let a hair proud of the wood */
function Plate({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const id = React.useId();
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#d2a95c" />
        <stop offset="0.3" stopColor="#ecd295" />
        <stop offset="1" stopColor="#c0954a" />
      </linearGradient>
      <rect x={x} y={y} width={w} height={h} rx={0.1} fill={`url(#${id})`} />
      <path data-shade="" d={`M${x + 0.1} ${y + 0.02}h${w - 0.2}`} stroke="#fff0c9" strokeWidth={0.05} strokeLinecap="round" />
    </>
  );
}
