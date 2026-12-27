"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  fade,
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
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type TicketMachineProps = FigureBaseProps & {
  /** the big line on the ticket, set over two lines when that makes it bigger */
  event?: string;
  date?: string;
  place?: string;
  /** a seat or a turn: digits in it count up by one with every ticket */
  number?: string;
  /** on the side of the machine */
  brand?: string;
};

/*
  A countertop ticket dispenser of the Qmatic and Turn-O-Matic kiosk kind:
  200 mm wide, 200 deep, 200 high, two moulded cheeks with a dark console held
  between them. The ticket is 154 x 82 mm card. One unit is 20 mm.
*/
const W = 10;
const D = 10.1;
const H = 9.8;
const CHEEK = 0.78;
/* how far the cheeks stand out past the console */
const PROUD = 0.26;

/* the console, from the side: a flat lid, a slope to press on, a front, a tray */
const CREST = 2.5;
const FRONT = 6.9;
const TOP = H - PROUD;
const KNEE = 6.35;
const FLOOR = 0.55;
const LIP = { y: D - PROUD - 0.32, d: 0.32, h: 0.95 };

const TILT = Math.atan2(TOP - KNEE, FRONT - CREST);

const HOOD = { x: 0.96, w: W - 1.92, d: 0.42, z: 5.12, h: 0.5 };
const TICKET = { x: 1.15, w: 7.7, h: 4.1, stub: 2.15, thick: 0.07 };
const HANG = FRONT + 0.16;
const FOOT = LIP.y - 0.1;
const LEAN = Math.asin((FOOT - HANG) / TICKET.h);

const SCREEN = { x: 1.4, y: 1.3, w: 4.2, h: 2.5 };
const BUTTON = { x: 7.42, y: 2.55, r: 1, h: 0.5, travel: 0.32 };

const VIEW = viewOf([...cornersOf(0, 0, -0.25, W, D, 1.4), ...cornersOf(0, 0, H, W, CREST, 0)], 22);
const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);

/* ————— planes that are tipped back: x runs along +x, y down the slope ————— */

const planeMatrix = (origin: Point3, tilt: number) => {
  const [x, y, z] = origin;
  const [o, u, v] = [at(x, y, z), at(x + 1, y, z), at(x, y + Math.cos(tilt), z - Math.sin(tilt))];
  return `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], ...o].map((value) => value.toFixed(4)).join(" ")})`;
};
const CONSOLE = planeMatrix([0, CREST, TOP], TILT);

/** where one unit straight out of the slope lands, in the slope's own axes */
const UP: Flat = (() => {
  const [across, up] = [Math.sqrt(0.375), 0.5];
  const facing = across * Math.sin(TILT) + up * Math.cos(TILT);
  return [-across / facing, -(across * Math.cos(TILT) - up * Math.sin(TILT)) / facing];
})();

/* ————— shapes pushed out along the width ————— */

/** a corner of the side view, and how round it is */
type Corner = [y: number, z: number, r: number];

const unit = ([ax, ay]: readonly number[], [bx, by]: readonly number[]): Flat => {
  const length = Math.hypot(bx! - ax!, by! - ay!) || 1;
  return [(bx! - ax!) / length, (by! - ay!) / length];
};

const rounded = (corners: Corner[], steps = 8): Plane[] =>
  corners.flatMap((corner, i): Plane[] => {
    const [y, z, r] = corner;
    if (!r) return [[y, z]];
    const [p, q] = [corners.at(i - 1)!, corners[(i + 1) % corners.length]!];
    const [back, on] = [unit(corner, p), unit(corner, q)];
    const half = Math.acos(Math.max(-1, Math.min(1, back[0] * on[0] + back[1] * on[1]))) / 2;
    const reach = r / Math.tan(half);
    return Array.from({ length: steps + 1 }, (_, k): Plane => {
      const t = k / steps;
      // a conic, which is a true arc and not a near one
      const w = Math.sin(half);
      const [a, b, c] = [(1 - t) ** 2, 2 * w * t * (1 - t), t ** 2];
      const sum = a + b + c;
      return [y + (a * back[0] * reach + c * on[0] * reach) / sum, z + (a * back[1] * reach + c * on[1] * reach) / sum];
    });
  });

/** the same corners, `by` further in; they run from the top, down the front, and back along the foot */
const shrunk = (corners: Corner[], by: number): Corner[] =>
  corners.map((corner, i) => {
    const [a, b] = [unit(corners.at(i - 1)!, corner), unit(corner, corners[(i + 1) % corners.length]!)];
    const [n, m]: Flat[] = [[a[1], -a[0]], [b[1], -b[0]]];
    const turn = a[0] * b[1] - a[1] * b[0];
    const k = by / (1 + n![0] * m![0] + n![1] * m![1]);
    return [corner[0] + (n![0] + m![0]) * k, corner[1] + (n![1] + m![1]) * k, Math.max(0, corner[2] + (turn < 0 ? -by : by))];
  });

const ACROSS: Flat = [-1 / Math.sqrt(5), 2 / Math.sqrt(5)];
const share = (p: Flat) => p[0] * ACROSS[0] + p[1] * ACROSS[1];
const blend = (a: string, part: number, b: string) => `color-mix(in oklab, var(--${a}) ${Math.round(part)}%, var(--${b}))`;

/** One outline from the side, `from` to `to` across the machine, its end face to the right. */
const Slab = React.memo(function Slab({ corners, from, to, paint, lip = 0 }: { corners: Corner[]; from: number; to: number; paint: Paint; lip?: number }) {
  const id = React.useId();
  const outline = useOutline();
  const { skin, face, inner, line, stops, rim } = React.useMemo(() => {
    const ring = rounded(corners);
    const seen: { a: Plane; b: Plane; up: number; flat: boolean }[] = [];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]!;
      const [ny, nz] = [a[1] - b[1], b[0] - a[0]];
      const span = Math.hypot(ny, nz);
      if (span < 1e-6 || ny * 0.612 + nz * 0.5 <= 1e-6 || nz < -1e-6) return;
      seen.push({ a, b, up: (nz / span) ** 2, flat: span > 0.5 });
    });
    const points = [seen[0]!.a, ...seen.map((one) => one.b)];
    const on = (x: number, list: Plane[]) => list.map(([y, z]) => at(x, y, z));
    const near = on(to, points);
    const [low, high] = [share(near[0]!), share(near.at(-1)!)];
    const part = (p: Plane) => (share(at(to, p[0], p[1])) - low) / (high - low);
    return {
      skin: pathOf([...on(from, points), ...near.reverse()], true),
      rim: pathOf(near),
      face: pathOf(on(to, ring), true),
      inner: lip ? pathOf(on(to, rounded(shrunk(corners, lip))), true) : "",
      line: { x1: ACROSS[0] * low, y1: ACROSS[1] * low, x2: ACROSS[0] * high, y2: ACROSS[1] * high },
      stops: seen.flatMap(({ a, b, up, flat }) =>
        flat ? [{ to: part(a), up }, { to: part(b), up }] : [{ to: (part(a) + part(b)) / 2, up }],
      ),
    };
  }, [corners, from, to, lip]);
  return (
    <g data-paint={paint}>
      <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" {...line}>
        {stops.map((stop, i) => (
          <stop key={i} offset={stop.to} style={{ stopColor: blend("top", stop.up * 100, "left") }} />
        ))}
      </linearGradient>
      <linearGradient id={`${id}l`} x1="0.9" y1="0" x2="0.3" y2="1">
        <stop offset="0" style={{ stopColor: blend("rim", 55, "top") }} />
        <stop offset="1" style={{ stopColor: blend("left", 80, "right") }} />
      </linearGradient>
      <linearGradient id={`${id}f`} x1="0.2" y1="0" x2="0.6" y2="1">
        <stop offset="0" style={{ stopColor: blend("right", 84, "left") }} />
        <stop offset="1" style={{ stopColor: "var(--right)" }} />
      </linearGradient>
      <path d={skin} fill={`url(#${id}s)`} />
      <path d={face} fill={lip ? `url(#${id}l)` : `url(#${id}f)`} />
      {lip ? <path data-shade="" d={inner} fill={`url(#${id}f)`} /> : null}
      {outline ? null : <path className="figure-rim" d={rim} style={{ opacity: 0.45 }} />}
    </g>
  );
});

const CHEEK_SHAPE: Corner[] = [
  [0, H, 0.7],
  [CREST + 0.09, H, 1.1],
  [FRONT + PROUD, KNEE + 0.17, 0.9],
  [FRONT + PROUD, 1.95, 0.9],
  [D, 1.2, 0.55],
  [D, 0, 0.12],
  [0, 0, 0.12],
];
const CONSOLE_SHAPE: Corner[] = [
  [PROUD, TOP, 0.5],
  [CREST, TOP, 0.5],
  [FRONT, KNEE, 0.4],
  [FRONT, FLOOR, 0.25],
  [LIP.y + 0.1, FLOOR, 0],
  [LIP.y + 0.1, 0.1, 0],
  [PROUD, 0.1, 0],
];

/* ————— the ticket ————— */

type Pose = { y: number; z: number; /** how far it leans back, in radians */ lean: number };
const REST: Pose = { y: FOOT, z: FLOOR + 0.04, lean: LEAN };
/** `y` and `z` are its foot */
const ticketMatrix = ({ y, z, lean }: Pose) =>
  planeMatrix([TICKET.x, y - TICKET.h * Math.sin(lean), z + TICKET.h * Math.cos(lean)], Math.PI / 2 - lean);
const REST_MATRIX = ticketMatrix(REST);

/* card is cut with a bite out of both edges where the stub tears off */
const TEAR = TICKET.w - TICKET.stub;
const BITE = 0.24;
const CARD = (() => {
  const { w, h } = TICKET;
  const r = 0.16;
  const turn = (x: number, y: number) => `A${r} ${r} 0 0 1 ${x} ${y}`;
  return `M${r} 0H${TEAR - BITE}A${BITE} ${BITE} 0 0 0 ${TEAR + BITE} 0H${w - r}${turn(w, r)}V${h - r}${turn(w - r, h)}H${TEAR + BITE}A${BITE} ${BITE} 0 0 0 ${TEAR - BITE} ${h}H${r}${turn(0, h - r)}V${r}${turn(r, 0)}Z`;
})();

const PAD = 0.46;
const ROOM = TEAR - PAD * 2;
const BIG = 1.06;

/* rough widths in ems: enough to choose where a line breaks; <Words> measures the rest */
const widthOf = (text: string) =>
  [...text].reduce((sum, one) => sum + (/[ilj.,'!|:; ]/.test(one) ? 0.3 : /[MWmw@%]/.test(one) ? 0.9 : /[A-Z0-9&]/.test(one) ? 0.7 : 0.6), 0);

function setLines(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const ways = words.map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")].filter(Boolean));
  const sized = ways.map((lines) => ({ lines, size: Math.min(BIG, ROOM / Math.max(...lines.map(widthOf))) }));
  // one line has to earn it: two fill the card better
  return sized.reduce((best, one) => (one.size > best.size ? one : best), sized[0] ?? { lines: [] as string[], size: BIG });
}

const BARS = [3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 3];
const barsOf = (width: number, height: number, thin = false) => {
  const step = width / BARS.reduce((sum, bar) => sum + bar, 0);
  let x = 0;
  return BARS.map((bar, i) => {
    const from = x;
    x += bar * step;
    if (i % 2) return "";
    return thin ? (i % 4 ? "" : `M${from + (bar * step) / 2} 0V${height}`) : `M${from} 0h${bar * step}v${height}h${-bar * step}Z`;
  }).join("");
};

/** what the next one says: the last run of digits, counted up */
const counted = (number: string, by: number) =>
  by ? number.replace(/(\d{1,9})(?!.*\d)/, (digits) => String(Number(digits) + by).padStart(digits.length, "0")) : number;

const Face = React.memo(function Face({ event, date, where }: { event: string; date: string; where: string }) {
  const outline = useOutline();
  const { lines, size } = setLines(event);
  const small = [date, where].filter(Boolean);
  const head = lines.length > 1 ? 1.15 : 1.06;
  return (
    <>
      <path data-shade="" d={CARD} transform={`translate(${TICKET.thick} ${TICKET.thick * 0.4})`} fill="var(--seam)" />
      <path className="figure-edge" d={CARD} fill="var(--left)" />
      <path
        d={Array.from({ length: outline ? 9 : 14 }, (_, i, all = outline ? 9 : 14) => `M${TEAR} ${BITE + 0.16 + (i * (TICKET.h - BITE * 2 - 0.16)) / all}v${1.7 / all}`).join("")}
        stroke="var(--print)"
        strokeWidth={0.05}
        fill="none"
        opacity={outline ? 1 : 0.55}
      />
      {lines.map((line, i) => (
        <Words key={i} x={PAD} y={head + (i - (lines.length - 1) / 2) * size * 0.95} width={ROOM} size={size} weight={760} stretch={104}>
          {line}
        </Words>
      ))}
      {small.map((line, i) => (
        <Words key={i} x={PAD} y={TICKET.h - 0.84 - (small.length - 1 - i) * 0.66} width={ROOM} size={0.58} weight={i ? 540 : 660}>
          {line}
        </Words>
      ))}
      <path
        d={barsOf(TICKET.stub - 0.8, 1.2, outline)}
        transform={`translate(${TEAR + 0.4} ${TICKET.h - 1.2 - 0.64})`}
        fill={outline ? "none" : "var(--print)"}
        opacity={outline ? 1 : 0.92}
      />
    </>
  );
});

/* ————— the run: press, count, print, cut, drop ————— */

const GONE = 0.42;
const COUNT = 0.1;
const FEED = 0.72;
const MOTOR = 1.25;
const CUT = FEED + MOTOR + 0.12;
const DROP = CUT + 0.07;
const FALL = 0.17;
const SLIDE = 0.36;
const LANDED = DROP + FALL + SLIDE;
const DURATION = 7;

/* straight up to speed, steady, and a short stop */
const motor = (t: number) => {
  const ramp = 0.14;
  const top = 1 / (1 - ramp);
  if (t < ramp) return (top * t * t) / (2 * ramp);
  if (t > 1 - ramp) return 1 - (top * (1 - t) ** 2) / (2 * ramp);
  return top * (t - ramp / 2);
};
const heavy = (t: number) => t * t;
/* the foot runs out to the lip, knocks it, and stays */
const skid = (t: number) => (t < 0.62 ? (t / 0.62) ** 1.6 : 1 - 0.05 * Math.sin(((t - 0.62) / 0.38) * Math.PI));

const poseAt = (now: number): Pose => {
  if (now < GONE) {
    const up = during(now, 0, GONE, ease.in);
    return { y: REST.y + up * 0.5, z: REST.z + up * 1.5, lean: LEAN - up * 0.12 };
  }
  const out = during(now, FEED, MOTOR, motor) * TICKET.h;
  if (now < DROP) return { y: HANG, z: HOOD.z - out, lean: 0 };
  const y = mix(HANG, FOOT, during(now, DROP + FALL, SLIDE, skid));
  // its head stays against the machine while its foot slides
  return { y, z: mix(HOOD.z - TICKET.h, REST.z, during(now, DROP, FALL, heavy)), lean: Math.asin((y - HANG) / TICKET.h) };
};

/* the card only exists below the hood */
const [SLOT_A, SLOT_B] = [at(-30, HANG, HOOD.z + 0.12), at(40, HANG, HOOD.z + 0.12)];
const BELOW = pathOf([SLOT_A, SLOT_B, [SLOT_B[0], 1500], [SLOT_A[0], 1500]], true);

/* ————— the button: a short cylinder standing on the slope ————— */

const lift = (by: number) => `translate(${UP[0] * by} ${UP[1] * by})`;
const [NX, NY] = (() => {
  const size = Math.hypot(...UP);
  return [UP[1] / size, -UP[0] / size];
})();
/** a disc and everything under it, down to the slope */
const drum = (r: number, h: number) =>
  `M${NX * r} ${NY * r}A${r} ${r} 0 0 0 ${-NX * r} ${-NY * r}L${-NX * r + UP[0] * h} ${-NY * r + UP[1] * h}A${r} ${r} 0 0 1 ${NX * r + UP[0] * h} ${NY * r + UP[1] * h}Z`;
const WELL = BUTTON.r + 0.05;

function Cap({ ref }: { ref: React.Ref<SVGGElement> }) {
  const id = React.useId();
  const outline = useOutline();
  const { r, h } = BUTTON;
  // in lines there is no dark gap to go down into, so it only sinks as far as the collar
  const well = outline ? r + 0.22 : WELL;
  return (
    <g>
      <clipPath id={`${id}c`}>
        <path d={drum(well, 2)} />
        <circle r={well} />
        <circle r={well} transform={lift(2)} />
      </clipPath>
      {/* the collar it moves in */}
      <circle data-shade="" cx={0.1} cy={0.12} r={r + 0.36} fill="#000" opacity={0.32} />
      <g data-paint="steel">
        <circle r={r + 0.3} fill="var(--left)" />
        <circle data-shade="" r={r + 0.27} fill="none" stroke="var(--rim)" strokeWidth={0.05} />
        <circle data-shade="" r={r + 0.12} fill="var(--right)" />
        <circle data-shade="" r={WELL} fill="#0b0b0c" />
      </g>
      <g clipPath={`url(#${id}c)`}>
        <g ref={ref} data-paint="accent">
          <linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1={-NX * r} y1={-NY * r} x2={NX * r} y2={NY * r}>
            <stop offset="0.1" style={{ stopColor: "var(--left)" }} />
            <stop offset="0.95" style={{ stopColor: "var(--right)" }} />
          </linearGradient>
          <linearGradient id={`${id}t`} x1="0" y1="0.1" x2="1" y2="0.9">
            <stop offset="0" style={{ stopColor: blend("top", 78, "rim") }} />
            <stop offset="1" style={{ stopColor: blend("top", 60, "left") }} />
          </linearGradient>
          <path d={drum(r, outline ? h : h - 0.08)} transform={lift(0)} fill={`url(#${id}w)`} />
          <path data-shade="" d={drum(r, 1)} transform={lift(-1)} fill={`url(#${id}w)`} />
          <circle data-shade="" r={r} transform={lift(h - 0.08)} fill={blend("left", 60, "top")} />
          <circle data-shade="" r={r - 0.04} transform={lift(h - 0.04)} fill={blend("top", 50, "rim")} />
          <circle r={outline ? r : r - 0.09} transform={lift(h)} fill={`url(#${id}t)`} />
          {/* a shallow dish for the finger */}
          <circle data-shade="" r={r * 0.66} transform={lift(h)} fill={blend("top", 74, "left")} />
          <path
            data-shade=""
            d={`M${-r * 0.47} ${r * 0.47}A${r * 0.66} ${r * 0.66} 0 0 0 ${r * 0.47} ${-r * 0.47}`}
            transform={lift(h)}
            fill="none"
            stroke="var(--rim)"
            strokeWidth={0.05}
            opacity={0.8}
          />
        </g>
      </g>
    </g>
  );
}

/** The display, let into the slope: the number, and room for the next one under it. */
function Display({ now, before, roll }: { now: string; before: string; roll: React.Ref<SVGGElement> }) {
  const id = React.useId();
  const outline = useOutline();
  const { w, h } = SCREEN;
  const deep = outline ? 0 : 0.12;
  const [dx, dy] = [-UP[0] * deep, -UP[1] * deep];
  return (
    <g transform={`translate(${SCREEN.x} ${SCREEN.y})`}>
      <clipPath id={`${id}c`}>
        <rect width={w} height={h} rx={0.26} />
      </clipPath>
      <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0.5">
        <stop offset="0" stopColor="#fff" stopOpacity={0.02} />
        <stop offset="1" stopColor="#fff" stopOpacity={0.12} />
      </linearGradient>
      <g clipPath={`url(#${id}c)`}>
        <rect data-shade="" width={w} height={h} fill="#08090a" />
        <g transform={`translate(${dx} ${dy})`} data-paint="glass">
          <rect width={w} height={h} rx={0.26} fill="var(--left)" />
          <g ref={roll}>
            {[now, before].map((text, i) => (
              <Words key={i} x={0.4} y={h / 2 - i * h} width={w - 0.9} size={2} weight={620} stretch={104} align="middle" finish="glow" exact>
                {text}
              </Words>
            ))}
          </g>
          <path data-shade="" d={`M${w * 0.62} 0H${w}V${h}H${w * 0.34}Z`} fill={`url(#${id}g)`} />
        </g>
      </g>
      <rect width={w} height={h} rx={0.26} fill="none" stroke="#000" strokeWidth={0.05} opacity={0.7} />
      <path data-shade="" d={`M0.2 ${h + 0.03}H${w - 0.2}`} stroke="#9a9da4" strokeWidth={0.04} strokeLinecap="round" opacity={0.6} />
    </g>
  );
}

export function TicketMachine({
  event = "Opening night",
  date = "Fri 14 Nov, 7 pm",
  place: where = "Main hall",
  number = "A042",
  brand = "Acme",
  accent = "#f2b01e",
  playing = true,
  outline = false,
  ...rest
}: TicketMachineProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const ticket = React.useRef<SVGGElement>(null);
  const card = React.useRef<SVGGElement>(null);
  const shade = React.useRef<SVGPathElement>(null);
  const button = React.useRef<SVGGElement>(null);
  const roll = React.useRef<SVGGElement>(null);
  const blade = React.useRef<SVGGElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const mine = React.useRef<SVGGElement>(null);
  const last = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  const id = React.useId();
  const parts = useParts();

  // tickets handed out since the number was typed
  const [issued, setIssued] = React.useState({ of: number, count: 0 });
  const count = issued.of === number ? issued.count : 0;
  const due = React.useRef(issued);

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: LANDED + 0.4,
    playing,
    parts,
    draw: (now) => {
      if (now < clock.current - 0.2) {
        due.current = { of: number, count: count + 1 };
        setIssued(due.current);
      }
      clock.current = now;
      // until the new number has rendered, the old one is still the one on show
      const waiting = due.current.of === number && due.current.count !== count;

      const pose = poseAt(now);
      const there = now < GONE ? 1 - during(now, 0.22, GONE - 0.22, ease.linear) : now > FEED ? 1 : 0;
      const held = now < GONE ? there : during(now, LANDED - 0.1, 0.3);
      const lean = parts.at("ticket") * held;
      pose.lean -= lean * 0.13;
      pose.z += lean * 0.24;
      card.current?.setAttribute("transform", ticketMatrix(pose));
      fade(ticket.current, there, outline);
      const former = now < GONE && !waiting;
      if (last.current) last.current.style.display = former ? "" : "none";
      if (mine.current) mine.current.style.display = former ? "none" : "";
      if (shade.current) {
        const [head, top] = [pose.y - TICKET.h * Math.sin(pose.lean), pose.z + TICKET.h * Math.cos(pose.lean)];
        const off = Math.min(1, head - FRONT);
        shade.current.setAttribute(
          "d",
          pathOf(
            [
              at(TICKET.x + 0.25, FRONT, Math.min(HOOD.z, top - 0.1 - off * 0.4)),
              at(TICKET.x + TICKET.w + 0.12, FRONT, Math.min(HOOD.z, top - 0.1 - off * 0.4)),
              at(TICKET.x + TICKET.w + 0.12, FRONT, Math.max(FLOOR, pose.z - 0.1)),
              at(TICKET.x + 0.25, FRONT, Math.max(FLOOR, pose.z - 0.1)),
            ],
            true,
          ),
        );
        shade.current.style.opacity = String(0.5 * there);
      }

      const press = Math.max(parts.at("button"), during(now, 0, 0.09, ease.out) - during(now, 0.22, 0.2, ease.out));
      button.current?.setAttribute("transform", lift(-(outline ? 0.15 : BUTTON.travel) * press));
      const turned = waiting ? 1 : during(now, COUNT, 0.42);
      roll.current?.setAttribute("transform", `translate(0 ${(1 - turned) * SCREEN.h})`);
      const snap = during(now, CUT, 0.06, ease.out) - during(now, CUT + 0.09, 0.2, ease.out);
      place(blade.current, VIEW, [0, 0, -0.2 * snap]);
      if (lamp.current) lamp.current.style.opacity = String(now > COUNT && now < CUT ? mix(0.25, 1, Math.abs(Math.cos((now - FEED) * 7))) : 1);
    },
  });
  // it finishes the ticket it is on before it takes another press
  const again = () => {
    if (clock.current > LANDED) jump(0);
  };

  const spoken = [event, date, where, number].filter(Boolean).join(", ");
  const shown = counted(number, count);
  const former = counted(number, Math.max(0, count - 1));

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A ticket machine${brand ? ` by ${brand}` : ""} printing a ticket: ${spoken}`}
    >
      <defs>
        <clipPath id={`${id}slot`}>
          <path d={BELOW} />
        </clipPath>
        <clipPath id={`${id}front`}>
          <path d={pathOf([at(CHEEK, FRONT, HOOD.z), at(W - CHEEK, FRONT, HOOD.z), at(W - CHEEK, FRONT, FLOOR), at(CHEEK, FRONT, FLOOR)], true)} />
        </clipPath>
        <linearGradient id={`${id}under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.55} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={0.4} />
      {/* only a sliver of each foot shows: too little to say in lines */}
      {outline ? null : (
        <>
          <Cylinder x={0.75} y={D - 0.85} radius={0.45} z={-0.25} h={0.4} bevel={0.03} paint="rubber" />
          <Cylinder x={W - 0.75} y={0.85} radius={0.45} z={-0.25} h={0.4} bevel={0.03} paint="rubber" />
          <Cylinder x={W - 0.75} y={D - 0.85} radius={0.45} z={-0.25} h={0.4} bevel={0.03} paint="rubber" />
        </>
      )}

      <Slab corners={CHEEK_SHAPE} from={0} to={CHEEK} paint="white" />
      <Slab corners={CONSOLE_SHAPE} from={CHEEK} to={W - CHEEK} paint="charcoal" />

      {/* the lid the card stock goes in under, and its lock */}
      <OnFace face="top" at={[0, 0, TOP]} data-paint="charcoal">
        <path d={`M${CHEEK} 1.95H${W - CHEEK}`} stroke="var(--seam)" strokeWidth={0.06} fill="none" />
        <path data-shade="" d={`M${CHEEK} 2.01H${W - CHEEK}`} stroke="var(--rim)" strokeWidth={0.04} opacity={0.5} />
        <g transform="translate(7.62 1.1)" data-paint="steel">
          <circle data-shade="" r={0.42} fill="#000" opacity={0.5} />
          <circle r={0.35} fill="var(--left)" />
          <circle data-shade="" r={0.26} fill="var(--right)" />
          <path d="M-0.13 0.13L0.13 -0.13" stroke="var(--seam)" strokeWidth={0.09} strokeLinecap="round" />
        </g>
      </OnFace>

      <g transform={CONSOLE}>
        <Display now={shown} before={former} roll={roll} />
        <g {...parts.press("button", again)}>
          <g transform={`translate(${BUTTON.x} ${BUTTON.y})`}>
            <Cap ref={button} />
            <circle r={BUTTON.r + 0.3} transform={lift(BUTTON.h / 2)} fill="transparent" />
          </g>
        </g>
      </g>

      {/* the front, in the shade of the hood */}
      <OnFace face="left" at={[CHEEK, FRONT, HOOD.z]}>
        <rect data-shade="" width={W - CHEEK * 2} height={1.5} fill={`url(#${id}under)`} />
      </OnFace>
      <g clipPath={`url(#${id}front)`}>
        <path ref={shade} className="figure-cast" />
      </g>

      <g clipPath={`url(#${id}slot)`}>
        <g ref={ticket} style={{ pointerEvents: "none" }}>
          <g ref={card} data-paint="paper">
            <Face event={event} date={date} where={where} />
            {[mine, last].map((ref, i) => (
              <g key={i} ref={ref}>
                <Words x={TEAR + 0.4} y={1.1} width={TICKET.stub - 0.8} size={0.9} weight={760} align="middle">
                  {i ? former : shown}
                </Words>
              </g>
            ))}
          </g>
        </g>
      </g>
      {/* stays put, so the card never leans out from under the pointer */}
      <g transform={REST_MATRIX}>
        <rect width={TICKET.w} height={TICKET.h} fill="transparent" {...parts.hover("ticket", FEEL.loose)} />
      </g>

      {/* the hood, and the blade that comes down in front of the card */}
      <g ref={blade}>
        <Block x={HOOD.x + 0.12} y={FRONT} w={HOOD.w - 0.24} d={HOOD.d - 0.08} r={0.02} z={HOOD.z - (outline ? -0.02 : 0.13)} h={0.3} bevel={0} paint="steel" />
      </g>
      <Block x={HOOD.x} y={FRONT} w={HOOD.w} d={HOOD.d} r={0.1} z={HOOD.z} h={HOOD.h} bevel={0.1} paint="black" />
      <OnFace face="left" at={[HOOD.x, FRONT + HOOD.d, HOOD.z + HOOD.h]}>
        <Lamp x={HOOD.w - 0.45} y={0.28} r={0.085} color="#35b36f" ref={lamp} />
      </OnFace>

      {/* the lip of the tray, in front of the card's foot */}
      <Block x={CHEEK} y={LIP.y} w={W - CHEEK * 2} d={LIP.d} r={0.04} z={0.1} h={LIP.h - 0.1} bevel={0.08} paint="charcoal" />

      <Slab corners={CHEEK_SHAPE} from={W - CHEEK} to={W} paint="white" lip={0.17} />
      <OnFace face="right" at={[W, D, H]} data-paint="white">
        <Words x={4.05} y={4.7} width={5.1} size={1.5} weight={760} stretch={110}>
          {brand}
        </Words>
        {Array.from({ length: 7 }, (_, i) => (
          <Recess key={i} face="right" x={6.35 + i * 0.44} y={7.3} w={0.2} h={1.4} r={0.1} depth={0.07} floor="black" />
        ))}
        <Screw x={1} y={H - 0.6} r={0.16} turn={24} />
        <Screw x={D - 0.8} y={0.85} r={0.16} turn={63} />
      </OnFace>
    </Figure>
  );
}
