"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type DeskCalendarProps = FigureBaseProps & {
  month?: string;
  day?: string;
  weekday?: string;
  /** what is happening that day */
  event?: string;
};

/*
  A page-a-day easel calendar: 150 x 107 mm pages on two 34 mm chrome rings, over
  a weighted black stand 164 x 104 mm. One unit is 10 mm.

  Seen from the end, everything turns round one line: the centre of the rings.
  Angles are in degrees about it, 0 toward the reader, 90 straight up, so a page
  lies at FRONT, stands at 90 and hangs behind at BACK.
*/
const PAGE = { w: 15, h: 10.7 };
const BAND = 2.4;
const RINGS = [2.35, 12.65];
const RING = 1.7;
const HOLE = 0.72;
const THICK = 0.8;
const FRONT = -72;
const BACK = 252;
const SLAB = { x: -0.7, y: -5.1, w: 16.4, d: 10.2, r: 0.8, h: 1.05 };
const END = 14.55;

const RAD = Math.PI / 180;
/** along the slope, from the centre to where the ring leaves the top page */
const REACH = Math.sqrt(RING ** 2 - THICK ** 2);
const HEAD = REACH - HOLE;
const CENTRE = SLAB.h + 0.28 + (HEAD + PAGE.h) * Math.sin(-FRONT * RAD);
const RING_FROM = FRONT + Math.atan2(THICK, REACH) / RAD;
const RING_TO = 180 - RING_FROM;
/** where a sheet is edge-on to the reader: under it you see the print, over it the back */
const EDGE_ON = Math.atan2(0.5, Math.sqrt(0.375)) / RAD;

/* ————— a sheet in the air ————— */

type Pose = { root: number; tail: number };

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const LAG = 0.29;
/** the hand has the bottom edge, so that goes first and the holes follow it round the ring */
const poseAt = (t: number, from = FRONT, to = BACK): Pose => ({
  tail: mix(from, to, smooth(t / (1 - LAG))),
  root: mix(from, to, smooth((t - LAG) / (1 - LAG))),
});

const slideOf = (root: number) => mix(RING_FROM, RING_TO, (root - FRONT) / (BACK - FRONT));

const STEPS = 30;
type Step = { at: Plane; angle: number };
/** the sheet from its top edge to its bottom one, as [y, z] and the way it is heading */
function curveOf({ root, tail }: Pose): Step[] {
  const turn = slideOf(root) * RAD;
  const start = root * RAD;
  let y = RING * Math.cos(turn) - HOLE * Math.cos(start);
  let z = CENTRE + RING * Math.sin(turn) - HOLE * Math.sin(start);
  const length = PAGE.h / STEPS;
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const along = Math.max(0, (i * length - 1.3) / (PAGE.h - 1.3));
    const angle = mix(root, tail, mix(along, smooth(along), 0.5));
    const step: Step = { at: [y, z], angle };
    y += length * Math.cos(angle * RAD);
    z += length * Math.sin(angle * RAD);
    return step;
  });
}

const VIEW = viewOf(
  [
    ...cornersOf(SLAB.x + 0.3, SLAB.y + 0.3, -0.25, SLAB.w - 0.6, SLAB.d - 0.6, 0),
    ...Array.from({ length: 21 }, (_, i) => curveOf(poseAt(i / 20))).flatMap((curve) =>
      // a page in the air may use a little of the margin
      curve.flatMap(({ at: [y, z] }): Point3[] => [[0, y, z - 0.8], [PAGE.w, y, z - 0.8]]),
    ),
  ],
  22,
);

const at = (x: number, y: number, z: number) => iso([x, y, z], VIEW);
const matrixOf = (o: Flat, u: Flat, v: Flat) =>
  `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]].map((value) => value.toFixed(4)).join(" ")})`;

/* a direction square to the page's width on screen: a bent sheet only changes tone along it */
const ACROSS: Flat = (() => {
  const [a, b] = [at(0, 0, 0), at(1, 0, 0)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
})();
const TONES = 8;

/** how much light a side of the paper has lost, by the way it faces */
const shadeOf = (facing: number) =>
  facing < 25 ? 0.32 * Math.min(1, (25 - facing) / 90) ** 1.3 : 0.26 * Math.max(0, (facing - 62) / 90) ** 1.2;

const INK = "#39342b";
/** white paper with that much light gone: opaque, for the blank side */
const tint = (shade: number) =>
  `rgb(${[[251, 57], [250, 52], [247, 43]].map(([paper, dark]) => Math.round(mix(paper!, dark!, shade))).join(" ")})`;

/** a run of the sheet as an outline, and the shading that goes with it */
function drawRun(path: Element | null, fade: Element | null, run: Step[], printed: boolean) {
  if (!path || !fade) return;
  if (run.length < 2) {
    path.setAttribute("d", "");
    return;
  }
  const near = run.map(({ at: [y, z] }) => at(PAGE.w, y, z));
  const far = run.map(({ at: [y, z] }) => at(0, y, z));
  path.setAttribute("d", pathOf([...far, ...near.reverse()], true));
  const picks = Array.from({ length: TONES }, (_, i) => Math.round((i * (run.length - 1)) / (TONES - 1)));
  const spots = picks.map((i) => ({
    on: far[i]![0] * ACROSS[0] + far[i]![1] * ACROSS[1],
    shade: shadeOf(run[i]!.angle + (printed ? 90 : -90)),
  }));
  if (spots[0]!.on > spots.at(-1)!.on) spots.reverse();
  const [low, high] = [spots[0]!.on, spots.at(-1)!.on];
  fade.setAttribute("x1", String(ACROSS[0] * low));
  fade.setAttribute("y1", String(ACROSS[1] * low));
  fade.setAttribute("x2", String(ACROSS[0] * high));
  fade.setAttribute("y2", String(ACROSS[1] * high));
  spots.forEach((spot, i) => {
    const stop = fade.children[i]!;
    stop.setAttribute("offset", ((spot.on - low) / (high - low || 1)).toFixed(4));
    if (printed) stop.setAttribute("stop-opacity", spot.shade.toFixed(3));
    else stop.setAttribute("stop-color", tint(spot.shade));
  });
}

/* ————— the rings ————— */

/** both rings between two angles; `open` parts the jaws at the top */
function wire(from: number, to: number, open: number, gap = 1.2) {
  if (to - from < 0.5) return "";
  const half = (x: number, a: number, b: number, side: number) => {
    if (b - a < 0.5) return "";
    const count = Math.max(2, Math.ceil((b - a) / 7));
    return pathOf(
      Array.from({ length: count + 1 }, (_, i) => {
        const angle = mix(a, b, i / count) * RAD;
        const give = open * 0.3 * ((1 + Math.sin(angle)) / 2) ** 2 * side;
        return at(x, RING * Math.cos(angle) + give, CENTRE + RING * Math.sin(angle));
      }),
    );
  };
  return RINGS.map((x) => half(x, from, Math.min(to, 90 - gap), 1) + half(x, Math.max(from, 90 + gap), to, -1)).join("");
}

function Wire({ ref }: { ref: React.Ref<SVGGElement> }) {
  if (useOutline())
    return (
      <g ref={ref} data-paint="steel" style={{ pointerEvents: "none" }}>
        <path data-tube="edge" fill="none" style={{ strokeWidth: 6.2 }} />
        <path data-tube="core" fill="none" style={{ strokeWidth: 4 }} />
      </g>
    );
  return (
    <g ref={ref} data-paint="steel" fill="none" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
      <path stroke="#4c5057" strokeWidth={6.2} />
      <path stroke="#a9aeb6" strokeWidth={4.6} />
      <path stroke="#dfe2e6" strokeWidth={2.6} transform="translate(-0.5 -0.6)" />
      <path stroke="#ffffff" strokeWidth={1.1} transform="translate(-0.8 -1)" />
    </g>
  );
}
const bend = (el: Element | null | undefined, d: string) => {
  if (el) for (const path of el.children) path.setAttribute("d", d);
};
/** in the outline the edge of a ring starts a hair before its middle, which closes it off in the hole */
const bendWire = (el: Element | null, from: number, to: number, open: number, end: "from" | "to") => {
  if (!el?.querySelector("[data-tube]")) return bend(el, wire(from, to, open));
  const extra = to - from < 0.5 ? 0 : 2.2;
  // the jaws close into one line, and show their cut ends when they part
  const parted = open > 0.02;
  el.children[0]!.setAttribute("d", wire(end === "from" ? from - extra : from, end === "to" ? to + extra : to, open, parted ? 0 : -1));
  el.children[1]!.setAttribute("d", wire(from, to, open, parted ? 2.2 : -1));
};

/* ————— the days before ————— */

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

/** `word` moved back through a list, spelled the way it was typed: Oct, OCT or October */
function earlier(word: string, list: string[], by: number) {
  const typed = word.trim();
  const found = typed.length < 3 ? -1 : list.findIndex((one) => one.startsWith(typed.toLowerCase()));
  if (found < 0) return { word: typed, index: -1 };
  const index = (((found - by) % list.length) + list.length) % list.length;
  const whole = typed.length === list[found]!.length && !(typed.length === 3 && list === MONTHS);
  const next = whole ? list[index]! : list[index]!.slice(0, typed.length);
  if (typed === typed.toUpperCase()) return { word: next.toUpperCase(), index };
  return { word: typed[0] === typed[0]!.toUpperCase() ? next[0]!.toUpperCase() + next.slice(1) : next, index };
}

function dayBefore(by: number, month: string, day: string, weekday: string) {
  const number = /^\s*\d+\s*$/.test(day) ? Number(day) : NaN;
  const name = earlier(weekday, DAYS, by).word;
  if (Number.isNaN(number)) return { month, day: "", weekday: name };
  if (number - by >= 1) return { month, day: String(number - by), weekday: name };
  const last = earlier(month, MONTHS, 1);
  return { month: last.word, day: String((LENGTHS[last.index] ?? 30) + number - by), weekday: name };
}

/* ————— what is printed on a page ————— */

/* the kit's outline rules stop at a <use>, so a page brings its own */
const LINES = { stroke: "var(--line)", strokeWidth: "var(--line-width)", vectorEffect: "non-scaling-stroke" } as const;
const inkOf = (ink: string) => ({ "--print": ink, "--line": ink }) as React.CSSProperties;

function Print({ month, day, weekday, event = "" }: { month: string; day: string; weekday: string; event?: string }) {
  const outline = useOutline();
  return (
    <g style={outline ? ({ "--print": "var(--line)" } as React.CSSProperties) : undefined}>
      <g data-paint="accent" style={outline ? inkOf("var(--accent-line)") : undefined}>
        <rect width={PAGE.w} height={BAND} fill="var(--left)" style={outline ? { ...LINES, fill: "var(--ground)" } : undefined} />
        <Words x={3.35} y={1.27} width={8.3} size={1.75} weight={720} stretch={108} align="middle">
          {month}
        </Words>
      </g>
      {RINGS.map((x) => (
        <g key={x}>
          <circle cx={x} cy={HOLE} r={0.36} fill="#17181a" style={outline ? { ...LINES, fill: "var(--ground)" } : undefined} />
          <path data-shade="" style={outline ? { display: "none" } : undefined} d={`M${x - 0.36} ${HOLE}a0.36 0.36 0 0 0 0.72 0`} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={0.05} />
        </g>
      ))}
      <Words x={1.5} y={3.22} width={12} size={1.08} weight={560} stretch={106} align="middle" tone={outline ? "ink" : "soft"}>
        {weekday}
      </Words>
      <Words x={1.5} y={6.3} width={12} size={4.75} weight={740} stretch={104} align="middle">
        {day}
      </Words>
      <path d="M1.5 8.42H13.5" stroke="var(--print)" strokeWidth={0.05} opacity={outline ? 1 : 0.35} style={outline ? LINES : undefined} />
      <Words x={1.8} y={9.42} width={11.2} size={1.62} weight={680} stretch={104} align="middle">
        {event}
      </Words>
    </g>
  );
}

/* ————— the timing ————— */

const LEAVES = 4;
const RETURN = { start: 0, step: 0.03, length: 1.05 };
const FLIPS = [
  { start: 1.45, length: 0.72 },
  { start: 1.78, length: 0.7 },
  { start: 2.09, length: 0.72 },
  { start: 2.72, length: 1.35 },
];
const LANDED = 2.72 + 1.35;
const STILL = LANDED + 0.6;
const DURATION = 7.8;

function leafAt(i: number, now: number): Pose {
  const flip = FLIPS[i]!;
  if (now >= flip.start) return poseAt((now - flip.start) / flip.length);
  // the last page over is the first one back
  return poseAt((now - RETURN.start - (LEAVES - 1 - i) * RETURN.step) / RETURN.length, BACK, FRONT);
}

const SLICES = 15;
const SLICE = STEPS / SLICES;

const slope = FRONT * RAD;
/** a place in the front stack: along the page, out from the stand, down the slope */
const inStack = (x: number, out: number, down: number, slip = 0) => {
  const along = HEAD + down + (slip * out) / THICK;
  return at(x, along * Math.cos(slope) - out * Math.sin(slope), CENTRE + along * Math.sin(slope) + out * Math.cos(slope));
};
/** the same behind, mirrored, with the pages swung `open` degrees off the stand */
const inBack = (x: number, out: number, down: number, open = 0) => {
  const angle = (BACK - open) * RAD;
  const along = HEAD + down;
  return at(x, along * Math.cos(angle) + out * Math.sin(angle), CENTRE + along * Math.sin(angle) - out * Math.cos(angle));
};

const lean = Math.cos(-slope) / Math.sin(-slope);
const wedge = (x: number, inset: number) => {
  const [top, foot] = [CENTRE - RING - 0.35 - inset * 2.4, SLAB.h + inset];
  const half = (z: number) => (CENTRE - z) * lean - inset * 1.05;
  return pathOf([at(x, -half(top), top), at(x, half(top), top), at(x, half(foot), foot), at(x, -half(foot), foot)], true);
};

const CORNER = 2.7;
const SHEETS = [0.09, 0.2, 0.29, 0.38, 0.5, 0.59, 0.7];

export function DeskCalendar({
  month = "October",
  day = "14",
  weekday = "Thursday",
  event = "Launch day",
  accent = "#d6362b",
  playing = true,
  outline = false,
  ...rest
}: DeskCalendarProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const els = React.useRef<Record<string, Element | null>>({});
  const hold = (name: string) => (el: Element | null) => {
    els.current[name] = el;
  };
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
      const get = (name: string) => els.current[name] ?? null;
      const poses = FLIPS.map((_, i) => leafAt(i, now));
      const open = Math.max(0, parts.at("rings"));

      bendWire(get("ring-top"), EDGE_ON, RING_TO, open, "to");
      bendWire(get("ring-front"), RING_FROM, EDGE_ON, open, "from");

      poses.forEach((pose, i) => {
        const { root, tail } = pose;
        const behind = root >= BACK - 0.01 && tail >= BACK - 0.01;
        const flat = root <= FRONT + 0.01 && tail <= FRONT + 0.01;
        for (const name of ["under", "over", "print", "near"]) (get(`${name}${i}`) as SVGElement | null)?.style.setProperty("display", behind ? "none" : "");
        if (behind) {
          bend(get(`ring-over${i}`), "");
          bend(get(`ring-print${i}`), "");
          return;
        }
        const curve = curveOf(pose);
        const cut = (from: number, to: number) => {
          const first = curve.findIndex((step) => step.angle >= from && step.angle < to);
          if (first < 0) return [];
          let last = first;
          while (last < STEPS && curve[last + 1]!.angle >= from && curve[last + 1]!.angle < to) last++;
          // one more step, so neighbouring runs share an edge
          return curve.slice(first, Math.min(STEPS, last + 1) + 1);
        };
        const printed = cut(-360, EDGE_ON);
        const backs = cut(EDGE_ON, EDGE_ON + 180);
        const under = cut(EDGE_ON + 180, 720);
        const front = root < EDGE_ON;
        drawRun(get(`under${i}`), get(`fade-under${i}`), under, false);
        drawRun(get(`back${i}`), get(`fade-back${i}`), front ? [] : backs, false);
        drawRun(get(`near-back${i}`), get(`fade-near${i}`), front ? backs : [], false);
        get(`paper${i}`)?.setAttribute("d", printed.length > 1 ? pathOf([...printed.map((s) => at(0, ...s.at)), ...printed.map((s) => at(PAGE.w, ...s.at)).reverse()], true) : "");
        drawRun(get(`shade${i}`), get(`fade-shade${i}`), printed, true);

        // the ink goes round the bend in slices, each one flat
        const whole = get(`whole${i}`) as SVGElement | null;
        if (whole) {
          whole.style.display = flat ? "" : "none";
          if (flat) whole.setAttribute("transform", matrixOf(inStack(0, THICK, 0), inStack(1, THICK, 0), inStack(0, THICK, 1)));
        }
        for (let k = 0; k < SLICES; k++) {
          const slice = get(`slice${i}-${k}`) as SVGElement | null;
          if (!slice) continue;
          const [a, b] = [curve[k * SLICE]!, curve[(k + 1) * SLICE]!];
          const shown = !flat && (a.angle + b.angle) / 2 < EDGE_ON;
          slice.style.display = shown ? "" : "none";
          if (!shown) continue;
          const span = PAGE.h / SLICES;
          const from = k * span;
          const [dy, dz] = [(b.at[0] - a.at[0]) / span, (b.at[1] - a.at[1]) / span];
          const [y, z] = [a.at[0] - dy * from, a.at[1] - dz * from];
          slice.setAttribute("transform", matrixOf(at(0, y, z), at(1, y, z), at(0, y + dy, z + dz)));
        }
        const holes = get(`holes${i}`) as SVGElement | null;
        if (holes) {
          holes.style.display = front || root > EDGE_ON + 180 ? "none" : "";
          const [[y, z], turn] = [curve[0]!.at, root * RAD];
          holes.setAttribute("transform", matrixOf(at(0, y, z), at(1, y, z), at(0, y + Math.cos(turn), z + Math.sin(turn))));
        }
        const slide = slideOf(root);
        bendWire(get(`ring-over${i}`), EDGE_ON, front ? EDGE_ON : slide, open, "to");
        bendWire(get(`ring-print${i}`), front ? slide : EDGE_ON, EDGE_ON, open, "from");
      });

      // a page on its way up keeps the light off the one under it
      for (let i = 0; i <= LEAVES; i++) {
        const above = i ? poses[i - 1]! : null;
        const lifted = above ? smooth((above.tail - FRONT) / 70) * (1 - smooth((above.root - FRONT) / 150)) : 0;
        (get(`gloom${i}`) as SVGElement | null)?.style.setProperty("opacity", lifted.toFixed(3));
      }

      const slip = 0.17 * parts.at("page");
      get("page")?.setAttribute("transform", matrixOf(inStack(0, THICK, 0, slip), inStack(1, THICK, 0, slip), inStack(0, THICK, 1, slip)));
      get("side")?.setAttribute("transform", matrixOf(inStack(PAGE.w, THICK, 0, slip), inStack(PAGE.w, THICK - 1, 0, slip), inStack(PAGE.w, THICK, 1, slip)));
      get("head")?.setAttribute("transform", matrixOf(inStack(0, THICK, 0, slip), inStack(1, THICK, 0, slip), inStack(0, THICK - 1, 0, slip)));

      // the corner: hinged on the diagonal, curling as it comes up
      const lift = Math.max(0, (outline ? 0 : 0.12) + 0.68 * parts.at("page") + 0.24 * parts.at("pinch"));
      const angle = lift * 1.15;
      const deep = CORNER / Math.SQRT2;
      const tipAt = (part: number, bent: number) => {
        const reach = deep * part;
        const side = (PAGE.w - CORNER / 2) + (reach * Math.cos(bent)) / Math.SQRT2;
        const down = (PAGE.h - CORNER / 2) + (reach * Math.cos(bent)) / Math.SQRT2;
        return inStack(side, THICK + reach * Math.sin(bent), down, slip);
      };
      const [left, right] = [inStack(PAGE.w - CORNER, THICK, PAGE.h, slip), inStack(PAGE.w, THICK, PAGE.h - CORNER, slip)];
      const tip = tipAt(1, angle);
      const easeOf = (edge: Flat, corner: Flat): Flat => [mix(edge[0], corner[0], 0.5), mix(edge[1], corner[1], 0.5)];
      const flatTip = inStack(PAGE.w, THICK, PAGE.h, slip);
      const [c1, c2] = [easeOf(left, flatTip), easeOf(right, flatTip)];
      const p = ([x, y]: Flat) => `${x.toFixed(2)} ${y.toFixed(2)}`;
      get("corner-under")?.setAttribute("d", pathOf([left, right, flatTip], true));
      get("corner-gloom")?.setAttribute("d", pathOf([left, right, flatTip], true));
      get("corner")?.setAttribute("d", `M${p(left)}Q${p(c1)} ${p(tip)}Q${p(c2)} ${p(right)}Z`);
      get("corner-edge")?.setAttribute("d", `M${p(left)}Q${p(c1)} ${p(tip)}Q${p(c2)} ${p(right)}`);
      // flat, its edge is the edge of the page
      if (outline) for (const name of ["corner", "corner-edge"]) (get(name) as SVGElement | null)?.style.setProperty("display", lift < 0.06 ? "none" : "");
      const curl = get("curl");
      const hinge: Flat = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
      curl?.setAttribute("x1", String(hinge[0]));
      curl?.setAttribute("y1", String(hinge[1]));
      curl?.setAttribute("x2", String(tip[0]));
      curl?.setAttribute("y2", String(tip[1]));

      const swing = 5.5 * Math.max(0, parts.at("behind"));
      const b = (x: number, out: number, down: number) => inBack(x, out, down, swing);
      get("back-inner")?.setAttribute("d", pathOf([b(0, 0, 0), b(PAGE.w, 0, 0), b(PAGE.w, 0, PAGE.h), b(0, 0, PAGE.h)], true));
      get("back-side")?.setAttribute("transform", matrixOf(b(PAGE.w, 0, 0), b(PAGE.w, 1, 0), b(PAGE.w, 0, 1)));
      get("back-head")?.setAttribute("transform", matrixOf(b(0, 0, 0), b(1, 0, 0), b(0, 1, 0)));
    },
  });

  // pressed mid-flip, the page already turning is the answer
  const again = () => {
    if (clock.current >= LANDED || clock.current < 0.05) jump(0);
  };

  /* the printed side is shaded over its ink, so that one is see-through */
  const fade = (name: string) => (
    <linearGradient id={`${id}${name}`} ref={hold(`fade-${name}`)} gradientUnits="userSpaceOnUse">
      {Array.from({ length: TONES }, (_, i) => (
        <stop key={i} stopColor={INK} />
      ))}
    </linearGradient>
  );
  const blank = (name: string, gradient: string) => <path className="figure-edge" ref={hold(name)} fill={`url(#${id}${gradient})`} />;
  const edges = (length: number, along: boolean) =>
    (outline ? [THICK / 2] : SHEETS).map((n) => (along ? `M${n} 0V${length}` : `M0 ${n}H${length}`)).join("");
  const spoken = [weekday, [month, day].filter(Boolean).join(" ")].filter(Boolean).join(", ");

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A desk calendar open at ${spoken}${event ? `: ${event}` : ""}`}>
      <defs>
        {FLIPS.map((_, i) => (
          <React.Fragment key={i}>
            <g id={`${id}print${i}`} data-paint="paper">
              <Print {...dayBefore(LEAVES - i, month, day, weekday)} />
            </g>
            {fade(`under${i}`)}
            {fade(`back${i}`)}
            {fade(`near${i}`)}
            {fade(`shade${i}`)}
          </React.Fragment>
        ))}
        {Array.from({ length: SLICES }, (_, k) => (
          <clipPath key={k} id={`${id}cut${k}`}>
            <rect x={0} y={(k * PAGE.h) / SLICES} width={PAGE.w} height={PAGE.h / SLICES + (k < SLICES - 1 ? 0.03 : 0)} />
          </clipPath>
        ))}
        <linearGradient id={`${id}gloom`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a261f" stopOpacity={0.42} />
          <stop offset="0.45" stopColor="#2a261f" stopOpacity={0.2} />
          <stop offset="1" stopColor="#2a261f" stopOpacity={0.05} />
        </linearGradient>
        <linearGradient id={`${id}curl`} ref={hold("curl")} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fbfaf7" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dcd9d1" />
        </linearGradient>
      </defs>

      <Shadow x={SLAB.x} y={SLAB.y} w={SLAB.w} d={SLAB.d} r={SLAB.r} />
      <Cylinder x={SLAB.x + 1.2} y={SLAB.y + SLAB.d - 1.2} radius={0.7} z={-0.25} h={0.4} bevel={0.05} paint="rubber" />
      <Cylinder x={SLAB.x + SLAB.w - 1.2} y={SLAB.y + 1.2} radius={0.7} z={-0.25} h={0.4} bevel={0.05} paint="rubber" />
      <Cylinder x={SLAB.x + SLAB.w - 1.2} y={SLAB.y + SLAB.d - 1.2} radius={0.7} z={-0.25} h={0.4} bevel={0.05} paint="rubber" />
      <Block {...SLAB} bevel={0.2} paint="charcoal" />
      <Cast x={0.2} y={-4.3} w={14.9} d={9} z={SLAB.h} />

      {/* behind: the far half of the rings, the pages already turned, the ones going over */}
      <g data-paint="paper">
        {FLIPS.map((_, i) => (
          <React.Fragment key={i}>{blank(`under${i}`, `under${i}`)}</React.Fragment>
        ))}
      </g>
      <Wire ref={hold("ring-top")} />
      <g data-paint="paper">
        <path ref={hold("back-inner")} fill="color-mix(in oklab, var(--right) 82%, #6d6a63)" />
        <g ref={hold("back-head")}>
          <rect width={PAGE.w} height={THICK} fill="var(--top)" />
          <path d={edges(PAGE.w, false)} stroke="var(--seam)" strokeWidth={0.03} opacity={outline ? 1 : 0.7} />
        </g>
        <g ref={hold("back-side")}>
          <rect width={THICK} height={PAGE.h} fill="var(--right)" />
          <path d={edges(PAGE.h, true)} stroke="var(--seam)" strokeWidth={0.035} opacity={outline ? 1 : 0.75} />
        </g>
      </g>
      {FLIPS.map((_, i) => (
        <React.Fragment key={i}>
          <g ref={hold(`over${i}`)} data-paint="paper">
            {blank(`back${i}`, `back${i}`)}
            <g ref={hold(`holes${i}`)}>
              {RINGS.map((x) => (
                <circle key={x} cx={x} cy={HOLE} r={0.36} fill="#17181a" />
              ))}
            </g>
          </g>
          <Wire ref={hold(`ring-over${i}`)} />
        </React.Fragment>
      ))}

      {/* the stand, end on */}
      <g data-paint="charcoal" {...parts.hover("behind", FEEL.loose)}>
        <path d={wedge(END, 0)} fill="var(--right)" />
        <path d={wedge(END, 0.55)} fill="color-mix(in oklab, var(--right) 82%, var(--seam))" stroke="var(--seam)" strokeWidth={1.1} strokeLinejoin="round" />
        <path data-shade="" d={wedge(END, 0.55)} fill="none" stroke="var(--rim)" strokeWidth={0.8} strokeLinejoin="round" opacity={0.3} transform="translate(0.6 1.1)" />
      </g>

      {/* the pages still to come, and today on top */}
      <g data-paint="paper">
        <g ref={hold("side")}>
          <rect width={THICK} height={PAGE.h} fill="var(--right)" />
          <path d={edges(PAGE.h, true)} stroke="var(--seam)" strokeWidth={0.035} opacity={outline ? 1 : 0.75} />
          {/* ink that runs off the page shows on its edge */}
          <path data-shade="" d={edges(BAND, true)} stroke="var(--accent)" strokeWidth={0.05} opacity={0.75} />
        </g>
        <g ref={hold("head")}>
          <rect width={PAGE.w} height={THICK} fill="var(--top)" />
          <path data-shade="" d={edges(PAGE.w, false)} stroke="var(--seam)" strokeWidth={0.03} opacity={0.7} />
        </g>
        <g ref={hold("page")}>
          <rect className="figure-edge" width={PAGE.w} height={PAGE.h} fill="var(--left)" />
          <Print month={month} day={day} weekday={weekday} event={event} />
        </g>
        <path data-shade="" ref={hold("corner-under")} fill="#e9e6df" />
        <path data-shade="" ref={hold("corner-gloom")} fill="#2a261f" opacity={0.16} />
        <path ref={hold("corner")} fill={`url(#${id}curl)`} style={{ "--line": "transparent" } as React.CSSProperties} />
        <path className="figure-edge" ref={hold("corner-edge")} fill="none" />
        <rect
          data-shade=""
          ref={hold(`gloom${LEAVES}`)}
          width={PAGE.w}
          height={PAGE.h}
          transform={matrixOf(inStack(0, THICK, 0), inStack(1, THICK, 0), inStack(0, THICK, 1))}
          fill={`url(#${id}gloom)`}
        />
      </g>
      <Wire ref={hold("ring-front")} />

      {/* pages in the air, printed side first, nearest last */}
      {[3, 2, 1, 0].map((i) => (
        <React.Fragment key={i}>
          <g ref={hold(`print${i}`)} data-paint="paper">
            <path className="figure-edge" ref={hold(`paper${i}`)} fill="var(--left)" style={outline ? ({ "--line-width": 0.8 } as React.CSSProperties) : undefined} />
            <use ref={hold(`whole${i}`)} href={`#${id}print${i}`} />
            {Array.from({ length: SLICES }, (_, k) => (
              <g key={k} ref={hold(`slice${i}-${k}`)}>
                <use href={`#${id}print${i}`} clipPath={`url(#${id}cut${k})`} />
              </g>
            ))}
            <path data-shade="" ref={hold(`shade${i}`)} fill={`url(#${id}shade${i})`} />
            {i ? (
              <rect
                data-shade=""
                ref={hold(`gloom${i}`)}
                width={PAGE.w}
                height={PAGE.h}
                transform={matrixOf(inStack(0, THICK, 0), inStack(1, THICK, 0), inStack(0, THICK, 1))}
                fill={`url(#${id}gloom)`}
              />
            ) : null}
          </g>
          <Wire ref={hold(`ring-print${i}`)} />
        </React.Fragment>
      ))}
      {FLIPS.map((_, i) => (
        <g key={i} ref={hold(`near${i}`)} data-paint="paper">
          {blank(`near-back${i}`, `near${i}`)}
        </g>
      ))}

      {/* hands go on still shapes, so nothing slides out from under the pointer */}
      <path
        d={pathOf([inStack(0, THICK, 0), inStack(PAGE.w, THICK, 0), inStack(PAGE.w, THICK, PAGE.h), inStack(0, THICK, PAGE.h)], true)}
        fill="transparent"
        {...parts.hover("page", FEEL.loose)}
        onPointerDown={() => parts.to("pinch", 1, FEEL.solid)}
        onPointerUp={() => parts.to("pinch", 0, FEEL.solid)}
        onPointerCancel={() => parts.to("pinch", 0, FEEL.solid)}
        onClick={again}
        style={{ cursor: "pointer" }}
      />
      <path data-tube="hit" d={wire(RING_FROM, RING_TO, 0)} fill="none" stroke="transparent" strokeWidth={22} {...parts.hover("rings", FEEL.solid)} />
    </Figure>
  );
}
