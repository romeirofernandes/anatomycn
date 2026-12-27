"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  place,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type ParcelProps = FigureBaseProps & {
  /** who it is from: on the box, the label and the card */
  brand?: string;
  /** who it is going to */
  to?: string;
  /** the big word on the label */
  status?: string;
  /** printed under the barcode */
  tracking?: string;
  /** on the card inside, set over two lines when that makes it bigger */
  message?: string;
};

/*
  A 220 x 220 x 163 mm single-wall shipping carton in 4 mm board, closed with
  48 mm paper tape, with a 150 x 106 mm courier label on its end. One unit is
  22 mm. The seam runs front to back, so the flaps open to the sides and never
  hang over the label.
*/
const S = 10;
const H = 7.4;
const T = 0.2;
const FLAP = S / 2;
const LID = H + T;
const OPEN = 160;

const LABEL = { x: 0.55, y: 2.1, w: 6.8, h: 4.8 };
const TAPE = { x: S / 2 - 1.09, w: 2.18, tail: 1.4 };
const END = S + TAPE.tail;

/* tissue over the goods; the card stands in the gap between its two sheets */
const TISSUE = H - 1.05;
const GAP = 5;
const CARD = { x: 1.55, w: 6.6, h: 5.9, out: 4.7 };

const RADIANS = Math.PI / 180;

const VIEW = viewOf(
  [...cornersOf(0, 0, 0, S, S, H), [-4.9, S, H + 1.7], [14.9, 0, H + 1.7], [14.9, S, H + 1.7], [0, 0, H + 4.7]],
  22,
);
const at = (point: Point3) => iso(point, VIEW);
const quad = (...points: Point3[]) => pathOf(points.map(at), true);

/** the matrix that lays flat artwork on any plane: a corner, and one unit along each of its sides */
const matrixOn = (origin: Point3, u: Point3, v: Point3) => {
  const [o, a, b] = [at(origin), at(u), at(v)];
  return `matrix(${[a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], ...o].map((n) => n.toFixed(3)).join(" ")})`;
};

/* ————— flaps ————— */

type Side = "near" | "far";

/** a point of a flap: `a` out from the fold, `c` up through the board, swung open by `turn` degrees */
const onFlap = (side: Side, y: number, a: number, c: number, turn: number): Point3 => {
  const [s, k] = [Math.sin(turn * RADIANS), Math.cos(turn * RADIANS)];
  const across = a * k - c * s;
  return [side === "near" ? S - across : across, y, H + a * s + c * k];
};

/** board turned to face [x, z]: its lit top, falling to the shaded right */
const boardTone = (x: number) =>
  x > 0 ? `color-mix(in oklab, var(--right) ${Math.round(x * x * 100)}%, var(--top))` : `color-mix(in oklab, var(--rim) ${Math.round(x * x * 90)}%, var(--top))`;

/* the paper between the two liners: only a cut across the flutes shows it as a wave */
const PITCH = S / 28;
const WAVE = `M0 ${T / 2}${Array.from({ length: 56 }, (_, i) => `q${PITCH / 4} ${i % 2 ? 0.13 : -0.13} ${PITCH / 2} 0`).join("")}`;

/** A cut edge, `length` long: liner, hollow, wave, liner. */
const CutEdge = ({ length }: { length: number }) => (
  <g data-shade="">
    <rect y={0.045} width={length} height={T - 0.09} fill="var(--seam)" opacity={0.62} />
    <path d={WAVE} fill="none" stroke="var(--rim)" strokeWidth={0.042} />
  </g>
);

type FlapHandle = { set: (turn: number, base: number) => void };

function Flap({ side, ref }: { side: Side; ref: React.Ref<FlapHandle> }) {
  const root = React.useRef<SVGGElement>(null);
  React.useImperativeHandle(ref, () => {
    let [last, lastBase] = [NaN, NaN];
    return {
      set(turn, base) {
        if (!root.current || (turn === last && base === lastBase)) return;
        [last, lastBase] = [turn, base];
        const el = (name: string) => root.current!.querySelector<SVGElement>(`[data-part="${name}"]`);
        const p = (y: number, a: number, c: number, angle = turn) => onFlap(side, y, a, c, angle);
        el("hit")?.setAttribute("d", quad(p(0, 0, 0, base), p(S, 0, 0, base), p(S, FLAP, 0, base), p(0, FLAP, 0, base)));
        const [s, k] = [Math.sin(turn * RADIANS), Math.cos(turn * RADIANS)];
        const out = side === "near" ? 1 : -1;
        const face = (name: string, x: number, z: number, matrix: string) => {
          const one = el(name);
          if (!one) return;
          const seen = x * 0.612 + z * 0.5 > 0.004;
          one.style.display = seen ? "" : "none";
          if (!seen) return;
          one.setAttribute("transform", matrix);
          (one.firstElementChild as SVGElement).style.fill = boardTone(x);
        };
        face("outer", out * s, k, matrixOn(p(0, 0, T), p(1, 0, T), p(0, 1, T)));
        face("inner", -out * s, -k, matrixOn(p(0, 0, 0), p(1, 0, 0), p(0, 1, 0)));
        face("tip", -out * k, s, matrixOn(p(0, FLAP, 0), p(1, FLAP, 0), p(0, FLAP, 1)));
        // shut, the fold itself carries the side of the box up to the lid
        face("fold", out * k, -s, matrixOn(p(0, 0, 0), p(1, 0, 0), p(0, 0, 1)));
        el("side")?.setAttribute("transform", matrixOn(p(S, 0, 0), p(S, 1, 0), p(S, 0, 1)));
      },
    };
  }, [side]);

  return (
    <g ref={root} data-paint="cardboard">
      <path data-part="hit" fill="transparent" />
      <g data-part="outer">
        <rect width={S} height={FLAP} />
        {/* the score it folds on */}
        <path data-shade="" d={`M0 0.2H${S}`} stroke="var(--seam)" strokeWidth={0.04} opacity={0.4} />
        <path data-shade="" d={`M0 0.25H${S}`} stroke="var(--rim)" strokeWidth={0.04} opacity={0.6} />
      </g>
      <g data-part="inner">
        <rect width={S} height={FLAP} />
        <path data-shade="" d={`M0 0.16H${S}`} stroke="var(--seam)" strokeWidth={0.05} opacity={0.5} />
        <path data-shade="" d={`M0.03 0.03V${FLAP - 0.03}H${S - 0.03}V0.03`} fill="none" stroke="var(--rim)" strokeWidth={0.05} opacity={0.7} />
      </g>
      <g data-part="tip">
        <rect width={S} height={T} />
        <CutEdge length={S} />
      </g>
      <g data-part="fold">
        <rect width={S} height={T} />
        <path data-shade="" d={`M0 ${T}H${S}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.7} />
      </g>
      {/* cut along the flutes: two liners and the hollow between them */}
      <g data-part="side">
        <rect width={FLAP} height={T} fill="var(--left)" />
        <path data-shade="" d={`M0 ${T / 2}H${FLAP}`} stroke="var(--seam)" strokeWidth={0.05} opacity={0.6} />
      </g>
    </g>
  );
}

/* ————— the tape: one ribbon, stuck from the back as far as `held`, curling where it is free ————— */

const BACK = -0.5;
const KNOTS = [
  BACK,
  ...Array.from({ length: 41 }, (_, i) => (i / 40) * S),
  ...Array.from({ length: 6 }, (_, i) => S + ((i + 1) / 6) * TAPE.tail),
];

const stuck = (s: number, lift: number): Flat => (s < 0 ? [0, LID + s] : s <= S ? [s, LID + lift] : [S + 0.02, LID + lift - (s - S)]);

type Step = { from: Flat; to: Flat; angle: number };

/** the ribbon seen from its edge, as [y, z] and which way it is heading */
function ribbonOf(held: number, lift: number, sway: number): Step[] {
  // it leaves the front of the box, the top and the back edge at the same lean
  const back = Math.min(1, Math.max(0, held / 0.9));
  const start = held > S ? -90 : 90 * (1 - back);
  const rise = held > S ? mix(190, 50, (held - S) / TAPE.tail) : mix(4, 100, back);
  const steps: Step[] = [];
  let here = stuck(Math.min(KNOTS[0]!, held), lift);
  let free = false;
  for (let i = 1; i < KNOTS.length; i++) {
    const [a, b] = [KNOTS[i - 1]!, KNOTS[i]!];
    const from = here;
    if (b <= held) here = stuck(b, lift);
    else {
      let s = a;
      if (!free) {
        s = Math.max(a, held);
        here = stuck(s, lift);
        free = true;
      }
      const by = (b - s) / 5;
      let [y, z] = here;
      for (let j = 0; j < 5; j++) {
        const u = s + by * (j + 0.5) - held;
        const angle = (start + rise * (1 - Math.exp(-u / 0.5)) + (8 + sway) * u + 3 * u * u) * RADIANS;
        y += Math.cos(angle) * by;
        z += Math.sin(angle) * by;
      }
      here = [y, z];
    }
    steps.push({ from, to: here, angle: Math.atan2(here[1] - from[1], here[0] - from[0]) });
  }
  return steps;
}

const blend = (dark: number[], light: number[], t: number) => `rgb(${dark.map((v, i) => Math.round(mix(v, light[i]!, t))).join(" ")})`;
const KRAFT = { dark: [150, 116, 76], light: [238, 217, 182] };
const GUM = { dark: [158, 136, 108], light: [247, 236, 217] };
const STRIPES = [0.2, TAPE.w - 0.2 - 0.17];

type RibbonHandle = { set: (held: number, lift: number, sway: number, shown: boolean) => void };

function Ribbon({ ref }: { ref: React.Ref<RibbonHandle> }) {
  const root = React.useRef<SVGGElement>(null);
  const outline = useOutline();
  React.useImperativeHandle(ref, () => {
    let last = "";
    return {
      set(held, lift, sway, shown) {
        if (!root.current) return;
        root.current.style.display = shown ? "" : "none";
        const key = `${held} ${lift} ${sway}`;
        if (!shown || key === last) return;
        last = key;
        const p = (x: number, [y, z]: Flat) => at([TAPE.x + x, y, z]);
        const steps = ribbonOf(held, lift, sway).map((step, i, all) => {
          const [ny, nz] = [-Math.sin(step.angle), Math.cos(step.angle)];
          return { ...step, end: i === all.length - 1, hidden: i === 0 && held > 0, ny, nz, printed: ny * 0.612 + nz * 0.5 > 0, depth: (step.from[0] + step.to[0]) * 0.612 + (step.from[1] + step.to[1]) * 0.5 };
        });
        const folds = steps.map((step, i) => i > 0 && steps[i - 1]!.printed !== step.printed);
        steps
          .map((step, i) => ({ ...step, fold: folds[i] }))
          .sort((a, b) => a.depth - b.depth)
          .forEach((step, i) => {
            const [body, print, edge] = [...root.current!.children[i]!.children] as [SVGElement, SVGElement, SVGElement];
            const [y, z] = step.printed ? [step.ny, step.nz] : [-step.ny, -step.nz];
            const lit = Math.max(0, z) ** 2 * 0.3 + Math.max(0, y) ** 2 * 0.02 + 0.68 - Math.max(0, -z) * 0.42;
            // torn off on a serrated bar
            const teeth = step.end
              ? Array.from({ length: 13 }, (_, j) => p(TAPE.w * (1 - j / 12), j % 2 ? [mix(step.from[0], step.to[0], 0.72), mix(step.from[1], step.to[1], 0.72)] : step.to))
              : [p(TAPE.w, step.to), p(0, step.to)];
            // what goes over the back edge is out of sight while the tape is down
            if (step.hidden) {
              for (const one of [body, print, edge]) one.setAttribute("d", "");
              return;
            }
            const { dark, light } = step.printed ? KRAFT : GUM;
            const fill = blend(dark, light, lit);
            body.setAttribute("d", pathOf([p(0, step.from), p(TAPE.w, step.from), ...teeth], true));
            if (!outline) {
              body.style.fill = fill;
              body.style.stroke = fill;
            }
            print.setAttribute("d", step.printed ? STRIPES.map((x) => pathOf([p(x, step.from), p(x + 0.17, step.from), p(x + 0.17, step.to), p(x, step.to)], true)).join("") : "");
            edge.setAttribute(
              "d",
              pathOf([p(0, step.from), p(0, step.to)]) +
                pathOf([p(TAPE.w, step.from), p(TAPE.w, step.to)]) +
                (step.end ? pathOf(teeth) : "") +
                (step.fold && outline ? pathOf([p(0, step.from), p(TAPE.w, step.from)]) : ""),
            );
          });
      },
    };
  }, [outline]);
  return (
    <g ref={root}>
      {KNOTS.slice(1).map((_, i) => (
        <g key={i}>
          <path data-tube="fill" strokeWidth={0.3} style={outline ? { stroke: "none" } : undefined} />
          <path data-shade="" fill="#8a6239" stroke="#8a6239" strokeWidth={0.6} />
          <path fill="none" stroke="#6a4d2a" strokeWidth={0.7} strokeOpacity={0.45} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/* ————— print ————— */

const BARS = [3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 1, 3, 1, 2, 3];
const BAR = 1 / BARS.reduce((sum, bar) => sum + bar, 0);
const barcode = (w: number, h: number) => {
  let x = 0;
  return BARS.map((bar, i) => {
    const from = x;
    x += bar * BAR * w;
    return i % 2 ? "" : `M${from.toFixed(3)} 0h${(bar * BAR * w).toFixed(3)}v${h}H${from.toFixed(3)}Z`;
  }).join("");
};
const fewBars = (w: number, h: number) => Array.from({ length: 23 }, (_, i) => ((i * 5) % 7 === 3 ? "" : `M${((i / 22) * w).toFixed(3)} 0v${h}`)).join("");

/** The three marks every carton carries, each in a 1.2 box: fragile, keep dry, this way up. */
const Handling = () => {
  const outline = useOutline();
  const line = { fill: "none", stroke: "var(--print)", strokeWidth: 0.075, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  const marks = [
    <path key="glass" {...line} fill={outline ? "none" : "var(--print)"} d="M0.36 0.24H0.84Q0.86 0.66 0.6 0.68Q0.34 0.66 0.36 0.24ZM0.6 0.68V0.94M0.42 0.96H0.78" />,
    <React.Fragment key="umbrella">
      <path {...line} fill={outline ? "none" : "var(--print)"} d="M0.24 0.58Q0.28 0.24 0.6 0.24T0.96 0.58Z" />
      <path {...line} d="M0.6 0.6V0.9Q0.6 1 0.7 1T0.8 0.9" />
    </React.Fragment>,
    <path key="up" {...line} d="M0.4 0.8V0.26M0.27 0.42L0.4 0.25L0.53 0.42M0.8 0.8V0.26M0.67 0.42L0.8 0.25L0.93 0.42M0.27 0.97H0.93" />,
  ];
  return marks.map((mark, i) => (
    <g key={i} transform={`translate(${i * 1.36} 0)`}>
      <rect width={1.2} height={1.2} rx={0.08} {...line} strokeWidth={0.055} />
      {mark}
    </g>
  ));
};

/** The certificate a box maker prints on its board: rings, and what it was tested to. */
const MakersMark = () => {
  const outline = useOutline();
  return (
    <g fill="none" stroke="var(--print)" strokeWidth={0.05}>
      <circle r={0.82} />
      <circle r={0.56} />
      {outline ? null : <circle r={0.69} strokeWidth={0.1} strokeDasharray="0.07 0.075" />}
      <path d={outline ? "M-0.3 0H0.3" : "M-0.28 -0.17H0.28M-0.38 0H0.38M-0.28 0.17H0.28"} strokeWidth={0.075} />
    </g>
  );
};

const Print = React.memo(function Print({ brand }: { brand: string }) {
  const outline = useOutline();
  return (
    <>
      <OnFace face="right" at={[S, S, H]} data-paint="cardboard">
        <Words x={0.7} y={5.62} width={4.1} size={1.9} weight={780} stretch={108} style={outline ? undefined : { opacity: 0.86 }}>
          {brand}
        </Words>
        <g transform="translate(5.42 5.02)" opacity={outline ? 1 : 0.62}>
          <Handling />
        </g>
      </OnFace>
      <OnFace face="left" at={[0, S, H]} data-paint="cardboard">
        <g transform={`translate(8.62 ${LABEL.y + LABEL.h - 0.82})`} opacity={outline ? 1 : 0.5}>
          <MakersMark />
        </g>
      </OnFace>
    </>
  );
});

const PAD = 0.42;
const INK = LABEL.w - PAD * 2;

const LabelPrint = React.memo(function LabelPrint({ brand, to, status, tracking }: { brand: string; to: string; status: string; tracking: string }) {
  const outline = useOutline();
  return (
    <>
      <Words x={PAD} y={0.48} width={1.9} size={0.4} weight={560} tone={outline ? "ink" : "soft"}>
        From
      </Words>
      <Words x={PAD} y={1.02} width={2} size={0.66} weight={640}>
        {brand}
      </Words>
      <path d="M2.72 0.32V1.32" stroke="var(--print)" strokeWidth={0.035} opacity={outline ? 1 : 0.5} />
      <Words x={3} y={0.48} width={3.3} size={0.4} weight={560} tone={outline ? "ink" : "soft"}>
        To
      </Words>
      <Words x={3} y={1.02} width={LABEL.w - PAD - 3} size={0.66} weight={740}>
        {to}
      </Words>
      {status ? <rect x={PAD} y={1.62} width={INK} height={1.24} rx={0.06} fill="#1c1c1f" /> : null}
      <Words x={PAD + 0.28} y={2.24} width={INK - 0.56} size={1.08} weight={760} stretch={106} style={outline ? undefined : { fill: "#ffffff", opacity: 1 }}>
        {status}
      </Words>
      <path
        d={outline ? fewBars(INK, 0.72) : barcode(INK, 0.68)}
        transform={`translate(${PAD} 3.12)`}
        fill={outline ? "none" : "var(--print)"}
      />
      <Words x={PAD} y={4.24} width={4.7} size={0.54} weight={620} stretch={106}>
        {tracking}
      </Words>
    </>
  );
});

/** The label with its loose corner turned up by `by`. */
const sheetOf = (by: number) => {
  const { w, h } = LABEL;
  return `M0.1 0H${w - 0.1}Q${w} 0 ${w} 0.1V${h - by}L${w - by} ${h}H0.1Q0 ${h} 0 ${h - 0.1}V0.1Q0 0 0.1 0Z`;
};
const cornerOf = (by: number) => {
  const { w, h } = LABEL;
  return `M${w} ${h - by}L${w - by} ${h}Q${w - by * 0.86} ${h - by * 0.5} ${w - by * 0.8} ${h - by * 0.8}Q${w - by * 0.5} ${h - by * 0.86} ${w} ${h - by}Z`;
};

/* ————— the card ————— */

/* rough widths in ems: enough to choose where a line breaks; <Words> measures the rest */
const widthOf = (text: string) =>
  [...text].reduce((sum, letter) => sum + (/[ilj.,'!|:;]/.test(letter) ? 0.3 : /[MWmw@%]/.test(letter) ? 0.9 : /[A-Z0-9&]/.test(letter) ? 0.7 : letter === " " ? 0.26 : 0.6), 0);
const ROOM = CARD.w - 1.1;

function setLines(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const options = words.map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")].filter(Boolean));
  const sized = options.map((lines) => ({ lines, fits: ROOM / Math.max(...lines.map(widthOf)) }));
  const best = sized.reduce((most, one) => (one.fits > most.fits ? one : most), sized[0] ?? { lines: [], fits: 1.5 });
  return { lines: best.lines, size: Math.min(1.5, best.fits) };
}

const Card = React.memo(function Card({ message, brand }: { message: string; brand: string }) {
  const { lines, size } = setLines(message);
  const { w, h } = CARD;
  const [ix, iy] = [0.12, -0.8165 * 0.12];
  return (
    <g data-paint="accent">
      <path data-shade="" d={`M0 0L${ix} ${iy}H${w + ix}L${w} 0Z`} fill="var(--rim)" />
      <path data-shade="" d={`M${w} 0L${w + ix} ${iy}V${h}H${w}Z`} fill="var(--right)" />
      <rect width={w} height={h} rx={0.06} fill="var(--left)" />
      <Words x={0.55} y={0.8} width={ROOM} size={0.66} weight={620} stretch={104}>
        {brand}
      </Words>
      {lines.map((line, i) => (
        <Words key={i} x={0.55} y={2.72 + (i - (lines.length - 1) / 2) * size * 0.96} width={ROOM} size={size} weight={740} stretch={104}>
          {line}
        </Words>
      ))}
    </g>
  );
});

/* ————— inside ————— */

/* the front sheet's edge, never quite straight */
const HEM = Array.from({ length: 49 }, (_, i): Point3 => {
  const x = T + ((S - T * 2) * i) / 48;
  return [x, GAP + 0.07 * Math.sin(x * 0.9 + 0.6), TISSUE];
});
const HEMLINE = pathOf(HEM.map(at));
const ABOVE = pathOf([...HEM.map(at), [at(HEM.at(-1)!)[0], -300], [at(HEM[0]!)[0], -300]], true);

const Inside = React.memo(function Inside() {
  const id = React.useId();
  const view = useView();
  const outline = useOutline();
  const [i, o] = [T, S - T];
  const mouth = quad([i, i, H], [o, i, H], [o, o, H], [i, o, H]);
  const [top, foot] = [at([0, 0, H])[1], at([0, 0, TISSUE])[1]];
  return (
    <g data-paint="cardboard">
      <clipPath id={`${id}m`}>
        <path d={mouth} />
      </clipPath>
      <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={top} y2={foot + 60}>
        <stop offset="0" stopColor="#2a1c0c" stopOpacity={0.1} />
        <stop offset="1" stopColor="#2a1c0c" stopOpacity={0.5} />
      </linearGradient>
      <linearGradient id={`${id}t`} gradientUnits="userSpaceOnUse" x1={at([i, GAP, TISSUE])[0]} y1={0} x2={at([o, GAP, TISSUE])[0]} y2={0}>
        <stop offset="0" stopColor="#4a3a24" stopOpacity={0.2} />
        <stop offset="0.6" stopColor="#4a3a24" stopOpacity={0.04} />
        <stop offset="1" stopColor="#4a3a24" stopOpacity={0.16} />
      </linearGradient>
      <g clipPath={`url(#${id}m)`}>
        <path d={quad([i, i, H], [i, o, H], [i, o, TISSUE], [i, i, TISSUE])} fill="var(--right)" />
        <path d={quad([i, i, H], [o, i, H], [o, i, TISSUE], [i, i, TISSUE])} fill="var(--left)" />
        <path data-shade="" d={mouth} fill={`url(#${id}s)`} />
        <g data-paint="paper">
          <path d={quad([i, i, TISSUE], [o, i, TISSUE], [o, o, TISSUE], [i, o, TISSUE])} fill="color-mix(in oklab, var(--right) 55%, var(--left))" />
          <path d={pathOf([...HEM.map(at), at([o, o, TISSUE]), at([i, o, TISSUE])], true)} fill="var(--left)" />
          {/* where the sheets were folded */}
          <g data-shade="" fill="none" stroke="var(--seam)" strokeWidth={0.8} opacity={0.6}>
            <path d={quad([i, 2.6, TISSUE], [o, 2.2, TISSUE])} />
            <path d={quad([3.4, i, TISSUE], [3.1, GAP, TISSUE])} />
            <path d={quad([i, 7.3, TISSUE], [o, 7.7, TISSUE])} />
            <path d={quad([6.5, GAP + 0.1, TISSUE], [6.8, o, TISSUE])} />
          </g>
          <path data-shade="" d={quad([i, i, TISSUE], [o, i, TISSUE], [o, o, TISSUE], [i, o, TISSUE])} fill={`url(#${id}t)`} />
        </g>
      </g>
      {/* the front and back walls are cut across the flutes */}
      {outline ? null : (
        <>
          <g transform={matrixOn([0, 0, H], [1, 0, H], [0, 1, H])}>
            <rect width={S} height={T} fill="var(--top)" />
            <CutEdge length={S} />
          </g>
          <path d={quad([0, 0, H], [T, 0, H], [T, S, H], [0, S, H])} fill="var(--top)" />
          <path d={quad([S - T, 0, H], [S, 0, H], [S, S, H], [S - T, S, H])} fill="var(--rim)" />
          <g transform={matrixOn([0, S - T, H], [1, S - T, H], [0, S - T + 1, H])}>
            <rect width={S} height={T} fill="var(--rim)" />
            <CutEdge length={S} />
          </g>
        </>
      )}
      <path className="figure-rim" d={pathOf([iso([0, S, H], view), iso([S, S, H], view), iso([S, 0, H], view)])} />
    </g>
  );
});

/* ————— the round: shut, taped, a breath, then peeled, opened and up it comes ————— */

const SINK = 0.9;
const CLOSE = SINK + 0.45;
const STICK = CLOSE + 0.8;
const PEEL = STICK + 2.1;
const SPRING = PEEL + 1.0;
const RISE = SPRING + 0.6;
const READ = RISE + 0.95;
const DURATION = READ + 2.1;

/** a hand drawing tape along: near enough one speed, eased at both ends */
const along = (t: number) => t * t * (3 - 2 * t);

/** thrown open: over the top, down onto the stop of its own fold, back a little, still */
const fall = (t: number) => (t < 0.62 ? (t / 0.62) ** 2 : 1 - 0.055 * Math.sin(((t - 0.62) / 0.38) * Math.PI));

export function Parcel({
  brand = "Acme",
  to = "Robin Hale",
  status = "Delivered",
  tracking = "AC 4096 1822 07",
  message = "Thanks for your order",
  accent = "#1f6f54",
  playing = true,
  outline = false,
  ...rest
}: ParcelProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const clock = React.useRef(0);
  const near = React.useRef<FlapHandle>(null);
  const far = React.useRef<FlapHandle>(null);
  const loose = React.useRef<RibbonHandle>(null);
  const down = React.useRef<RibbonHandle>(null);
  const card = React.useRef<SVGGElement>(null);
  const hem = React.useRef<SVGPathElement>(null);
  const note = React.useRef<SVGGElement>(null);
  const under = React.useRef<SVGPathElement>(null);
  const label = React.useRef<SVGPathElement>(null);
  const corner = React.useRef<SVGPathElement>(null);
  const cast = React.useRef<SVGPathElement>(null);
  const id = React.useId();
  const parts = useParts();

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: READ + 0.3,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const swing = (closes: number, opens: number) => 1 - during(now, closes, 0.75) + during(now, opens, 0.85, fall);
      const [a, b] = [swing(CLOSE, SPRING), swing(CLOSE + 0.08, SPRING + 0.12)];
      // taped, the flaps can only bulge; open, a finger lifts them off their fold
      const give = parts.at("flaps");
      const turn = (open: number) => Math.max(0, open * OPEN + give * mix(2.4, -9, Math.min(1, open)));
      far.current?.set(turn(a), a * OPEN);
      near.current?.set(turn(b), b * OPEN);
      if (under.current) under.current.style.opacity = String(Math.max(0, b * 2 - 1) * 0.9);

      const held = mix(BACK, END, now < PEEL ? during(now, STICK, 0.95, along) : 1 - during(now, PEEL, 1.05, along));
      const pull = parts.at("tape");
      const on = Math.min(1, Math.max(0, (held - S) / TAPE.tail));
      const edge = held - Math.max(0, pull) * 1.15 * on;
      const lift = Math.max(0, FLAP * Math.sin(Math.min(turn(a), turn(b)) * RADIANS)) * (a < 0.02 && b < 0.02 ? 0.92 : 0);
      const sway = pull * 1.8 * (1 - on);
      loose.current?.set(edge, lift, sway, held <= 0);
      down.current?.set(edge, lift, sway, held > 0);

      const up = 1 - during(now, SINK, 0.6) + during(now, RISE, 0.95, ease.out);
      place(card.current, VIEW, [0, 0, -(1 - up) * (CARD.out + 0.4)]);
      if (hem.current) hem.current.style.display = up > 0.02 ? "" : "none";
      const raised = parts.at("card") * up;
      note.current?.setAttribute("transform", `translate(0 ${-0.4 * raised}) rotate(${-1.6 * raised} ${CARD.w / 2} ${CARD.h})`);

      const curl = Math.max(0.02, 0.86 * parts.at("label"));
      label.current?.setAttribute("d", sheetOf(curl));
      corner.current?.setAttribute("d", cornerOf(curl));
      cast.current?.setAttribute("d", cornerOf(curl * 1.22));
    },
  });
  // one already on its way is left to finish
  const again = () => {
    if (!playing) return;
    if (clock.current >= READ || clock.current < SINK) jump(SINK);
    else if (clock.current > STICK + 0.95 && clock.current < PEEL) jump(PEEL);
  };
  const press = { onClick: again, style: { cursor: "pointer" } } as const;

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A parcel${brand ? ` from ${brand}` : ""}${to ? ` to ${to}` : ""}${status ? `, ${status}` : ""}${tracking ? `, tracking number ${tracking}` : ""}. The tape peels, the flaps open and a card rises out${message ? `: ${message}` : ""}`}
    >
      <defs>
        <clipPath id={`${id}slit`}>
          <path d={ABOVE} />
        </clipPath>
        <linearGradient id={`${id}under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1c0c" stopOpacity={0.42} />
          <stop offset="0.55" stopColor="#2a1c0c" stopOpacity={0.34} />
          <stop offset="1" stopColor="#2a1c0c" stopOpacity={0} />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={S} d={S} r={0.15} />
      <g {...parts.hover("tape", FEEL.loose)} {...press}>
        <Ribbon ref={loose} />
      </g>

      <g {...parts.hover("flaps", FEEL.solid)} {...press}>
        <Block x={0} y={0} w={S} d={S} r={0.1} h={H} bevel={0} paint="cardboard" />
        <Print brand={brand} />
        <OnFace face="right" at={[S, S, H]}>
          <path ref={under} data-shade="" d={`M0.05 0H${S}V3.4H0.05Z`} fill={`url(#${id}under)`} />
        </OnFace>
        <Inside />
      </g>

      <OnFace face="left" at={[LABEL.x, S, H - LABEL.y]} data-paint="paper">
        <g {...parts.hover("label", FEEL.solid)} {...press}>
          <rect width={LABEL.w} height={LABEL.h} fill="transparent" />
          <path ref={label} className="figure-edge" fill="var(--left)" />
          <LabelPrint brand={brand} to={to} status={status} tracking={tracking} />
          <path ref={cast} data-shade="" fill="#000000" opacity={0.16} />
          <path ref={corner} fill="var(--right)" stroke="var(--seam)" strokeWidth={0.02} />
        </g>
      </OnFace>

      <g {...parts.hover("flaps", FEEL.solid)} {...press}>
        <Flap ref={far} side="far" />
      </g>
      <g clipPath={`url(#${id}slit)`}>
        <g ref={card} {...parts.hover("card", FEEL.loose)} {...press}>
          <OnFace face="left" at={[CARD.x, GAP, TISSUE + CARD.out]}>
            <rect width={CARD.w} height={CARD.h} fill="transparent" />
            <g ref={note}>
              <Card message={message} brand={brand} />
            </g>
          </OnFace>
        </g>
      </g>
      <path ref={hem} data-shade="" data-paint="paper" d={HEMLINE} fill="none" stroke="var(--rim)" strokeWidth={1.4} style={{ pointerEvents: "none" }} />
      <g {...parts.hover("flaps", FEEL.solid)} {...press}>
        <Flap ref={near} side="near" />
      </g>
      <g {...parts.hover("tape", FEEL.loose)} {...press}>
        <Ribbon ref={down} />
      </g>
    </Figure>
  );
}
