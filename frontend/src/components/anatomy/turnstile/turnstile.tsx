"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  during,
  ease,
  fade,
  type Feel,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  LiveText,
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
import { iso, pathOf, sideSeam, extrude, ringOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type TurnstileProps = FigureBaseProps & {
  /** on the display once somebody is let through */
  allow?: string;
  /** on the display when somebody is not */
  refuse?: string;
  /** on the display between people */
  waiting?: string;
  /** on the card that gets in */
  card?: string;
  /** on the card that does not */
  otherCard?: string;
  /** on the cabinet */
  brand?: string;
};

/*
  A lobby tripod turnstile: a stainless cabinet 1440 mm long, 370 wide and 940
  high, with 500 mm arms of 42 mm tube. One unit is 120 mm. The cards are drawn
  larger than life, so that they can be read.
*/
const L = 12;
const D = 3.1;
const R = 0.62;
const BASE = 0.34;
const WAIST = 4.1;
const HEAD = 7.5;
const H = 7.8;
const INSET = 0.24;

/*
  The arms are the edges of a cone. Its axis leans down and out of the cabinet by
  the cone's own half angle, so whichever arm comes to the top lies near level
  across the way, and the other two hang clear of the wall.
*/
const TILT = (40 * Math.PI) / 180;
const ARM = 4.35;
const BALL = 0.7;
const HUB: Point3 = [3.35, D + 1.02, 5.3];
const AXIS: Point3 = [0, Math.cos(TILT), -Math.sin(TILT)];
const UP: Point3 = [0, Math.sin(TILT), Math.cos(TILT)];
const THIRD = (Math.PI * 2) / 3;
/* it locks a little short of level, or two arms line up from where the reader stands */
const LOCK = -0.4;
const wayOf = (turn: number): Point3 => {
  const [c, s, k] = [Math.cos(turn) * Math.sin(TILT), Math.sin(turn) * Math.sin(TILT), Math.cos(TILT)];
  return [s, AXIS[1] * k + UP[1] * c, AXIS[2] * k + UP[2] * c];
};

const PAD = { x: 1.05, y: 0.5, w: 3, d: 2.1 };
const CARD = { w: 2.36, d: 1.5, h: 0.07 };
const CARD_AT: Point3 = [PAD.x + (PAD.w - CARD.w) / 2, PAD.y + (PAD.d - CARD.d) / 2, H + 0.12];
const HOVER = 0.95;
/* cards come and go level with the lid, from the side people come from */
const FROM = { x: -3.4, y: 3.4, z: 0.35 };
const SCREEN = { x: 5.15, z: 7.1, w: 6.05, h: 1.72 };

const along = (o: Point3, way: Point3, by: number): Point3 => [o[0] + way[0] * by, o[1] + way[1] * by, o[2] + way[2] * by];
const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, L, D, H),
    ...Array.from({ length: 24 }, (_, i) => along(HUB, wayOf((i / 24) * Math.PI * 2), ARM + 0.1)),
    ...cornersOf(CARD_AT[0] - 1, CARD_AT[1], H, CARD.w, CARD.d, 0.5),
  ],
  24,
);
const LOOK: Point3 = [Math.sqrt(3 / 8), Math.sqrt(3 / 8), 0.5];

const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cut = (a: Flat, b: Flat) => a[0] * b[1] - a[1] * b[0];
const unit = (a: Point3): Point3 => {
  const size = Math.hypot(...a) || 1;
  return [a[0] / size, a[1] / size, a[2] / size];
};
const cross = (a: Point3, b: Point3): Point3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ORIGIN = iso([0, 0, 0], VIEW);
/** a direction on screen */
const flat = (a: Point3): Flat => {
  const [x, y] = iso(a, VIEW);
  return [x - ORIGIN[0], y - ORIGIN[1]];
};
/** a length that faces the reader, on screen */
const FACING = Math.hypot(...flat(unit([1, -1, 0])));

/* ————— round steel ————— */

/** One turned step: from `a` to `b` along the axis, its radius at either end. */
type Turned = { a: number; b: number; r: number; to?: number; paint: Paint };

const LIGHT = unit([-0.45, 0.5, 0.95]);
/** satin steel facing `m`: the kit's light, with a bright line where it looks at the window */
const tone = (m: Point3) => {
  const lit = Math.round(Math.min(1, Math.max(0, (m[1] - m[0]) / 2 + 0.5)) * 100);
  const up = Math.round(Math.max(0, m[2]) ** 2 * 100);
  const gloss = Math.round(Math.max(0, dot(m, LIGHT)) ** 14 * 90);
  const under = Math.round(Math.max(0, -m[2]) ** 1.5 * 60);
  return `color-mix(in oklab, var(--rim) ${gloss}%, color-mix(in oklab, var(--seam) ${under}%, color-mix(in oklab, var(--top) ${up}%, color-mix(in oklab, var(--left) ${lit}%, var(--right)))))`;
};

const STOPS = Array.from({ length: 13 }, (_, i) => i / 12);
const offsetOf = (at: number) => (1 - Math.cos(at * Math.PI)) / 2;
const HALF = 14;
const point = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** The skin of a round bar pointing along `axis`: where it turns out of sight, and the tones from there to there. */
function skinOf(axis: Point3) {
  const toward = dot(axis, LOOK) > 0;
  const near: Point3 = toward ? axis : [-axis[0], -axis[1], -axis[2]];
  const p = unit(Math.abs(axis[2]) > 0.95 ? [1, 0, 0] : cross([0, 0, 1], axis));
  // square to the axis however close to upright it is
  const lean = dot(p, axis);
  const p1 = unit([p[0] - axis[0] * lean, p[1] - axis[1] * lean, p[2] - axis[2] * lean]);
  const q = cross(axis, p1);
  const [U, V, A] = [flat(p1), flat(q), flat(near)];
  const spot = (t: number): Flat => [U[0] * Math.cos(t) + V[0] * Math.sin(t), U[1] * Math.cos(t) + V[1] * Math.sin(t)];
  const facing = (t: number): Point3 => [0, 1, 2].map((k) => p1[k]! * Math.cos(t) + q[k]! * Math.sin(t)) as Point3;
  const edge = Math.atan2(cut(U, A), -cut(V, A));
  const side = Math.abs(cut(spot(edge + Math.PI / 2), A)) > Math.abs(cut(spot(edge), A)) ? edge + Math.PI / 2 : edge;
  const mid = spot(side + Math.PI / 2);
  const from = mid[0] * A[0] + mid[1] * A[1] < 0 ? side : side + Math.PI;
  const size = Math.hypot(...A) || 1;
  const over: Flat = [-A[1] / size, A[0] / size];
  const reach = spot(from)[0] * over[0] + spot(from)[1] * over[1];
  return {
    toward,
    near,
    spot,
    facing,
    from,
    over,
    reach,
    tones: STOPS.map((at) => {
      // polished steel goes dark where it turns away
      const rim = Math.round(Math.abs(2 * at - 1) ** 5 * 55);
      return `color-mix(in oklab, var(--seam) ${rim}%, ${tone(facing(from + at * Math.PI))})`;
    }),
  };
}

type Solid = { set: (o: Point3, axis: Point3) => void };

/** Something turned on a lathe, free to point anywhere: each step is a wall and the disc that ends it, far to near. */
function Lathe({ ref, steps }: { ref: React.Ref<Solid>; steps: Turned[] }) {
  const id = React.useId();
  const root = React.useRef<SVGGElement>(null);
  const paints = React.useMemo(() => [...new Set(steps.map((step) => step.paint))], [steps]);

  React.useImperativeHandle(ref, () => {
    let last = "";
    const widest = Math.max(...steps.map((step) => step.r));
    return {
      set(o, axis) {
        const key = [...o, ...axis].map((value) => value.toFixed(4)).join();
        if (!root.current || key === last) return;
        last = key;
        const { toward, near, spot, from, over, reach, tones } = skinOf(axis);
        const [cx, cy] = iso(o, VIEW);
        const [ax, ay] = flat(axis);
        const arc = (r: number, s: number, start: number) =>
          Array.from({ length: HALF + 1 }, (_, i) => {
            const [x, y] = spot(start + (Math.PI * i) / HALF);
            return point(cx + ax * s + x * r, cy + ay * s + y * r);
          });
        const walls = root.current.querySelectorAll<SVGPathElement>("[data-wall]");
        const discs = root.current.querySelectorAll<SVGPathElement>("[data-disc]");
        const end = tone(near);
        steps.forEach((_, i) => {
          const step = steps[toward ? i : steps.length - 1 - i]!;
          const [first, second] = toward ? [step.a, step.b] : [step.b, step.a];
          const [r0, r1] = toward ? [step.r, step.to ?? step.r] : [step.to ?? step.r, step.r];
          const [wall, disc] = [walls[i]!, discs[i]!];
          wall.setAttribute("d", `M${[...arc(r0, first, from), ...arc(r1, second, from + Math.PI)].join("L")}Z`);
          disc.setAttribute("d", `M${[...arc(r1, second, from), ...arc(r1, second, from + Math.PI)].join("L")}Z`);
          wall.setAttribute("fill", `url(#${id}${step.paint})`);
          wall.dataset.paint = disc.dataset.paint = step.paint;
          disc.style.fill = end;
        });
        root.current.querySelectorAll("linearGradient").forEach((line) => {
          line.setAttribute("x1", String(cx + over[0] * reach * widest));
          line.setAttribute("y1", String(cy + over[1] * reach * widest));
          line.setAttribute("x2", String(cx - over[0] * reach * widest));
          line.setAttribute("y2", String(cy - over[1] * reach * widest));
          [...line.children].forEach((stop, i) => ((stop as SVGStopElement).style.stopColor = tones[i]!));
        });
      },
    };
  }, [steps, id]);

  return (
    <g ref={root}>
      {paints.map((paint) => (
        <linearGradient key={paint} id={`${id}${paint}`} data-paint={paint} gradientUnits="userSpaceOnUse">
          {STOPS.map((at) => (
            <stop key={at} offset={offsetOf(at)} />
          ))}
        </linearGradient>
      ))}
      {steps.map((_, i) => (
        <React.Fragment key={i}>
          <path data-wall="" />
          <path data-disc="" />
        </React.Fragment>
      ))}
    </g>
  );
}

/* a collar meets the ball in a flat circle, this far out */
const COLLAR = 0.29;
const SEAT = Math.sqrt(BALL ** 2 - COLLAR ** 2) - 0.02;
const TUBE = 0.185;
const ARM_STEPS: Turned[] = [
  { a: SEAT, b: 1.02, r: COLLAR, paint: "steel" },
  { a: 1.02, b: 1.08, r: COLLAR, to: COLLAR - 0.06, paint: "steel" },
  { a: 1.08, b: ARM - 0.26, r: TUBE, paint: "steel" },
  { a: ARM - 0.26, b: ARM - 0.07, r: TUBE + 0.015, paint: "charcoal" },
  { a: ARM - 0.07, b: ARM - 0.02, r: TUBE + 0.015, to: TUBE - 0.02, paint: "charcoal" },
  { a: ARM - 0.02, b: ARM, r: TUBE - 0.02, to: TUBE - 0.08, paint: "charcoal" },
];
const ARM_LINES: Turned[] = [
  { a: SEAT, b: 1.06, r: COLLAR, paint: "steel" },
  { a: 1.06, b: ARM - 0.24, r: TUBE, paint: "steel" },
  { a: ARM - 0.24, b: ARM, r: TUBE, paint: "charcoal" },
];

/* ————— the loop ————— */

const DIP = 0.3;
const GLIDE = 0.62;
const LEAVE = 0.55;
/* each card: when it comes, when it touches, when it goes */
const NO = { in: 0.25, tap: 0.25 + GLIDE + DIP, out: 2.75 };
const YES = { in: 3.45, tap: 3.45 + GLIDE + DIP, out: 8.8 };
const KNOCK = NO.tap + 0.22;
const TURN = YES.tap + 0.3;
const SWING = 0.95;
const STILL = TURN + SWING + 0.75;
const DURATION = YES.out + LEAVE + 0.35;

/** Pushed, carried over the top, and stopped by the lock: a third of a turn that ends with some speed left. */
const LAND = 0.85;
const third = (t: number) => {
  if (t <= 0) return 0;
  if (t < SWING) {
    const u = t / SWING;
    return (3 - LAND) * u * u + (LAND - 2) * u ** 3;
  }
  const after = t - SWING;
  return 1 + (LAND / SWING / 19) * Math.exp(-10 * after) * Math.sin(19 * after);
};
/** walking into a locked arm */
const knock = (t: number) => (t <= 0 ? 0 : 0.17 * Math.exp(-8.5 * t) * Math.sin(17 * t));

/** where a card is: 0 0 0 on the pad */
const cardAt = (now: number, { in: start, tap, out }: typeof NO) => {
  const come = during(now, start, GLIDE, ease.out);
  const dip = during(now, tap - DIP, DIP, (t) => t * t * (3 - 2 * t));
  const lift = during(now, out, 0.26);
  const go = during(now, out + 0.16, LEAVE - 0.16, ease.in);
  return {
    x: FROM.x * (1 - come + go),
    y: FROM.y * (1 - come + go),
    z: HOVER * (1 - dip + lift) + FROM.z * (1 - come + go),
    // solid whenever it is over the cabinet
    shown: during(now, start - 0.1, 0.14, ease.linear) - during(now, out + LEAVE - 0.08, 0.12, ease.linear),
  };
};

type Phase = "wait" | "no" | "yes";
const phaseAt = (now: number): Phase =>
  now >= NO.tap + 0.06 && now < NO.out + 0.24 ? "no" : now >= YES.tap + 0.06 && now < YES.out + 0.14 ? "yes" : "wait";

const GIVE: Feel = [260, 13];
const GREEN = "#2fce7c";
const RED = "#f4483f";
const LAMP = { wait: "#e9edf0", no: RED, yes: GREEN };

export function Turnstile({
  allow = "Welcome",
  refuse = "Members only",
  waiting = "Tap your card",
  card = "Member",
  otherCard = "Guest",
  brand = "Acme",
  accent = "#2f6fde",
  playing = true,
  outline = false,
  ...rest
}: TurnstileProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const hub = React.useRef<SVGGElement>(null);
  const ball = React.useRef<SVGGElement>(null);
  const arms = React.useRef<(SVGGElement | null)[]>([]);
  const bars = React.useRef<(Solid | null)[]>([]);
  const onWall = React.useRef<SVGPathElement>(null);
  const onFloor = React.useRef<SVGPathElement>(null);
  const cards = React.useRef<(SVGGElement | null)[]>([]);
  const shades = React.useRef<(SVGGElement | null)[]>([]);
  const order = React.useRef("");
  const clock = React.useRef(STILL);
  const once = React.useRef(false);
  const [phase, setPhase] = React.useState<Phase>("yes");
  const parts = useParts();

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      // asked for again: the card that is there lifts and taps, and never leaves
      if (once.current && now >= YES.out + 0.26) {
        once.current = false;
        jump(YES.tap - DIP);
        return;
      }
      clock.current = now;
      setPhase(phaseAt(now));

      const turn = third(now - TURN) * THIRD + knock(now - KNOCK) + parts.at("arm") * 0.085;
      const ways = [0, 1, 2].map((i) => wayOf(LOCK + turn + i * THIRD));
      ways.forEach((way, i) => bars.current[i]?.set(HUB, way));
      // they all start in the ball, so how far one points at the reader is all that decides what covers what
      const near = ways.map((way) => dot(way, LOOK));
      const sorted = [0, 1, 2].sort((a, b) => near[a]! - near[b]!);
      const back = sorted.filter((i) => near[i]! < 0);
      const key = [...back, "ball", ...sorted.filter((i) => near[i]! >= 0)].join();
      if (key !== order.current && hub.current && ball.current) {
        order.current = key;
        key.split(",").forEach((name) => {
          const el = name === "ball" ? ball.current : arms.current[+name];
          if (el) hub.current!.append(el);
        });
      }
      const drop = (way: Point3, floor: boolean) =>
        pathOf(
          [0.3, ARM - 0.15].map((s) => {
            const [x, y, z] = along(HUB, way, s);
            return iso(floor ? [x + z * 0.12, y - z * 0.12, 0] : [x + (y - D) * 0.3, D, z - (y - D) * 0.75], VIEW);
          }),
        );
      onWall.current?.setAttribute("d", ways.map((way) => drop(way, false)).join(""));
      onFloor.current?.setAttribute("d", ways.map((way) => drop(way, true)).join(""));

      [NO, YES].forEach((one, i) => {
        const { x, y, z, shown } = cardAt(now, one);
        const rest = Math.max(0, 1 - z / HOVER);
        const up = z + rest * (parts.at("card") * 0.42);
        const el = cards.current[i];
        place(el, VIEW, [x, y, up]);
        fade(el, shown, outline);
        if (el) el.style.display = shown > 0 ? "" : "none";
        const shade = shades.current[i];
        place(shade, VIEW, [x + up * 0.16, y - up * 0.1, 0]);
        // it has nothing to fall on until the card is over the lid
        if (shade) shade.style.opacity = String(shown * Math.max(0, 1 - up * 0.42) * Math.max(0, 1 + x / 1.1));
      });
    },
  });

  const again = () => {
    const now = clock.current;
    if (now >= YES.in && now < YES.tap + 0.1) return;
    if (now >= YES.tap && now < YES.out) {
      once.current = true;
      jump(YES.out);
    } else if (now >= NO.in && now < NO.out) jump(NO.out);
    else if (now < NO.in || now >= YES.out + LEAVE) jump(YES.in);
  };

  const line = { wait: waiting, no: refuse, yes: allow }[phase];
  const spoken = [`card ${card}`, allow, `card ${otherCard}`, refuse, brand].filter(Boolean).join(", ");

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A turnstile letting the right people in: ${spoken}`}
      layer={
        <LiveText face="left" at={[SCREEN.x + 1.84, D, SCREEN.z - 0.26]} width={SCREEN.w - 2.4} height={1.2} size={0.76} weight={640} stretch={106}>
          {line}
        </LiveText>
      }
    >
      <Shadow x={INSET} y={INSET} w={L - INSET * 2} d={D - INSET * 2} r={R} />
      <path
        ref={onFloor}
        data-shade=""
        fill="none"
        stroke="var(--shadow)"
        strokeWidth={13}
        strokeLinecap="round"
        style={{ opacity: "calc(var(--shadow-strength) * 0.36)", filter: "blur(7px)", pointerEvents: "none" }}
      />
      <Cabinet brand={brand} />
      <Wall>
        <path
          ref={onWall}
          data-shade=""
          fill="none"
          stroke="#1a1d24"
          strokeWidth={11}
          strokeLinecap="round"
          style={{ opacity: 0.2, filter: "blur(4px)", pointerEvents: "none" }}
        />
      </Wall>
      <Boss />
      <Display phase={phase} />
      <Reader phase={phase} />

      <g ref={hub}>
        <g ref={ball}>
          <Ball />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} ref={(el) => void (arms.current[i] = el)}>
            <Lathe ref={(el) => void (bars.current[i] = el)} steps={outline ? ARM_LINES : ARM_STEPS} />
          </g>
        ))}
      </g>

      {/* where the arms rest; the arms themselves would swing out from under the pointer */}
      <g {...parts.hover("arm", GIVE)} onClick={again} style={{ cursor: "pointer" }}>
        <path
          d={[0, 1, 2].map((i) => pathOf([iso(HUB, VIEW), iso(along(HUB, wayOf(LOCK + i * THIRD), ARM), VIEW)])).join("")}
          fill="none"
          stroke="transparent"
          strokeWidth={34}
          strokeLinecap="round"
        />
      </g>

      {[otherCard, card].map((word, i) => (
        <React.Fragment key={i}>
          <g ref={(el) => void (shades.current[i] = el)}>
            <Cast x={CARD_AT[0]} y={CARD_AT[1] + 0.03} w={CARD.w + 0.06} d={CARD.d + 0.02} r={0.16} z={CARD_AT[2]} />
          </g>
          <g ref={(el) => void (cards.current[i] = el)}>
            <Card word={word} paint={i ? "accent" : "paper"} />
          </g>
        </React.Fragment>
      ))}
      <g {...parts.hover("card", FEEL.loose)} onClick={again} style={{ cursor: "pointer" }}>
        <path
          d={pathOf(
            (
              [
                [0, 0, 0.5],
                [CARD.w, 0, 0.5],
                [CARD.w, 0, 0],
                [CARD.w, CARD.d, 0],
                [0, CARD.d, 0],
                [0, CARD.d, 0.5],
              ] as Point3[]
            ).map(([x, y, z]) => iso([CARD_AT[0] + x, CARD_AT[1] + y, CARD_AT[2] + z], VIEW)),
            true,
          )}
          fill="transparent"
        />
      </g>
    </Figure>
  );
}

/** Clips to the long side of the cabinet. */
function Wall({ children }: { children: React.ReactNode }) {
  const id = React.useId();
  const at = (x: number, z: number) => iso([x, D, z], VIEW);
  return (
    <g clipPath={`url(#${id})`}>
      <clipPath id={id}>
        <path d={pathOf([at(R * 0.4, HEAD), at(L - R * 0.4, HEAD), at(L - R * 0.4, BASE + 0.1), at(R * 0.4, BASE + 0.1)], true)} />
      </clipPath>
      {children}
    </g>
  );
}

const Cabinet = React.memo(function Cabinet({ brand }: { brand: string }) {
  const outline = useOutline();
  const id = React.useId();
  // in lines the lid is flush, or its edge would run along the head's
  const lid = outline ? 0 : 0.05;
  const low = { x: INSET, y: INSET, w: L - INSET * 2, d: D - INSET * 2, r: R - 0.1 };
  return (
    <>
      <defs>
        {/* the window, drawn out along the grain of the steel */}
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.12">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity={0.05} />
          <stop offset="0.56" stopColor="#ffffff" stopOpacity={0.42} />
          <stop offset="0.72" stopColor="#ffffff" stopOpacity={0.12} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`${id}s`}>
          <path d={extrude(ringOf(low), BASE, WAIST - BASE, VIEW).fill} />
        </clipPath>
      </defs>

      <Block x={0.42} y={0.42} w={L - 0.84} d={D - 0.84} r={0.4} h={BASE} bevel={0} paint="charcoal" />
      <Block {...low} z={BASE} h={WAIST - BASE} bevel={0} paint="steel" seat />
      {/* the head stands out over the foot */}
      <g clipPath={`url(#${id}s)`} data-shade="">
        <path d={sideSeam(low, WAIST - 0.1, VIEW)} fill="none" stroke="#1d2128" strokeWidth={17} style={{ opacity: 0.5, filter: "blur(5px)" }} />
      </g>
      <OnFace face="left" at={[0, D - INSET, WAIST]} data-paint="steel">
        <rect x={INSET + low.r} width={L - (INSET + low.r) * 2} height={WAIST - BASE} fill={`url(#${id})`} data-shade="" />
        <Words x={SCREEN.x} y={2} width={SCREEN.w} size={0.95} weight={740} stretch={112} finish={outline ? "print" : "engrave"}>
          {brand}
        </Words>
      </OnFace>
      <OnFace face="right" at={[L - INSET, D - INSET, WAIST]} data-paint="steel">
        {Array.from({ length: 5 }, (_, i) => (
          <Recess key={i} face="right" x={0.72} y={1.5 + i * 0.3} w={D - INSET * 2 - 1.44} h={0.12} r={0.06} depth={0.06} paint="steel" floor="black" />
        ))}
      </OnFace>

      <Block x={0} y={0} w={L} d={D} r={R} z={WAIST} h={HEAD - WAIST} bevel={0.04} paint="steel" />
      <OnFace face="left" at={[0, D, HEAD]} data-paint="steel">
        <rect x={R} width={L - R * 2} height={HEAD - WAIST} fill={`url(#${id})`} data-shade="" />
      </OnFace>
      {/* the end: a lock for whoever empties it, between two screws */}
      <OnFace face="right" at={[L, D, HEAD]} data-paint="steel">
        <Screw x={D / 2} y={0.62} r={0.12} turn={24} />
        <Screw x={D / 2} y={HEAD - WAIST - 0.5} r={0.12} turn={70} />
        <circle cx={D / 2} cy={1.72} r={0.34} fill="var(--seam)" opacity={0.5} data-shade="" />
        <circle cx={D / 2} cy={1.72} r={0.29} fill="var(--top)" />
        <path d={`M${D / 2} 1.6V1.84`} stroke="var(--seam)" strokeWidth={0.09} strokeLinecap="round" />
      </OnFace>

      <Block x={lid} y={lid} w={L - lid * 2} d={D - lid * 2} r={R - lid} z={HEAD} h={H - HEAD} bevel={0.07} paint="glass" />
      {/* the polished edge of the glass, which keeps it off a dark page */}
      <g data-paint="glass" data-shade="">
        <path d={extrude(ringOf({ x: 0.1, y: 0.1, w: L - 0.2, d: D - 0.2, r: R - 0.1 }), H, 0, VIEW).top} fill="none" stroke="var(--rim)" strokeWidth={1.1} />
      </g>
    </>
  );
});

/** What the hub turns in: a steel barrel leaning out of the wall. It is cut where it meets it. */
const Boss = React.memo(function Boss() {
  const id = React.useId();
  const outline = useOutline();
  const { body, taper, ring, line, tones } = React.useMemo(() => {
    const { spot, facing, from, over, reach, tones } = skinOf(AXIS);
    const [cx, cy] = iso(HUB, VIEW);
    const [ax, ay] = flat(AXIS);
    const at = (r: number, s: number, t: number): Flat => [cx + ax * s + spot(t)[0] * r, cy + ay * s + spot(t)[1] * r];
    // how far back along the barrel the wall is, all the way round
    const wall = (r: number, t: number) => (D - HUB[1] - facing(t)[1] * r) / AXIS[1];
    const turn = (start: number, sweep: number, to: (t: number) => Flat) => Array.from({ length: 25 }, (_, i) => to(start + (sweep * i) / 24));
    const r = 0.82;
    // it closes in on the ball, and ends on its surface
    const [neck, end] = [-0.62, -0.26];
    const small = Math.sqrt(BALL ** 2 - end ** 2) + 0.02;
    return {
      body: pathOf([...turn(from, Math.PI, (t) => at(r, wall(r, t), t)), ...turn(from + Math.PI, Math.PI, (t) => at(r, neck, t))], true),
      taper: pathOf([...turn(from, Math.PI, (t) => at(r, neck, t)), ...turn(from + Math.PI, Math.PI, (t) => at(small, end, t))], true),
      ring: pathOf(turn(from, Math.PI * 2, (t) => at(r + 0.055, wall(r + 0.055, t), t)), true),
      line: {
        x1: cx + over[0] * reach * r,
        y1: cy + over[1] * reach * r,
        x2: cx - over[0] * reach * r,
        y2: cy - over[1] * reach * r,
      },
      tones,
    };
  }, []);
  return (
    <g data-paint="steel">
      <linearGradient id={id} gradientUnits="userSpaceOnUse" {...line}>
        {STOPS.map((stop, i) => (
          <stop key={stop} offset={offsetOf(stop)} style={{ stopColor: tones[i] }} />
        ))}
      </linearGradient>
      {outline ? null : <path d={ring} fill="var(--seam)" data-paint="rubber" />}
      <path d={body} fill={`url(#${id})`} />
      <path d={taper} fill={`url(#${id})`} />
      <path d={taper} fill="var(--seam)" opacity={0.16} data-shade="" />
    </g>
  );
});

/** The ball the arms are screwed into. */
const Ball = React.memo(function Ball() {
  const id = React.useId();
  const [cx, cy] = iso(HUB, VIEW);
  const r = BALL * FACING;
  return (
    <g data-paint="steel">
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx - r * 0.3} cy={cy - r * 0.42} r={r * 1.45}>
        <stop offset="0" style={{ stopColor: "var(--rim)" }} />
        <stop offset="0.2" style={{ stopColor: "var(--top)" }} />
        <stop offset="0.55" style={{ stopColor: "var(--left)" }} />
        <stop offset="0.86" style={{ stopColor: "var(--right)" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 55%, var(--seam))" }} />
      </radialGradient>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </g>
  );
});

/* an arrow the way people go, a cross, and a card held to a reader */
const ARROW = "M-0.27 0H0.27M0.04 -0.25L0.29 0L0.04 0.25";
const CROSS = "M-0.2 -0.2L0.2 0.2M0.2 -0.2L-0.2 0.2";
const WAVES = "M-0.2 -0.13A0.2 0.2 0 0 1 -0.2 0.13M-0.03 -0.23A0.34 0.34 0 0 1 -0.03 0.23M0.14 -0.33A0.48 0.48 0 0 1 0.14 0.33";

const Display = React.memo(function Display({ phase }: { phase: Phase }) {
  const id = React.useId();
  const outline = useOutline();
  const colour = LAMP[phase];
  const { x, z, w, h } = SCREEN;
  return (
    <OnFace face="left" at={[x, D, z]}>
      <Recess face="left" w={w} h={h} r={0.2} depth={0.07} paint="steel" floor="glass" />
      <g transform={`translate(0.98 ${h / 2})`}>
        <radialGradient id={id}>
          <stop offset="0.5" style={{ stopColor: colour, stopOpacity: 0.42 }} />
          <stop offset="1" style={{ stopColor: colour, stopOpacity: 0 }} />
        </radialGradient>
        {phase === "wait" ? null : <circle r={0.84} fill={`url(#${id})`} data-shade="" />}
        <circle r={0.52} fill={phase === "wait" ? "#23262b" : colour} />
        <path
          d={{ wait: WAVES, no: CROSS, yes: ARROW }[phase]}
          fill="none"
          stroke={phase === "wait" ? colour : "#ffffff"}
          strokeWidth={phase === "wait" ? 0.09 : 0.14}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={outline ? ({ "--line-width": 1.6 } as React.CSSProperties) : undefined}
        />
      </g>
      <clipPath id={`${id}c`}>
        <rect width={w} height={h} rx={0.2} />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        <Glare w={w} h={h} from={0.62} />
      </g>
    </OnFace>
  );
});

/** The pad a card is held to, with a line of light round it. */
const Reader = React.memo(function Reader({ phase }: { phase: Phase }) {
  const outline = useOutline();
  const edge = 0.15;
  return (
    <>
      <Block x={PAD.x} y={PAD.y} w={PAD.w} d={PAD.d} r={0.3} z={outline ? H + 0.12 : H} h={outline ? 0 : 0.12} bevel={0.05} paint="charcoal" />
      <OnFace face="top" at={[PAD.x, PAD.y, H + 0.12]} data-paint="charcoal">
        <rect
          x={edge}
          y={edge}
          width={PAD.w - edge * 2}
          height={PAD.d - edge * 2}
          rx={0.2}
          fill="none"
          stroke={LAMP[phase]}
          strokeWidth={0.07}
          opacity={phase === "wait" ? 0.55 : 1}
          data-shade=""
        />
        <path d={WAVES} opacity={outline && phase !== "wait" ? 0 : 1} transform={`translate(${PAD.w / 2} ${PAD.d / 2}) scale(1.35)`} fill="none" stroke="var(--print)" strokeWidth={0.08} strokeLinecap="round" />
      </OnFace>
    </>
  );
});

const Card = React.memo(function Card({ word, paint }: { word: string; paint: Paint }) {
  const outline = useOutline();
  const [x, y, z] = CARD_AT;
  const h = outline ? 0 : CARD.h;
  return (
    <>
      <Block x={x} y={y} w={CARD.w} d={CARD.d} r={0.17} z={z} h={h} bevel={outline ? 0 : 0.02} paint={paint} />
      <OnFace face="top" at={[x, y, z + h]} data-paint={paint}>
        {/* the slot a clip goes through */}
        <rect x={CARD.w / 2 - 0.26} y={0.16} width={0.52} height={0.12} rx={0.06} fill="#17191d" />
        <Words x={0.2} y={0.86} width={CARD.w - 0.4} size={0.66} weight={720} stretch={104} align="middle">
          {word}
        </Words>
      </OnFace>
    </>
  );
});
