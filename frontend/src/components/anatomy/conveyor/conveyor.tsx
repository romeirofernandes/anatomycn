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
  Lamp,
  OnFace,
  place,
  Screw,
  useParts,
  useTimeline,
  useView,
  Upright,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, ringOf, segment, type Point3, type Projection } from "@/components/anatomy/iso-kit";

export type ConveyorProps = FigureBaseProps & {
  /** Up to four steps, in reading order. */
  steps?: string[];
};

const STEPS = ["Connect", "Build", "Ship"];

/* a bench-height packing conveyor with a 370 mm belt, carrying 330 x 300 x 185 mm
   cartons, on 45 x 90 aluminium extrusion. One unit is 80 mm */
const BOX = { x: 0.45, y: 0.4, w: 4.1, d: 3.8, h: 2.3 };
const PITCH = 4.6;
const BELT = 3.2;
const ROLLER = 0.6;
const DEPTH = 4.6;
const RAIL = { d: 0.56, z: 1.85, h: 1.1 };
const TOP = BELT + BOX.h;

/* the stamp prints the near flap, clear of the tape */
const PRINT = { x: 0.3, y: 2.87, w: BOX.w - 0.6 };
const TAPE = 0.62;
const PAD_Y = BOX.y + PRINT.y;
const LIFT = 1.5;
const ARM = TOP + LIFT + 1.05;
const RODS = [-1.15, 1.15];

const HOLD = 3;
const CYCLE = 1.35;
const HANDS = 0.4;
const RUN = 0.7;
const HIT = HANDS + RUN + 0.18;

/* a belt under a motor: up to speed, steady, down again */
const RAMP = 0.32;
const drive = (t: number) => {
  const top = 1 / (1 - RAMP);
  if (t < RAMP) return (top * t * t) / (2 * RAMP);
  if (t > 1 - RAMP) return 1 - (top * (1 - t) ** 2) / (2 * RAMP);
  return top * (t - RAMP / 2);
};

/* set down by hand, so it lands without a drop */
const set = (t: number) => 1 - (1 - t * t) ** 2;

/* the ribs moulded into the belt, over the flat and round the end roller */
const RIB = PITCH / 10;
const ribs = (travel: number, length: number, view: Projection) => {
  const first = RIB - ((travel * PITCH) % RIB);
  let d = "";
  for (let s = first; s < length + ROLLER * 1.7; s += RIB) {
    const turn = Math.max(0, s - length) / ROLLER;
    const x = turn ? length + ROLLER * Math.sin(turn) : s;
    const z = BELT - ROLLER * (1 - Math.cos(turn));
    d += segment([x, 0.05, z], [x, DEPTH - 0.05, z], view);
  }
  return d;
};

/** A T-slot down an extrusion, inside <OnFace>: a dark groove between two lips. */
function Slot({ x = 0, y = 0, w, h }: { x?: number; y?: number; w: number; h: number }) {
  const flat = w > h;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="var(--seam)" />
      <rect x={x} y={y} width={flat ? w : w * 0.4} height={flat ? h * 0.4 : h} fill="#000" opacity={0.45} />
      <path d={flat ? `M${x} ${y + h}h${w}` : `M${x + w} ${y}v${h}`} stroke="var(--rim)" strokeWidth={0.035} opacity={0.9} />
    </g>
  );
}

/** A length of 45 mm extrusion on a levelling foot. */
function Leg({ x, y, to }: { x: number; y: number; to: number }) {
  return (
    <>
      <Cylinder x={x + 0.28} y={y + 0.28} radius={0.4} h={0.16} bevel={0.05} paint="rubber" />
      <Cylinder x={x + 0.28} y={y + 0.28} radius={0.12} z={0.16} h={0.3} bevel={0} paint="steel" />
      <Block x={x} y={y} w={0.56} d={0.56} r={0.05} z={0.42} h={0.14} bevel={0} paint="black" />
      <Block x={x} y={y} w={0.56} d={0.56} r={0.05} z={0.56} h={to - 0.56} bevel={0.03} paint="steel" />
      <OnFace face="left" at={[x, y + 0.56, to]} data-paint="steel">
        <Slot x={0.235} w={0.09} h={to - 0.56} />
      </OnFace>
      <OnFace face="right" at={[x + 0.56, y + 0.56, to]} data-paint="steel">
        <Slot x={0.235} w={0.09} h={to - 0.56} />
      </OnFace>
    </>
  );
}

function Ground({ plans }: { plans: { x: number; y: number; w: number; d: number; r: number; close?: boolean }[] }) {
  const view = useView();
  return plans.map(({ close, ...plan }, i) => (
    <path
      key={i}
      className="figure-shadow"
      data-close={close ? "" : undefined}
      d={extrude(ringOf(plan), 0, 0, view).top}
      transform={close ? "translate(-1 2)" : "translate(-4 10)"}
    />
  ));
}

function Carton({ step, of, name, ink, cast }: { step: number; of: number; name: string; ink: React.Ref<SVGGElement>; cast: React.Ref<SVGGElement> }) {
  const { x, y, w, d, h } = BOX;
  const middle = d / 2;
  return (
    <>
      <Block x={x} y={y} w={w} d={d} r={0.09} z={BELT} h={h} bevel={0.07} paint="cardboard" seat />
      <OnFace face="top" at={[x, y, TOP]} data-paint="cardboard">
        <path d={`M0.06 ${middle}H${w - 0.06}`} stroke="var(--seam)" strokeWidth={0.05} />
        <rect x={0.02} y={middle - TAPE / 2} width={w - 0.05} height={TAPE} fill="var(--rim)" opacity={0.72} />
        <path d={`M0.02 ${middle + TAPE / 2}H${w - 0.03}`} stroke="var(--seam)" strokeWidth={0.025} opacity={0.45} />
        <path d={`M0.06 ${middle}H${w - 0.06}`} stroke="var(--seam)" strokeWidth={0.04} opacity={0.28} />
        {/* the pad's shadow, gathering as it comes down */}
        <g ref={cast} style={{ opacity: 0 }}>
          <rect className="figure-cast" x={0.35} y={PRINT.y - 0.68} width={w - 0.7} height={1.4} rx={0.1} />
        </g>
        <g ref={ink}>
          <Words x={PRINT.x} y={PRINT.y} width={PRINT.w} size={1} weight={800} stretch={100} align="middle">
            {name}
          </Words>
        </g>
      </OnFace>
      {/* the end: the tape folds down over the flaps */}
      <OnFace face="right" at={[x + w, y + d, TOP]} data-paint="cardboard">
        <path d={`M0.08 0.17H${d - 0.08}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.5} />
        <rect x={middle - TAPE / 2} y={0.03} width={TAPE} height={0.8} fill="color-mix(in oklab, var(--right) 45%, var(--rim))" />
        <path d={`M${middle - TAPE / 2} 0.83h${TAPE}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.5} />
      </OnFace>
      <OnFace face="left" at={[x, y + d, TOP]} data-paint="cardboard">
        <path d={`M0.08 0.17H${w - 0.08}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.38} />
        {/* the packing label: which parcel of how many */}
        <g data-paint="paper">
          <rect x={0.38} y={0.55} width={1.7} height={1.3} rx={0.05} fill="var(--left)" />
          <Words x={0.53} y={0.92} width={1.4} size={0.58} weight={720} stretch={104}>
            {`${step}/${of}`}
          </Words>
          {[0, 0.13, 0.2, 0.36, 0.43, 0.56, 0.7, 0.77, 0.92, 1.05, 1.12, 1.3].map((at, i) => (
            <rect key={at} x={0.53 + at} y={1.28} width={i % 3 ? 0.04 : 0.08} height={0.36} fill="var(--print)" />
          ))}
        </g>
        {/* this way up */}
        <g fill="var(--print)" opacity={0.85}>
          {[3, 3.38].map((at) => (
            <path key={at} d={`M${at} 1.02l0.15 -0.24l0.15 0.24h-0.1v0.56h-0.1v-0.56Z`} />
          ))}
          <rect x={2.97} y={1.68} width={0.74} height={0.07} />
        </g>
      </OnFace>
    </>
  );
}

function layout(slots: number) {
  const length = BOX.x * 2 + slots * PITCH + BOX.w;
  const head = BOX.x + (slots - 1) * PITCH + BOX.w / 2;
  const view = viewOf(
    [
      ...cornersOf(-ROLLER, 0, BELT, length + ROLLER, DEPTH, 0),
      ...cornersOf(0.4, -0.56, 0, length - 1.2, DEPTH + 1.2, 1),
      ...cornersOf(BOX.x, BOX.y, TOP, PITCH, BOX.d, 0.2),
      ...cornersOf(head - 0.6, PAD_Y - 0.6, TOP, 1.2, 1.2, ARM - TOP + 2.75),
      ...cornersOf(head - 0.4, -1.2, TOP, 0.8, 0.8, ARM - TOP + 0.8),
    ],
    26,
  );
  const hit = extrude(ringOf({ ...BOX, r: 0.09 }), BELT, BOX.h, view).fill;
  return { length, head, view, hit };
}

export function Conveyor({ steps = STEPS, accent = "#1f8f5f", playing = true, ...rest }: ConveyorProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const belt = React.useRef<SVGPathElement>(null);
  const boxes = React.useRef<(SVGGElement | null)[]>([]);
  const bodies = React.useRef<(SVGGElement | null)[]>([]);
  const inks = React.useRef<(SVGGElement | null)[]>([]);
  const casts = React.useRef<(SVGGElement | null)[]>([]);
  const head = React.useRef<SVGGElement>(null);
  const tails = React.useRef<SVGGElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const start = React.useRef<SVGGElement>(null);
  const stop = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  const clip = React.useId();
  const parts = useParts();

  const names = steps.slice(0, 4);
  const count = names.length;
  const { length, head: hx, view, hit } = React.useMemo(() => layout(Math.max(1, count)), [count]);
  const duration = Math.max(6, HOLD + count * CYCLE + 0.6);

  const jump = useTimeline({
    frame,
    duration,
    still: 0,
    playing: playing && count > 0,
    parts,
    draw: (now) => {
      clock.current = now;
      let travel = 0;
      let press = 0;
      for (let i = 0; i < count; i++) {
        const t = now - HOLD - i * CYCLE;
        travel += during(t, HANDS, RUN, drive);
        press += during(t, HIT - 0.2, 0.2, ease.in) - during(t, HIT + 0.09, 0.42);
      }
      belt.current?.setAttribute("d", ribs(travel, length, view));

      const reach = LIFT * Math.max(press, 0.24 * parts.at("head"));
      place(head.current, view, [0, 0, -reach]);
      place(tails.current, view, [0, 0, -reach]);

      // last loop's cartons ride out as this loop's ride in; both ends are worked by hand while the belt stands
      for (let k = 0; k < count * 2; k++) {
        const i = k % count;
        const fresh = k >= count;
        const t = now - HOLD - i * CYCLE;
        const slot = (fresh ? count : 0) + i - travel;
        const seen = fresh ? during(t, 0, 0.09, ease.linear) : 1 - during(t, 0.2, 0.12, ease.linear);
        const height = fresh ? 1.3 * (1 - during(t, 0, HANDS - 0.02, set)) : 1.3 * during(t, 0, 0.34, ease.in);
        const box = boxes.current[k];
        if (!box) continue;
        box.style.display = seen > 0 ? "" : "none";
        box.style.opacity = String(seen);
        place(box, view, [slot * PITCH, 0, 0]);
        const under = Math.max(0, 1 - Math.abs(slot - (count - 1)) * 3);
        place(bodies.current[k], view, [0, 0, height + 0.22 * parts.at(`box-${i}`) * (1 - under * Math.min(1, press * 4))]);
        const ink = inks.current[k];
        if (ink) ink.style.opacity = String(fresh ? during(t, HIT - 0.01, 0.02, ease.linear) : 1);
        const cast = casts.current[k];
        if (cast) cast.style.opacity = String(under * (reach / LIFT));
      }

      const running = now > HOLD && now < HOLD + count * CYCLE + 0.3;
      if (lamp.current) lamp.current.style.opacity = running ? "1" : "0";
      const push = during(now, HOLD - 0.16, 0.1, ease.out) - during(now, HOLD + 0.04, 0.22, ease.out);
      place(start.current, view, [0, -0.13 * Math.max(parts.at("start"), push), 0]);
      place(stop.current, view, [0, -0.13 * parts.at("stop"), 0]);
    },
  });
  // a line that is already running carries on
  const again = () => {
    if (clock.current < HOLD || clock.current > HOLD + count * CYCLE + 0.3) jump(HOLD);
  };

  const spoken = names.map((name, i) => `Step ${i + 1} ${name}`.trim()).join(". ");
  const label = count ? `A conveyor stamping cartons. ${spoken}.` : "An empty conveyor with a stamping press.";

  const right = length - 1.7;
  const near = DEPTH + RAIL.d;
  const panel = { x: length - 4.7, w: 2.5, z: 0.78, h: 1.95, d: 0.62 };
  const face = near + panel.d;
  const axle = BELT - ROLLER;
  const railTop = RAIL.z + RAIL.h;

  /* the guide rods stand out of the top of the bearing block and sink into it */
  const wide = iso([0.14, -0.14, 0], view)[0] - iso([0, 0, 0], view)[0];
  const above = RODS.map((x) => iso([hx + x, PAD_Y, ARM + 0.8], view))
    .map(([x, y]) => `M${x - wide} ${y}a${wide} ${wide / 2} 0 0 0 ${wide * 2} 0v-90h${-wide * 2}Z`)
    .join("");
  const air: Point3[] = [[hx + 0.72, PAD_Y, ARM + 1], [hx + 1.6, PAD_Y - 0.3, ARM + 1], [hx + 0.1, 0.6, ARM + 2.4], [hx, -0.5, ARM + 0.98]];
  const [a0, a1, a2, a3] = air.map((p) => iso(p, view).map((v) => v.toFixed(1)).join(" "));

  return (
    <Figure {...rest} frame={frame} view={view} accent={accent} label={label}>
      <defs>
        <clipPath id={clip}>
          <path d={above} />
        </clipPath>
      </defs>

      <Ground
        plans={[
          { x: 0, y: -0.4, w: length, d: DEPTH + 0.8, r: 0.6 },
          ...[1, right].flatMap((x) => [-0.56, DEPTH].map((y) => ({ x: x - 0.12, y: y - 0.12, w: 0.8, d: 0.8, r: 0.4, close: true }))),
        ]}
      />

      {/* the far side: legs, and the post the press hangs from */}
      <Leg x={1} y={-0.56} to={RAIL.z} />
      <Cylinder x={hx} y={-0.98} radius={0.55} h={0.16} bevel={0.05} paint="rubber" />
      <Block x={hx - 0.42} y={-1.4} w={0.84} d={0.84} r={0.05} z={0.16} h={ARM + 0.7 - 0.16} bevel={0.03} paint="steel" />
      <OnFace face="left" at={[hx - 0.42, -0.56, ARM + 0.7]} data-paint="steel">
        <Slot x={0.34} w={0.16} h={ARM + 0.5} />
      </OnFace>
      <OnFace face="right" at={[hx + 0.42, -0.56, ARM + 0.7]} data-paint="steel">
        <Slot x={0.34} w={0.16} h={ARM + 0.5} />
      </OnFace>
      <Leg x={right} y={-0.56} to={RAIL.z} />

      {/* cross braces, and the gear motor slung under the drive end */}
      <Block x={1.08} y={0} w={0.4} d={DEPTH} r={0.03} z={0.85} h={0.4} bevel={0.03} paint="steel" />
      <Upright x={2.6} z={0.35} w={1.4} h={1.4} r={0.7} back={1.2} front={4.3} bevel={0.1} paint="charcoal" />
      <OnFace face="left" at={[3.3, 4.3, 1.05]} data-paint="charcoal">
        {[0.2, 0.34, 0.48].map((r) => (
          <circle key={r} r={r} fill="none" stroke="var(--seam)" strokeWidth={0.06} />
        ))}
      </OnFace>
      <Block x={right + 0.08} y={0} w={0.4} d={DEPTH} r={0.03} z={0.85} h={0.4} bevel={0.03} paint="steel" />

      <Block x={-0.3} y={-RAIL.d} w={length + 0.6} d={RAIL.d} r={0.04} z={RAIL.z} h={RAIL.h} bevel={0.03} paint="steel" />

      {/* the belt, a loop round two rollers */}
      <Upright x={-ROLLER} z={BELT - ROLLER * 2} w={length + ROLLER * 2} h={ROLLER * 2} r={ROLLER} back={0} front={DEPTH} bevel={0.1} paint="rubber" />
      <path ref={belt} data-paint="rubber" fill="none" stroke="var(--rim)" strokeWidth={0.9} opacity={0.6} />

      <Leg x={1} y={DEPTH} to={RAIL.z} />
      <Leg x={right} y={DEPTH} to={RAIL.z} />
      <Block x={-0.3} y={DEPTH} w={length + 0.6} d={RAIL.d} r={0.04} z={RAIL.z} h={RAIL.h} bevel={0.03} paint="steel" />
      <OnFace face="left" at={[-0.3, near, railTop]} data-paint="steel">
        <Slot x={0.02} y={0.23} w={length + 0.56} h={0.14} />
        <Slot x={0.02} y={0.73} w={length + 0.56} h={0.14} />
      </OnFace>
      {[0, DEPTH + RAIL.d].map((y) => (
        <OnFace key={y} face="right" at={[length + 0.3, y, railTop]} data-paint="black">
          <rect x={0.03} y={0.03} width={RAIL.d - 0.06} height={RAIL.h - 0.06} rx={0.05} fill="var(--left)" />
        </OnFace>
      ))}

      {/* take-up bearings on the roller ends, and the plates that tie legs to rail */}
      <OnFace face="left" at={[0, near, axle]} data-paint="charcoal">
        {[0.35, length - 0.35].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <rect x={-0.5} y={-0.3} width={1} height={1} rx={0.1} fill="var(--left)" />
            <path d="M-0.45 -0.29H0.45" stroke="var(--rim)" strokeWidth={0.04} />
            <g transform="translate(0 0.2)">
              <circle r={0.27} fill="var(--seam)" />
              <circle r={0.2} data-paint="steel" fill="var(--left)" />
              <circle r={0.07} fill="var(--seam)" />
            </g>
            <Screw x={-0.36} y={0.56} r={0.07} />
            <Screw x={0.36} y={0.56} r={0.07} turn={50} />
          </g>
        ))}
      </OnFace>
      {[1, right].map((x) => (
        <OnFace key={x} face="left" at={[x - 0.12, near, RAIL.z + 0.5]} data-paint="steel">
          <rect width={0.8} height={1.15} rx={0.06} y={0.02} fill="var(--seam)" opacity={0.5} />
          <rect width={0.8} height={1.12} rx={0.06} fill="var(--top)" />
          <Screw x={0.4} y={0.24} r={0.12} turn={15} />
          <Screw x={0.4} y={0.86} r={0.12} turn={48} />
        </OnFace>
      ))}

      {/* the control box */}
      <Block x={panel.x} y={near} w={panel.w} d={panel.d} r={0.08} z={panel.z} h={panel.h} bevel={0.06} paint="grey" />
      <OnFace face="left" at={[panel.x, face, panel.z + panel.h]} data-paint="grey">
        <circle cx={0.66} cy={0.8} r={0.38} fill="var(--seam)" />
        <circle cx={1.84} cy={0.8} r={0.38} fill="var(--seam)" />
        <Words x={0.21} y={1.58} width={0.9} size={0.34} weight={650} align="middle">
          Start
        </Words>
        <Words x={1.39} y={1.58} width={0.9} size={0.34} weight={650} align="middle">
          Stop
        </Words>
        <Lamp x={1.25} y={0.27} r={0.08} ref={lamp} color="#ffb020" />
      </OnFace>
      <g ref={start} {...parts.press("start")} onClick={again}>
        <Upright x={panel.x + 0.34} z={panel.z + panel.h - 1.12} w={0.64} h={0.64} r={0.32} back={face} front={face + 0.2} bevel={0.06} paint="accent" />
      </g>
      <g ref={stop} {...parts.press("stop")} style={{ "--accent": "#c8372d" } as React.CSSProperties}>
        <Upright x={panel.x + 1.52} z={panel.z + panel.h - 1.12} w={0.64} h={0.64} r={0.32} back={face} front={face + 0.2} bevel={0.06} paint="accent" />
      </g>

      {[...names, ...names].map((name, k) => (
        <g key={k} ref={(el) => void (boxes.current[k] = el)} {...parts.hover(`box-${k % count}`)}>
          <Cast x={BOX.x - 0.05} y={BOX.y + 0.1} w={BOX.w + 0.2} d={BOX.d + 0.1} z={BELT} />
          <g ref={(el) => void (bodies.current[k] = el)}>
            <Carton
              step={(k % count) + 1}
              of={count}
              name={name}
              ink={(el) => void (inks.current[k] = el)}
              cast={(el) => void (casts.current[k] = el)}
            />
          </g>
          <path d={hit} fill="transparent" />
        </g>
      ))}

      {/* the press: rubber, its steel plate, the rods, then what they slide in */}
      <g {...parts.hover("head", FEEL.heavy)}>
        <g ref={head}>
          <Block x={hx - 1.8} y={PAD_Y - 0.72} w={3.6} d={1.44} r={0.06} z={TOP + LIFT} h={0.22} bevel={0.03} paint="rubber" />
          <Block x={hx - 1.85} y={PAD_Y - 0.77} w={3.7} d={1.54} r={0.08} z={TOP + LIFT + 0.22} h={0.26} bevel={0.04} paint="steel" />
          <Cylinder x={hx + RODS[0]!} y={PAD_Y} radius={0.11} z={TOP + LIFT + 0.48} h={2.2} bevel={0} paint="steel" />
          <Cylinder x={hx} y={PAD_Y} radius={0.32} z={TOP + LIFT + 0.48} h={0.14} bevel={0.03} paint="charcoal" />
          <Cylinder x={hx} y={PAD_Y} radius={0.18} z={TOP + LIFT + 0.6} h={2.2} bevel={0} paint="steel" />
          <Cylinder x={hx + RODS[1]!} y={PAD_Y} radius={0.11} z={TOP + LIFT + 0.48} h={2.2} bevel={0} paint="steel" />
        </g>
        <Block x={hx - 0.42} y={-1.4} w={0.84} d={PAD_Y + 0.8} r={0.05} z={ARM} h={0.7} bevel={0.03} paint="steel" />
        <OnFace face="right" at={[hx + 0.42, PAD_Y - 0.6, ARM + 0.7]} data-paint="steel">
          <Slot x={0} y={0.27} w={PAD_Y + 0.76} h={0.16} />
        </OnFace>
        <Block x={hx - 1.55} y={PAD_Y - 0.55} w={3.1} d={1.1} r={0.08} z={ARM} h={0.8} bevel={0.05} paint="charcoal" />
        <OnFace face="left" at={[hx - 1.55, PAD_Y + 0.55, ARM + 0.8]} data-paint="charcoal">
          <Screw x={0.4} y={0.4} r={0.1} />
          <Screw x={2.7} y={0.4} r={0.1} turn={52} />
        </OnFace>
        <g clipPath={`url(#${clip})`}>
          <g ref={tails}>
            {RODS.map((x) => (
              <Cylinder key={x} x={hx + x} y={PAD_Y} radius={0.13} z={ARM} h={0.8 + LIFT + 0.12} bevel={0.03} paint="steel" />
            ))}
          </g>
        </g>
        <Cylinder x={hx} y={PAD_Y} radius={0.52} z={ARM + 0.8} h={0.36} bevel={0.04} paint="charcoal" />
        <Cylinder x={hx} y={PAD_Y} radius={0.46} z={ARM + 1.16} h={1.1} bevel={0} paint="steel" />
        <Cylinder x={hx} y={PAD_Y} radius={0.52} z={ARM + 2.26} h={0.36} bevel={0.06} paint="charcoal" />
        <Cylinder x={hx} y={-0.5} radius={0.17} z={ARM + 0.7} h={0.24} bevel={0.03} paint="brass" />
        <OnFace face="right" at={[hx + 0.52, PAD_Y, ARM + 1]} data-paint="brass">
          <circle r={0.17} fill="var(--right)" />
          <circle r={0.12} fill="var(--left)" />
        </OnFace>
        <path d={`M${a0}C${a1} ${a2} ${a3}`} fill="none" stroke="#2b2d31" strokeWidth={3.4} strokeLinecap="round" />
        <path d={`M${a0}C${a1} ${a2} ${a3}`} fill="none" stroke="#7d818a" strokeWidth={0.9} strokeLinecap="round" transform="translate(-0.6 -0.9)" />
      </g>
    </Figure>
  );
}
