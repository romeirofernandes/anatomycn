"use client";

import * as React from "react";
import {
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  Lamp,
  mix,
  OnFace,
  type Paint,
  type Parts,
  Recess,
  Seam,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { insetPlan, iso, pathOf, ringOf, sideSeam, type Flat, type Plane, type Point3, type Projection } from "@/components/anatomy/iso-kit";

export type CardTerminalProps = FigureBaseProps & {
  amount?: string;
  /** the shop, along the top of the screen */
  shop?: string;
  /** what the screen asks for */
  before?: string;
  /** what it says once the card has been read */
  after?: string;
  /** the bank or brand on the card */
  brand?: string;
  number?: string;
  /** the name on the card */
  holder?: string;
};

/*
  A countertop payment terminal of the Ingenico Desk and Verifone Vx kind:
  80 x 175 x 55 mm, a 3.2 inch screen, 20 x 11 mm keys. One unit is 10 mm,
  and the card beside it is a real one, 85.6 x 54 mm.
*/
const W = 8;
const D = 17.5;
const R = 1.05;
const LIP = 0.34;
/* from the side: a flat paper lid, a screen tipped at the customer, then the keys */
const LID = 5.5;
const CREST = 2.9;
const KNEE = 9.1;
const KNEE_Z = 3.55;
const FRONT_Z = 2.1;
const SPLIT = 1.22;

const SCREEN_TILT = Math.atan2(LID - KNEE_Z, KNEE - CREST);
const KEYS_TILT = Math.atan2(KNEE_Z - FRONT_Z, D - KNEE);

const GLASS = { x: 0.5, y: 0.3, w: 7, h: 5.86 };
const SHOWN = { x: 0.8, y: 1.02, w: 6.4, h: 4.84 };
const EDGE = 0.46;
const BAND = 1.5;

const KEY = { w: 2, d: 1.12, r: 0.3, h: 0.27, gap: 0.42, x: 0.58, y: 0.44 };
const TRAVEL = 0.2;

const CARD = { w: 8.56, d: 5.4, r: 0.32, thick: 0.08 };

type Pose = { at: Point3; tilt: number };
const REST: Pose = { at: [9.45, 3.9, CARD.thick], tilt: 0 };
const OVER: Pose = { at: [(W - CARD.w) / 2, -2.3, LID + 0.9], tilt: 0.1 };
const TOUCH: Pose = { at: [OVER.at[0], OVER.at[1], LID + 0.16], tilt: 0 };

const flatCorners = ([x, y, z]: Point3): Point3[] => [
  [x, y, z],
  [x + CARD.w, y, z],
  [x, y + CARD.d, z],
  [x + CARD.w, y + CARD.d, z],
];

const VIEW = viewOf(
  [
    [0, 0, LID],
    [0, D, 0],
    [W, D, -0.3],
    [W, 0, LID],
    ...flatCorners(REST.at),
    ...flatCorners(OVER.at),
  ],
  26,
);

/* ————— drawing on a tipped plane: x runs along +x, y down the slope ————— */

const planeMatrix = ([x, y, z]: Point3, tilt: number, view: Projection) => {
  const [ox, oy] = iso([x, y, z], view);
  const [ux, uy] = iso([x + 1, y, z], view);
  const [vx, vy] = iso([x, y + Math.cos(tilt), z - Math.sin(tilt)], view);
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map((value) => value.toFixed(4)).join(" ")})`;
};

/** where one unit straight out of the plane lands, in the plane's own axes */
const outOf = (tilt: number): Flat => {
  const [across, up] = [Math.sqrt(0.375), 0.5];
  const facing = across * Math.sin(tilt) + up * Math.cos(tilt);
  return [-across / facing, -(across * Math.cos(tilt) - up * Math.sin(tilt)) / facing];
};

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

const line = (points: Flat[]) => `M${points.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`;
const shift = (points: Plane[], [x, y]: Flat, by: number): Flat[] => points.map(([px, py]) => [px + x * by, py + y * by]);

/** the stretch of an outline that faces the reader, left to right */
const nearSide = (ring: Plane[]) =>
  ring
    .filter((a, i) => {
      const b = ring[(i + 1) % ring.length]!;
      return b[1] - a[1] - (b[0] - a[0]) > -1e-9;
    })
    .sort((a, b) => a[0] - a[1] - (b[0] - b[1]));

/* ————— the body: one rounded outline whose height follows the side view ————— */

const bodyHeight = (y: number) => {
  const soft = 0.3;
  const screen = LID - (y - CREST) * Math.tan(SCREEN_TILT);
  const keys = KNEE_Z - (y - KNEE) * Math.tan(KEYS_TILT);
  if (Math.abs(y - CREST) < soft) return LID - (Math.tan(SCREEN_TILT) * (y - CREST + soft) ** 2) / (4 * soft);
  return y < CREST ? LID : y < KNEE ? screen : keys;
};

const BODY = (() => {
  const plan = { x: 0, y: 0, w: W, d: D, r: R };
  const fine = (ring: Plane[]) =>
    ring.flatMap((a, i): Plane[] => {
      const b = ring[(i + 1) % ring.length]!;
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12));
      return Array.from({ length: steps }, (_, k) => [mix(a[0], b[0], k / steps), mix(a[1], b[1], k / steps)]);
    });
  const level = (part: number) => {
    const angle = (part * Math.PI) / 2;
    const ring = fine(ringOf(insetPlan(plan, LIP * (1 - Math.cos(angle))), 12));
    return ring.map(([x, y]) => iso([x, y, bodyHeight(y) - LIP * (1 - Math.sin(angle))], VIEW));
  };
  // the walls the reader sees, left to right
  const near = nearSide(fine(ringOf(plan, 12)));
  const foot = near.map(([x, y]) => iso([x, y, 0], VIEW));
  const head = near.map(([x, y]) => iso([x, y, bodyHeight(y) - LIP], VIEW));
  const corner = (x: number, y: number) => iso([x, y, 0], VIEW)[0];
  const top = level(1);
  // in lines the lip is one sharp edge
  const sharp = fine(ringOf(plan, 12)).map(([x, y]) => iso([x, y, bodyHeight(y)], VIEW));
  const brow = near.map(([x, y]) => iso([x, y, bodyHeight(y)], VIEW));
  const nearTop = nearSide(fine(ringOf(insetPlan(plan, LIP), 12))).map(([x, y]) => iso([x, y, bodyHeight(y)], VIEW));
  const across: Flat = [-1 / Math.sqrt(5), 2 / Math.sqrt(5)];
  const along = (y: number) => {
    const p = iso([0, y, bodyHeight(y)], VIEW);
    return p[0] * across[0] + p[1] * across[1];
  };
  const [from, to] = [along(0), along(D)];
  return {
    walls: pathOf([...foot, ...head.reverse()], true),
    bands: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((part) => ({ part, d: pathOf(level(part), true) })),
    top: pathOf(top, true),
    lines: [pathOf([...foot, ...brow.reverse()], true), pathOf(sharp, true)],
    rim: pathOf(nearTop),
    spans: [corner(0, D - R), corner(W - R, D), corner(W, D - R), corner(W, 0)] as const,
    slope: { x1: across[0] * from, y1: across[1] * from, x2: across[0] * to, y2: across[1] * to },
    stop: (y: number) => `${((along(y) - from) / (to - from)) * 100}%`,
  };
})();

const blend = (a: string, share: number, b: string) => `color-mix(in oklab, var(--${a}) ${share}%, var(--${b}))`;

function Body() {
  const id = React.useId();
  const [a, b, c, d] = BODY.spans;
  if (useOutline())
    return (
      <g data-paint="charcoal">
        {BODY.lines.map((d) => (
          <path key={d} d={d} fill="var(--top)" />
        ))}
        <path d={sideSeam({ x: 0, y: 0, w: W, d: D, r: R }, SPLIT, VIEW)} fill="none" />
      </g>
    );
  const tones = (name: string, lift: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={a} x2={d} y1={0} y2={0}>
      {[
        [a, "var(--left)"],
        [b, "var(--left)"],
        [c, "var(--right)"],
        [d, "var(--right)"],
      ].map(([at, tone], i) => (
        <stop key={i} offset={(Number(at) - a) / (d - a)} style={{ stopColor: `color-mix(in oklab, var(--top) ${lift * 100}%, ${tone})` }} />
      ))}
    </linearGradient>
  );
  return (
    <g data-paint="charcoal">
      {tones("w", 0)}
      <path d={BODY.walls} fill={`url(#${id}w)`} />
      {BODY.bands.map(({ part, d: band }) => (
        <React.Fragment key={part}>
          {tones(`b${part}`, part * 0.92)}
          <path d={band} fill={`url(#${id}b${part})`} />
        </React.Fragment>
      ))}
      <linearGradient id={`${id}t`} gradientUnits="userSpaceOnUse" {...BODY.slope}>
        <stop offset="0" style={{ stopColor: blend("top", 90, "rim") }} />
        <stop offset={BODY.stop(CREST - 0.3)} style={{ stopColor: blend("top", 96, "rim") }} />
        <stop offset={BODY.stop(CREST)} style={{ stopColor: blend("top", 72, "rim") }} />
        <stop offset={BODY.stop(CREST + 0.3)} style={{ stopColor: blend("top", 62, "left") }} />
        <stop offset={BODY.stop(KNEE - 0.08)} style={{ stopColor: blend("top", 50, "left") }} />
        <stop offset={BODY.stop(KNEE + 0.08)} style={{ stopColor: blend("top", 98, "rim") }} />
        <stop offset="1" style={{ stopColor: blend("top", 86, "left") }} />
      </linearGradient>
      <path d={BODY.top} fill={`url(#${id}t)`} />
      <path className="figure-rim" d={BODY.rim} style={{ opacity: 0.55 }} />
    </g>
  );
}

/* ————— one rubber key in its well ————— */

const KEY_UP = outOf(KEYS_TILT);
const KEY_RING = ringOf({ x: 0, y: 0, w: KEY.w, d: KEY.d, r: KEY.r }, 6);
const KEY_WALLS = line(hullOf([...shift(KEY_RING, KEY_UP, -0.3), ...shift(KEY_RING, KEY_UP, KEY.h - 0.1)]));
/* a key going down disappears into its well, not over the edge of it */
const KEY_CLIP = (() => {
  const well = ringOf({ x: -0.045, y: -0.045, w: KEY.w + 0.09, d: KEY.d + 0.09, r: KEY.r + 0.045 }, 6);
  return line(hullOf([...well, ...shift(well, KEY_UP, 0.8)]));
})();
const KEY_BANDS = [0.25, 0.5, 0.75, 1].map((part) => {
  const angle = (part * Math.PI) / 2;
  const ring = ringOf(insetPlan({ x: 0, y: 0, w: KEY.w, d: KEY.d, r: KEY.r }, 0.1 * (1 - Math.cos(angle))), 6);
  return { part, d: line(shift(ring, KEY_UP, KEY.h - 0.1 + 0.1 * Math.sin(angle))) };
});
/* the gap between key and case, along the two sides the reader sees */
const KEY_GAP = (() => {
  const ring = ringOf({ x: -0.025, y: -0.025, w: KEY.w + 0.05, d: KEY.d + 0.05, r: KEY.r + 0.025 }, 6);
  return line(nearSide(ring)).slice(0, -1);
})();
/* in lines, the foot of the key where it goes into its well, from one side of its silhouette to the other */
const KEY_FOOT = (() => {
  const on = ([x, y]: Plane) => y * KEY_UP[0] - x * KEY_UP[1];
  const all = KEY_RING.map(on);
  const [from, to] = [all.indexOf(Math.max(...all)), all.indexOf(Math.min(...all))];
  const walk = (a: number, b: number) => Array.from({ length: ((b - a + all.length) % all.length) + 1 }, (_, i) => KEY_RING[(a + i) % all.length]!);
  const low = (ring: Plane[]) => Math.max(...ring.map(([x, y]) => x + y));
  const [one, two] = [walk(from, to), walk(to, from)];
  return low(one) > low(two) ? one : two;
})();
const KEY_FOOT_LINE = line(KEY_FOOT).slice(0, -1);
/* all there is above that foot, however far to the sides */
const KEY_FOOT_CLIP = (() => {
  const [a, b] = [KEY_FOOT[0]!, KEY_FOOT.at(-1)!];
  const size = Math.hypot(...KEY_UP) * Math.sign((b[1] - a[1]) * KEY_UP[0] - (b[0] - a[0]) * KEY_UP[1]);
  const wide: Flat = [-KEY_UP[1] / size, KEY_UP[0] / size];
  const [left, right] = [shift([a], wide, -0.3)[0]!, shift([b], wide, 0.3)[0]!];
  return line([...KEY_FOOT, right, ...shift([right, left], KEY_UP, 1), left]);
})();
/* the walls change tone along the line that runs straight down the near corner */
const KEY_TONES = (() => {
  const size = Math.hypot(...KEY_UP);
  const g: Flat = [-KEY_UP[1] / size, KEY_UP[0] / size];
  const on = (x: number, y: number) => x * g[0] + y * g[1];
  const [a, b, c, d] = [on(0, KEY.d), on(KEY.w - KEY.r, KEY.d), on(KEY.w, KEY.d - KEY.r), on(KEY.w, 0)];
  return { x1: a * g[0], y1: a * g[1], x2: d * g[0], y2: d * g[1], b: (b - a) / (d - a), c: (c - a) / (d - a) };
})();

const tint = (top: string, left: string, right: string, rim: string, seam: string, print: string) =>
  ({ "--top": top, "--left": left, "--right": right, "--rim": rim, "--seam": seam, "--print": print }) as React.CSSProperties;

const RED = tint("#cf4338", "#b2352b", "#81231c", "#ee9288", "#3d0e0a", "#ffffff");
const YELLOW = tint("#ebbb35", "#d3a122", "#997213", "#fbe4a0", "#4a3506", "#33260a");
const GREEN = tint("#36a05e", "#28854b", "#1a5c33", "#8bd3a6", "#0a2a16", "#ffffff");

const KEYS: { name: string; mark?: string; under?: string; icon?: string; tint?: React.CSSProperties }[] = [
  { name: "1", mark: "1" },
  { name: "2", mark: "2", under: "ABC" },
  { name: "3", mark: "3", under: "DEF" },
  { name: "4", mark: "4", under: "GHI" },
  { name: "5", mark: "5", under: "JKL" },
  { name: "6", mark: "6", under: "MNO" },
  { name: "7", mark: "7", under: "PQRS" },
  { name: "8", mark: "8", under: "TUV" },
  { name: "9", mark: "9", under: "WXYZ" },
  { name: "star", icon: "M0 -0.24V0.24M-0.21 -0.12L0.21 0.12M0.21 -0.12L-0.21 0.12" },
  { name: "0", mark: "0" },
  { name: "hash", icon: "M-0.08 -0.25L-0.14 0.25M0.14 -0.25L0.08 0.25M-0.25 -0.09H0.26M-0.26 0.09H0.25" },
  { name: "cancel", icon: "M-0.21 -0.21L0.21 0.21M0.21 -0.21L-0.21 0.21", tint: RED },
  { name: "clear", icon: "M0.13 -0.25L-0.14 0L0.13 0.25", tint: YELLOW },
  { name: "enter", icon: "M0 -0.24A0.24 0.24 0 1 1 0 0.24A0.24 0.24 0 1 1 0 -0.24Z", tint: GREEN },
];
const keyAt = (i: number): Flat => {
  const row = Math.floor(i / 3);
  return [KEY.x + (i % 3) * (KEY.w + KEY.gap), KEY.y + row * (KEY.d + KEY.gap) + (row === 4 ? 0.12 : 0)];
};

function Key({ i, parts, cap, act }: { i: number; parts: Parts; cap: (el: SVGGElement | null) => void; act?: () => void }) {
  const id = React.useId();
  const outline = useOutline();
  const key = KEYS[i]!;
  const [x, y] = keyAt(i);
  const tones = (name: string, lift: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={KEY_TONES.x1} y1={KEY_TONES.y1} x2={KEY_TONES.x2} y2={KEY_TONES.y2}>
      <stop offset={KEY_TONES.b} style={{ stopColor: blend("top", lift, "left") }} />
      <stop offset={KEY_TONES.c} style={{ stopColor: blend("top", lift, "right") }} />
    </linearGradient>
  );
  const middle = KEY.d / 2;
  // the letters are too small to read in lines
  const under = outline ? undefined : key.under;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-0.045} y={-0.045} width={KEY.w + 0.09} height={KEY.d + 0.09} rx={KEY.r + 0.045} fill="var(--seam)" data-shade="" />
      <clipPath id={`${id}c`}>
        <path d={outline ? KEY_FOOT_CLIP : KEY_CLIP} />
      </clipPath>
      <g clipPath={`url(#${id}c)`} {...parts.press(key.name, act)}>
        <path d={KEY_CLIP} fill="transparent" />
        <g ref={cap} data-paint="white" style={key.tint}>
          {tones("w", 0)}
          <path d={KEY_WALLS} fill={`url(#${id}w)`} />
          {KEY_BANDS.map(({ part, d }) => (
            <React.Fragment key={part}>
              {part < 1 ? tones(`b${part}`, part * 100) : null}
              <path d={d} fill={part < 1 ? `url(#${id}b${part})` : "var(--top)"} data-shade={part < 1 ? "" : undefined} />
            </React.Fragment>
          ))}
          <g transform={`translate(${KEY_UP[0] * KEY.h} ${KEY_UP[1] * KEY.h})`}>
            {key.mark ? (
              <Words x={under ? 0.34 : 0} y={middle} width={under ? 0.6 : KEY.w} align={under ? "start" : "middle"} size={0.78} weight={650} stretch={104}>
                {key.mark}
              </Words>
            ) : null}
            {under ? (
              <Words x={0.92} y={middle + 0.02} width={0.78} align="end" size={0.31} weight={600} stretch={100} tone="soft">
                {under}
              </Words>
            ) : null}
            {key.icon ? (
              <path
                d={key.icon}
                transform={`translate(${KEY.w / 2} ${middle})`}
                fill="none"
                stroke="var(--print)"
                strokeWidth={key.tint ? 0.11 : 0.075}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </g>
        </g>
        {outline ? null : <path d={KEY_GAP} fill="none" stroke="var(--seam)" strokeWidth={0.055} strokeLinecap="round" />}
      </g>
      {outline ? <path d={KEY_FOOT_LINE} fill="none" style={{ pointerEvents: "none" }} /> : null}
    </g>
  );
}

/* ————— small artwork ————— */

/** the contactless mark: four waves, each longer than the last */
const wavesOf = (size: number, parts = [0.28, 0.52, 0.76, 1]) =>
  parts.map((part) => {
    const r = part * size;
    const [c, s] = [r * Math.cos(0.62), r * Math.sin(0.62)];
    return `M${c} ${-s}A${r} ${r} 0 0 1 ${c} ${s}`;
  });

function Waves({ x, y, size, stroke = "var(--print)" }: { x: number; y: number; size: number; stroke?: string }) {
  const outline = useOutline();
  return (
    <path d={wavesOf(size, outline ? [0.35, 0.7, 1.05] : undefined).join("")} transform={`translate(${x - size * 0.6} ${y})`} fill="none" stroke={stroke} strokeWidth={size * 0.11} strokeLinecap="round" />
  );
}

/* the contacts on a chip: three pads a side round a centre one */
const CHIP = { x: 0.78, y: 1.72, w: 1.18, h: 0.92 };
const CHIP_LINES = [
  `M0 ${CHIP.h / 3}H0.36M0 ${(CHIP.h * 2) / 3}H0.36M${CHIP.w} ${CHIP.h / 3}H${CHIP.w - 0.36}M${CHIP.w} ${(CHIP.h * 2) / 3}H${CHIP.w - 0.36}`,
  `M0.36 0.2V${CHIP.h - 0.2}M${CHIP.w - 0.36} 0.2V${CHIP.h - 0.2}`,
  `M0.36 0.2Q0.36 0 0.5 0M${CHIP.w - 0.36} 0.2Q${CHIP.w - 0.36} 0 ${CHIP.w - 0.5} 0`,
  `M0.36 ${CHIP.h - 0.2}Q0.36 ${CHIP.h} 0.5 ${CHIP.h}M${CHIP.w - 0.36} ${CHIP.h - 0.2}Q${CHIP.w - 0.36} ${CHIP.h} ${CHIP.w - 0.5} ${CHIP.h}`,
].join("");

const CARD_RING = ringOf({ x: 0, y: 0, w: CARD.w, d: CARD.d, r: CARD.r }, 8);
const CARD_EDGE = line(hullOf([...shift(CARD_RING, outOf(0), 0), ...shift(CARD_RING, outOf(0), -CARD.thick)]));

/** Letters pressed up through the card from behind, tipped with the card's ink. */
function Raised({ x, y, width, size, children }: { x: number; y: number; width: number; size: number; children: string }) {
  const set = { x, width, size, weight: 640, stretch: 108, children };
  return (
    <>
      <Words {...set} x={x + 0.03} y={y + 0.045} aria-hidden="true" data-shade="" style={{ fill: "var(--seam)", opacity: 0.55 }} />
      <Words {...set} y={y} />
    </>
  );
}

/* the torn end of the roll, waiting in its slot */
const PAPER = { x: 1.2, w: 5.6, y: 2.3, h: 0.36 };
const tornBy = (teeth: number, deep: number) => {
  const step = PAPER.w / teeth;
  return `M0 ${deep}${Array.from({ length: teeth }, (_, i) => `L${(i + 0.5) * step} 0L${(i + 1) * step} ${deep}`).join("")}V${PAPER.h}H0Z`;
};
const TORN = `M0 0.1${Array.from({ length: 28 }, (_, i) => `L${(i + 0.5) * 0.2} 0L${(i + 1) * 0.2} 0.1`).join("")}V${PAPER.h}H0Z`;
const TORN_LINE = tornBy(14, 0.14);

/* ————— the sale ————— */

const NEXT = 0.3;
const GO = 1.35;
const FLY = 1.15;
const DOWN = GO + FLY - 0.08;
const READ = DOWN + 0.26;
const PAID = READ + 0.52;
const BACK = PAID + 0.42;
const HOME = BACK + 1.25;
const DURATION = HOME + 3.9;

const poseAt = (now: number): Pose => {
  const out = during(now, GO, FLY) - during(now, BACK + 0.06, FLY);
  // up before it goes across, and across before it comes down
  const up = during(now, GO, 0.82) - during(now, BACK + 0.42, 0.83);
  const touch = during(now, DOWN, 0.24) - during(now, BACK - 0.02, 0.26, ease.out);
  return {
    at: [
      mix(REST.at[0], OVER.at[0], out),
      mix(REST.at[1], OVER.at[1], out),
      mix(mix(REST.at[2], OVER.at[2], up), TOUCH.at[2], touch),
    ],
    tilt: mix(Math.sin(Math.PI * Math.min(1, out)) * 0.2 + OVER.tilt * out, TOUCH.tilt, touch),
  };
};

export function CardTerminal({
  amount = "$29.00",
  shop = "Harbor Coffee",
  before = "Tap to pay",
  after = "Approved",
  brand = "Acme",
  number = "5412 7500 1234 5678",
  holder = "Alex Morgan",
  accent = "#2350c9",
  playing = true,
  outline = false,
  ...rest
}: CardTerminalProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const clock = React.useRef(0);
  const card = React.useRef<SVGGElement>(null);
  const ground = React.useRef<SVGPathElement>(null);
  const cast = React.useRef<SVGPathElement>(null);
  const caps = React.useRef<(SVGGElement | null)[]>([]);
  const lamps = React.useRef<(SVGGElement | null)[]>([]);
  const asked = React.useRef<SVGGElement>(null);
  const paid = React.useRef<SVGGElement>(null);
  const told = React.useRef<SVGGElement>(null);
  const tick = React.useRef<SVGPathElement>(null);
  const id = React.useId();
  const parts = useParts();

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: HOME + 0.7,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const { at, tilt } = poseAt(now);
      // under the pointer the card comes up off the counter, far edge first
      const lift = parts.at("card") * (1 - during(now, GO, 0.3) + during(now, HOME - 0.3, 0.3));
      const pose: Point3 = [at[0], at[1], at[2] + lift * 0.4];
      card.current?.setAttribute("transform", planeMatrix([pose[0], pose[1], pose[2] + lift * 0.4], tilt + lift * 0.09, VIEW));
      const high = Math.min(1, pose[2] / 3.2);
      if (ground.current) {
        ground.current.setAttribute("transform", planeMatrix([at[0], at[1], 0], 0, VIEW));
        ground.current.style.opacity = String(mix(0.4, 0, high));
      }
      if (cast.current) {
        cast.current.setAttribute("transform", planeMatrix([at[0], at[1], LID], 0, VIEW));
        cast.current.style.opacity = String(0.42 * during(at[2], LID - 1.4, 1.2, ease.linear));
      }

      KEYS.forEach((key, i) => {
        const own = key.name === "enter" ? during(now, 0.1, 0.1, ease.out) - during(now, 0.3, 0.2, ease.out) : 0;
        const by = -TRAVEL * Math.max(parts.at(key.name), own);
        caps.current[i]?.setAttribute("transform", `translate(${KEY_UP[0] * by} ${KEY_UP[1] * by})`);
      });

      // one lamp says it is ready; the other three count the read
      const off = during(now, BACK + 0.5, 0.3, ease.linear);
      lamps.current.forEach((lamp, i) => {
        const on = i ? during(now, READ + i * 0.13, 0.08, ease.out) : during(now, NEXT + 0.1, 0.2, ease.out);
        if (lamp) lamp.style.opacity = String(on * (1 - off));
      });

      const again = during(now, NEXT, 0.34, ease.out);
      const done = now < PAID ? 1 - again : during(now, PAID, 0.42, ease.out);
      // the green comes across from the left and goes back the way it came
      paid.current?.setAttribute("transform", `translate(${(done - 1) * SHOWN.w} 0)`);
      told.current?.setAttribute("transform", `translate(${(1 - done) * SHOWN.w} 0)`);
      if (asked.current) asked.current.style.opacity = String(1 - done);
      if (tick.current) tick.current.style.strokeDashoffset = String(now < PAID ? 0 : 1 - during(now, PAID + 0.22, 0.36, ease.out));
    },
  });
  // a sale already under way is left to finish
  const run = () => {
    if (playing && clock.current >= HOME) jump(0.24);
  };

  const inner = SHOWN.w - EDGE * 2;
  const bandAt = SHOWN.h - BAND;

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A bank card tapping a payment terminal. The screen reads ${[shop, amount, before].filter(Boolean).join(", ")}, then ${after}. The card reads ${[brand, holder].filter(Boolean).join(", ")}`}
    >
      <defs>
        <clipPath id={`${id}top`}>
          <path d={BODY.top} />
        </clipPath>
        <clipPath id={`${id}walls`}>
          <path d={BODY.walls} />
        </clipPath>
        <clipPath id={`${id}shown`}>
          <rect width={SHOWN.w} height={SHOWN.h} rx={0.14} />
        </clipPath>
        <clipPath id={`${id}card`}>
          <rect width={CARD.w} height={CARD.d} rx={CARD.r} />
        </clipPath>
        <clipPath id={`${id}band`}>
          <rect width={SHOWN.w} height={BAND} />
        </clipPath>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={R} />
      <path ref={ground} d={line(CARD_RING)} fill="var(--shadow)" data-shade="" style={{ filter: "blur(0.24px)" }} />

      <Cylinder x={1.1} y={D - 1.1} radius={0.6} z={-0.22} h={0.4} bevel={0.04} paint="rubber" />
      <Cylinder x={W - 1.1} y={D - 1.1} radius={0.6} z={-0.22} h={0.4} bevel={0.04} paint="rubber" />
      <Cylinder x={W - 1.1} y={1.1} radius={0.6} z={-0.22} h={0.4} bevel={0.04} paint="rubber" />

      <Body />
      <g clipPath={`url(#${id}walls)`} data-shade="">
        <Seam x={0} y={0} w={W} d={D} r={R} z={SPLIT} paint="charcoal" />
      </g>

      {/* the side: the speaker, and the service port */}
      <OnFace face="right" at={[W, D, LID]} data-paint="charcoal">
        {Array.from({ length: outline ? 4 : 6 }, (_, i) => (
          <Recess key={i} face="right" x={12.7 + i * (outline ? 0.62 : 0.4)} y={1.9} w={outline ? 0.26 : 0.17} h={1.3} r={outline ? 0.13 : 0.085} depth={0.06} paint="charcoal" floor="black" />
        ))}
        <Recess face="right" x={10.4} y={2.7} w={1.1} h={0.5} r={0.14} depth={0.14} paint="charcoal" floor="black">
          <rect x={0.36} y={0.28} width={0.62} height={0.12} rx={0.05} fill="var(--rim)" />
        </Recess>
      </OnFace>

      {/* the front: where a chip card goes in */}
      <OnFace face="left" at={[0, D, SPLIT]} data-paint="charcoal">
        <Recess face="left" x={1.15} y={0.36} w={5.7} h={0.42} r={0.16} depth={0.2} paint="charcoal" floor="black" />
      </OnFace>

      {/* the paper lid, its slot and the steel that cuts */}
      <OnFace face="top" at={[0, 0, LID]} data-paint="charcoal">
        <rect x={0.62} y={0.5} width={W - 1.24} height={1.36} rx={0.3} fill="none" stroke="var(--seam)" strokeWidth={0.05} />
        <rect x={0.66} y={0.54} width={W - 1.24} height={1.36} rx={0.3} fill="none" stroke="var(--rim)" strokeWidth={0.025} opacity={0.5} data-shade="" />
        <Waves x={W / 2} y={1.18} size={0.66} />
        <Recess face="top" x={PAPER.x - 0.15} y={2.12} w={PAPER.w + 0.3} h={0.36} r={0.1} depth={0.2} paint="charcoal" floor="black" />
      </OnFace>
      <OnFace face="left" at={[PAPER.x, PAPER.y, LID + PAPER.h - 0.08]} data-paint="paper">
        <path d={outline ? TORN_LINE : TORN} fill="var(--left)" />
      </OnFace>
      <OnFace face="top" at={[PAPER.x - 0.15, PAPER.y + 0.03, LID]} data-paint="steel" data-shade="">
        <rect width={PAPER.w + 0.3} height={0.16} rx={0.03} fill="var(--left)" />
        <path data-shade="" d={`M0.03 0.03H${PAPER.w + 0.27}`} stroke="var(--rim)" strokeWidth={0.04} />
      </OnFace>

      {/* the screen, under one sheet of glass */}
      <g transform={planeMatrix([0, CREST, LID], SCREEN_TILT, VIEW)}>
        <g data-paint="charcoal">
          <rect x={GLASS.x - 0.05} y={GLASS.y - 0.05} width={GLASS.w + 0.1} height={GLASS.h + 0.1} rx={0.45} fill="var(--seam)" data-shade="" />
          <rect x={GLASS.x} y={GLASS.y} width={GLASS.w + 0.05} height={GLASS.h + 0.06} rx={0.42} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.7} data-shade="" />
        </g>
        <rect data-paint="glass" x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} rx={0.4} fill="var(--left)" />
        {[0, 1, 2, 3].map((i) => (
          <Lamp
            key={i}
            x={W / 2 + (i - 1.5) * 0.62}
            y={(GLASS.y + SHOWN.y) / 2}
            r={0.1}
            color="#3ddc84"
            ref={(el) => {
              lamps.current[i] = el;
            }}
          />
        ))}
        <g transform={`translate(${SHOWN.x} ${SHOWN.y})`} clipPath={`url(#${id}shown)`} style={{ "--print": outline ? "var(--line)" : "#171a20" } as React.CSSProperties}>
          <rect width={SHOWN.w} height={bandAt + 0.1} fill="#f6f7f9" />
          <rect width={SHOWN.w} height={0.86} fill="#e6e9ee" />
          <Words x={EDGE} y={0.44} width={inner - 1} size={0.46} weight={620} stretch={104}>
            {shop}
          </Words>
          {/* signal */}
          <path
            d="M0 0.16V0M0.17 0.16V-0.08M0.34 0.16V-0.16"
            transform={`translate(${SHOWN.w - EDGE - 0.36} 0.44)`}
            stroke="var(--print)"
            strokeWidth={0.09}
            strokeLinecap="round"
          />
          <Words x={EDGE} y={2.1} width={inner} size={1.62} weight={700} stretch={104}>
            {amount}
          </Words>

          <g transform={`translate(0 ${bandAt})`} style={{ "--print": outline ? "var(--line)" : "#ffffff" } as React.CSSProperties}>
            <rect width={SHOWN.w} height={BAND} fill="#1c2129" />
            <g ref={asked}>
              <Waves x={EDGE + 0.4} y={BAND / 2} size={0.8} />
              <Words x={EDGE + 1.12} y={BAND / 2} width={inner - 1.12} size={0.82} weight={640} stretch={104}>
                {before}
              </Words>
            </g>
            <g clipPath={`url(#${id}band)`}>
              <g ref={paid}>
                <g clipPath={`url(#${id}band)`}>
                  <rect width={SHOWN.w} height={BAND} fill="#1d8a4e" />
                  <g ref={told}>
                    <circle cx={EDGE + 0.4} cy={BAND / 2} r={0.4} fill="#ffffff" />
                    <path
                      ref={tick}
                      d="M-0.18 0.01L-0.05 0.15L0.19 -0.14"
                      transform={`translate(${EDGE + 0.4} ${BAND / 2})`}
                      fill="none"
                      stroke="#1d8a4e"
                      strokeWidth={0.12}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDasharray="1 2"
                      // drawn on by its dash, which has to be measured in the plane
                      style={outline ? ({ vectorEffect: "none", "--line-width": 0.07 } as React.CSSProperties) : undefined}
                    />
                    <Words x={EDGE + 1.12} y={BAND / 2} width={inner - 1.12} size={0.82} weight={680} stretch={104}>
                      {after}
                    </Words>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
        {outline ? <rect x={SHOWN.x} y={SHOWN.y} width={SHOWN.w} height={SHOWN.h} rx={0.14} fill="none" /> : null}
      </g>

      <g transform={planeMatrix([0, KNEE, KNEE_Z], KEYS_TILT, VIEW)} data-paint="charcoal">
        {KEYS.map((key, i) => (
          <Key
            key={key.name}
            i={i}
            parts={parts}
            act={key.name === "enter" ? run : undefined}
            cap={(el) => {
              caps.current[i] = el;
            }}
          />
        ))}
      </g>

      <g clipPath={`url(#${id}top)`} style={{ pointerEvents: "none" }}>
        <path ref={cast} d={line(CARD_RING)} fill="#000000" data-shade="" style={{ filter: "blur(0.2px)" }} />
      </g>

      <g ref={card} data-paint={"accent" satisfies Paint} style={{ pointerEvents: "none" }}>
        <path d={CARD_EDGE} fill="var(--right)" data-shade="" />
        <linearGradient id={`${id}face`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--top)" }} />
          <stop offset="1" style={{ stopColor: "var(--left)" }} />
        </linearGradient>
        <rect width={CARD.w} height={CARD.d} rx={CARD.r} fill={`url(#${id}face)`} />
        <g clipPath={`url(#${id}card)`} data-shade="">
          <path d={`M5.1 0C5.5 2.4 6.6 4.2 ${CARD.w} 5V0Z`} fill="var(--right)" opacity={0.3} />
        </g>
        <rect x={0.02} y={0.02} width={CARD.w - 0.04} height={CARD.d - 0.04} rx={CARD.r - 0.02} fill="none" stroke="var(--rim)" strokeWidth={0.035} opacity={0.65} data-shade="" />
        <Words x={0.76} y={0.98} width={CARD.w - 1.52} size={0.92} weight={740} stretch={110}>
          {brand}
        </Words>
        <g transform={`translate(${CHIP.x} ${CHIP.y})`} data-paint="brass">
          <rect width={CHIP.w} height={CHIP.h} rx={0.17} fill="var(--top)" />
          <path d={CHIP_LINES} fill="none" stroke="var(--right)" strokeWidth={0.045} />
          <rect width={CHIP.w} height={CHIP.h} rx={0.17} fill="none" stroke="var(--right)" strokeWidth={0.04} />
        </g>
        <Waves x={CHIP.x + CHIP.w + 0.62} y={CHIP.y + CHIP.h / 2} size={0.56} />
        <Raised x={0.76} y={3.42} width={CARD.w - 1.52} size={0.68}>
          {number}
        </Raised>
        <Raised x={0.76} y={4.52} width={CARD.w - 1.52} size={0.5}>
          {holder}
        </Raised>
      </g>
      {/* the card leaves from here, so the pointer is caught by a still shape in its place */}
      <path
        d={line(CARD_RING)}
        transform={planeMatrix(REST.at, 0, VIEW)}
        fill="transparent"
        {...parts.hover("card", FEEL.solid)}
        onClick={run}
        style={{ cursor: "pointer" }}
      />
    </Figure>
  );
}
