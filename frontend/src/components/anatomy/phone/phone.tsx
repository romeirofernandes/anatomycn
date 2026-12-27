"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  mix,
  type Paint,
  Shadow,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { asksForStillness } from "@/components/anatomy/react/live";
import { insetPlan, iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type PhoneProps = FigureBaseProps & {
  /** the app the notifications come from; its first letter goes on the icon */
  app?: string;
  /** up to three, as they stand on the screen: the newest first */
  notifications?: { label: string; value: string }[];
  /** the clock on the lock screen */
  time?: string;
  date?: string;
};

const NOTIFICATIONS = [
  { label: "New order", value: "$48.00 from Maya" },
  { label: "New review", value: "5 stars from Sam" },
  { label: "Paid out", value: "$1,240 on Friday" },
];

/*
  A 6.3 inch flagship of the iPhone Pro kind, 150 x 72 x 8.25 mm, on a bent
  aluminium desk stand of the Lamicall kind: a 5 mm base, a neck, a cradle with
  a folded lip. One unit is 10 mm.
*/
const W = 7.2;
const H = 15;
const R = 1.16;
const THICK = 0.825;
/* the frame, then the black border, then the picture */
const RIM = 0.1;
const EDGE = 0.24;
const SCREEN = { w: W - EDGE * 2, h: H - EDGE * 2, r: R - EDGE };

/* the phone leans 30 degrees back; its lower front edge is where it turns */
const LEAN = Math.PI / 3;
const FOOT: Point3 = [0, 0, 1.75];
const TIP = 0.075;

const BASE = { x: 0.1, y: -7.7, w: 7, d: 8.7, r: 1.5, h: 0.5 };

const cornerOf = (tilt: number): Point3 => [FOOT[0], FOOT[1] - H * Math.cos(tilt), FOOT[2] + H * Math.sin(tilt)];
const VIEW = viewOf(
  [
    ...cornersOf(BASE.x, BASE.y, 0, BASE.w, BASE.d, BASE.h),
    ...[LEAN, LEAN + TIP].flatMap((tilt): Point3[] => {
      const [x, y, z] = cornerOf(tilt);
      return [[x, y, z], [x + W, y, z], [x + W, y - THICK, z - THICK / 2]];
    }),
  ],
  24,
);

/* ————— drawing on the tipped phone: x runs along +x, y down the glass ————— */

const matrixOf = ([x, y, z]: Point3, tilt: number) => {
  const [ox, oy] = iso([x, y, z], VIEW);
  const [ux, uy] = iso([x + 1, y, z], VIEW);
  const [vx, vy] = iso([x, y + Math.cos(tilt), z - Math.sin(tilt)], VIEW);
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map((value) => value.toFixed(4)).join(" ")})`;
};

/** where one unit straight out of the glass lands, in the glass's own axes */
const OUT = ((): Flat => {
  const [across, up] = [Math.sqrt(0.375), 0.5];
  const facing = across * Math.sin(LEAN) + up * Math.cos(LEAN);
  return [-across / facing, -(across * Math.cos(LEAN) - up * Math.sin(LEAN)) / facing];
})();
const at = (u: number, v: number, n: number): Flat => [u + OUT[0] * n, v + OUT[1] * n];
const line = (points: Flat[], closed = true) => `M${points.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}${closed ? "Z" : ""}`;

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

type Plate = { x: number; y: number; w: number; d: number; r: number };
const BODY: Plate = { x: 0, y: 0, w: W, d: H, r: R };
const ringAt = (plan: Plate, inset: number, n: number) => ringOf(insetPlan(plan, inset), 14).map(([u, v]) => at(u, v, n));
const between = (plan: Plate, [i0, n0]: Flat, [i1, n1]: Flat) => line(hullOf([...ringAt(plan, i0, n0), ...ringAt(plan, i1, n1)]));

/* the whole phone's outline, for the line drawing */
const SOLID = between(BODY, [0, -THICK], [0, 0]);
/* the frame is milled round, so it is drawn back to front in thin rolls */
const PHONE = {
  back: between(BODY, [0.1, -THICK], [0, -0.7]),
  wall: between(BODY, [0, -0.72], [0, -0.13]),
  rolls: [
    { d: between(BODY, [0, -0.13], [0.01, -0.09]), lift: 0.3 },
    { d: between(BODY, [0, -0.13], [0.03, -0.045]), lift: 0.62 },
    { d: between(BODY, [0, -0.13], [0.05, 0]), lift: 0.95 },
  ],
};
/* the camera housing, just proud of the back */
const BUMP: Plate = { x: 2.6, y: 0.34, w: 4.5, d: 3.9, r: 0.95 };
const HOUSING = between(BUMP, [0.06, -THICK - 0.46], [0, -THICK]);

/* walls change tone along the line square to the way they were pushed */
const tonesOf = ({ x, y, w, d, r }: Plate) => {
  const size = Math.hypot(...OUT);
  const g: Flat = [-OUT[1] / size, OUT[0] / size];
  const s = Math.sign(g[1]);
  const on = (u: number, v: number) => (u * g[0] + v * g[1]) * s;
  const [a, b, c, e] = [on(x, y), on(x + w - r, y), on(x + w, y + r), on(x + w, y + d)];
  return { x1: a * g[0] * s, y1: a * g[1] * s, x2: e * g[0] * s, y2: e * g[1] * s, b: (b - a) / (e - a), c: (c - a) / (e - a) };
};
const PHONE_TONES = tonesOf(BODY);

const blend = (a: string, share: number, b: string) => `color-mix(in oklab, var(--${a}) ${share}%, var(--${b}))`;

/** a rounded rectangle on the phone's right side, `out` proud of it */
const onSide = (from: number, to: number, half: number, out: number) =>
  ringOf({ x: from, y: -THICK / 2 - half, w: to - from, d: half * 2, r: half }, 6).map(([v, n]) => at(W + out, v, n));

const POWER = { from: 3.7, to: 5.7, half: 0.15 };
const powerAt = (out: number) => line(hullOf([...onSide(POWER.from, POWER.to, POWER.half, 0), ...onSide(POWER.from, POWER.to, POWER.half, out)]));

/* ————— the stand ————— */

/** a point in the leaning frame, on the page */
const lean = (u: number, v: number, n: number): Flat => {
  const [x, y, z] = cornerOf(LEAN);
  return iso([x + u, y + v * Math.cos(LEAN) + n * Math.sin(LEAN), z - v * Math.sin(LEAN) + n * Math.cos(LEAN)], VIEW);
};

/* the neck: one bent strip, from the back of the base up into the cradle */
const NECK = { x: 1.5, w: 4.4, thick: 0.55 };
const SPINE: [Plane, Plane, Plane, Plane] = [[-6.75, 0.5], [-6.75, 3.9], [-6.2, 4.8], [-3.7, 5.95]];
const neck = (() => {
  const steps = 26;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const s = 1 - t;
    const [a, b, c, d] = SPINE;
    const p = [0, 1].map((k) => s ** 3 * a[k]! + 3 * s * s * t * b[k]! + 3 * s * t * t * c[k]! + t ** 3 * d[k]!) as Plane;
    const q = [0, 1].map((k) => 3 * s * s * (b[k]! - a[k]!) + 6 * s * t * (c[k]! - b[k]!) + 3 * t * t * (d[k]! - c[k]!));
    const size = Math.hypot(q[0]!, q[1]!);
    return { p, normal: [q[1]! / size, -q[0]! / size] as Plane };
  });
  const side = (sign: number) => points.map(({ p, normal }): Plane => [p[0] + (normal[0] * NECK.thick * sign) / 2, p[1] + (normal[1] * NECK.thick * sign) / 2]);
  const [front, behind] = [side(1), side(-1)];
  const strips = [
    { edge: behind, sign: -1 },
    { edge: front, sign: 1 },
  ].flatMap(({ edge, sign }) =>
    points.slice(0, -1).flatMap(({ normal }, i) => {
      const [ny, nz] = [normal[0] * sign, normal[1] * sign];
      if (ny * 0.612 + nz * 0.5 <= 0) return [];
      const [[y0, z0], [y1, z1]] = [edge[i]!, edge[i + 1]!];
      const [x0, x1] = [NECK.x, NECK.x + NECK.w];
      return [{ up: Math.max(0, nz) ** 2, d: pathOf([iso([x0, y0, z0], VIEW), iso([x1, y0, z0], VIEW), iso([x1, y1, z1], VIEW), iso([x0, y1, z1], VIEW)], true) }];
    }),
  );
  // in lines the bend is one sheet: its near edge, its far edge, and nothing across
  const far = (edge: Plane[]) => edge.map(([y, z]) => iso([NECK.x, y, z], VIEW));
  const near = (edge: Plane[]) => edge.map(([y, z]) => iso([NECK.x + NECK.w, y, z], VIEW));
  const sheets = [behind, front].map((edge) => pathOf([...far(edge), ...near(edge).reverse()], true));
  const end = (edge: Plane[]) => edge.map(([y, z]) => iso([NECK.x + NECK.w, y, z], VIEW));
  const foot = pathOf([iso([NECK.x, front[0]![0], BASE.h], VIEW), iso([NECK.x + NECK.w, front[0]![0], BASE.h], VIEW), iso([NECK.x + NECK.w, behind[0]![0], BASE.h], VIEW)]);
  return { foot, strips, sheets, end: pathOf([...end(front), ...end(behind).reverse()], true), rim: pathOf(end(front)), rear: pathOf(end(behind)) };
})();

const CRADLE = { x: 1.05, w: 5.1, top: 6.6, thick: 0.34 };
const cradle = (() => {
  const n = -THICK - 0.02;
  const plan = { x: CRADLE.x, y: CRADLE.top, w: CRADLE.w, d: H + 0.44 - CRADLE.top, r: 0.5 };
  const face = (depth: number) => ringOf(plan, 8).map(([u, v]) => lean(u, v, depth));
  return { walls: pathOf(hullOf([...face(n), ...face(n - CRADLE.thick)]), true), face: pathOf(face(n), true) };
})();

/* a folded lip holds the phone by its lower edge, clear of the picture, with rubber between them */
const LIP = (() => {
  const floor = H + 0.44;
  const slab = (top: number, r: number, inset: number, back: number, front: number) => {
    const plan = { x: CRADLE.x + inset, y: top, w: CRADLE.w - inset * 2, d: floor - inset - top, r };
    const face = (depth: number) => ringOf(plan, 8).map(([u, v]) => lean(u, v, depth));
    return { walls: pathOf(hullOf([...face(back), ...face(front)]), true), face: pathOf(face(front), true) };
  };
  const [top, r, out] = [H - 0.17, 0.2, 0.34];
  const right = CRADLE.x + CRADLE.w;
  return {
    shelf: slab(H + 0.06, 0.1, 0, -THICK - 0.36, 0.07),
    pad: slab(H - 0.13, 0.17, 0.03, 0, 0.08),
    front: slab(top, r, 0, 0.08, out),
    // in lines it sits a little lower, clear of the edge of the picture
    low: slab(H - 0.08, r, 0, -0.1, out),
    ledge: slab(H + 0.2, 0.1, 0, -THICK - 0.36, 0.07),
    rim: pathOf([lean(CRADLE.x + r, top, out), lean(right - r, top, out)]),
  };
})();

/* ————— the lock screen, on its own grid ————— */

const PAD = 0.3;
const CARD = { w: SCREEN.w - PAD * 2, h: 2.56, r: 0.62, pad: 0.42, icon: 0.98 };
const PITCH = CARD.h + 0.2;
const STACK = 5.84;
const INNER = CARD.w - CARD.pad * 2;

/* ————— what happens ————— */

const SLEEP = 0.24;
const DARK = SLEEP + 0.34;
const ARRIVE = [1.35, 2.95, 4.2];
const SLIDE = 0.55;

export function Phone({
  app = "Acme",
  notifications = NOTIFICATIONS,
  time = "9:41",
  date = "Tuesday, June 9",
  accent = "#f0642f",
  playing = true,
  outline = false,
  ...rest
}: PhoneProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const clock = React.useRef(0);
  const slept = React.useRef(false);
  const body = React.useRef<SVGGElement>(null);
  const lit = React.useRef<SVGGElement>(null);
  const dial = React.useRef<SVGGElement>(null);
  const glare = React.useRef<SVGGElement>(null);
  const power = React.useRef<SVGGElement>(null);
  const cards = React.useRef<(SVGGElement | null)[]>([]);
  const lifts = React.useRef<(SVGGElement | null)[]>([]);
  const shades = React.useRef<(SVGRectElement | null)[]>([]);
  const id = React.useId();
  const parts = useParts();

  const rows = notifications.slice(0, 3);
  // the list reads newest first, so the last one lands first
  const arrives = rows.map((_, i) => ARRIVE[rows.length - 1 - i]!);
  const finished = (arrives[0] ?? ARRIVE[0]!) + 0.8;

  const jump = useTimeline({
    frame,
    duration: finished + 3.3,
    still: finished + 0.5,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const early = now < DARK;
      const awake = (1 - during(now, SLEEP, DARK - SLEEP, ease.out) + during(now, ARRIVE[0]!, 0.4, ease.out)) * (1 - parts.at("sleep"));

      // a short buzz as each one lands: it shivers sideways and dies away
      const buzz = arrives.reduce((sum, start) => {
        const since = now - start - 0.16;
        return since > 0 && since < 0.7 ? sum + Math.sin(since * 92) * Math.exp(-since * 8) : sum;
      }, 0);
      const tilt = LEAN + parts.at("phone") * TIP + buzz * 0.0016;
      const [x, y, z] = cornerOf(tilt);
      body.current?.setAttribute("transform", matrixOf([x + buzz * 0.05, y, z], tilt));

      if (lit.current) lit.current.style.opacity = String(awake);
      // asleep, the clock stays on, dimmed
      if (dial.current) dial.current.style.opacity = String(mix(0.42, 1, awake));
      if (glare.current) glare.current.style.opacity = String(mix(0.45, 1, awake));
      glare.current?.setAttribute("transform", `translate(${parts.at("phone") * -0.7} 0)`);

      rows.forEach((_, i) => {
        const start = arrives[i]!;
        const down = arrives.slice(0, i).reduce((sum, next) => sum + (early ? 1 : during(now, next, 0.44, ease.out)), 0);
        const away = early ? 0 : 1 - during(now, start + (i === rows.length - 1 ? 0 : 0.2), SLIDE, ease.out);
        // one that has not come yet is not there to be touched
        const card = cards.current[i];
        if (card) {
          card.setAttribute("transform", `translate(${away * (SCREEN.w + 0.2)} ${STACK + down * PITCH})`);
          card.style.opacity = away < 1 ? "1" : "0";
          card.style.pointerEvents = away < 1 ? "" : "none";
        }
        const lift = parts.at(`card${i}`);
        lifts.current[i]?.setAttribute("transform", `translate(${OUT[0] * lift * 0.26} ${OUT[1] * lift * 0.26 - lift * 0.1})`);
        const shade = shades.current[i];
        if (shade) shade.style.opacity = String(Math.max(0, lift) * 0.6);
      });

      const own = during(now, 0.1, 0.1, ease.out) - during(now, 0.34, 0.2, ease.out);
      const press = Math.max(parts.at("power"), own);
      power.current?.setAttribute("transform", `translate(${-0.07 * press} 0)`);
    },
  });

  // moving, one press sends it to sleep and the notifications come again; held still, it only sleeps and wakes
  const toggle = () => {
    if (playing && !asksForStillness()) {
      const now = clock.current;
      jump(now >= finished - 0.2 || now < SLEEP ? SLEEP : now < ARRIVE[0]! ? ARRIVE[0]! : DARK);
      return;
    }
    slept.current = !slept.current;
    parts.to("sleep", slept.current ? 1 : 0, FEEL.solid);
  };
  React.useEffect(() => {
    if (!playing) return;
    slept.current = false;
    parts.to("sleep", 0);
  }, [playing, parts]);

  // one ink in lines, whatever the glass behind it
  const ink = (print: string) => (outline ? undefined : ({ "--print": print } as React.CSSProperties));
  const spoken = rows.map((row) => [row.label, row.value].filter(Boolean).join(", ")).join("; ");
  const initial = Array.from(app.trim())[0]?.toUpperCase() ?? "";
  const tones = (name: string, lift: number, shadeBy = 0) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={PHONE_TONES.x1} y1={PHONE_TONES.y1} x2={PHONE_TONES.x2} y2={PHONE_TONES.y2}>
      {[
        [0, "var(--top)"],
        [PHONE_TONES.b, "var(--top)"],
        [(PHONE_TONES.b + PHONE_TONES.c) / 2, "var(--rim)"],
        [PHONE_TONES.c, "var(--left)"],
        [0.5, blend("left", 45, "right")],
        [1, "var(--right)"],
      ].map(([offset, tone], i) => (
        <stop
          key={i}
          offset={offset}
          style={{ stopColor: shadeBy ? `color-mix(in oklab, var(--seam) ${shadeBy}%, ${tone})` : `color-mix(in oklab, var(--rim) ${lift * 100}%, ${tone})` }}
        />
      ))}
    </linearGradient>
  );

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A phone on a desk stand. The lock screen reads ${[time, date].filter(Boolean).join(", ")}${rows.length ? `, with notifications from ${app || "an app"}: ${spoken}` : ""}`}
    >
      <defs>
        <clipPath id={`${id}screen`}>
          <rect width={SCREEN.w} height={SCREEN.h} rx={SCREEN.r} />
        </clipPath>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#1b222c" />
          <stop offset="0.5" stopColor="#33404f" />
          <stop offset="1" stopColor="#3d4a59" />
        </linearGradient>
        <linearGradient id={`${id}far`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#36434f" />
          <stop offset="1" stopColor="#1c242d" />
        </linearGradient>
        <linearGradient id={`${id}near`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#232c36" />
          <stop offset="1" stopColor="#0e1217" />
        </linearGradient>
      </defs>

      <Shadow x={BASE.x} y={BASE.y} w={BASE.w} d={BASE.d} r={BASE.r} />
      <Block x={BASE.x + 0.25} y={BASE.y + 0.25} w={BASE.w - 0.5} d={BASE.d - 0.5} r={BASE.r - 0.25} z={0} h={0.14} bevel={0} paint="rubber" />
      <Block x={BASE.x} y={BASE.y} w={BASE.w} d={BASE.d} r={BASE.r} z={0.12} h={BASE.h - 0.12} bevel={0.09} paint="steel" />
      <g opacity={0.65}>
        <Cast x={1.1} y={-5.4} w={5} d={5.4} r={0.9} z={BASE.h} />
      </g>

      <g data-paint={"steel" satisfies Paint}>
        {outline ? neck.sheets.map((d) => <path key={d} d={d} />) : neck.strips.map(({ d, up }, i) => {
          const tone = blend("top", Math.round(up * 100), "left");
          return <path key={i} d={d} fill={tone} stroke={tone} strokeWidth={0.6} />;
        })}
        <path className="figure-seat" d={neck.foot} />
        <path d={neck.end} fill="var(--right)" />
        <path className="figure-rim" d={neck.rim} />
        <path className="figure-rim" d={neck.rear} style={{ opacity: 0.45 }} />
        <path data-shade="" d={cradle.walls} fill="var(--right)" />
        <path data-shade="" d={cradle.face} fill="var(--left)" />
      </g>

      <g {...parts.hover("phone", FEEL.loose)}>
        {/* the place it leans, so tipping never takes it out from under the pointer */}
        <path d={between(BODY, [0, -THICK], [0, 0])} transform={matrixOf(cornerOf(LEAN), LEAN)} fill="transparent" />
        {/* the phone keeps the weight of line its stand has; what is on the screen is finer */}
        <g ref={body} style={outline ? ({ "--line-width": 1.15 } as React.CSSProperties) : undefined}>
          <g data-paint={"grey" satisfies Paint}>
            {tones("k", 0, 45)}
            {tones("h", 0, 22)}
            <path d={HOUSING} fill={`url(#${id}h)`} />
            {tones("w", 0)}
            {outline ? <path d={SOLID} /> : null}
            <path d={PHONE.back} fill={`url(#${id}k)`} data-shade="" />
            <path d={PHONE.wall} fill={`url(#${id}w)`} data-shade="" />
            {PHONE.rolls.map(({ d, lift }, i) => (
              <React.Fragment key={i}>
                {tones(`r${i}`, lift * 0.75)}
                <path d={d} fill={`url(#${id}r${i})`} data-shade="" />
              </React.Fragment>
            ))}
            {/* antenna breaks */}
            {[1.72, H - 1.72].map((v) => (
              <path key={v} data-shade="" d={line([at(W, v, -0.72), at(W, v, -0.1)], false)} stroke="var(--seam)" strokeWidth={0.07} opacity={0.6} />
            ))}
            <path data-shade="" d={line([at(1.72, 0, -0.72), at(1.72, 0, -0.1)], false)} stroke="var(--seam)" strokeWidth={0.07} opacity={0.6} />
            {/* the camera control, flush with the frame */}
            <path d={line(onSide(9.3, 11.2, 0.14, 0))} fill="var(--right)" stroke="var(--seam)" strokeWidth={0.035} />
            <path data-shade="" d={line(onSide(POWER.from - 0.05, POWER.to + 0.05, POWER.half + 0.04, 0))} fill="var(--seam)" />
            <g ref={power}>
              <path d={powerAt(0.1)} fill="var(--right)" />
              <path data-shade="" d={line(onSide(POWER.from, POWER.to, POWER.half, 0.1))} fill={blend("left", 70, "top")} stroke="var(--rim)" strokeWidth={0.02} />
            </g>
          </g>

          <g data-paint="glass">
            <rect x={RIM} y={RIM} width={W - RIM * 2} height={H - RIM * 2} rx={R - RIM} fill="var(--seam)" data-shade="" />
            {outline ? (
              <>
                <rect width={W} height={H} rx={R} />
                <rect x={EDGE} y={EDGE} width={SCREEN.w} height={SCREEN.h} rx={SCREEN.r} />
              </>
            ) : null}
          </g>

          <g transform={`translate(${EDGE} ${EDGE})`} clipPath={`url(#${id}screen)`} data-paint={outline ? "paper" : undefined} style={outline ? ({ "--line-width": 0.8 } as React.CSSProperties) : ink("#ffffff")}>
            <g ref={lit}>
              <rect width={SCREEN.w} height={SCREEN.h} fill={`url(#${id}sky)`} data-shade="" />
              <path d={`M0 7.4C2.2 5.2 4.2 5.6 ${SCREEN.w} 8.2V${SCREEN.h}H0Z`} fill={`url(#${id}far)`} data-shade="" />
              <path d={`M0 11.8C2 11.4 4.4 9.2 ${SCREEN.w} 9.4V${SCREEN.h}H0Z`} fill={`url(#${id}near)`} data-shade="" />
              <Words x={PAD + 0.14} y={5.04} width={CARD.w - 0.28} size={0.72} weight={680} stretch={102}>
                {app}
              </Words>
              {/* the oldest first, so a new one always passes over it */}
              {rows
                .map((row, i) => (
                  <g
                    key={i}
                    ref={(el) => {
                      cards.current[i] = el;
                    }}
                    {...parts.hover(`card${i}`, FEEL.solid)}
                  >
                    <rect x={PAD} width={CARD.w} height={CARD.h} rx={CARD.r} fill="transparent" />
                    <rect
                      ref={(el) => {
                        shades.current[i] = el;
                      }}
                      x={PAD + 0.1}
                      y={0.16}
                      width={CARD.w - 0.1}
                      height={CARD.h}
                      rx={CARD.r}
                      fill="#000000"
                      data-shade=""
                      style={{ filter: "blur(0.16px)" }}
                    />
                    <g
                      ref={(el) => {
                        lifts.current[i] = el;
                      }}
                      style={ink("#15181d")}
                    >
                      <g transform={`translate(${PAD} 0)`}>
                        <rect width={CARD.w} height={CARD.h} rx={CARD.r} fill="#eceef1" />
                        <g transform={`translate(${CARD.pad} 0.38)`} data-paint="accent">
                          <rect width={CARD.icon} height={CARD.icon} rx={0.25} fill="var(--left)" />
                          <Words y={CARD.icon / 2} width={CARD.icon} size={0.7} weight={760} stretch={106} align="middle">
                            {initial}
                          </Words>
                        </g>
                        <Words x={CARD.pad + CARD.icon + 0.28} y={0.38 + CARD.icon / 2} width={INNER - CARD.icon - 0.28} size={0.75} weight={720} stretch={100}>
                          {row.label}
                        </Words>
                        <Words x={CARD.pad} y={1.89} width={INNER} size={0.64} weight={560} stretch={100}>
                          {row.value}
                        </Words>
                      </g>
                    </g>
                  </g>
                ))
                .reverse()}
              <rect x={SCREEN.w / 2 - 1.15} y={SCREEN.h - 0.26} width={2.3} height={0.1} rx={0.05} fill="#ffffff" opacity={0.85} data-shade="" />
              {outline ? <path d={`M${SCREEN.w / 2 - 1.1} ${SCREEN.h - 0.24}h2.2`} fill="none" /> : null}
              {/* signal and battery */}
              {outline ? (
                <g transform={`translate(${SCREEN.w - 1.72} 0.72)`}>
                  <path d="M0 0.17V0.05M0.2 0.17V-0.05M0.4 0.17V-0.17" fill="none" />
                  <rect x={0.68} y={-0.17} width={0.6} height={0.34} rx={0.11} />
                </g>
              ) : null}
              <g data-shade="" transform={`translate(${SCREEN.w - 1.72} 0.72)`} fill="#ffffff">
                {[0.12, 0.2, 0.28, 0.36].map((h, i) => (
                  <rect key={h} x={i * 0.13} y={0.18 - h} width={0.09} height={h} rx={0.03} />
                ))}
                <rect x={0.68} y={-0.17} width={0.6} height={0.34} rx={0.11} fill="none" stroke="#ffffff" strokeWidth={0.04} opacity={0.6} />
                <rect x={0.73} y={-0.12} width={0.4} height={0.24} rx={0.07} />
                <rect x={1.31} y={-0.06} width={0.05} height={0.12} rx={0.02} opacity={0.6} />
              </g>
            </g>
            <g ref={dial}>
              <Words x={0.5} y={1.66} width={SCREEN.w - 1} size={0.56} weight={600} stretch={100} align="middle">
                {date}
              </Words>
              <Words x={0.7} y={3.28} width={SCREEN.w - 1.4} size={2.15} exact weight={620} stretch={100} align="middle">
                {time}
              </Words>
            </g>
            <rect x={SCREEN.w / 2 - 1.02} y={0.42} width={2.04} height={0.6} rx={0.3} fill="#000000" />
            <circle cx={SCREEN.w / 2 + 0.7} cy={0.72} r={0.13} fill="#11161f" />
            <circle cx={SCREEN.w / 2 + 0.68} cy={0.7} r={0.05} fill="#2c3b55" data-shade="" />
            <Glare w={SCREEN.w} h={SCREEN.h} from={1.2} ref={glare} />
          </g>

          <path
            d={line(onSide(POWER.from - 0.3, POWER.to + 0.3, 0.42, 0.1))}
            fill="transparent"
            stroke="transparent"
            strokeWidth={0.4}
            {...parts.press("power")}
            onClick={toggle}
          />
        </g>
      </g>

      <g style={{ pointerEvents: "none" }}>
        <g data-paint="steel">
          <path d={(outline ? LIP.ledge : LIP.shelf).walls} fill="var(--right)" />
        </g>
        <g data-paint="rubber">
          <path d={LIP.pad.walls} fill="var(--left)" data-shade="" />
        </g>
        <g data-paint="steel">
          <path d={(outline ? LIP.low : LIP.front).walls} fill="var(--right)" />
          <path d={LIP.front.face} fill="var(--left)" data-shade="" />
          <path className="figure-rim" d={LIP.rim} />
        </g>
      </g>
    </Figure>
  );
}
