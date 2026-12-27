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
  Seam,
  Tube,
  useOutline,
  useParts,
  useTimeline,
  useView,
  Upright,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, ringOf, type Point3 } from "@/components/anatomy/iso-kit";

export type ConveyorProps = FigureBaseProps & {
  /** Up to four steps, in reading order. */
  steps?: string[];
  startLabel?: string;
  onPlayingChange?: (playing: boolean) => void;
};

const STEPS = ["Connect", "Build", "Ship"];

/* A bench-mounted mk GUF-P 2041 with a pneumatic coder. At 87.5 mm/unit
   the three-step line is 1750 × 500 mm, with 360 × 330 × 200 mm cartons. */
const BOX = { x: 0.45, y: 0.4, w: 4.1, d: 3.8, h: 2.3 };
const PITCH = 4.6;
const BELT = 3.2;
const ROLLER = 0.6;
const DEPTH = 4.6;
const RAIL = { d: 0.56, z: 2.14, h: 0.92 };
const TOP = BELT + BOX.h;

/* the stamp prints the near flap, clear of the tape */
const PRINT = { x: 0.3, y: 2.87, w: BOX.w - 0.6 };
const TAPE = 0.56;
const PAD_Y = BOX.y + PRINT.y;
const LIFT = 1.84;
const ARM = TOP + LIFT + 1.05;
const RODS = [-1.15, 1.15] as const;

const HOLD = 3;
const CYCLE = 1.35;
const HANDS = 0.4;
const RUN = 0.7;
const HIT = HANDS + RUN + 0.2;

/* a belt under a motor: up to speed, steady, down again */
const RAMP = 0.32;
const drive = (t: number) => {
  const top = 1 / (1 - RAMP);
  if (t < RAMP) return (top * t * t) / (2 * RAMP);
  if (t > 1 - RAMP) return 1 - (top * (1 - t) ** 2) / (2 * RAMP);
  return top * (t - RAMP / 2);
};

/* set down by hand, so it lands without a drop */
const setDown = (t: number) => 1 - (1 - t * t) ** 2;

/* the ribs moulded into the belt, over the flat and round the end roller */
const RIBS_PER_STEP = 10;
const END_RIBS = [0, 1, 2, 3];
const TANGENT = Math.atan(Math.sqrt(2 / 3));

/** A T-slot down an extrusion, inside <OnFace>: a dark groove between two lips. */
function Slot({ x = 0, y = 0, w, h }: { x?: number; y?: number; w: number; h: number }) {
  const flat = w > h;
  // too narrow for two edges in lines
  if (useOutline()) return <path d={flat ? `M${x} ${y + h / 2}h${w}` : `M${x + w / 2} ${y}v${h}`} fill="none" />;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="var(--seam)" />
      <rect x={x} y={y} width={flat ? w : w * 0.4} height={flat ? h * 0.4 : h} fill="#000" opacity={0.45} />
      <path d={flat ? `M${x} ${y + h}h${w}` : `M${x + w} ${y}v${h}`} stroke="var(--rim)" strokeWidth={0.035} opacity={0.9} />
    </g>
  );
}

/** A length of 50 mm extrusion on a levelling foot. */
function Leg({ x, y, to }: { x: number; y: number; to: number }) {
  if (useOutline())
    return (
      <>
        <Cylinder x={x + 0.28} y={y + 0.28} radius={0.4} h={0.18} paint="rubber" />
        <Cylinder x={x + 0.28} y={y + 0.28} radius={0.15} z={0.18} h={0.3} paint="steel" />
        <Block x={x} y={y} w={0.56} d={0.56} r={0.05} z={0.46} h={to - 0.46} paint="steel" />
        <OnFace face="left" at={[x, y + 0.56, to]}>
          <Slot x={0.235} w={0.09} h={to - 0.46} />
        </OnFace>
        <OnFace face="right" at={[x + 0.56, y + 0.56, to]}>
          <Slot x={0.235} w={0.09} h={to - 0.46} />
        </OnFace>
      </>
    );
  return (
    <>
      <Cylinder x={x + 0.28} y={y + 0.28} radius={0.4} h={0.16} bevel={0.05} paint="rubber" />
      <Cylinder x={x + 0.28} y={y + 0.28} radius={0.24} z={0.16} h={0.09} bevel={0.02} paint="grey" />
      <Cylinder x={x + 0.28} y={y + 0.28} radius={0.12} z={0.25} h={0.22} bevel={0} paint="steel" />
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
  const outline = useOutline();
  return (
    <>
      <Block x={x} y={y} w={w} d={d} r={0.09} z={BELT} h={h} bevel={0.07} paint="cardboard" seat />
      <OnFace face="top" at={[x, y, TOP]} data-paint="cardboard">
        <path data-shade="" d={`M0.06 ${middle}H${w - 0.06}`} stroke="var(--seam)" strokeWidth={0.05} />
        <rect x={0.025} y={middle - TAPE / 2} width={w - 0.025} height={TAPE} fill="var(--rim)" opacity={outline ? 1 : 0.89} />
        <path data-shade="" d={`M0.02 ${middle + TAPE / 2}H${w - 0.03}`} stroke="var(--seam)" strokeWidth={0.025} opacity={0.45} />
        <path data-shade="" d={`M0.06 ${middle}H${w - 0.06}`} stroke="var(--seam)" strokeWidth={0.04} opacity={0.18} />
        <g ref={ink}>
          <Words x={PRINT.x} y={PRINT.y} width={PRINT.w} size={1.08} weight={790} stretch={102} finish="print" align="middle">
            {name}
          </Words>
        </g>
      </OnFace>
      <g ref={cast} style={{ opacity: 0 }}>
        <Cast x={x + 0.2} y={PAD_Y - 0.7} w={w - 0.4} d={1.42} r={0.09} z={TOP} />
      </g>
      {/* the end: the tape folds down over the flaps */}
      <OnFace face="right" at={[x + w, y + d, TOP]} data-paint="cardboard">
        <path data-shade="" d={`M0.08 0.17H${d - 0.08}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.5} />
        <g transform={`translate(${middle - TAPE / 2} 0)`}>
          <path
            d={`M0 0H${TAPE}V0.68l-0.08 -0.03l-0.06 0.035l-0.09 -0.04l-0.12 0.035L0 0.66Z`}
            fill="color-mix(in oklab, var(--right) 45%, var(--rim))"
          />
          <path data-shade="" d={`M0 0.04H${TAPE}`} stroke="var(--rim)" strokeWidth={0.06} />
        </g>
      </OnFace>
      <OnFace face="left" at={[x, y + d, TOP]} data-paint="cardboard">
        <path data-shade="" d={`M0.08 0.17H${w - 0.08}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.38} />
        {/* The case mark is printed on the blank before it is folded. */}
        <g fill="var(--print)" opacity={outline ? 1 : 0.82}>
          <Words x={0.38} y={0.86} width={1.54} size={0.48} weight={720} stretch={110}>
            {`${step} / ${of}`}
          </Words>
          {outline ? (
            <path d={[0, 0.22, 0.52, 0.74, 0.96, 1.26, 1.48].map((at) => `M${0.42 + at} 1.24v0.45`).join("")} />
          ) : (
            [0, 0.11, 0.19, 0.33, 0.41, 0.58, 0.68, 0.77, 0.91, 1.04, 1.12, 1.27, 1.39].map((at, i) => (
              <rect key={at} x={0.4 + at} y={1.24} width={i % 3 ? 0.045 : 0.078} height={0.45} />
            ))
          )}
        </g>
        {/* this way up */}
        {outline ? (
          <path d="M3.1 1.54V0.78M2.96 1.02L3.1 0.78L3.24 1.02M3.56 1.54V0.78M3.42 1.02L3.56 0.78L3.7 1.02M2.95 1.72H3.71" fill="none" />
        ) : (
          <g fill="var(--print)" opacity={0.85}>
            {[3, 3.38].map((at) => (
              <path key={at} d={`M${at} 1.02l0.15 -0.24l0.15 0.24h-0.1v0.56h-0.1v-0.56Z`} />
            ))}
            <rect x={2.97} y={1.68} width={0.74} height={0.07} />
          </g>
        )}
      </OnFace>
    </>
  );
}

function layout(slots: number) {
  const length = BOX.x * 2 + slots * PITCH + BOX.w;
  const head = BOX.x + (slots - 1) * PITCH + BOX.w / 2;
  const view = viewOf(
    [
      ...cornersOf(-0.46, -RAIL.d, BELT, length + 0.76, DEPTH + RAIL.d * 2, 0),
      ...cornersOf(0.4, -0.56, 0, length - 1.2, DEPTH + 1.2, 1),
      ...cornersOf(BOX.x, BOX.y, TOP, PITCH, BOX.d, 0.95),
      ...cornersOf(head - 1.3, PAD_Y - 0.15, TOP, 2.6, 0.3, ARM - TOP + LIFT + 1.1),
      ...cornersOf(head - 0.4, -1.2, TOP, 0.8, 0.8, ARM - TOP + 0.8),
    ],
    24,
  );
  const hit = extrude(ringOf({ ...BOX, r: 0.09 }), BELT, BOX.h, view).fill;
  return { length, head, view, hit };
}

export function Conveyor({
  steps = STEPS,
  startLabel = "Start",
  accent = "#1f8f5f",
  playing = true,
  onPlayingChange,
  outline = false,
  ...rest
}: ConveyorProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const belt = React.useRef<SVGGElement>(null);
  const ends = React.useRef<(SVGGElement | null)[]>([]);
  const track = React.useId();
  const boxes = React.useRef<(SVGGElement | null)[]>([]);
  const bodies = React.useRef<(SVGGElement | null)[]>([]);
  const inks = React.useRef<(SVGGElement | null)[]>([]);
  const casts = React.useRef<(SVGGElement | null)[]>([]);
  const head = React.useRef<SVGGElement>(null);
  const tails = React.useRef<SVGGElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const start = React.useRef<SVGGElement>(null);
  const running = React.useRef(false);
  const clip = React.useId();
  const parts = useParts();

  const names = steps.slice(0, 4);
  const count = names.length;
  const { length, head: hx, view, hit } = React.useMemo(() => layout(Math.max(1, count)), [count]);
  const duration = Math.max(6, HOLD + count * CYCLE + 0.6);

  // in lines, every second rib, none beside the cartons, and none along a carton's edge at rest
  const perStep = outline ? RIBS_PER_STEP / 2 : RIBS_PER_STEP;
  const rib = PITCH / perStep;
  const [ribFrom, ribTo] = outline ? [BOX.y + 0.05, BOX.y + BOX.d - 0.05] : [0.05, DEPTH - 0.05];

  const jump = useTimeline({
    frame,
    duration,
    still: 0,
    playing: playing && count > 0,
    parts,
    draw: (now) => {
      let travel = 0;
      let press = 0;
      for (let i = 0; i < count; i++) {
        const t = now - HOLD - i * CYCLE;
        travel += during(t, HANDS, RUN, drive);
        press += during(t, HIT - 0.2, 0.2, ease.in) - during(t, HIT + 0.09, 0.42);
      }
      const offset = ((travel * perStep + (outline ? 0.5 : 0)) % 1) * rib;
      belt.current?.setAttribute("transform", `translate(${-offset} 0)`);
      // Follow the surface round each roller until it turns away from the camera.
      ends.current.forEach((el, i) => {
        if (!el) return;
        const left = i === 0;
        const arc = left ? offset : rib - ((length + offset) % rib) + (i - 1) * rib;
        const angle = arc / ROLLER;
        el.style.opacity = arc > 0 && angle < (left ? TANGENT : Math.PI - TANGENT) ? "1" : "0";
        const dx = ROLLER * Math.sin(angle);
        place(el, view, [left ? -dx : length + dx, 0, ROLLER * (Math.cos(angle) - 1)]);
      });

      const reach = LIFT * (press + (1 - press) * 0.19 * parts.at("head"));
      place(head.current, view, [0, 0, -reach]);
      place(tails.current, view, [0, 0, -reach]);

      // last loop's cartons ride out as this loop's ride in; both ends are worked by hand while the belt stands
      for (let k = 0; k < count * 2; k++) {
        const i = k % count;
        const fresh = k >= count;
        const t = now - HOLD - i * CYCLE;
        const slot = k - travel;
        const seen = fresh ? during(t, 0, 0.09, ease.linear) : 1 - during(t, 0.2, 0.12, ease.linear);
        const height = fresh ? 1.3 * (1 - during(t, 0, HANDS - 0.02, setDown)) : 1.3 * during(t, 0, 0.34, ease.in);
        const box = boxes.current[k];
        if (!box) continue;
        fade(box, seen, outline);
        // Keep hidden cartons measurable when the reader edits a step between runs.
        box.style.pointerEvents = seen ? "" : "none";
        if (!seen) continue;
        place(box, view, [slot * PITCH, 0, 0]);
        const under = Math.max(0, 1 - Math.abs(slot - (count - 1)) * 3);
        const lift = 0.23 * parts.at(`box-${i}`) * (1 - under * Math.min(1, press * 4)) * (fresh ? during(t, 0.32, 0.1) : 1);
        place(bodies.current[k], view, [0, 0, height + lift]);
        const ink = inks.current[k];
        if (ink) ink.style.opacity = String(fresh ? during(t, HIT - 0.01, 0.02, ease.linear) : 1);
        const cast = casts.current[k];
        if (cast) cast.style.opacity = String(under * (0.14 + 0.86 * (reach / LIFT)));
      }

      running.current = count > 0 && now >= HOLD && now < HOLD + count * CYCLE + 0.36;
      if (lamp.current) lamp.current.style.opacity = running.current ? "1" : "0";
      const push = during(now, HOLD - 0.16, 0.1, ease.out) - during(now, HOLD + 0.04, 0.22, ease.out);
      place(start.current, view, [0, -0.13 * Math.max(parts.at("start"), push), 0]);
    },
  });
  // a line that is already running carries on
  const again = () => {
    if (!playing && !onPlayingChange) return;
    if (!playing) onPlayingChange?.(true);
    if (!running.current) jump(HOLD);
  };

  const spoken = names.map((name, i) => `Step ${i + 1} ${name}`.trim()).join(". ");
  const label = count ? `A conveyor stamping cartons. ${spoken}.` : "An empty conveyor with a stamping press.";

  const right = length - 1.7;
  const near = DEPTH + RAIL.d;
  const panel = { x: length - 4.32, w: 2.16, z: 0.98, h: 1.94, d: 0.7 };
  const face = near + panel.d;
  const axle = BELT - ROLLER;
  const railTop = RAIL.z + RAIL.h;

  /* the guide rods stand out of the top of the bearing block and sink into it */
  const wide = iso([0.14, -0.14, 0], view)[0] - iso([0, 0, 0], view)[0];
  const above = RODS.map((x) => iso([hx + x, PAD_Y, ARM + 0.91], view))
    .map(([x, y]) => `M${x - wide} ${y}a${wide} ${wide / 2} 0 0 0 ${wide * 2} 0v-480h${-wide * 2}Z`)
    .join("");
  const air: Point3[] = [[hx + 0.6, PAD_Y, ARM + 1], [hx + 1.6, PAD_Y - 0.3, ARM + 1], [hx + 0.1, 0.6, ARM + 2.4], [hx, -0.5, ARM + 0.98]];
  const [a0, a1, a2, a3] = air.map((p) => iso(p, view).map((v) => v.toFixed(1)).join(" "));

  return (
    <Figure {...rest} outline={outline} frame={frame} view={view} accent={accent} label={startLabel ? `${label} ${startLabel} button.` : label}>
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
      <Block x={2.77} y={1.45} w={1.06} d={2.5} z={1.4} h={0.6} bevel={0.03} paint="grey" r={0.05} />
      <Upright x={2.6} z={0.35} w={1.4} h={1.4} r={0.7} back={1.2} front={4.3} bevel={0.1} paint="charcoal" />
      <OnFace face="left" at={[3.3, 4.3, 1.05]} data-paint="charcoal">
        <circle data-shade="" r={0.53} fill="var(--seam)" />
        {[0.22, 0.36, 0.5].map((r) => (
          <circle key={r} r={r} data-shade={r === 0.36 ? "" : undefined} fill="none" stroke="var(--top)" strokeWidth={0.055} />
        ))}
      </OnFace>
      <Block x={right + 0.08} y={0} w={0.4} d={DEPTH} r={0.03} z={outline ? 1.15 : 0.85} h={0.4} bevel={0.03} paint="steel" />

      <Block x={-0.3} y={-RAIL.d} w={length + 0.6} d={RAIL.d} r={0.04} z={RAIL.z} h={RAIL.h} bevel={0.03} paint="steel" />

      {/* the belt, a loop round two rollers */}
      <Upright x={-ROLLER} z={BELT - ROLLER * 2} w={length + ROLLER * 2} h={ROLLER * 2} r={ROLLER} back={0} front={DEPTH} bevel={0.1} paint="rubber" />
      <g data-paint="rubber" fill="none" stroke="var(--rim)" opacity={outline ? 1 : 0.62}>
        <OnFace face="top" at={[0, 0, BELT]}>
          <clipPath id={track}>
            <rect width={length} height={DEPTH} />
          </clipPath>
          <g clipPath={`url(#${track})`}>
            <g ref={belt}>
              <path
                d={Array.from({ length: Math.ceil(length / rib) + 2 }, (_, i) => `M${i * rib} ${ribFrom}V${ribTo}`).join("")}
                strokeWidth={0.035}
              />
            </g>
          </g>
        </OnFace>
        {END_RIBS.map((i) => (
          <g key={i} ref={(el) => void (ends.current[i] = el)}>
            <OnFace face="top" at={[0, 0, BELT]}>
              <path d={`M0 ${ribFrom}V${ribTo}`} strokeWidth={0.035} />
            </OnFace>
          </g>
        ))}
      </g>
      <OnFace face="left" at={[0, DEPTH, axle]} data-paint="steel">
        {[0, length].map((x) => (
          <circle data-shade="" key={x} cx={x} r={ROLLER - 0.08} fill="var(--right)" stroke="var(--seam)" strokeWidth={0.04} />
        ))}
      </OnFace>

      <Leg x={1} y={DEPTH} to={RAIL.z} />
      <Leg x={right} y={DEPTH} to={RAIL.z} />
      <Block x={-0.3} y={DEPTH} w={length + 0.6} d={RAIL.d} r={0.04} z={RAIL.z} h={RAIL.h} bevel={0.03} paint="steel" />
      <OnFace face="left" at={[-0.3, near, railTop]} data-paint="steel">
        <Slot x={0.02} y={0.17} w={length + 0.56} h={0.12} />
        <Slot x={0.02} y={0.63} w={length + 0.56} h={0.12} />
      </OnFace>
      {[0, DEPTH + RAIL.d].map((y) => (
        <OnFace key={y} face="right" at={[length + 0.3, y, railTop]} data-paint="black">
          <rect data-shade="" x={0.03} y={0.03} width={RAIL.d - 0.06} height={RAIL.h - 0.06} rx={0.05} fill="var(--left)" />
        </OnFace>
      ))}

      {/* take-up bearings on the roller ends, and the plates that tie legs to rail */}
      <OnFace face="left" at={[0, near, axle]} data-paint="charcoal">
        {[0, length].map((x) => (
          <g key={x} transform={`translate(${x} 0) scale(${x ? -1 : 1} 1)`}>
            <path d="M0 -0.46H0.82V0.46H0A0.46 0.46 0 0 1 0 -0.46Z" fill="var(--left)" />
            <path data-shade="" d="M-0.45 0A0.45 0.45 0 0 1 0 -0.45H0.82" stroke="var(--rim)" strokeWidth={0.04} fill="none" />
            <circle data-shade="" r={0.33} fill="var(--seam)" />
            <circle r={0.25} data-paint="steel" fill="var(--left)" />
            <circle data-shade="" r={0.12} fill="var(--right)" />
            <Screw x={0.59} y={-0.23} r={0.09} />
            <Screw x={0.59} y={0.23} r={0.09} turn={50} />
          </g>
        ))}
      </OnFace>
      {[1, right].map((x) => (
        <OnFace key={x} face="left" at={[x - 0.12, near, RAIL.z + 0.5]} data-paint="steel">
          <rect data-shade="" width={0.8} height={1.15} rx={0.06} y={0.02} fill="var(--seam)" opacity={0.5} />
          <rect width={0.8} height={1.12} rx={0.06} fill="var(--top)" />
          <Screw x={0.4} y={0.24} r={0.12} turn={15} />
          <Screw x={0.4} y={0.86} r={0.12} turn={48} />
        </OnFace>
      ))}

      {/* The enclosure is fixed to the lower T-slot. */}
      <Block x={panel.x} y={near} w={panel.w} d={panel.d} r={0.09} z={panel.z} h={panel.h} bevel={0.06} paint="grey" />
      {outline ? null : <Upright x={panel.x} z={panel.z} w={panel.w} h={panel.h} r={0.1} back={face - 0.12} front={face} paint="steel" bevel={0.05} />}
      <OnFace face="left" at={[panel.x, face, panel.z + panel.h]} data-paint="steel">
        <Screw x={0.21} y={0.21} r={0.08} />
        <Screw x={1.95} y={1.73} r={0.08} turn={55} />
        <Lamp x={1.81} y={0.37} r={0.095} ref={lamp} color="#ffb020" />
        <circle cx={1.08} cy={0.7} r={0.54} fill="var(--seam)" />
        <circle data-shade="" cx={1.08} cy={0.7} r={0.47} data-paint="black" fill="var(--left)" />
      </OnFace>
      <g {...(count ? parts.press("start") : {})} onClick={count ? again : undefined}>
        <g ref={start}>
          <Upright x={panel.x + 0.68} z={panel.z + panel.h - 1.1} w={0.8} h={0.8} r={0.4} back={face} front={face + 0.2} bevel={0.075} paint="accent" />
        </g>
        <OnFace face="left" at={[panel.x, face, panel.z + panel.h]} data-paint="steel">
          <rect width={panel.w} height={panel.h} rx={0.1} fill="transparent" />
          <Words x={0.46} y={1.59} width={1.24} size={0.4} weight={690} stretch={104} align="middle">
            {startLabel}
          </Words>
        </OnFace>
      </g>

      {[...names, ...names].map((name, k) => (
        <g key={k} ref={(el) => void (boxes.current[k] = el)} {...parts.hover(`box-${k % count}`)}>
          <Cast x={BOX.x - 0.04} y={BOX.y + 0.08} w={BOX.w + 0.23} d={BOX.d + 0.16} r={0.1} z={BELT} />
          <g ref={(el) => void (bodies.current[k] = el)} pointerEvents="none">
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
        <path
          d={extrude(ringOf({ x: hx - 1.85, y: PAD_Y - 0.77, w: 3.7, d: 1.54, r: 0.08 }), TOP + LIFT, 0.48, view).fill}
          fill="transparent"
        />
        <g ref={head}>
          <Block x={hx - 1.8} y={PAD_Y - 0.72} w={3.6} d={1.44} r={0.06} z={TOP + LIFT} h={0.22} bevel={0.03} paint="rubber" />
          <Block x={hx - 1.85} y={PAD_Y - 0.77} w={3.7} d={1.54} r={0.08} z={TOP + LIFT + 0.22} h={0.26} bevel={0.04} paint="steel" />
          <OnFace face="top" at={[hx, PAD_Y, TOP + LIFT + 0.48]} data-paint="steel">
            {[-1.56, 1.56].map((x) => <Screw key={x} x={x} y={0.48} r={0.085} turn={x * 28} />)}
          </OnFace>
          {[RODS[0], 0, RODS[1]].map((x) => (
            <React.Fragment key={x}>
              <Cylinder x={hx + x} y={PAD_Y} radius={x ? (outline ? 0.3 : 0.21) : outline ? 0.42 : 0.34} z={TOP + LIFT + 0.48} h={0.12} bevel={0.025} paint="charcoal" seat />
              <Cylinder x={hx + x} y={PAD_Y} radius={x ? 0.13 : 0.2} z={TOP + LIFT + 0.6} h={LIFT + 0.65} bevel={0} paint="steel" />
            </React.Fragment>
          ))}
        </g>
        <Block x={hx - 0.42} y={-1.4} w={0.84} d={PAD_Y + 0.88} r={0.05} z={ARM} h={0.7} bevel={0.03} paint="steel" />
        <OnFace face="right" at={[hx + 0.42, PAD_Y - 0.6, ARM + 0.7]} data-paint="steel">
          <Slot x={0} y={0.27} w={PAD_Y + 0.76} h={0.16} />
        </OnFace>
        <OnFace face="right" at={[hx + 0.42, -0.46, ARM + 0.65]} data-paint="steel">
          <rect data-shade="" width={0.98} height={1.32} rx={0.05} fill="var(--seam)" opacity={0.52} />
          <rect width={0.96} height={1.28} rx={0.05} fill="var(--left)" />
          <Screw x={0.48} y={0.3} r={0.115} />
          <Screw x={0.48} y={0.97} r={0.115} turn={59} />
        </OnFace>
        <Block x={hx - 1.55} y={PAD_Y - 0.55} w={3.1} d={1.1} r={0.08} z={ARM} h={0.8} bevel={0.05} paint="charcoal" />
        <OnFace face="left" at={[hx - 1.55, PAD_Y + 0.55, ARM + 0.8]} data-paint="charcoal">
          <Screw x={0.4} y={0.4} r={0.1} />
          <Screw x={2.7} y={0.4} r={0.1} turn={52} />
        </OnFace>
        {RODS.map((x) => (
          <Cylinder key={x} x={hx + x} y={PAD_Y} radius={outline ? 0.3 : 0.23} z={ARM + 0.8} h={0.11} bevel={0.025} paint="grey" seat />
        ))}
        <g clipPath={`url(#${clip})`}>
          <g ref={tails}>
            {RODS.map((x) => (
              <Cylinder key={x} x={hx + x} y={PAD_Y} radius={0.13} z={ARM} h={0.91 + LIFT + 0.14} bevel={0.03} paint="steel" />
            ))}
          </g>
        </g>
        <Cylinder x={hx} y={PAD_Y} radius={0.52} z={ARM + 0.8} h={0.36} bevel={0.04} paint="charcoal" />
        <Cylinder x={hx} y={PAD_Y} radius={outline ? 0.38 : 0.46} z={ARM + 1.16} h={1.1} bevel={0} paint="steel" />
        <Cylinder x={hx} y={PAD_Y} radius={0.52} z={ARM + 2.26} h={0.36} bevel={0.06} paint="charcoal" />
        {outline ? null : <Seam x={hx - 0.52} y={PAD_Y - 0.52} w={1.04} d={1.04} r={0.52} z={ARM + 2.35} paint="charcoal" />}
        <Cylinder x={hx} y={-0.5} radius={0.17} z={ARM + 0.7} h={0.24} bevel={0.03} paint="brass" />
        <OnFace face="top" at={[hx, PAD_Y, ARM + 2.62]} data-paint="charcoal">
          <Screw x={0} y={0} r={0.13} turn={40} />
        </OnFace>
        <OnFace face="right" at={[hx + 0.52, PAD_Y, ARM + 1]} data-paint="brass">
          <circle r={0.17} fill="var(--right)" />
          <circle data-shade="" r={0.12} fill="var(--left)" />
        </OnFace>
        {outline ? (
          <Tube d={`M${a0}C${a1} ${a2} ${a3}`} width={4.4} />
        ) : (
          <>
            <path data-paint="charcoal" d={`M${a0}C${a1} ${a2} ${a3}`} fill="none" stroke="var(--right)" strokeWidth={3.4} strokeLinecap="round" />
            <path data-paint="charcoal" d={`M${a0}C${a1} ${a2} ${a3}`} fill="none" stroke="var(--rim)" strokeWidth={0.9} strokeLinecap="round" transform="translate(-0.6 -0.9)" />
          </>
        )}
      </g>
    </Figure>
  );
}
