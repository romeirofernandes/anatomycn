"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  Recess,
  Screw,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Point3 } from "@/components/anatomy/iso-kit";

export type MailSorterProps = FigureBaseProps & {
  /** the cards under the holes: three on top, three below */
  labels?: string[];
  /** which hole the coloured letter goes to, 0 to 5 */
  featured?: number;
  /** the card that comes up on top once it is there */
  title?: string;
  /** the small line under it */
  line?: string;
  /** branded into the side */
  name?: string;
};

const LABELS = ["Inbox", "Support", "News", "Billing", "Orders", "Later"];

/*
  A six hole post room sorter in 18 mm birch ply, 620 x 320 x 240 mm, for C6
  letters (162 x 114 mm) lying flat. One unit is 55 mm.
*/
const BOARD = 0.32;
const HOLE = { w: 3.3, h: 1.75 };
const DIVIDER = 0.3;
const RAIL = 0.95;
const FEET = 0.12;
const PITCH = HOLE.h + RAIL;
const W = BOARD * 2 + HOLE.w * 3 + DIVIDER * 2;
const D = 4.4;
const H = FEET + PITCH * 2 + BOARD;

const LETTER = { w: 2.9, h: 2.05 };
/** how far inside the front a letter comes to rest, and what each adds to a pile */
const BACK = 0.2;
const THICK = 0.075;
const LEFT = 0.33;

const PLATE = { x: 0.42, y: 0.15, w: 2.62, h: 0.66 };
/** the flag lies behind the plate and swings up about a pin beside it */
const PIN = { x: 0.17, y: 0.3 };
const STAFF = 1.42;

const CARD = { x: 3.2, y: 2.1, w: 4.7, h: 1.95 };

const VIEW = viewOf([...cornersOf(0, 0, 0, W, D, H), ...cornersOf(CARD.x, CARD.y, H, CARD.w, 0, CARD.h)], 22);

/** lacquered birch, which the kit has no paint for */
const BIRCH = {
  "--top": "#ecd7af",
  "--left": "#dec393",
  "--right": "#b08d5c",
  "--rim": "#fbefd6",
  "--seam": "#67491f",
  "--print": "#4a3519",
} as React.CSSProperties;
const birch = "birch" as Paint;

const holeAt = (i: number) => {
  const [column, row] = [i % 3, Math.floor(i / 3)];
  const x = BOARD + column * (HOLE.w + DIVIDER);
  const top = BOARD + row * PITCH;
  return { x, top, floor: H - top - HOLE.h };
};
const HOLES = [0, 1, 2, 3, 4, 5].map(holeAt);

const at = (point: Point3) => iso(point, VIEW);
const quad = (...points: Point3[]) => pathOf(points.map(at), true);
const FRONT = quad([0, D, 0.12], [W, D, 0.12], [W, D, H], [0, D, H]);
/** what may be seen of a letter on its way in: nothing past the right side of the hole or over its top */
const entryOf = ({ x, floor }: (typeof HOLES)[number]) =>
  quad([x - 20, D, floor + HOLE.h], [x + HOLE.w, D, floor + HOLE.h], [x + HOLE.w, D, floor - 20], [x - 20, D, floor - 20]);
/** the card only exists above its slot */
const ABOVE = (() => {
  const [a, b] = [at([-20, CARD.y, H]), at([40, CARD.y, H])];
  return pathOf([a, b, [b[0], -900], [a[0], -900]], true);
})();

/* ————————————————————————————— a letter ————————————————————————————— */

/** where a letter is: its lower left corner, how far it is tipped up, and how far it is turned */
type Pose = { x: number; y: number; z: number; tip: number; yaw: number };

const matrixOf = ({ x, y, z, tip, yaw }: Pose) => {
  const { w, h } = LETTER;
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const put = (u: number, v: number): Point3 => {
    // turned about its own middle, tipped about its lower edge
    const across = u - w / 2;
    const deep = -(h - v) * Math.cos(tip) + (h / 2) * Math.cos(tip);
    return [x + w / 2 + across * cy - deep * sy, y - (h / 2) * Math.cos(tip) + across * sy + deep * cy, z + (h - v) * Math.sin(tip)];
  };
  const [o, u, v] = [at(put(0, 0)), at(put(1, 0)), at(put(0, 1))];
  return `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], ...o].map((value) => value.toFixed(3)).join(" ")})`;
};

type Stationery = "white" | "cream" | "kraft" | "accent";
const PAPER: Record<Stationery, { paint: Paint; style?: React.CSSProperties }> = {
  white: { paint: "paper" },
  cream: {
    paint: "paper",
    style: { "--top": "#f8f0dc", "--left": "#f4ead2", "--right": "#cdbf9f", "--seam": "#9c8d6b" } as React.CSSProperties,
  },
  kraft: { paint: "cardboard", style: { "--top": "#d2a873", "--left": "#c99e68" } as React.CSSProperties },
  accent: { paint: "accent" },
};

/* perforations: a bite out of the edge at every step */
const STAMP = (() => {
  const run = (length: number, count: number, dx: number, dy: number) => {
    const step = length / count;
    return Array.from({ length: count }, () => {
      const [gap, bite] = [step * 0.25, step * 0.5];
      return `l${dx * gap} ${dy * gap}a${bite / 2} ${bite / 2} 0 0 0 ${dx * bite} ${dy * bite}l${dx * gap} ${dy * gap}`;
    }).join("");
  };
  return `M0 0${run(0.48, 6, 1, 0)}${run(0.58, 7, 0, 1)}${run(0.48, 6, -1, 0)}${run(0.58, 7, 0, -1)}Z`;
})();

const { w: LW, h: LH } = LETTER;
const FLAP = `M0.03 0.03L${LW / 2 - 0.16} ${LH * 0.56}Q${LW / 2} ${LH * 0.63} ${LW / 2 + 0.16} ${LH * 0.56}L${LW - 0.03} 0.03`;

/** One letter on its own plane, face up or flap up. */
const Letter = React.memo(function Letter({ stock, flap = false }: { stock: Stationery; flap?: boolean }) {
  const outline = useOutline();
  const { paint, style } = PAPER[stock];
  const accent = stock === "accent";
  const edge = THICK * 1.05;
  return (
    <g data-paint={paint} style={outline ? undefined : style}>
      {/* its thickness, along the two edges nearest the reader */}
      <path data-shade="" d={`M0 ${LH}L${edge} ${LH + edge}H${LW + edge}V${edge}L${LW} 0V${LH}Z`} fill="var(--right)" />
      <rect className="figure-edge" width={LW} height={LH} rx={0.04} fill={accent ? "var(--left)" : "var(--top)"} />
      {flap ? (
        <>
          <path
            data-shade=""
            d={`M0.03 ${LH - 0.03}L${LW * 0.4} ${LH * 0.47}M${LW - 0.03} ${LH - 0.03}L${LW * 0.6} ${LH * 0.47}`}
            fill="none"
            stroke="var(--seam)"
            strokeWidth={0.025}
            opacity={0.45}
          />
          <path data-shade="" d={FLAP} transform="translate(0.02 0.045)" fill="none" stroke="#000000" strokeWidth={0.06} opacity={0.12} />
          <path d={`${FLAP}Z`} fill="var(--top)" stroke="var(--seam)" strokeWidth={0.028} strokeOpacity={0.7} />
        </>
      ) : (
        <>
          {accent && !outline ? <rect x={0.42} y={0.92} width={1.5} height={0.84} rx={0.05} fill="#ffffff" /> : null}
          <g data-paint="paper">
            <path
              d={outline ? "M0.55 1.2H1.7M0.55 1.52H1.35" : "M0.6 1.13H1.66M0.6 1.35H1.5M0.6 1.57H1.2"}
              fill="none"
              stroke="var(--print)"
              strokeWidth={0.065}
              strokeLinecap="round"
              opacity={outline ? 1 : 0.72}
            />
            <g transform={`translate(${LW - 0.66} 0.18)`}>
              {outline ? (
                <rect width={0.48} height={0.58} fill="var(--left)" />
              ) : (
                <>
                  <path d={STAMP} transform="translate(0.015 0.02)" fill="#000000" opacity={0.2} />
                  <path d={STAMP} fill="#ffffff" />
                  <rect x={0.07} y={0.07} width={0.34} height={0.44} fill="#c9d8e2" />
                  <circle cx={0.3} cy={0.19} r={0.055} fill="#fffaf0" />
                  <path d="M0.07 0.39L0.18 0.25L0.26 0.34L0.31 0.29L0.41 0.4V0.51H0.07Z" fill="#4d7089" />
                </>
              )}
            </g>
            <g data-shade="" fill="none" stroke={accent ? "#ffffff" : "#34363c"} strokeWidth={0.026} opacity={0.6}>
              <circle cx={1.88} cy={0.46} r={0.22} />
              <circle cx={1.88} cy={0.46} r={0.14} />
              <path d="M2.12 0.34q0.09 -0.06 0.18 0t0.18 0M2.12 0.46q0.09 -0.06 0.18 0t0.18 0M2.12 0.58q0.09 -0.06 0.18 0t0.18 0" />
            </g>
          </g>
        </>
      )}
    </g>
  );
});

/* ————————————————————————————— what is waiting already ————————————————————————————— */

/** `over` lies the other way round, stamp nearest the reader */
type Resting = { stock: Stationery; flap?: boolean; over?: boolean; dx?: number; dy?: number; yaw?: number };
/** bottom first */
const PILES: Resting[][] = [
  [{ stock: "cream", yaw: 2 }],
  [{ stock: "white", flap: true, yaw: -2 }, { stock: "kraft", yaw: 1.5, dx: -0.05 }, { stock: "white", over: true, yaw: -1.5, dx: 0.02, dy: -0.06 }],
  [{ stock: "kraft", flap: true, yaw: 1 }],
  [{ stock: "white", yaw: 1.5 }, { stock: "cream", flap: true, yaw: -2, dx: -0.03 }],
  [{ stock: "white", flap: true, yaw: 1.5 }],
  [
    { stock: "kraft", yaw: 1 },
    { stock: "white", yaw: -2, dx: -0.04 },
    { stock: "white", flap: true, yaw: 1.5 },
    { stock: "kraft", over: true, yaw: -1, dy: -0.05, dx: -0.03 },
  ],
];
const restOf = (i: number, level: number, { dx = 0, dy = 0, yaw = 0, over }: Resting): Pose => ({
  x: HOLES[i]!.x + LEFT + dx,
  y: D - BACK + dy,
  z: HOLES[i]!.floor + (level + 1) * THICK,
  tip: 0,
  yaw: (yaw * Math.PI) / 180 + (over ? Math.PI : 0),
});

/* ————————————————————————————— the round ————————————————————————————— */

const FLIGHT = 1.45;
/** when each letter sets off, and where the two plain ones go */
const SENT = [0.25, 1.15, 2.2];
const ROUTE = [2, 0];
const STOCK: Stationery[] = ["white", "white", "accent"];
const LANDED = SENT[2]! + FLIGHT;
const READ = LANDED + 0.75;
const AWAY = READ + 3.3;
const DURATION = AWAY + 0.8;
/** far enough back that the top of the hole hides all of it */
const GONE = 2.5;

const cross = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const glide = (t: number) => 1 - (1 - t) ** 3;

/** a letter `t` seconds after it set off: it comes up to the hole, lies back and slides home */
function flightOf(t: number, home: Pose): Pose {
  // from as far off as the picture has room for
  const far = Math.min(4.4, 7 - (home.y + 2.1 - home.x)) / 2;
  const near = during(t, 0, 0.9, glide);
  const down = during(t, 0.45, 0.62, cross);
  const slid = during(t, 0.55, 0.9, cross);
  return {
    x: home.x + mix(-far, 0, near),
    y: home.y + mix(far, 0, near) + 2.1 * (1 - slid),
    z: home.z + mix(1.5, 0.22, near) - 0.22 * down,
    tip: mix(1.28, 0, down),
    yaw: mix(-0.6, 0, near),
  };
}

type Lines = Record<string, Element | null>;

export function MailSorter({
  labels = LABELS,
  featured = 4,
  title = "Delivered",
  line = "Straight to the right place",
  name = "Acme",
  accent = "#2b63c6",
  playing = true,
  outline = false,
  ...rest
}: MailSorterProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const els = React.useRef<Lines>({});
  const clock = React.useRef(0);
  const waiting = React.useRef<number | null>(null);
  /** the two plain letters stay where they are while the coloured one makes way */
  const only = React.useRef(false);
  const [pressed, setPressed] = React.useState<number | null>(null);
  const id = React.useId();
  const parts = useParts();
  const keep = (key: string) => (el: Element | null) => {
    els.current[key] = el;
  };

  const target = pressed ?? Math.min(5, Math.max(0, Math.round(featured)));
  const goes = [...ROUTE, target];
  // in lines it stops at the front, where the edge of the hole is one clean line
  const pull = outline ? 0.18 : 0.32;
  // in lines a pile is two letters at most, set further apart
  const piles = outline ? PILES.map((pile) => pile.slice(-1)) : PILES;
  const homes = goes.map((hole, n): Pose => {
    const under = PILES[hole]!.length + goes.slice(0, n).filter((other) => other === hole).length;
    return restOf(hole, under + (outline ? 1 : 0), { stock: "white", dx: n === 2 ? 0 : 0.02, yaw: 0 });
  });

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: READ + 0.4,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      if (waiting.current !== null && (now < SENT[2]! || (now >= READ && now < AWAY) || (only.current && now >= AWAY + 0.62))) queueMicrotask(next);

      const all = els.current;
      const set = (key: string, matrix: string) => all[key]?.setAttribute("transform", matrix);
      const show = (key: string, on: boolean) => {
        const el = all[key] as SVGElement | null | undefined;
        if (el) el.style.display = on ? "" : "none";
      };
      const inside = HOLES.map(() => 0);

      goes.forEach((hole, n) => {
        const t = now - SENT[n]!;
        const back = only.current && n < 2 ? 0 : during(now, AWAY, 0.6, (p) => p * p);
        const there = t >= FLIGHT ? 1 : 0;
        inside[hole] = Math.max(inside[hole]!, there * (1 - back));
        const top = !goes.slice(n + 1).some((other, m) => other === hole && now >= SENT[n + 1 + m]! + FLIGHT);
        const pose = flightOf(t, homes[n]!);
        pose.y += (top ? parts.at(`hole${hole}`) * pull * there : 0) - GONE * back;
        const flat = pose.y <= D && t > 0.9;
        show(`in${n}`, flat && back < 1);
        show(`air${n}`, !flat && t > 0);
        const matrix = matrixOf(pose);
        set(`in${n}`, matrix);
        set(`fly${n}`, matrix);
        const entered = Math.min(1, Math.max(0, (D - (pose.y - LETTER.h * Math.cos(pose.tip))) / LETTER.h));
        const air = all[`air${n}`];
        if (entered > 0 && t > 0.3) air?.setAttribute("clip-path", `url(#${id}entry${hole})`);
        else air?.removeAttribute("clip-path");
        fade(all[`fly${n}`] as SVGElement, during(t, 0, 0.14, ease.linear), outline);
        (all[`dim${n}`] as SVGElement | null)?.style.setProperty("opacity", String(entered));
        // its shade on the front of the sorter gathers as it comes near
        const cast = all[`cast${n}`] as SVGElement | null;
        if (cast) {
          cast.style.opacity = String(0.42 * during(t, 0.1, 0.5) * (1 - during(t, 0.6, 0.4)));
          cast.setAttribute("transform", `translate(${(pose.x + 0.35).toFixed(3)} ${(H - pose.z - LETTER.h * Math.sin(pose.tip) + 0.5).toFixed(3)}) scale(1 ${Math.max(0.12, Math.sin(pose.tip)).toFixed(3)})`);
        }
      });

      piles.forEach((pile, i) => {
        const last = pile.length - 1;
        if (last < 0) return;
        const pose = restOf(i, outline ? 0 : last, pile[last]!);
        pose.y += parts.at(`hole${i}`) * pull * (1 - inside[i]!);
        set(`top${i}`, matrixOf(pose));
      });

      const up = during(now, LANDED - 0.06, 0.7, ease.settle) - during(now, AWAY, 0.38, ease.in);
      HOLES.forEach((_, i) => {
        set(`flag${i}`, `translate(${PIN.x} ${PIN.y}) rotate(${90 - (i === target ? up * 90 : 0)})`);
        const tilt = parts.at(`label${i}`) * 0.15;
        set(`label${i}`, `matrix(1 0 ${tilt} ${1 - 0.8165 * tilt} ${-tilt * PLATE.h} ${0.8165 * tilt * PLATE.h})`);
      });

      const risen = during(now, LANDED + 0.12, 0.6, ease.out) - during(now, AWAY + 0.05, 0.42, ease.in);
      const by = parts.at("card") * 0.12 * risen;
      // it stands on its foot, which is in the slot
      set("card", `translate(0 ${(1 - risen) * (CARD.h + 0.1)}) matrix(1 0 ${by} ${1 - 0.8165 * by} ${-by * CARD.h} ${0.8165 * by * CARD.h})`);
      show("card", risen > 0.001);
    },
  });

  function next() {
    const to = waiting.current;
    if (to === null) return;
    const now = clock.current;
    if (now >= READ && now < AWAY) {
      only.current = true;
      return jump(AWAY);
    }
    const resume = only.current;
    waiting.current = null;
    only.current = false;
    setPressed(to);
    if (resume) jump(SENT[2]!);
  }
  const send = (i: number) => {
    if (!playing) {
      setPressed(i);
      return jump(READ + 0.4);
    }
    waiting.current = i;
    const now = clock.current;
    if (now < SENT[2]! || (now >= READ && now < AWAY)) next();
  };

  const words = labels.slice(0, 6);
  const spoken = [title, line].filter(Boolean).join(", ");

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`${name} mail sorter with holes for ${words.filter(Boolean).join(", ")}. Letters slide into their holes one by one, and the last one raises its flag: ${spoken}`}
    >
      <defs>
        {HOLES.map((hole, i) => (
          <clipPath key={i} id={`${id}entry${i}`}>
            <path d={entryOf(hole)} />
          </clipPath>
        ))}
        <clipPath id={`${id}hole`}>
          <rect width={HOLE.w} height={HOLE.h} />
        </clipPath>
        {HOLES.map(({ x, floor }, i) => (
          <clipPath key={i} id={`${id}mouth${i}`}>
            {/* open below, so that a letter can be eased out over the rail */}
            <path d={quad([x, D, floor + HOLE.h], [x + HOLE.w, D, floor + HOLE.h], [x + HOLE.w, D, floor - 0.3], [x - 0.3, D, floor - 0.3], [x - 0.3, D, floor], [x, D, floor])} />
          </clipPath>
        ))}
        <clipPath id={`${id}above`}>
          <path d={ABOVE} />
        </clipPath>
        <clipPath id={`${id}front`}>
          <path d={FRONT} />
        </clipPath>
        <radialGradient id={`${id}cast`}>
          <stop offset="0" stopColor="#2a1804" />
          <stop offset="0.45" stopColor="#2a1804" stopOpacity={0.7} />
          <stop offset="1" stopColor="#2a1804" stopOpacity={0} />
        </radialGradient>
        {/* the light goes as the hole gets deeper */}
        <linearGradient id={`${id}deep`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#2a1b0b" stopOpacity={0} />
          <stop offset="0.45" stopColor="#2a1b0b" stopOpacity={0.2} />
          <stop offset="1" stopColor="#1d1207" stopOpacity={0.74} />
        </linearGradient>
        <linearGradient id={`${id}side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a1b0b" stopOpacity={0.16} />
          <stop offset="0.75" stopColor="#1d1207" stopOpacity={0.62} />
        </linearGradient>
      </defs>

      <Shadow x={0.1} y={0.1} w={W - 0.2} d={D - 0.2} r={0.2} />
      <Cylinder x={0.7} y={D - 0.6} radius={0.3} h={0.2} bevel={0.03} paint="rubber" />
      <Cylinder x={W - 0.6} y={0.7} radius={0.3} h={0.2} bevel={0.03} paint="rubber" />
      <Cylinder x={W - 0.6} y={D - 0.6} radius={0.3} h={0.2} bevel={0.03} paint="rubber" />

      <g style={BIRCH}>
        <Carcass name={name} shade={id} />
      </g>

      {HOLES.map((hole, i) => (
        <React.Fragment key={i}>
          <g clipPath={`url(#${id}mouth${i})`}>
            {piles[i]!.map((letter, level) => {
              const top = level === piles[i]!.length - 1;
              const pose = restOf(i, outline ? 0 : level, letter);
              return (
                <g key={level} ref={top ? keep(`top${i}`) : undefined} transform={matrixOf(pose)}>
                  <Letter stock={letter.stock} flap={letter.flap} />
                </g>
              );
            })}
            {goes.map((to, n) =>
              to === i ? (
                <g key={`in${n}`} ref={keep(`in${n}`)}>
                  <Letter stock={STOCK[n]!} />
                </g>
              ) : null,
            )}
          </g>
          <OnFace face="left" at={[hole.x, D, hole.floor + HOLE.h]} style={{ pointerEvents: "none" }}>
            <rect data-shade="" width={HOLE.w} height={HOLE.h} fill={`url(#${id}deep)`} />
            {outline ? <rect width={HOLE.w} height={HOLE.h} fill="none" style={{ "--line-width": 1.15 } as React.CSSProperties} /> : null}
          </OnFace>
        </React.Fragment>
      ))}

      {HOLES.map((hole, i) => (
        <OnFace key={i} face="left" at={[hole.x, D, hole.floor]}>
          <g ref={keep(`flag${i}`)} data-paint="accent">
            <Flag />
          </g>
          <g data-paint="brass">
            <circle data-shade="" cx={PIN.x + 0.02} cy={PIN.y + 0.03} r={0.12} fill="#000000" opacity={0.25} />
            <circle cx={PIN.x} cy={PIN.y} r={0.105} fill="var(--left)" />
            <circle data-shade="" cx={PIN.x - 0.02} cy={PIN.y - 0.025} r={0.06} fill="var(--rim)" opacity={0.8} />
          </g>
          <g transform={`translate(${PLATE.x} ${PLATE.y})`}>
            <rect data-shade="" x={0.03} y={0.05} width={PLATE.w} height={PLATE.h} rx={0.07} fill="#3a2609" opacity={0.35} />
            <g ref={keep(`label${i}`)}>
              <Plate>{words[i] ?? ""}</Plate>
            </g>
          </g>
        </OnFace>
      ))}

      {/* the slot in the lid, and the card that comes up through it */}
      <g style={BIRCH}>
        <OnFace face="top" at={[CARD.x - 0.18, CARD.y - 0.16, H]}>
          <Recess face="top" w={CARD.w + 0.36} h={0.3} r={0.1} depth={outline ? 0 : 0.2} paint={birch} floor="black" />
        </OnFace>
      </g>
      <g clipPath={`url(#${id}above)`}>
        <g {...parts.hover("card", FEEL.loose)}>
          <OnFace face="left" at={[CARD.x, CARD.y, H + CARD.h]} data-paint="paper">
            <g ref={keep("card")}>
              <path data-shade="" d={`M0 0L0.05 -0.041H${CARD.w + 0.05}V${CARD.h}H${CARD.w}V0Z`} fill="var(--right)" />
              <rect className="figure-edge" width={CARD.w} height={CARD.h + 0.4} rx={0.06} fill="var(--left)" />
              <Words x={0.4} y={line ? 0.72 : 0.95} width={CARD.w - 0.8} size={0.86} weight={740} stretch={106}>
                {title}
              </Words>
              <Words x={0.4} y={1.4} width={CARD.w - 0.8} size={0.44} weight={540} stretch={102} tone={outline ? "ink" : "soft"}>
                {line}
              </Words>
            </g>
          </OnFace>
        </g>
      </g>

      {/* still hit shapes, so nothing slides out from under the pointer */}
      {HOLES.map(({ x, floor }, i) => (
        <OnFace key={i} face="left" at={[x, D, floor + HOLE.h]}>
          <g {...parts.hover(`hole${i}`, FEEL.solid)} onClick={() => send(i)} style={{ cursor: "pointer" }}>
            <rect width={HOLE.w} height={HOLE.h} fill="transparent" />
          </g>
          <g {...parts.hover(`label${i}`, FEEL.loose)} onClick={() => send(i)} style={{ cursor: "pointer" }}>
            <rect y={HOLE.h} width={HOLE.w} height={RAIL} fill="transparent" />
          </g>
        </OnFace>
      ))}

      <g style={{ pointerEvents: "none" }}>
        {goes.map((_, n) => (
          <g key={n}>
            <g data-shade="" clipPath={`url(#${id}front)`}>
              <OnFace face="left" at={[0, D, H]}>
                <rect ref={keep(`cast${n}`)} x={-0.6} y={-0.5} width={LETTER.w + 1.2} height={LETTER.h + 1} fill={`url(#${id}cast)`} />
              </OnFace>
            </g>
            <g ref={keep(`air${n}`)}>
              <g ref={keep(`fly${n}`)}>
                <Letter stock={STOCK[n]!} />
                <rect ref={keep(`dim${n}`)} data-shade="" width={LETTER.w} height={LETTER.h} fill={`url(#${id}deep)`} />
              </g>
            </g>
          </g>
        ))}
      </g>
    </Figure>
  );
}

/* ————————————————————————————— the sorter itself ————————————————————————————— */

/** Boards, holes and the side: nothing in here ever moves. */
const Carcass = React.memo(function Carcass({ name, shade }: { name: string; shade: string }) {
  const outline = useOutline();
  const slope = 0.8165;
  const reach = HOLE.h / slope;
  return (
    <>
      <Block x={0} y={0} z={FEET} w={W} d={D} h={H - FEET} r={0.05} bevel={0.05} paint={birch} />
      <OnFace face="left" at={[0, D, H]} data-paint={birch}>
        {/* the plies, on the cut edges of the boards */}
        <g data-shade="" stroke="var(--seam)" strokeWidth={0.03} opacity={0.3} fill="none">
          {[0.12, 0.21].map((o) => (
            <path key={o} d={`M0.05 ${o}H${W - 0.05}M${o} ${BOARD}V${H - FEET - 0.04}M${W - o} ${BOARD}V${H - FEET - 0.04}`} />
          ))}
          {[1, 2].map((i) => {
            const x = HOLES[i]!.x - DIVIDER;
            return [0, 1].map((row) => <path key={`${i}${row}`} d={`M${x + 0.1} ${BOARD + row * PITCH}v${HOLE.h}m0.1 0v${-HOLE.h}`} />);
          })}
        </g>
        {/* where one board meets the next */}
        <path
          data-shade=""
          d={`M0 ${BOARD}H${W}M${BOARD} ${BOARD}V${H - FEET}M${W - BOARD} ${BOARD}V${H - FEET}M${BOARD} ${BOARD + PITCH}H${W - BOARD}M${BOARD} ${BOARD + HOLE.h}H${W - BOARD}M${BOARD} ${BOARD + PITCH + HOLE.h}H${W - BOARD}`}
          stroke="var(--seam)"
          strokeWidth={0.03}
          opacity={0.55}
          fill="none"
        />
        {HOLES.map(({ x, top }, i) => (
          <g key={i} transform={`translate(${x} ${top})`}>
            <rect width={HOLE.w} height={HOLE.h} fill="var(--top)" />
            {/* the wall on the left, and the floor running back from the rail */}
            {outline ? (
              <path d={`M0 ${HOLE.h}L${reach} 0`} fill="none" />
            ) : (
              <>
                <path d={`M0 0V${HOLE.h}L${reach} 0Z`} fill="var(--right)" />
                <path d={`M0 0V${HOLE.h}L${reach} 0Z`} fill={`url(#${shade}side)`} />
                <path d={`M0 ${HOLE.h}L${reach} 0`} stroke="var(--seam)" strokeWidth={0.04} opacity={0.6} />
                <path d={`M0 ${HOLE.h}H${HOLE.w}`} stroke="var(--rim)" strokeWidth={0.05} />
              </>
            )}
          </g>
        ))}
      </OnFace>

      <OnFace face="right" at={[W, D, H]} data-paint={birch}>
        <path d={outline ? `M0.03 ${BOARD}H${D - 0.03}` : `M0.05 ${BOARD}H${D - 0.05}`} fill="none" stroke="var(--seam)" strokeWidth={0.03} opacity={outline ? 1 : 0.6} />
        <path data-shade="" d={`M0.05 0.12H${D - 0.05}M0.05 0.21H${D - 0.05}`} fill="none" stroke="var(--seam)" strokeWidth={0.03} opacity={0.28} />
        {/* a hand hold, cut right through */}
        <Recess face="right" x={D / 2 - 0.85} y={0.95} w={1.7} h={0.5} r={0.25} depth={0.3} paint={birch} floor="black" />
        {[BOARD + HOLE.h + 0.4, BOARD + PITCH + HOLE.h + 0.4].flatMap((y) =>
          [0.6, D - 0.6].map((x) => <Screw key={`${x}${y}`} x={x} y={y} r={0.11} turn={x * 40 + y * 13} />),
        )}
        <Words x={0.6} y={3.75} width={D - 1.2} size={1.05} weight={760} stretch={110} align="middle" finish={outline ? "print" : "engrave"}>
          {name}
        </Words>
      </OnFace>
    </>
  );
});

const Flag = React.memo(function Flag() {
  return (
    <>
      <path data-paint="brass" d={`M-0.035 0V${-STAFF}H0.035V0Z`} fill="var(--left)" />
      <path d={`M-0.035 ${-STAFF}H0.46Q0.52 ${-STAFF} 0.52 ${-STAFF + 0.06}V${-STAFF + 0.42}Q0.52 ${-STAFF + 0.48} 0.46 ${-STAFF + 0.48}H-0.035Z`} fill="var(--left)" />
      <path data-shade="" d={`M-0.02 ${-STAFF + 0.02}H0.46`} stroke="var(--rim)" strokeWidth={0.035} />
    </>
  );
});

/** A pressed brass holder with a card slid in from the end. */
const Plate = React.memo(function Plate({ children }: { children: string }) {
  const { w, h } = PLATE;
  return (
    <>
      <g data-paint="brass">
        <rect width={w} height={h} rx={0.07} fill="var(--left)" />
        <path data-shade="" d={`M0.06 0.02H${w - 0.06}`} stroke="var(--rim)" strokeWidth={0.04} />
        <path data-shade="" d={`M0.06 ${h - 0.02}H${w - 0.06}`} stroke="var(--right)" strokeWidth={0.04} />
      </g>
      <g data-paint="paper">
        <rect data-shade="" x={0.1} y={0.09} width={w - 0.2} height={h - 0.18} rx={0.02} fill="var(--left)" stroke="#5b431b" strokeWidth={0.025} />
        <path data-shade="" d={`M0.1 0.125H${w - 0.1}`} stroke="#000000" strokeWidth={0.06} opacity={0.14} />
        <Words x={0.24} y={h / 2 + 0.015} width={w - 0.48} size={0.47} weight={660} stretch={104} align="middle">
          {children}
        </Words>
      </g>
    </>
  );
});
