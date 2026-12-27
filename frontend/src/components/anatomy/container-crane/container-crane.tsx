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
  type Feel,
  Figure,
  type FigureBaseProps,
  LiveText,
  OnFace,
  type Paint,
  place,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Point3 } from "@/components/anatomy/iso-kit";

export type ContainerCraneProps = FigureBaseProps & {
  /** up to four containers, bottom row first; the last one is the one the crane sets down */
  words?: string[];
  /** on the board while the crane works */
  busy?: string;
  /** on the board once the last container is in its place */
  done?: string;
  /** painted on the beam */
  brand?: string;
  /** on the front of the quay */
  dock?: string;
};

/*
  A rail-mounted yard gantry over twenty-foot containers, as a desk model at
  about 1:75. A real container is 6058 x 2438 x 2591 mm; one unit is 1550 mm.
*/
const BOX = { w: 3.9, d: 1.57, h: 1.67 };
const QUAY = { w: 16.2, d: 5.3 };
const P = 0.7;
/* where a container's near left corner stands: the lane, then the two stacks */
const LANE = 1.6;
const BAYS = [5.95, 10.05] as const;
const Y = 1.85;
const MID = Y + BOX.d / 2;

/* the spreader's underside: carrying over a full stack, waiting over the lane */
const HIGH = P + BOX.h * 3 + 0.25;
const IDLE = P + 3.75;
const HEAD = 0.55;
/* the underside of the beam, and of the trolley that hangs from it */
const G = HIGH + 1.8;
const TROLLEY = G - 0.35;
const BEAM = 0.9;
const TOP = G + BEAM;
const FRAMES = [0.35, 15.3] as const;
const POST = 0.52;
const BOARD = { x: 4.7, y: 2.95, w: 7.1, h: 1.06, z: TOP + 0.26 };
const LAMP = { x: 15.3, y: 2.64 };

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, QUAY.w, QUAY.d, P),
    ...cornersOf(0.1, 2.1, G, 16, 1.1, BEAM),
    ...cornersOf(BOARD.x, BOARD.y, BOARD.z, BOARD.w, 0, BOARD.h),
    [LAMP.x, LAMP.y, TOP + 0.85],
  ],
  22,
);

/* the kit has no paint for these; its accent paint works out the lit sides of any colour */
const painted = (color: string) => ({ "--accent": color }) as React.CSSProperties;
const CRANE = painted("#2c5785");
const CONCRETE = painted("#bdbbb4");
const SLATE = painted("#8493a0");
const GREEN = { off: painted("#2f5141"), on: painted("#3ccf78") };

/* ————— the job ————— */

const AT = { gone: 0, fresh: 0.32, down: 0.7, lock: 1.62, lift: 1.78, cross: 2.72, lower: 4.8, set: 6, rise: 6.2, home: 6.75, settle: 8.05 };
const STILL = 8.9;
const DURATION = 10;
/** a hoist's curve: no jolt at either end */
const servo = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

type Move = { at: number; long: number; by: number };
const follow = (from: number, moves: Move[], now: number) => moves.reduce((sum, move) => sum + move.by * during(now, move.at, move.long, servo), from);

/* a load on four ropes: how quickly it swings, and how soon the swing dies.
   The crane damps its own; a push from the reader is left to run a little longer */
const SWAY: Feel = [30, 4.6];
const PUSH: Feel = [30, 2];
const RATE = 120;

function plan(count: number) {
  const slot = Math.max(0, count - 1);
  const goal = { x: BAYS[slot % 2]!, z: P + Math.floor(slot / 2) * BOX.h };
  const run = goal.x - LANE;
  const pick = P + BOX.h;
  const place = goal.z + BOX.h;
  const travel: Move[] = [
    { at: AT.cross, long: 1.9, by: run },
    { at: AT.home, long: 1.4, by: -run },
  ];
  const hoist: Move[] = [
    { at: AT.down, long: 0.9, by: pick - IDLE },
    { at: AT.lift, long: 1.2, by: HIGH - pick },
    { at: AT.lower, long: 1.2, by: place - HIGH },
    { at: AT.rise, long: 0.8, by: HIGH - place },
    { at: AT.settle, long: 0.85, by: IDLE - HIGH },
  ];
  // the swing follows from the trolley's own starts and stops, worked out once
  const swing = new Float32Array(DURATION * RATE + 2);
  const at = (i: number) => follow(LANE, travel, i / RATE);
  let [u, v] = [0, 0];
  for (let i = 1; i < swing.length; i++) {
    const pull = (at(i + 1) - 2 * at(i) + at(i - 1)) * RATE * RATE;
    v += (-SWAY[0] * u - SWAY[1] * v - pull) / RATE;
    u += v / RATE;
    // the last of it is gone by the time the loop comes round
    swing[i] = u * Math.min(1, (swing.length - 2 - i) / RATE / 0.8);
  }
  return { goal, travel, hoist, swing, pick, place };
}

const WORDS = ["Web", "API", "Workers", "Database"];
/* the ones already standing there, in the order they were stacked */
const TONES: { paint: Paint; style?: React.CSSProperties }[] = [{ paint: "accent", style: SLATE }, { paint: "grey" }, { paint: "white" }];

export function ContainerCrane({
  words = WORDS,
  busy = "Deploying",
  done = "Live in 12 regions",
  brand = "Acme",
  dock = "Production",
  accent = "#d9582b",
  playing = true,
  outline = false,
  ...rest
}: ContainerCraneProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<SVGGElement>(null);
  const still = React.useRef<SVGGElement>(null);
  const load = React.useRef<SVGGElement>(null);
  const hang = React.useRef<SVGGElement>(null);
  const trolley = React.useRef<SVGGElement>(null);
  const jaws = React.useRef<SVGGElement>(null);
  const cab = React.useRef<SVGGElement>(null);
  const spreader = React.useRef<SVGGElement>(null);
  const ropes = React.useRef<SVGPathElement>(null);
  const shade = React.useRef<SVGGElement>(null);
  const shades = React.useRef<(SVGGElement | null)[]>([]);
  const tilts = React.useRef<(SVGGElement | null)[]>([]);
  const lamp = React.useRef<SVGGElement>(null);
  const near = React.useRef<boolean | null>(null);
  const [live, setLive] = React.useState(true);
  const said = React.useRef(true);
  const parts = useParts();

  const list = words.map((word) => word.trim()).filter(Boolean).slice(0, 4);
  // a crane always has something to carry
  const count = Math.max(1, list.length);
  const job = React.useMemo(() => plan(count), [count]);
  const standing = list.slice(0, count - 1);

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      const held = now >= AT.lock + 0.1 && now < AT.set + 0.12;
      const x = follow(LANE, job.travel, now);
      const z = follow(IDLE, job.hoist, now);

      // nothing swings while it is standing on something
      const waiting = now >= AT.fresh && now < AT.cross;
      const floor = waiting ? job.pick : now >= AT.cross && now < AT.home ? job.place : -9;
      const free = during(z - floor, 0.02, 0.8, servo);
      const at = now * RATE;
      const i = Math.floor(at);
      const swung = job.swing[i]! + (job.swing[i + 1]! - job.swing[i]!) * (at - i);
      const by = Math.max(-0.6, Math.min(0.6, swung + parts.at("sway") * during(z - floor, 1.4, 0.6))) * free;
      const up = (by * by) / 8;

      place(trolley.current, VIEW, [x, 0, 0]);
      place(jaws.current, VIEW, [x, 0, 0]);
      place(spreader.current, VIEW, [x + by, Y, z + up]);
      place(cab.current, VIEW, [0, 0, -0.07 * parts.at("cab")]);
      ropes.current?.setAttribute("d", ropesAt(x + BOX.w / 2, by, z + up + HEAD - 0.04));

      // the one container that travels
      const old = now < AT.fresh;
      const landed = old || now >= AT.set;
      const spot: Point3 = landed ? [job.goal.x, Y, job.goal.z] : held ? [x + by, Y, z + up - BOX.h] : [LANE, Y, P];
      place(load.current, VIEW, spot);
      const strength = old ? 1 - during(now, AT.gone, 0.28) : during(now, AT.fresh, 0.36, ease.out);
      fade(load.current, strength, outline);

      const above = spot[2] - P;
      place(shade.current, VIEW, [spot[0] + above * 0.06, Y, P]);
      if (shade.current) shade.current.style.opacity = String(spot[0] < BAYS[0] - 0.4 ? during(now, AT.fresh, 0.36) * Math.max(0.2, 1 - above * 0.22) : 0);
      shades.current.forEach((el, k) => {
        place(el, VIEW, [spot[0] + 0.1, Y, 0]);
        const over = 1 - Math.min(1, Math.abs(spot[0] - BAYS[k]!) / BOX.w);
        if (el) el.style.opacity = String(over * strength * 0.8);
      });

      // a container that is touched lifts its near end, and whatever stands on it goes too
      const lean = (k: number) => {
        const under = k >= 2 ? parts.at(`box${k - 2}`) * 0.75 : 0;
        const own = parts.at(`box${k}`) * (k >= 2 || k + 2 >= count ? 1.3 : 0.75);
        return Math.max(under, own);
      };
      tilts.current.forEach((el, k) => {
        if (!el) return;
        const mine = k === count - 1;
        const turn = mine && !landed ? (held ? 0 : parts.at(`box${k}`) * 1.3) : lean(k);
        // it turns on the foot of the stack
        const down = k >= 2 && (!mine || landed) && parts.at(`box${k - 2}`) * 0.75 >= parts.at(`box${k}`) * 1.3 ? BOX.h : 0;
        const [px, py] = iso([0, BOX.d, -down], VIEW);
        el.setAttribute("transform", `rotate(${(-turn).toFixed(3)} ${px.toFixed(2)} ${py.toFixed(2)})`);
      });

      // over the lane the hook hangs behind the stacks, past it in front of them
      const behind = x + BOX.w + 0.3 < BAYS[0];
      if (stage.current && near.current !== behind) {
        near.current = behind;
        if (behind) stage.current.prepend(hang.current!);
        else stage.current.append(hang.current!);
      }
      const first = !landed && behind;
      if (load.current && still.current && load.current.dataset.first !== String(first)) {
        load.current.dataset.first = String(first);
        if (first) stage.current?.prepend(load.current);
        else still.current.after(load.current);
      }

      const lit = now >= AT.set + 0.05 || now < 0.2;
      if (lamp.current) lamp.current.style.opacity = String(Math.max(during(now, AT.set + 0.05, 0.16, ease.out), 1 - during(now, 0.2, 0.25, ease.out)));
      if (lit !== said.current) {
        said.current = lit;
        setLive(lit);
      }
    },
  });
  const again = () => jump(0);

  const touch = (k: number, swing = false) => {
    const hover = parts.hover(`box${k}`, HEFT);
    return swing ? { ...hover, onPointerEnter: () => (hover.onPointerEnter(), parts.kick("sway", 1.9, PUSH)) } : hover;
  };
  const tilt = (k: number) => (el: SVGGElement | null) => void (tilts.current[k] = el);

  const spoken = [...list, done, brand, dock].filter(Boolean).join(", ");
  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A gantry crane stacking containers: ${spoken}`}
      layer={
        <LiveText face="left" at={[BOARD.x + 0.4, BOARD.y, BOARD.z + BOARD.h - 0.1]} width={BOARD.w - 0.8} height={BOARD.h - 0.2} size={0.66} weight={640} stretch={106} align="middle">
          {live ? done : busy}
        </LiveText>
      }
    >
      <Shadow x={0} y={0} w={QUAY.w} d={QUAY.d} r={0.25} />
      <Quay dock={dock} />
      <Portal x={FRAMES[0]} />

      {BAYS.map((x, k) => (k < standing.length ? <Cast key={x} x={x - 0.05} y={Y + 0.05} w={BOX.w + 0.25} d={BOX.d + 0.12} r={0.1} z={P} /> : null))}
      <g ref={shade}>
        <Cast x={-0.05} y={0.05} w={BOX.w + 0.25} d={BOX.d + 0.12} r={0.1} z={0} />
      </g>

      <g ref={stage}>
        <g ref={still}>
          {standing.map((word, k) => {
            const z = P + Math.floor(k / 2) * BOX.h;
            return (
              <Still key={k} at={[BAYS[k % 2]!, Y, z]} {...touch(k)}>
                <g ref={tilt(k)}>
                  <Container word={word} {...TONES[k]!} />
                </g>
              </Still>
            );
          })}
          {/* the shadow the load drags over the stacks */}
          {BAYS.map((x, k) => {
            const high = Math.floor((standing.length + 1 - k) / 2);
            return high > 0 ? <Dragged key={x} x={x} z={P + high * BOX.h} ref={(el) => void (shades.current[k] = el)} /> : null;
          })}
        </g>
        <g ref={load} {...touch(count - 1, true)}>
          <path d={HULL} fill="transparent" />
          <g ref={tilt(count - 1)}>
            <Container word={list[count - 1] ?? ""} paint="accent" />
          </g>
        </g>
        <g ref={hang}>
          <g ref={spreader} data-hot="hover" onPointerEnter={() => parts.kick("sway", 2.4, PUSH)}>
            <Spreader />
          </g>
          <g ref={trolley}>
            <g ref={cab} {...parts.press("cab", again)}>
              <Cab />
            </g>
          </g>
          <path ref={ropes} fill="none" stroke="#777c84" strokeWidth={1.5} style={{ pointerEvents: "none" }} />
        </g>
      </g>

      <Portal x={FRAMES[1]} />
      <g ref={jaws} {...parts.press("cab", again)}>
        <Carriage />
      </g>
      <Beam brand={brand} />
      <Board />
      <Beacon ref={lamp} />
    </Figure>
  );
}

/* a loaded container answers slowly */
const HEFT: Feel = [150, 17];

const ropesAt = (x: number, by: number, z: number) =>
  [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]
    .map(([dx, dy]) => pathOf([iso([x + dx!, MID + dy!, TROLLEY], VIEW), iso([x + by + dx!, MID + dy!, z], VIEW)]))
    .join("");

/** the outline of a container standing at 0 0 0 */
const HULL = pathOf(
  ([[0, 0, BOX.h], [BOX.w, 0, BOX.h], [BOX.w, 0, 0], [BOX.w, BOX.d, 0], [0, BOX.d, 0], [0, BOX.d, BOX.h]] as Point3[]).map((p) => iso(p, VIEW)),
  true,
);

/** Stands still for the pointer while what is in it moves. */
function Still({ at, children, ...rest }: { at: Point3 } & React.ComponentPropsWithoutRef<"g">) {
  const group = React.useRef<SVGGElement>(null);
  const [x, y, z] = at;
  React.useLayoutEffect(() => place(group.current, VIEW, [x, y, z]), [x, y, z]);
  return (
    <g ref={group} {...rest}>
      <path d={HULL} fill="transparent" />
      {children}
    </g>
  );
}

function Dragged({ x, z, ref }: { x: number; z: number; ref: React.Ref<SVGGElement> }) {
  const id = React.useId();
  const top = pathOf([iso([x, Y, z], VIEW), iso([x + BOX.w, Y, z], VIEW), iso([x + BOX.w, Y + BOX.d, z], VIEW), iso([x, Y + BOX.d, z], VIEW)], true);
  return (
    <g data-shade="" style={{ pointerEvents: "none" }}>
      <clipPath id={id}>
        <path d={top} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g ref={ref}>
          <Cast x={0} y={0} w={BOX.w} d={BOX.d} r={0.1} z={z} />
        </g>
      </g>
    </g>
  );
}

/* ————— a container ————— */

const CAST = 0.19;
const RAIL = { top: 0.13, foot: 0.17, post: 0.2 };
const PITCH = 0.25;
const SIDE = { w: BOX.w - RAIL.post * 2, h: BOX.h - RAIL.top - RAIL.foot };
const RIBS = Math.round(SIDE.w / PITCH);
const RIB = SIDE.w / RIBS;
const strips = (count: number, step: number, from: number, wide: number, high: number) =>
  Array.from({ length: count }, (_, i) => `M${(i * step + from).toFixed(3)} 0h${wide}v${high}h${-wide}Z`).join("");
/* each fold has a side turned to the light and one turned from it */
const DARK = strips(RIBS, RIB, RIB * 0.52, 0.055, SIDE.h);
const PALE = strips(RIBS, RIB, RIB * 0.06, 0.04, SIDE.h);
const ROOF = strips(12, (BOX.w - 0.5) / 12, 0.1, 0.05, BOX.d - 0.36);
/* in lines, a few folds, kept clear of the word */
const FOLDS = Array.from({ length: 6 }, (_, i) => {
  const x = (BOX.w * (i + 1)) / 7;
  return `M${x} 0.14V0.34M${x} ${BOX.h - 0.34}V${BOX.h - 0.14}`;
}).join("");

function Casting({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={CAST} height={CAST} rx={0.02} fill="color-mix(in oklab, var(--left) 82%, var(--top))" stroke="var(--seam)" strokeWidth={0.02} strokeOpacity={0.6} />
      <rect x={CAST * 0.33} y={CAST * 0.22} width={CAST * 0.36} height={CAST * 0.56} rx={CAST * 0.18} fill="#101114" opacity={0.8} />
    </g>
  );
}

const Container = React.memo(function Container({ word, paint, style }: { word: string; paint: Paint; style?: React.CSSProperties }) {
  const outline = useOutline();
  const { w, d, h } = BOX;
  return (
    <g style={style}>
      <Block x={0} y={0} w={w} d={d} r={0.03} h={h} bevel={0.03} paint={paint} seat />
      {/* the long side: folded sheet let into a frame, and the word painted over the folds */}
      <OnFace face="left" at={[0, d, h]} data-paint={paint}>
        {outline ? (
          <path d={FOLDS} fill="none" />
        ) : (
          <>
            <g transform={`translate(${RAIL.post} ${RAIL.top})`}>
              <rect width={SIDE.w} height={SIDE.h} fill="color-mix(in oklab, var(--left) 90%, var(--right))" />
              <path d={DARK} fill="var(--right)" opacity={0.7} />
              <path d={PALE} fill="var(--top)" opacity={0.85} />
              <rect width={SIDE.w} height={0.06} fill="var(--seam)" opacity={0.32} />
              <path d={`M0 ${SIDE.h}H${SIDE.w}`} stroke="var(--rim)" strokeWidth={0.03} opacity={0.6} />
            </g>
            {[0.01, w - CAST - 0.01].flatMap((x) => [0.01, h - CAST - 0.01].map((y) => <Casting key={`${x}${y}`} x={x} y={y} />))}
          </>
        )}
        <Words x={0.42} y={h / 2 - 0.01} width={w - 0.84} size={0.74} weight={740} stretch={104} align="middle">
          {word}
        </Words>
        {outline ? null : <path d={DARK} transform={`translate(${RAIL.post} ${RAIL.top})`} fill="var(--right)" opacity={0.16} />}
      </OnFace>
      {/* the doors: two leaves, their lock bars and handles */}
      <OnFace face="right" at={[w, d, h]} data-paint={paint}>
        {outline ? (
          <path d={`M${d / 2} 0V${h}M${d * 0.26} 0.2V${h - 0.2}M${d * 0.74} 0.2V${h - 0.2}`} fill="none" />
        ) : (
          <>
            <rect x={0.13} y={0.13} width={d - 0.26} height={h - 0.28} fill="color-mix(in oklab, var(--right) 88%, var(--left))" stroke="var(--seam)" strokeWidth={0.025} strokeOpacity={0.6} />
            <path d={`M${d / 2} 0.13V${h - 0.15}`} stroke="var(--seam)" strokeWidth={0.04} />
            {[0.31, 0.56, d - 0.56, d - 0.31].map((x) => (
              <React.Fragment key={x}>
                <path d={`M${x + 0.03} 0.1V${h - 0.12}`} stroke="var(--seam)" strokeWidth={0.05} opacity={0.6} />
                <path d={`M${x} 0.1V${h - 0.12}`} stroke="var(--rim)" strokeWidth={0.045} opacity={0.8} />
              </React.Fragment>
            ))}
            <path d={`M0.31 ${h * 0.6}h0.2M${d - 0.56} ${h * 0.6}h0.2`} stroke="var(--rim)" strokeWidth={0.07} strokeLinecap="round" />
            {[0.01, d - CAST - 0.01].flatMap((x) => [0.01, h - CAST - 0.01].map((y) => <Casting key={`${x}${y}`} x={x} y={y} />))}
          </>
        )}
      </OnFace>
      <OnFace face="top" at={[0, 0, h]} data-paint={paint} data-shade="">
        <rect x={0.14} y={0.12} width={w - 0.28} height={d - 0.24} fill="none" stroke="var(--left)" strokeWidth={0.04} />
        <path d={ROOF} transform="translate(0.2 0.18)" fill="var(--left)" opacity={0.75} />
        {[0.12, w - 0.12].flatMap((x) => [0.12, d - 0.12].map((y) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={0.065} ry={0.04} fill="#101114" opacity={0.7} />))}
      </OnFace>
    </g>
  );
});

/* ————— what hangs from the trolley ————— */

/** The frame that locks to a container's four corners. 0 0 0 is the container's own top corner. */
const Spreader = React.memo(function Spreader() {
  const { w, d } = BOX;
  const m = d / 2;
  return (
    <>
      <Block x={0} y={0} w={0.24} d={d} r={0.03} h={0.2} bevel={0.03} paint="grey" />
      <Block x={0.24} y={m - 0.2} w={w - 0.48} d={0.4} r={0.02} h={0.2} bevel={0.03} paint="grey" />
      <Block x={w - 0.24} y={0} w={0.24} d={d} r={0.03} h={0.2} bevel={0.03} paint="grey" />
      <Block x={w / 2 - 0.68} y={m - 0.44} w={1.36} d={0.88} r={0.05} z={0.2} h={HEAD - 0.2} bevel={0.05} paint="charcoal" />
    </>
  );
});

const Cab = React.memo(function Cab() {
  const outline = useOutline();
  const [x, y, w, d, h] = [0.06, 2.02, 1.12, 1.24, 0.82];
  const z = TROLLEY - h;
  return (
    <>
      <Block x={x} y={y} w={w} d={d} r={0.08} z={z} h={h} bevel={0.04} paint="white" />
      <OnFace face="left" at={[x, y + d, z + h]}>
        <g data-paint="glass">
          <rect x={0.13} y={0.12} width={w - 0.26} height={0.46} rx={0.05} fill="var(--top)" />
          <path data-shade="" d="M0.45 0.12h0.3l-0.24 0.46h-0.3Z" fill="#ffffff" opacity={0.16} />
        </g>
      </OnFace>
      <OnFace face="right" at={[x + w, y + d, z + h]}>
        <g data-paint="glass">
          <rect x={0.13} y={0.12} width={d - 0.26} height={0.46} rx={0.05} fill="var(--left)" />
          {outline ? null : <path d="M0.62 0.12v0.46" stroke="#b9b6ae" strokeWidth={0.05} />}
        </g>
      </OnFace>
    </>
  );
});

/** The trolley itself, running on the beam's lower flange. */
const Carriage = React.memo(function Carriage() {
  return (
    <Block x={0} y={1.98} w={3.2} d={1.32} r={0.05} z={TROLLEY} h={G - TROLLEY} bevel={0.04} paint="charcoal" />
  );
});

/* ————— the crane ————— */

/** A leg that leans: the same outline at two values of x, seen from the front and the side. */
function Leg({ x, top, foot, lit }: { x: number; top: [number, number, number]; foot: [number, number, number]; lit: string }) {
  const at = (px: number, y: number, z: number) => iso([px, y, z], VIEW);
  const [t0, t1, tz] = top;
  const [f0, f1, fz] = foot;
  const edge = [at(x + POST, t1, tz), at(x + POST, f1, fz)];
  return (
    <g data-paint="accent">
      <path d={pathOf([at(x, t1, tz), edge[0]!, edge[1]!, at(x, f1, fz)], true)} fill={lit} />
      <path d={pathOf([edge[0]!, at(x + POST, t0, tz), at(x + POST, f0, fz), edge[1]!], true)} fill="var(--right)" />
      <path className="figure-rim" d={pathOf(edge)} style={{ opacity: 0.4 }} />
    </g>
  );
}

const SILL = { z: P + 0.3, h: 0.36 };
const Portal = React.memo(function Portal({ x }: { x: number }) {
  const outline = useOutline();
  const foot = SILL.z + SILL.h;
  const head = G - 0.42;
  return (
    <g style={CRANE}>
      {[0.55, 3.75].map((y) => (
        <React.Fragment key={y}>
          <Block x={x + 0.1} y={y} w={POST - 0.2} d={1} r={0.08} z={P + 0.05} h={0.3} bevel={0} paint="charcoal" />
          {outline ? null : (
            <OnFace face="right" at={[x + POST - 0.1, y + 1, P + 0.35]} data-paint="steel">
              {[0.26, 0.74].map((at) => (
                <g key={at}>
                  <circle cx={at} cy={0.17} r={0.13} fill="var(--right)" />
                  <circle cx={at} cy={0.17} r={0.05} fill="var(--seam)" />
                </g>
              ))}
            </OnFace>
          )}
        </React.Fragment>
      ))}
      <Block x={x} y={0.4} w={POST} d={4.5} r={0.04} z={SILL.z} h={SILL.h} bevel={0.04} paint="accent" />
      <Leg x={x} top={[1.98, 2.46, head]} foot={[0.75, 1.25, foot]} lit="color-mix(in oklab, var(--left) 82%, var(--right))" />
      <Block x={x + 0.08} y={1.72} w={POST - 0.16} d={1.84} r={0.02} z={P + 4.1} h={0.3} bevel={0.03} paint="accent" />
      <Leg x={x} top={[2.82, 3.3, head]} foot={[4.05, 4.55, foot]} lit="color-mix(in oklab, var(--left) 86%, var(--top))" />
      <Block x={x - 0.08} y={1.9} w={POST + 0.16} d={1.48} r={0.04} z={head} h={0.42} bevel={0.04} paint="accent" />
    </g>
  );
});

const Beam = React.memo(function Beam({ brand }: { brand: string }) {
  const outline = useOutline();
  return (
    <g style={CRANE}>
      {outline ? null : <Block x={0.1} y={2.08} w={16} d={1.12} r={0.02} z={G} h={0.1} bevel={0.02} paint="accent" />}
      <Block x={0.1} y={2.2} w={16} d={0.88} r={0.04} z={outline ? G : G + 0.1} h={outline ? BEAM : BEAM - 0.1} bevel={0.04} paint="accent" />
      <OnFace face="left" at={[0, 3.08, TOP]} data-paint="accent">
        {outline ? null : (
          <path d={[4.4, 8.1, 11.8].map((x) => `M${x} 0.06V${BEAM - 0.12}`).join("")} stroke="var(--seam)" strokeWidth={0.03} opacity={0.6} />
        )}
        <Words x={0.75} y={0.41} width={3.2} size={0.62} weight={760} stretch={112}>
          {brand}
        </Words>
      </OnFace>
    </g>
  );
});

/** The board: a black sign on two posts, standing on the beam. */
const Board = React.memo(function Board() {
  const { x, y, w, h, z } = BOARD;
  return (
    <>
      {[x + 0.9, x + w - 1.1].map((at) => (
        <Block key={at} x={at} y={y - 0.2} w={0.2} d={0.14} r={0.02} z={TOP} h={0.3} bevel={0} paint="steel" />
      ))}
      <Block x={x} y={y - 0.24} w={w} d={0.24} r={0.03} z={z} h={h} bevel={0.03} paint="charcoal" />
      <OnFace face="left" at={[x, y, z + h]} data-paint="glass">
        <rect data-shade="" x={0.09} y={0.09} width={w - 0.18} height={h - 0.18} rx={0.04} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.03} />
      </OnFace>
    </>
  );
});

function Beacon({ ref }: { ref: React.Ref<SVGGElement> }) {
  const outline = useOutline();
  const { x, y } = LAMP;
  return (
    <>
      {outline ? null : <Cylinder x={x} y={y} radius={0.3} z={TOP} h={0.12} bevel={0.02} paint="charcoal" />}
      <g style={GREEN.off}>
        <Cylinder x={x} y={y} radius={0.23} z={outline ? TOP : TOP + 0.12} h={outline ? 0.62 : 0.5} bevel={0.06} paint="accent" />
      </g>
      <g ref={ref} style={GREEN.on} data-shade="">
        <Cylinder x={x} y={y} radius={0.23} z={TOP + 0.12} h={0.5} bevel={0.06} paint="accent" />
      </g>
      <Cylinder x={x} y={y} radius={0.26} z={TOP + 0.62} h={0.1} bevel={0.04} paint="charcoal" />
    </>
  );
}

/* ————— the quay ————— */

const Quay = React.memo(function Quay({ dock }: { dock: string }) {
  const outline = useOutline();
  const view = useView();
  const stripe = (x: number) => {
    // the corners of a bay, painted on the concrete
    const [x0, x1, y0, y1, c] = [x - 0.14, x + BOX.w + 0.14, Y - 0.14, Y + BOX.d + 0.14, 0.42];
    return [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].map(([a, b, p, q]) => `M${a! + c * p!} ${b}H${a}V${b! + c * q!}`).join("");
  };
  return (
    <>
      <g style={CONCRETE}>
        <Block x={0} y={0} w={QUAY.w} d={QUAY.d} r={0.2} h={P} bevel={0.06} paint="accent" />
        <OnFace face="top" at={[0, 0, P]} data-paint="accent">
          <path d={stripe(LANE)} fill="none" stroke="#ffffff" strokeWidth={0.07} opacity={outline ? 1 : 0.85} />
          <path data-shade="" d={`M5.75 0.1V${QUAY.d - 0.06}M10 0.1V${QUAY.d - 0.06}`} stroke="var(--seam)" strokeWidth={0.025} opacity={0.35} />
        </OnFace>
        <OnFace face="left" at={[0, QUAY.d, P]} data-paint="accent">
          <Words x={3.2} y={P / 2 + 0.01} width={6} size={0.46} weight={660} stretch={108}>
            {dock}
          </Words>
        </OnFace>
      </g>
      {/* rubber fenders where a ship would lie */}
      {[1.1, 14.5].map((x) => (
        <OnFace key={x} face="left" at={[x, QUAY.d, P]} data-paint="rubber">
          <rect y={0.1} width={0.6} height={0.5} rx={0.07} fill="var(--left)" />
          <path data-shade="" d="M0.2 0.14V0.56M0.4 0.14V0.56" stroke="var(--rim)" strokeWidth={0.03} />
        </OnFace>
      ))}
      {/* the rails the whole crane runs on */}
      {FRAMES.map((x) => (
        <path
          key={x}
          data-shade=""
          data-paint="steel"
          d={pathOf([iso([x + 0.18, 0.12, P], view), iso([x + 0.34, 0.12, P], view), iso([x + 0.34, QUAY.d - 0.1, P], view), iso([x + 0.18, QUAY.d - 0.1, P], view)], true)}
          fill="var(--right)"
          stroke="var(--rim)"
          strokeWidth={0.6}
        />
      ))}
      {[4.4, 11.2].map((x) => (
        <React.Fragment key={x}>
          {outline ? null : <Cylinder x={x} y={4.66} radius={0.26} z={P} h={0.06} bevel={0} paint="charcoal" />}
          <Cylinder x={x} y={4.66} radius={0.16} z={P + 0.06} h={0.26} bevel={0} paint="charcoal" />
          <Cylinder x={x} y={4.66} radius={0.25} z={P + 0.3} h={0.14} bevel={0.05} paint="charcoal" />
        </React.Fragment>
      ))}
    </>
  );
});
