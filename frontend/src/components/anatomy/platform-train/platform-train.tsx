"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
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
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type PlatformTrainProps = FigureBaseProps & {
  /** on the platform sign and over the driver's window */
  destination?: string;
  /** the small line over it */
  heading?: string;
  /** on the sign while the train is away */
  status?: string;
  /** on the sign once it is in */
  arrived?: string;
  /** along the platform wall */
  station?: string;
  /** on the side of the train */
  brand?: string;
};

/*
  A short metro car of the driverless kind, 2550 wide and 3500 over the rail,
  cut to 11 m the way a shelf model is. One unit is a metre. The line ends here,
  so the car comes out of the tunnel and goes back into it.
*/
const PLINTH = { w: 15, d: 7.4, h: 0.8 };
const PORTAL = { x: 0.35, y: 0.3, w: 1.95, d: 3.8, h: 4.35 };
const P = PORTAL.x + PORTAL.w;
const MOUTH = { y0: 0.55, y1: 3.5, z1: 3.95, r: 0.8 };
const DECK = { x: P, y: 3.5, w: 12.2, d: 3.5, h: 0.95 };

const CAR = { y0: 0.8, y1: 3.35, z0: 0.42, z1: 3.5, from: 1.8, to: 13.2 };
const ROOF = 0.5;
const NOSE = 0.3;
/* how far the front leans back for every metre it goes up */
const RAKE = 0.13;
const STRIPE = { z0: 1.12, z1: 1.36 };
const DOOR = { w: 1.36, z0: 0.98, z1: 3 };
const DOORS = [3.9, 8.75];
const WINDOWS = [
  { x: 2.62, w: 0.98 },
  { x: 5.56, w: 1.32 },
  { x: 7.12, w: 1.32 },
  { x: 10.4, w: 1.5 },
];
const PANE = { z0: 2.06, z1: 3.02 };
const AWAY = -14.8;

const SIGN = { x: 3.05, w: 3.9, h: 1.56, y: 6.45, z: 3.21, rod: 0.22, thick: 0.26 };
const BENCH = { x: 8.5, y: 5.45, w: 2.5, d: 0.62, z: DECK.h };
const LAMP = { x: 13.7, y: 6.35, z: 2.85 };

const VIEW = viewOf([...cornersOf(0, 0, -PLINTH.h, PLINTH.w, PLINTH.d, PLINTH.h), ...cornersOf(PORTAL.x, PORTAL.y, 0, PORTAL.w, PORTAL.d, PORTAL.h)], 24);
const at = (...point: Point3) => iso(point, VIEW);
const shape = (...points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)), true);
const trace = (...points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)));
const ORIGIN = at(0, 0, 0);

/** A plane that is on none of the three faces: where it starts, one unit across, one unit down. */
const matrixOf = (from: Point3, across: Point3, down: Point3) => {
  const [[ox, oy], [ax, ay], [bx, by]] = [at(...from), at(...across), at(...down)];
  return `matrix(${[ax - ORIGIN[0], ay - ORIGIN[1], bx - ORIGIN[0], by - ORIGIN[1], ox, oy].map((v) => v.toFixed(3)).join(" ")})`;
};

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

/* ——— the car's cross-section, y and z, from the near foot up and over ——— */
const arc = (cy: number, cz: number, r: number, from: number): Plane[] =>
  Array.from({ length: 11 }, (_, i) => {
    const a = ((from + i * 9) * Math.PI) / 180;
    return [cy + r * Math.cos(a), cz + r * Math.sin(a)];
  });
const sectionOf = (y0: number, y1: number, z0: number, z1: number, r: number, foot: number): Plane[] => [
  ...arc(y1 - foot, z0 + foot, foot, -90),
  ...arc(y1 - r, z1 - r, r, 0),
  ...arc(y0 + r, z1 - r, r, 90),
  ...arc(y0 + foot, z0 + foot, foot, 180),
];
const carSection = (by = 0) => sectionOf(CAR.y0 + by, CAR.y1 - by, CAR.z0 + by, CAR.z1 - by, ROOF - by * 0.6, 0.14);
const leaning = (x: number, z: number) => x - RAKE * (z - CAR.z0);
const rearRing = carSection().map(([y, z]) => at(CAR.from, y, z));
const noseAt = (part: number) => {
  const a = (part * Math.PI) / 2;
  return carSection(NOSE * (1 - Math.cos(a))).map(([y, z]) => at(leaning(CAR.to - NOSE + NOSE * Math.sin(a), z), y, z));
};
const ROLL = Array.from({ length: 15 }, (_, i) => i / 14);
const BANDS = ROLL.map((part, i) => hullOf([...(i ? noseAt(ROLL[i - 1]!) : rearRing), ...noseAt(part)]));
const FRONT = pathOf(noseAt(1), true);
const CAR_SHAPE = hullOf([...rearRing, ...ROLL.flatMap(noseAt)]);

/* across the way the car runs, every strip of its side is one tone */
const SKIN = (() => {
  const [px, py] = at(1, 0, 0);
  const [dx, dy] = [px - ORIGIN[0], py - ORIGIN[1]];
  const long = Math.hypot(dx, dy);
  const across: Flat = [dy / long, -dx / long];
  const on = (p: Flat) => p[0] * across[0] + p[1] * across[1];
  const ring = carSection();
  const seen = ring.flatMap(([y, z], i) => {
    const [y2, z2] = ring[(i + 1) % ring.length]!;
    const span = Math.hypot(y2 - y, z2 - z);
    if (span < 1e-6) return [];
    const [ny, nz] = [(z2 - z) / span, -(y2 - y) / span];
    if (ny * 0.612 + nz * 0.5 <= 1e-6) return [];
    const up = Math.max(0, nz) ** 2;
    const lit = up / (up + Math.max(0, ny) ** 2);
    const [a, b] = [on(at(0, y, z)), on(at(0, y2, z2))];
    return span > 1 ? [{ at: a, up: lit }, { at: b, up: lit }] : [{ at: (a + b) / 2, up: lit }];
  });
  const [low, high] = [seen[0]!.at, seen.at(-1)!.at];
  return {
    from: [across[0] * low, across[1] * low] as Flat,
    to: [across[0] * high, across[1] * high] as Flat,
    stops: seen.map((one) => ({ at: ((one.at - low) / (high - low)) * 100, up: one.up })),
  };
})();

/* the stripe goes down the side, round the corner and across the front */
const stripeAt = (z: number): Point3[] => {
  const turn = (y: number, way: number, from: number, to: number) =>
    Array.from({ length: 7 }, (_, i): Point3 => {
      const a = (mix(from, to, i / 6) * Math.PI) / 180;
      return [leaning(CAR.to - NOSE + NOSE * Math.sin(a), z), y - way * NOSE * (1 - Math.cos(a)), z];
    });
  return [[CAR.from, CAR.y1, z], ...turn(CAR.y1, 1, 0, 90), ...turn(CAR.y0, -1, 90, 45)];
};
const BELT = shape(...stripeAt(STRIPE.z1), ...stripeAt(STRIPE.z0).reverse());
const BELT_TURN = [at(leaning(CAR.to - NOSE, 1.2), CAR.y1, 1.2)[0], at(leaning(CAR.to, 1.2), CAR.y1 - NOSE, 1.2)[0]];

/* what you can see of the car: all of it this side of the wall, and the mouth */
const mouth = sectionOf(MOUTH.y0, MOUTH.y1, 0, MOUTH.z1, MOUTH.r, 0.001);
const MOUTH_SHAPE = pathOf(mouth.map(([y, z]) => at(P, y, z)), true);
const MOUTH_FRAME = pathOf(sectionOf(MOUTH.y0 - 0.13, MOUTH.y1 + 0.13, 0, MOUTH.z1 + 0.13, MOUTH.r + 0.13, 0.001).map(([y, z]) => at(P, y, z)), true);
const OUTSIDE = hullOf(mouth.flatMap(([y, z]) => [at(P, y, z), at(P + 30, y, z)]));

/* the front's own plane: its corner is the reader's top left */
const FACE_TOP = 3.2;
const FACE = matrixOf([leaning(CAR.to, FACE_TOP), CAR.y1 - NOSE, FACE_TOP], [0, -1, 0], [RAKE, 0, -1]);
const FACE_W = CAR.y1 - CAR.y0 - NOSE * 2;

/* ——— the story, in seconds ——— */
const T = { shut: 0, wait: 0.62, leave: 0.8, arrive: 3, stop: 5.75, board: 5.85, open: 6 };
const LEAVING = 2;
const STILL = 7.4;
const DURATION = 9.8;

const carAt = (now: number) => {
  if (now < T.arrive) return AWAY * during(now, T.leave, LEAVING, (t) => t ** 2.3);
  const t = now - T.stop;
  // the car leans on its brakes, and comes back a hand's width when they let go
  const back = t > 0 ? -0.07 * Math.exp(-4.5 * t) * Math.sin(8 * t) : 0;
  return AWAY * (1 - during(now, T.arrive, T.stop - T.arrive, (s) => 1 - (1 - s) ** 2.7)) + back;
};
const doorsAt = (now: number) => (now < T.arrive ? 1 - during(now, T.shut, 0.6, ease.inOut) : during(now, T.open, 0.8, ease.inOut));
const boardAt = (now: number) => (now < T.arrive ? 1 - during(now, T.wait, 0.4, ease.inOut) : during(now, T.board, 0.45, ease.inOut));

/** A plain length of section: a rail, a sleeper, a slat. */
function Bar({ x, y, z, w, d, h, paint, style }: { x: number; y: number; z: number; w: number; d: number; h: number; paint: Paint; style?: React.CSSProperties }) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <g data-paint={paint} style={style} strokeWidth={0.4} strokeLinejoin="round">
      <path d={shape([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])} fill="var(--left)" stroke="var(--left)" />
      <path d={shape([X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z])} fill="var(--right)" stroke="var(--right)" />
      <path d={shape([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill="var(--top)" stroke="var(--top)" />
      <path className="figure-rim" d={trace([x, Y, Z], [X, Y, Z], [X, y, Z])} />
    </g>
  );
}

const SLEEPERS = Array.from({ length: 18 }, (_, i) => 1.1 + i * 0.76);
const RAILS = [1.28, 2.76];

const Track = React.memo(function Track() {
  const outline = useOutline();
  const ties = outline ? SLEEPERS.filter((x, i) => i % 2 === 1 && x < 13) : SLEEPERS;
  return (
    <>
      <Bar x={0.6} y={0.6} z={0} w={14} d={2.88} h={0.1} paint="grey" style={{ "--top": "#77797d", "--left": "#64666a", "--right": "#4c4e52" } as React.CSSProperties} />
      {ties.map((x) => (
        <Bar key={x} x={x} y={0.86} z={0.1} w={0.26} d={2.4} h={0.07} paint="grey" />
      ))}
      {RAILS.map((y) => (
        <Bar key={y} x={0.6} y={y} z={0.17} w={13.55} d={0.1} h={0.14} paint="steel" />
      ))}
    </>
  );
});

/** The stop at the end of the line: two posts, a beam, a lamp. */
function Buffer() {
  return (
    <>
      <Block x={14.02} y={1.2} w={0.2} d={0.26} r={0.03} z={0.1} h={0.62} bevel={0.02} paint="charcoal" />
      <Block x={14.02} y={2.66} w={0.2} d={0.26} r={0.03} z={0.1} h={0.62} bevel={0.02} paint="charcoal" />
      <Block x={13.98} y={0.96} w={0.28} d={2.2} r={0.05} z={0.6} h={0.34} bevel={0.04} paint="white" />
    </>
  );
}

function Portal({ id }: { id: string }) {
  const outline = useOutline();
  const deep = 1.5;
  return (
    <>
      <Block {...PORTAL} r={0.08} h={PORTAL.h - 0.26} bevel={0.03} paint="grey" />
      <Block x={PORTAL.x - 0.12} y={PORTAL.y - 0.12} w={PORTAL.w + 0.12} d={PORTAL.d + 0.24} r={0.08} z={PORTAL.h - 0.26} h={0.26} bevel={0.05} paint="grey" />
      <g data-paint="grey">
        <path d={MOUTH_FRAME} fill="var(--left)" />
        <path d={MOUTH_SHAPE} fill="#0c0d0f" />
        {/* the far wall of the bore, going dark */}
        <path data-shade="" clipPath={`url(#${id}bore)`} d={hullOf(mouth.slice(22).flatMap(([y, z]) => [at(P, y, z), at(P - deep, y, z)]))} fill={`url(#${id}wall)`} />
      </g>
      {/* poured in lifts: the shutter lines are still there */}
      {outline ? null : (
        <OnFace face="left" at={[PORTAL.x, PORTAL.y + PORTAL.d, PORTAL.h - 0.26]} data-paint="grey">
          {[1.36, 2.72].map((y) => (
            <path key={y} d={`M0.05 ${y}H${PORTAL.w - 0.05}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.4} />
          ))}
        </OnFace>
      )}
    </>
  );
}

/** One leaf of a door. The pair meets on two rubber edges. */
function Leaf({ side, ref }: { side: 0 | 1; ref: (el: SVGGElement | null) => void }) {
  const w = DOOR.w / 2;
  const h = DOOR.z1 - DOOR.z0;
  const x = side * w;
  return (
    <g ref={ref} data-paint="white">
      <rect x={x} width={w} height={h} fill="var(--left)" />
      <rect data-shade="" x={side ? x : x + w - 0.035} width={0.035} height={h} fill="#26272a" />
      <g data-paint="accent">
        <rect data-shade="" x={x + (side ? 0.035 : 0)} y={DOOR.z1 - STRIPE.z1} width={w - 0.035} height={STRIPE.z1 - STRIPE.z0} fill="var(--left)" />
      </g>
      <rect x={x + 0.13} y={0.16} width={w - 0.26} height={1.16} rx={0.1} fill="#17191d" />
      <path data-shade="" d={`M${x + 0.13 + 0.05} 1.05L${x + w - 0.18} 0.5V0.24H${x + 0.3}Z`} fill="#ffffff" opacity={0.07} />
    </g>
  );
}

function Doorway({ id, i, leaves }: { id: string; i: number; leaves: React.RefObject<(SVGGElement | null)[]> }) {
  const h = DOOR.z1 - DOOR.z0;
  return (
    <OnFace face="left" at={[DOORS[i]!, CAR.y1, DOOR.z1]} data-paint="white">
      <g clipPath={`url(#${id}door)`}>
        {/* from up here you look in on the floor, and the pole that stands on it */}
        <rect width={DOOR.w} height={h} fill={`url(#${id}warm)`} />
        <path data-shade="" d={`M0 0L0.16 -0.13V${h - 0.13}L0 ${h}Z`} fill="#dcae69" />
        <rect data-shade="" width={DOOR.w} height={0.3} fill="#e9bd79" />
        <ellipse data-shade="" cx={0.72} cy={1.28} rx={0.13} ry={0.06} fill="#8d6530" opacity={0.6} />
        <rect x={0.685} y={-0.2} width={0.07} height={1.48} fill="#8b8478" />
        <rect data-shade="" x={0.69} y={-0.2} width={0.025} height={1.48} fill="#fffaf0" />
        <rect data-shade="" y={h - 0.07} width={DOOR.w} height={0.07} fill="#4a4336" />
        <Leaf side={0} ref={(el) => void (leaves.current[i * 2] = el)} />
        <Leaf side={1} ref={(el) => void (leaves.current[i * 2 + 1] = el)} />
      </g>
      <rect width={DOOR.w} height={h} rx={0.08} fill="none" stroke="var(--seam)" strokeWidth={0.045} />
    </OnFace>
  );
}

const Vents = React.memo(function Vents({ x }: { x: number }) {
  const outline = useOutline();
  return (
    <>
      <Block x={x} y={1.32} w={2.5} d={1.5} r={0.14} z={CAR.z1} h={0.2} bevel={0.06} paint="white" seat />
      <OnFace face="top" at={[x, 1.32, CAR.z1 + 0.2]} data-paint="white">
        {(outline ? [0, 2, 4] : [0, 1, 2, 3, 4]).map((i) => (
          <rect key={i} x={0.4 + i * 0.2} y={0.34} width={0.09} height={0.82} rx={0.045} fill="var(--seam)" />
        ))}
        <circle cx={1.94} cy={0.75} r={0.32} fill="none" stroke="var(--seam)" strokeWidth={0.04} />
        <circle data-shade="" cx={1.94} cy={0.75} r={0.09} fill="var(--seam)" />
      </OnFace>
    </>
  );
});

function Shell({ id }: { id: string }) {
  const outline = useOutline();
  if (outline)
    return (
      <g data-paint="white">
        <path d={CAR_SHAPE} fill="var(--left)" />
        <path d={FRONT} fill="var(--right)" />
        <path d={BELT} fill="var(--left)" />
      </g>
    );
  return (
    <>
      <g data-paint="white">
        {ROLL.map((part, i) => (
          <React.Fragment key={i}>
            <linearGradient id={`${id}s${i}`} gradientUnits="userSpaceOnUse" x1={SKIN.from[0]} y1={SKIN.from[1]} x2={SKIN.to[0]} y2={SKIN.to[1]}>
              {SKIN.stops.map((stop, j) => (
                <stop
                  key={j}
                  offset={`${stop.at.toFixed(2)}%`}
                  style={{ stopColor: `color-mix(in oklab, var(--right) ${Math.round(part ** 1.3 * 100)}%, color-mix(in oklab, var(--top) ${Math.round(stop.up * 100)}%, var(--left)))` }}
                />
              ))}
            </linearGradient>
            <path d={BANDS[i]} fill={`url(#${id}s${i})`} />
          </React.Fragment>
        ))}
        <path d={FRONT} fill="color-mix(in oklab, var(--right) 82%, var(--left))" />
      </g>
      <g data-paint="accent">
        <linearGradient id={`${id}belt`} gradientUnits="userSpaceOnUse" x1={BELT_TURN[0]} x2={BELT_TURN[1]} y1={0} y2={0}>
          <stop offset="0" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" style={{ stopColor: "var(--right)" }} />
        </linearGradient>
        <path d={BELT} fill={`url(#${id}belt)`} />
      </g>
    </>
  );
}

const paneOf = (id: string, x: number, w: number) => (
  <g key={x} transform={`translate(${x} ${CAR.z1 - PANE.z1})`}>
    <clipPath id={`${id}p${x}`}>
      <rect width={w} height={PANE.z1 - PANE.z0} rx={0.13} />
    </clipPath>
    <rect width={w} height={PANE.z1 - PANE.z0} rx={0.13} fill="#15171b" stroke="var(--seam)" strokeWidth={0.04} />
    <g clipPath={`url(#${id}p${x})`}>
      <Glare w={w} h={PANE.z1 - PANE.z0} from={0.42} />
    </g>
  </g>
);

const HEADS = [0.05, FACE_W - 0.55];

export function PlatformTrain({
  destination = "Production",
  heading = "Next stop",
  status = "On time",
  arrived = "Now boarding",
  station = "Launch day",
  brand = "Acme",
  accent = "#2460d8",
  playing = true,
  outline = false,
  ...rest
}: PlatformTrainProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const car = React.useRef<SVGGElement>(null);
  const leaves = React.useRef<(SVGGElement | null)[]>([]);
  const spills = React.useRef<(SVGGElement | null)[]>([]);
  const gloom = React.useRef<SVGPathElement>(null);
  const whites = React.useRef<SVGGElement>(null);
  const reds = React.useRef<SVGGElement>(null);
  const flare = React.useRef<SVGGElement>(null);
  const board = React.useRef<SVGGElement>(null);
  const lines = React.useRef<(SVGGElement | null)[]>([]);
  const globe = React.useRef<SVGCircleElement>(null);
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
      const x = carAt(now);
      const hand = parts.at("car");
      if (car.current) car.current.style.display = x <= AWAY + 0.01 ? "none" : "";
      // on its springs: it gives a little under a hand
      place(car.current, VIEW, [x, 0, -0.05 * hand]);

      const open = doorsAt(now);
      // nobody opens them on the move
      const stopped = x > -0.3 ? 1 : 0;
      DOORS.forEach((_, i) => {
        const here = Math.min(1, Math.max(0, open + stopped * parts.at(`door${i}`) * mix(0.34, -0.3, open)));
        const by = here * (DOOR.w / 2 - (outline ? 0 : 0.05));
        leaves.current[i * 2]?.setAttribute("transform", `translate(${(-by).toFixed(4)} 0)`);
        leaves.current[i * 2 + 1]?.setAttribute("transform", `translate(${by.toFixed(4)} 0)`);
        const spill = spills.current[i];
        if (spill) spill.style.opacity = String(x < -0.5 ? 0 : here);
      });

      // inside the bore only the lamps show
      const front = CAR.to + x - P;
      if (gloom.current) gloom.current.style.opacity = String(Math.min(0.94, Math.max(0, 0.4 - front * 0.45)));
      const leaving = now > T.wait && now < T.arrive;
      if (whites.current) whites.current.style.opacity = leaving ? "0" : "1";
      if (reds.current) reds.current.style.opacity = leaving ? "1" : "0";
      if (flare.current) flare.current.style.opacity = String(0.5 + 0.5 * Math.min(1, Math.max(0, hand * 2 + (x < -0.4 ? 1 : 0))));

      // the air the train pushes ahead of it reaches the sign
      const gust = now - (T.arrive + 0.45);
      const sway = 0.17 * parts.at("sign") + (gust > 0 ? 0.075 * Math.exp(-1.5 * gust) * Math.sin(4.2 * gust) : 0);
      const [sin, cos] = [Math.sin(sway), Math.cos(sway)];
      const on = (a: number, h: number): Point3 => [SIGN.x, SIGN.y + a * cos + h * sin, SIGN.z - h * cos + a * sin];
      const [f, b] = [on(SIGN.thick / 2, SIGN.rod), on(-SIGN.thick / 2, SIGN.rod)];
      const sides = [
        matrixOf(on(0, 0), [1, 0, 0], [0, sin, -cos]),
        matrixOf(b, [1, 0, 0], [0, cos, sin]),
        matrixOf([f[0] + SIGN.w, f[1], f[2]], [0, -cos, -sin], [0, sin, -cos]),
        matrixOf(f, [1, 0, 0], [0, sin, -cos]),
      ];
      [...(board.current?.children ?? [])].forEach((side, i) => side.setAttribute("transform", sides[i]!));

      const turn = boardAt(now);
      lines.current[0]?.setAttribute("transform", `translate(0 ${(-0.5 * turn).toFixed(4)})`);
      lines.current[1]?.setAttribute("transform", `translate(0 ${(0.5 * (1 - turn)).toFixed(4)})`);

      if (globe.current) globe.current.style.opacity = String(0.55 + 0.45 * Math.max(0, parts.at("lamp")));
    },
  });

  /* it goes round again from the platform; once it is moving it is on its way */
  const again = () => {
    const now = clock.current;
    if (now > T.open || now < T.shut + 0.1) jump(T.shut);
    else if (now > T.leave + LEAVING && now < T.arrive) jump(T.arrive);
  };

  const [lx, ly] = at(LAMP.x, LAMP.y, LAMP.z + 0.24);
  const pane = SIGN.w - 0.24;
  const wood = { "--top": "#a97a4e", "--left": "#8f6239", "--right": "#6b4727", "--rim": "#d0a477", "--seam": "#3d2612" } as React.CSSProperties;

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A ${brand} train at the platform: ${[station, heading, destination, arrived].filter(Boolean).join(", ")}`}
    >
      <defs>
        <clipPath id={`${id}out`}>
          <path d={OUTSIDE} />
        </clipPath>
        <clipPath id={`${id}bore`}>
          <path d={MOUTH_SHAPE} />
        </clipPath>
        <clipPath id={`${id}door`}>
          <rect width={DOOR.w} height={DOOR.z1 - DOOR.z0} rx={0.08} />
        </clipPath>
        <clipPath id={`${id}row`}>
          <rect x={0.2} y={1.02} width={pane - 0.4} height={0.4} />
        </clipPath>
        <linearGradient id={`${id}wall`} data-paint="grey" gradientUnits="userSpaceOnUse" x1={at(P, MOUTH.y0, 2)[0]} x2={at(P - 1.1, MOUTH.y0, 2)[0]} y1={0} y2={0}>
          <stop offset="0" stopColor="#5b5d62" />
          <stop offset="1" stopColor="#0c0d0f" />
        </linearGradient>
        <linearGradient id={`${id}dark`} gradientUnits="userSpaceOnUse" x1={at(P + 0.2, 2, 0)[0]} y1={at(P + 0.2, 2, 0)[1]} x2={at(P - 1, 2, 0)[0]} y2={at(P - 1, 2, 0)[1]}>
          <stop offset="0" stopColor="#0c0d0f" stopOpacity={0} />
          <stop offset="1" stopColor="#0c0d0f" />
        </linearGradient>
        <linearGradient id={`${id}warm`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3ae" />
          <stop offset="0.55" stopColor="#fff0cd" />
          <stop offset="1" stopColor="#f6cf8d" />
        </linearGradient>
        <linearGradient id={`${id}spill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe0a3" stopOpacity={0.7} />
          <stop offset="1" stopColor="#ffe0a3" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}white`}>
          <stop offset="0.1" stopColor="#fffbe9" stopOpacity={0.85} />
          <stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}red`}>
          <stop offset="0.1" stopColor="#ff4a3d" stopOpacity={0.7} />
          <stop offset="1" stopColor="#ff4a3d" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}halo`}>
          <stop offset="0.2" stopColor="#ffe2a8" stopOpacity={0.6} />
          <stop offset="1" stopColor="#ffe2a8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}globe`} cx="0.4" cy="0.34">
          <stop offset="0" stopColor="#fffdf5" />
          <stop offset="0.6" stopColor="#fff0cc" />
          <stop offset="1" stopColor="#e9c98d" />
        </radialGradient>
      </defs>

      <Shadow x={0} y={0} w={PLINTH.w} d={PLINTH.d} r={0.3} />
      <Block x={0} y={0} z={-PLINTH.h} w={PLINTH.w} d={PLINTH.d} h={PLINTH.h} r={0.3} bevel={0.1} paint="charcoal" />

      <Portal id={id} />
      <g clipPath={`url(#${id}out)`}>
        <Track />
        <path data-shade="" d={MOUTH_SHAPE} fill={`url(#${id}dark)`} />
        <g ref={car}>
          {/* what hangs under the floor */}
          <Block x={CAR.from} y={1.1} w={CAR.to - CAR.from - 0.75} d={1.95} r={0.1} z={0.3} h={0.3} bevel={0} paint="black" />
          <Block x={CAR.to - 0.9} y={1.86} w={0.98} d={0.42} r={0.1} z={0.5} h={0.22} bevel={0.05} paint="black" />
          <Shell id={id} />
          <Vents x={3.6} />
          <Vents x={8.4} />

          <OnFace face="left" at={[0, CAR.y1, CAR.z1]} data-paint="white">
            {WINDOWS.map((one) => paneOf(id, one.x, one.w))}
            <Words x={5.85} y={CAR.z1 - 1.69} width={2.3} size={0.42} weight={780} stretch={112} align="middle">
              {brand}
            </Words>
          </OnFace>
          {DOORS.map((_, i) => (
            <Doorway key={i} id={id} i={i} leaves={leaves} />
          ))}

          <g transform={FACE} data-paint="white">
            {/* one dark pane: the driver's window, with the destination behind the top of it */}
            <rect x={0.02} y={0} width={FACE_W - 0.04} height={1.36} rx={0.2} fill="#121417" stroke="var(--seam)" strokeWidth={0.04} />
            <path data-shade="" d={`M1.12 0.5H${FACE_W - 0.12}V1.24H0.7Z`} fill="#ffffff" opacity={0.06} />
            <path d={`M0.1 0.47H${FACE_W - 0.1}`} fill="none" stroke="#33363c" strokeWidth={0.025} />
            <g data-paint="glass" style={outline ? undefined : ({ "--print": "#ffc266" } as React.CSSProperties)}>
              <Words x={0.24} y={0.255} width={FACE_W - 0.48} size={0.31} weight={680} stretch={100} align="middle" finish="glow">
                {destination}
              </Words>
            </g>
            <path data-shade="" d={`M${FACE_W * 0.5} 1.3L${FACE_W * 0.34} 0.66`} stroke="#4b4f57" strokeWidth={0.035} strokeLinecap="round" />
            {/* the lower valance */}
            <rect data-shade="" x={0} y={2.36} width={FACE_W} height={0.12} fill="var(--seam)" opacity={0.5} />
          </g>
          <path ref={gloom} data-shade="" d={CAR_SHAPE} fill="#0c0d0f" />
          <g transform={FACE} data-paint="white">
            {HEADS.map((x) => (
              <rect key={x} x={x} y={1.47} width={0.5} height={0.21} rx={0.105} fill="#17191d" />
            ))}
            <g ref={whites}>
              <g ref={flare} data-shade="">
                {HEADS.map((x) => (
                  <circle key={x} cx={x + 0.25} cy={1.575} r={0.46} fill={`url(#${id}white)`} />
                ))}
              </g>
              {HEADS.map((x) => (
                <rect key={x} data-shade="" x={x + 0.06} y={1.52} width={0.38} height={0.11} rx={0.055} fill="#fffdf4" />
              ))}
            </g>
            <g ref={reds} data-shade="">
              {HEADS.map((x) => (
                <React.Fragment key={x}>
                  <circle cx={x + 0.25} cy={1.575} r={0.5} fill={`url(#${id}red)`} />
                  <rect x={x + 0.06} y={1.52} width={0.38} height={0.11} rx={0.055} fill="#ff5347" />
                </React.Fragment>
              ))}
            </g>
          </g>
        </g>
      </g>
      {/* still shapes to touch, so nothing slides out from under the pointer */}
      <g {...parts.press("car", again, FEEL.heavy)}>
        <path d={CAR_SHAPE} fill="transparent" />
        {DOORS.map((x, i) => (
          <OnFace key={x} face="left" at={[x, CAR.y1, DOOR.z1]} {...parts.hover(`door${i}`, FEEL.heavy)}>
            <rect width={DOOR.w} height={DOOR.z1 - DOOR.z0} fill="transparent" />
          </OnFace>
        ))}
      </g>
      <Buffer />

      {/* steps up from the street end */}
      {[0, 1, 2].map((i) => (
        <Block key={i} x={P - 1.2 + i * 0.4} y={4.7} w={0.4} d={2} r={0.02} h={0.2375 * (i + 1)} bevel={0.02} paint="grey" />
      ))}
      <Block {...DECK} r={0.06} bevel={0.04} paint="grey" seat />
      <OnFace face="top" at={[DECK.x, DECK.y, DECK.h]}>
        <g data-paint="white">
          <rect data-shade="" y={0.03} width={DECK.w} height={0.2} fill="var(--top)" />
        </g>
        <g data-paint="beige">
          <rect y={0.42} x={0} width={DECK.w} height={0.44} fill="var(--top)" />
          <path
            data-shade=""
            d={[0.54, 0.74].map((y) => `M0.1 ${y}H${DECK.w - 0.05}`).join("")}
            stroke="var(--right)"
            strokeWidth={0.09}
            strokeLinecap="round"
            strokeDasharray="0 0.2"
          />
        </g>
        {DOORS.map((x, i) => (
          <g key={x} ref={(el) => void (spills.current[i] = el)} data-shade="" style={{ pointerEvents: "none" }}>
            <path d={`M${x - DECK.x} 0H${x - DECK.x + DOOR.w}L${x - DECK.x + DOOR.w + 0.35} 1.7H${x - DECK.x - 0.35}Z`} fill={`url(#${id}spill)`} />
          </g>
        ))}
      </OnFace>
      <OnFace face="left" at={[DECK.x, DECK.y + DECK.d, DECK.h]} data-paint="grey">
        <Words x={0.6} y={0.48} width={DECK.w - 1.2} size={0.66} weight={740} stretch={112}>
          {station}
        </Words>
      </OnFace>

      {/* the sign hangs from a bar between two posts */}
      <Cylinder x={SIGN.x - 0.22} y={SIGN.y} radius={0.09} z={DECK.h} h={SIGN.z - DECK.h + 0.14} bevel={0.04} paint="charcoal" />
      <g ref={board}>
        <g data-paint="steel">
          <rect x={0.6} width={0.09} height={SIGN.rod + 0.05} fill="var(--left)" />
          <rect x={SIGN.w - 0.69} width={0.09} height={SIGN.rod + 0.05} fill="var(--left)" />
        </g>
        <g data-paint="black">
          <rect width={SIGN.w} height={SIGN.thick} fill="var(--top)" />
        </g>
        <g data-paint="black">
          <rect width={SIGN.thick} height={SIGN.h} fill="var(--right)" />
        </g>
        <g data-paint="black">
          <rect width={SIGN.w} height={SIGN.h} fill="var(--left)" />
          <path data-shade="" d={`M0 0.02H${SIGN.w - 0.02}V${SIGN.h}`} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.8} />
          <g transform="translate(0.12 0.06)" data-paint="glass">
            <rect data-shade="" y={0.05} width={pane} height={SIGN.h - 0.22} rx={0.06} fill="#0b0c0e" />
            <Words x={0.2} y={0.27} width={pane - 0.4} size={0.28} weight={560} tone={outline ? "ink" : "soft"} stretch={104}>
              {heading}
            </Words>
            <Words x={0.2} y={0.69} width={pane - 0.4} size={0.55} weight={700} stretch={102} finish="glow">
              {destination}
            </Words>
            <g clipPath={`url(#${id}row)`} style={outline ? undefined : ({ "--print": "#ffc266" } as React.CSSProperties)}>
              {[status, arrived].map((words, i) => (
                <g key={i} ref={(el) => void (lines.current[i] = el)}>
                  <Words x={0.2} y={1.2} width={pane - 0.4} size={0.32} weight={620} stretch={104}>
                    {words}
                  </Words>
                </g>
              ))}
            </g>
          </g>
        </g>
      </g>
      <Bar x={SIGN.x - 0.2} y={SIGN.y - 0.06} z={SIGN.z - 0.02} w={SIGN.w + 0.4} d={0.12} h={0.12} paint="charcoal" />
      <Cylinder x={SIGN.x + SIGN.w + 0.22} y={SIGN.y} radius={0.09} z={DECK.h} h={SIGN.z - DECK.h + 0.14} bevel={0.04} paint="charcoal" />
      <OnFace face="left" at={[SIGN.x, SIGN.y, SIGN.z]} {...parts.hover("sign", FEEL.loose)}>
        <rect y={-0.1} width={SIGN.w} height={SIGN.h + 0.4} fill="transparent" />
      </OnFace>

      <Cast x={BENCH.x + 0.1} y={BENCH.y + 0.12} w={BENCH.w - 0.1} d={BENCH.d} r={0.05} z={DECK.h} />
      {/* a bench with no back: you can sit either way */}
      {[BENCH.x + 0.3, BENCH.x + BENCH.w - 0.42].map((x) => (
        <Block key={x} x={x} y={BENCH.y + 0.06} w={0.12} d={BENCH.d - 0.12} r={0.02} z={BENCH.z} h={0.36} bevel={0.01} paint="charcoal" />
      ))}
      {(outline ? [0] : [0, 1, 2]).map((i) => (
        <Bar key={i} x={BENCH.x} y={BENCH.y + i * 0.215} z={BENCH.z + 0.36} w={BENCH.w} d={outline ? BENCH.d : 0.19} h={0.09} paint="cardboard" style={wood} />
      ))}

      <g {...parts.hover("lamp", FEEL.heavy)}>
        <Cylinder x={LAMP.x} y={LAMP.y} radius={0.2} z={DECK.h} h={0.12} bevel={0.04} paint="charcoal" />
        <Cylinder x={LAMP.x} y={LAMP.y} radius={0.07} z={DECK.h + 0.12} h={LAMP.z - DECK.h - 0.12} bevel={0} paint="charcoal" />
        <circle ref={globe} data-shade="" cx={lx} cy={ly} r={30} fill={`url(#${id}halo)`} style={{ pointerEvents: "none" }} />
        <Cylinder x={LAMP.x} y={LAMP.y} radius={0.16} z={LAMP.z - 0.06} h={0.1} bevel={0.02} paint="charcoal" />
        <circle cx={lx} cy={ly} r={9.5} fill={`url(#${id}globe)`} />
      </g>
    </Figure>
  );
}
