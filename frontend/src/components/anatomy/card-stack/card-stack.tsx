"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  Recess,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type CardStackProps = FigureBaseProps & {
  /** up to three, front to back: a name, and the small line beside it */
  cards?: { label: string; value: string }[];
  /** the name pressed into every card */
  holder?: string;
  brand?: string;
};

const CARDS = [
  { label: "Starter", value: "$9 a month" },
  { label: "Team", value: "$29 a month" },
  { label: "Studio", value: "$79 a month" },
];

/*
  A desk stand for metal cards: a block of machined aluminium, 104 x 60 x 14 mm,
  with one open pocket. The cards are the real size, 85.6 x 54 mm with 3 mm
  corners, and 1.8 mm thick. One unit is 10 mm.
*/
const STAND = { w: 10.4, d: 6, h: 1.4, r: 0.7 };
const FOOT = 0.14;
const CARD = { w: 8.56, h: 5.4, r: 0.32, thick: 0.18 };
const CARD_X = (STAND.w - CARD.w) / 2;
const POCKET = { x: CARD_X - 0.17, y: 0.78, w: CARD.w + 0.34, d: 4.32, r: 0.26 };
const LIP = `M${POCKET.r} ${POCKET.d}H${POCKET.w - POCKET.r}A${POCKET.r} ${POCKET.r} 0 0 0 ${POCKET.w} ${POCKET.d - POCKET.r}V${POCKET.r}`;

/* the pocket's floor climbs toward the back, so each name clears the card in front */
const GAP = 1.8;
const CLIMB = 0.3;
const LEAN = 0.17;
/** where the foot of a card stands, and how far it leans back */
type Pose = { y: number; z: number; lean: number };
const slotAt = (slot: number): Pose => ({ y: 4.75 - GAP * slot, z: 0.38 + CLIMB * slot, lean: LEAN });

/* the front card's way round: up, tipped back over the others, down behind them.
   These times keep it 3 mm or more clear of every other card, all the way */
const OVER = { z: 6.36, lean: 1.47 };
const TURN = 1.73;
const sine = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

const roundAt = (t: number, last: number): Pose => {
  const [from, to] = [slotAt(0), slotAt(last)];
  const down = during(t, 1.03, 0.61, sine);
  return {
    y: mix(from.y, to.y, during(t, 0.57, 0.71, sine)),
    z: mix(mix(from.z, OVER.z, during(t, 0, 0.8, sine)), to.z, down),
    lean: mix(LEAN, OVER.lean, during(t, 0.2, 0.65, sine) - during(t, 1.08, 0.65, sine)),
  };
};
/** how far the card in `slot` has stepped forward */
const stepAt = (t: number, slot: number) => during(t, 0.48 + (slot - 1) * 0.07, 0.44, sine);
const forwardAt = (t: number, slot: number): Pose => {
  const step = stepAt(t, slot);
  const at = slotAt(slot - step);
  return { ...at, z: at.z + 0.16 * Math.sin(Math.PI * step) };
};

const topOf = ({ y, z, lean }: Pose): Flat => [y - CARD.h * Math.sin(lean), z + CARD.h * Math.cos(lean)];
const COVERED: Point3[] = [
  ...cornersOf(0, 0, -FOOT, STAND.w, STAND.d, STAND.h + FOOT),
  ...Array.from({ length: 29 }, (_, i) => roundAt((i / 28) * TURN, 2)).flatMap((pose) =>
    [CARD_X, CARD_X + CARD.w].flatMap((x): Point3[] => [[x, pose.y, pose.z], [x, ...topOf(pose)]]),
  ),
];
/* mirrored left to right about the stand, so that is what sits in the middle */
const SIDE = (STAND.w - STAND.d) / 2;
const VIEW = viewOf([...COVERED, ...COVERED.map(([x, y, z]): Point3 => [y + SIDE, x - SIDE, z])], 24);

/* ————— a leaning plane: x runs along +x, y down the card ————— */

const [OX, OY] = iso([0, 0, 0], VIEW);
const along = (by: Point3): Flat => {
  const [x, y] = iso(by, VIEW);
  return [x - OX, y - OY];
};
const ACROSS = along([1, 0, 0]);
const poseMatrix = (pose: Pose) => {
  const [y, z] = topOf(pose);
  const down = along([0, Math.sin(pose.lean), -Math.cos(pose.lean)]);
  return `matrix(${[...ACROSS, ...down, ...iso([CARD_X, y, z], VIEW)].map((value) => value.toFixed(4)).join(" ")})`;
};

const RING = ringOf({ x: 0, y: 0, w: CARD.w, d: CARD.h, r: CARD.r }, 6);
const hullOf = (points: Plane[]) => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Plane[]) => {
    const out: Plane[] = [];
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
/** the card's thickness, as it shows behind its face at this lean */
const edgeOf = (lean: number) => {
  const down = along([0, Math.sin(lean), -Math.cos(lean)]);
  const back = along([0, -Math.cos(lean) * CARD.thick, -Math.sin(lean) * CARD.thick]);
  const size = ACROSS[0] * down[1] - ACROSS[1] * down[0];
  const dx = (back[0] * down[1] - back[1] * down[0]) / size;
  const dy = (ACROSS[0] * back[1] - ACROSS[1] * back[0]) / size;
  const all = hullOf([...RING, ...RING.map(([x, y]): Plane => [x + dx, y + dy])]);
  return `M${all.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`;
};

/** whether card `a` is nearer the reader than `b`, measured where one could cover the other */
const isNearer = (a: Pose, b: Pose) => {
  const ends = (pose: Pose) =>
    [[pose.y, pose.z], topOf(pose)].map(([y, z]) => ({ on: y! * 0.5 - z! * 0.612, near: y! * 0.612 + z! * 0.5 })).sort((p, q) => p.on - q.on);
  const [p, q] = [ends(a), ends(b)];
  const on = (Math.max(p[0]!.on, q[0]!.on) + Math.min(p[1]!.on, q[1]!.on)) / 2;
  const at = (line: typeof p) => mix(line[0]!.near, line[1]!.near, (on - line[0]!.on) / (line[1]!.on - line[0]!.on || 1));
  return at(p) > at(q);
};

/* a card in the pocket is hidden by the two near lips, and by nothing above them */
const ABOVE = (() => {
  const [right, front] = [POCKET.x + POCKET.w, POCKET.y + POCKET.d];
  const corner = Array.from({ length: 9 }, (_, i): Point3 => {
    const turn = (i / 8) * (Math.PI / 2);
    return [right - POCKET.r * (1 - Math.sin(turn)), front - POCKET.r * (1 - Math.cos(turn)), STAND.h];
  });
  const lip = [[-40, front, STAND.h] as Point3, ...corner, [right, -40, STAND.h] as Point3].map((p) => iso(p, VIEW));
  return pathOf([...lip, [lip.at(-1)![0], -2000], [lip[0]![0], -2000]], true);
})();

/* ————— the face of a card ————— */

const CHIP = { x: 0.74, y: 2.08, w: 1.16, h: 0.9 };
const CHIP_LINES = [
  `M0 ${CHIP.h / 3}H0.36M0 ${(CHIP.h * 2) / 3}H0.36M${CHIP.w} ${CHIP.h / 3}H${CHIP.w - 0.36}M${CHIP.w} ${(CHIP.h * 2) / 3}H${CHIP.w - 0.36}`,
  `M0.36 0V${CHIP.h}M${CHIP.w - 0.36} 0V${CHIP.h}`,
].join("");
const waves = (parts: number[]) =>
  parts
    .map((r) => {
      const [c, s] = [r * Math.cos(0.62), r * Math.sin(0.62)];
      return `M${c} ${-s}A${r} ${r} 0 0 1 ${c} ${s}`;
    })
    .join("");
const EDGE = 0.74;
const INNER = CARD.w - EDGE * 2;

/** Letters pressed up through the card from behind, tipped with its ink. */
function Raised({ children, ...set }: { x: number; y: number; width: number; size: number; children: string }) {
  const type = { weight: 640, stretch: 110 };
  return (
    <>
      <Words {...set} {...type} x={set.x + 0.03} y={set.y + 0.045} aria-hidden="true" data-shade="" style={{ fill: "var(--right)" }}>
        {children}
      </Words>
      <Words {...set} {...type}>
        {children}
      </Words>
    </>
  );
}

function CardFace({ name, line, holder, clip }: { name: string; line: string; holder: string; clip: string }) {
  const outline = useOutline();
  const id = React.useId();
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: "var(--top)" }} />
        <stop offset="1" style={{ stopColor: "var(--left)" }} />
      </linearGradient>
      <rect width={CARD.w} height={CARD.h} rx={CARD.r} fill={`url(#${id})`} />
      <g clipPath={`url(#${clip})`} data-shade="">
        <path d={`M5.3 0C5.6 2.5 6.7 4.3 ${CARD.w} 5V0Z`} fill="var(--right)" opacity={0.22} />
      </g>
      <rect
        x={0.025}
        y={0.025}
        width={CARD.w - 0.05}
        height={CARD.h - 0.05}
        rx={CARD.r - 0.025}
        fill="none"
        stroke="var(--rim)"
        strokeWidth={0.04}
        opacity={0.75}
        data-shade=""
      />
      <Words x={EDGE} y={0.8} width={INNER * 0.5} size={0.92} weight={720} stretch={108}>
        {name}
      </Words>
      <Words x={EDGE + INNER * 0.58} y={0.82} width={INNER * 0.42} size={0.56} weight={580} stretch={104} align="end">
        {line}
      </Words>
      <g transform={`translate(${CHIP.x} ${CHIP.y})`} data-paint="brass">
        <rect width={CHIP.w} height={CHIP.h} rx={0.17} fill="var(--top)" />
        <path d={CHIP_LINES} fill="none" stroke="var(--right)" strokeWidth={0.045} />
        <rect width={CHIP.w} height={CHIP.h} rx={0.17} fill="none" stroke="var(--right)" strokeWidth={0.045} />
      </g>
      <path
        d={waves(outline ? [0.2, 0.4, 0.6] : [0.16, 0.3, 0.44, 0.58])}
        transform={`translate(${CHIP.x + CHIP.w + 0.24} ${CHIP.y + CHIP.h / 2})`}
        fill="none"
        stroke="var(--print)"
        strokeWidth={0.065}
        strokeLinecap="round"
      />
      <Raised x={EDGE} y={3.92} width={INNER * 0.72} size={0.56}>
        {holder}
      </Raised>
    </>
  );
}

/* ————— the loop: every card gets its turn, and the first comes back ————— */

const STOCK: Paint[] = ["accent", "white", "black"];
const START = 0.5;
const PITCH = TURN + 0.75;
const HOLD = 2.7;

export function CardStack({
  cards = CARDS,
  holder = "Alex Morgan",
  brand = "Acme",
  accent = "#d9482f",
  playing = true,
  outline = false,
  ...rest
}: CardStackProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const clock = React.useRef(0);
  /** the card a loop ends on, and whether its last turn runs backward: a press sets both */
  const lead = React.useRef({ first: 0, back: false });
  const stack = React.useRef<SVGGElement>(null);
  const bodies = React.useRef<(SVGGElement | null)[]>([]);
  const edges = React.useRef<(SVGPathElement | null)[]>([]);
  const shades = React.useRef<(SVGRectElement | null)[]>([]);
  const gloss = React.useRef<(SVGGElement | null)[]>([]);
  const id = React.useId();
  const parts = useParts();

  const shown = cards.slice(0, 3);
  const count = shown.length;
  const lastTurn = START + Math.max(0, count - 1) * PITCH;
  const done = lastTurn + TURN;
  const duration = done + HOLD;
  const still = done + 0.6;

  /** which card is in front, and how far into a turn it is */
  const stateAt = (now: number) => {
    const k = Math.min(Math.max(0, Math.floor((now - START) / PITCH)), Math.max(0, count - 1));
    const t = Math.min(TURN, Math.max(0, now - START - k * PITCH));
    const { first, back } = lead.current;
    if (back && k === count - 1) return { front: first, t: TURN - t };
    return { front: first + k, t };
  };

  const jump = useTimeline({
    frame,
    duration,
    still,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      if (!count) return;
      if (now < lastTurn) lead.current.back = false;
      const { front, t } = stateAt(now);
      const calm = 1 - during(t, 0, 0.25, sine) + during(t, TURN - 0.25, 0.25, sine);
      const poses = Array.from({ length: count }, (_, slot) => {
        // once a turn is over the card has a new slot, and answers for that one
        const seat = t > TURN / 2 ? (slot + count - 1) % count : slot;
        const touch = parts.at(`slot${seat}`) * calm;
        const pose = slot ? forwardAt(t, slot) : roundAt(t, count - 1);
        // the front card tips toward the reader; the ones behind are drawn up like files
        const up = touch * (seat ? 0.2 : 0.16);
        return {
          card: (front + slot) % count,
          cover: slot ? slot - stepAt(t, slot) : count > 1 ? during(t, 1.2, 0.4, sine) : 0,
          y: pose.y - up * Math.sin(pose.lean),
          z: pose.z + up * Math.cos(pose.lean),
          lean: pose.lean - (seat ? 0 : touch * 0.13),
        };
      });
      const [round, ...others] = poses;
      const order = others.reverse();
      order.splice(order.filter((one) => isNearer(round!, one)).length, 0, round!);

      for (const { card, cover, ...pose } of poses) {
        bodies.current[card]?.setAttribute("transform", poseMatrix(pose));
        edges.current[card]?.setAttribute("d", edgeOf(pose.lean));
        if (shades.current[card]) shades.current[card].style.opacity = String(Math.min(1, cover));
        const tip = (pose.lean - LEAN) / (OVER.lean - LEAN);
        gloss.current[card]?.setAttribute("transform", `translate(${mix(-7, 11, tip)} 0)`);
      }
      const sorted = order.map((one) => bodies.current[one.card]);
      if (sorted.some((el, i) => el && stack.current?.children[i] !== el)) sorted.forEach((el) => el && stack.current?.append(el));
    },
  });

  const bring = (slot: number) => {
    const { front, t } = stateAt(clock.current);
    // a card already on its way is left to land
    if (t > 0 && t < TURN) return;
    const now = front + (t ? 1 : 0);
    const back = slot > 1;
    lead.current = { first: (now + (back ? count - 1 : 1)) % count, back };
    jump(playing ? lastTurn : still);
  };

  const spoken = shown.map((card) => [card.label, card.value].filter(Boolean).join(", ")).filter(Boolean).join("; ");

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A stand of cards taking turns at the front: ${[spoken, holder, brand].filter(Boolean).join("; ")}`}
    >
      <defs>
        <clipPath id={`${id}above`}>
          <path d={ABOVE} />
        </clipPath>
        <clipPath id={`${id}card`}>
          <rect width={CARD.w} height={CARD.h} rx={CARD.r} />
        </clipPath>
        {/* the dark a card gathers from the one in front of it */}
        <linearGradient id={`${id}cover`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.27" stopColor="#000000" stopOpacity={0} />
          <stop offset="0.55" stopColor="#000000" stopOpacity={0.24} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.44} />
        </linearGradient>
        <linearGradient id={`${id}gloss`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={0.3} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={STAND.w} d={STAND.d} r={STAND.r} />
      {[
        [0.95, STAND.d - 0.95],
        [STAND.w - 0.95, 0.95],
        [STAND.w - 0.95, STAND.d - 0.95],
      ].map(([x, y]) => (
        <Cylinder key={`${x}${y}`} x={x!} y={y!} radius={0.6} z={-FOOT} h={0.3} bevel={0.04} paint="rubber" />
      ))}
      <Block x={0} y={0} w={STAND.w} d={STAND.d} r={STAND.r} h={STAND.h} bevel={0.1} paint="steel" />
      <OnFace face="left" at={[0, STAND.d, STAND.h]} data-paint="steel">
        <Words x={STAND.r + 0.1} y={STAND.h / 2 + 0.06} width={STAND.w - STAND.r * 2 - 0.2} size={0.68} weight={680} stretch={112} finish={outline ? "print" : "engrave"}>
          {brand}
        </Words>
      </OnFace>
      <OnFace face="top" at={[POCKET.x, POCKET.y, STAND.h]}>
        <Recess face="top" w={POCKET.w} h={POCKET.d} r={POCKET.r} depth={0.5} paint="steel" floor="charcoal" />
      </OnFace>

      <g clipPath={`url(#${id}above)`}>
        <g ref={stack} style={{ pointerEvents: "none" }}>
          {shown.map((card, i) => (
            <g
              key={i}
              data-paint={STOCK[i]}
              ref={(el) => {
                bodies.current[i] = el;
              }}
            >
              <linearGradient id={`${id}edge${i}`} gradientUnits="userSpaceOnUse" x1={CARD.w - CARD.r} x2={CARD.w} y1={0} y2={0}>
                <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--top) 40%, var(--rim))" }} />
                <stop offset="1" style={{ stopColor: "var(--right)" }} />
              </linearGradient>
              <path
                ref={(el) => {
                  edges.current[i] = el;
                }}
                className="figure-edge"
                fill={`url(#${id}edge${i})`}
              />
              <CardFace name={card.label} line={card.value} holder={holder} clip={`${id}card`} />
              <g clipPath={`url(#${id}card)`} data-shade="">
                <g
                  ref={(el) => {
                    gloss.current[i] = el;
                  }}
                >
                  <path d={`M2 0H6L4 ${CARD.h}H0Z`} fill={`url(#${id}gloss)`} />
                </g>
                <rect
                  ref={(el) => {
                    shades.current[i] = el;
                  }}
                  width={CARD.w}
                  height={CARD.h}
                  fill={`url(#${id}cover)`}
                />
              </g>
            </g>
          ))}
        </g>
        {/* the cards move, so the pointer is caught by still shapes in their places */}
        {shown.map((_, i) => {
          const slot = count - 1 - i;
          return (
            <rect
              key={slot}
              width={CARD.w}
              height={CARD.h}
              rx={CARD.r}
              transform={poseMatrix(slotAt(slot))}
              fill="transparent"
              {...parts.hover(`slot${slot}`)}
              onClick={() => bring(slot)}
              style={{ cursor: "pointer" }}
            />
          );
        })}
      </g>
      {/* the near lip again, over the feet of the cards */}
      <OnFace face="top" at={[POCKET.x, POCKET.y, STAND.h]} data-paint="steel" style={{ pointerEvents: "none" }}>
        <path d={LIP} fill="none" stroke="var(--seam)" strokeWidth={0.04} />
      </OnFace>
    </Figure>
  );
}
