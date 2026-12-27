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
  type Paint,
  type Parts,
  place,
  Screw,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type TheLoomProps = FigureBaseProps & {
  /** woven into the cloth, one after another */
  words?: string[];
  /** engraved on the plate */
  maker?: string;
};

/* a beech table loom with two shafts, in the manner of the Louet Erica: 640 mm
   wide, 565 mm deep and 370 mm to the top of the castle, with a 430 mm cloth on
   it. One unit is 50 mm */
const W = 12.8;
const D = 11.3;
const RAIL = { w: 0.9, z: 2.4, h: 0.9 };
const DECK = RAIL.z + RAIL.h;
const INNER = { x: RAIL.w, w: W - RAIL.w * 2 };
const LEG = 1.2;

const CASTLE = { y: 3, d: 1.3, z: 6.3, h: 1.1 };
const SHAFTS = [3.3, 3.86];
const EYES = 3.66;

/* the cloth: flat from the fell to the front beam, over it, down, and on to the roller */
const CLOTH = { x: 2.1, w: 8.6, z: 3.42 };
const EDGE = CLOTH.x + CLOTH.w;
const FELL = 7;
const BEAM = { y: 10.9, z: CLOTH.z - 0.5, r: 0.5 };
const ROLL = { y: 10.7, z: 1.7, r: 0.7 };
const FLAT = BEAM.y - FELL;
const BEND = (BEAM.r * Math.PI) / 2;
const DROP = BEAM.z - ROLL.z;

const BEATER = { y: 4.85, d: 0.5, reed: 5.1, top: 5 };
const SWING = FELL - BEATER.reed;
const SHED = 0.85;

const SHUTTLE = { w: 3.2, d: 0.8, h: 0.4 };
const SIDES = [RAIL.w / 2, W - RAIL.w / 2] as const;
const IN_SHED = 6.12;
const AT_REST = FELL + 0.8;

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, W, D + 0.1, DECK),
    ...cornersOf(-0.1, CASTLE.y - 0.1, CASTLE.z, W + 0.2, CASTLE.d + 0.2, CASTLE.h),
    ...cornersOf(SIDES[0] - SHUTTLE.w / 2, AT_REST - 0.4, DECK, W - RAIL.w + SHUTTLE.w, SHUTTLE.d, 0.5),
  ],
  24,
);

/* ————— materials the kit has no paint for: these sit on a parent and are inherited ————— */

const NATURAL = "natural" as string as Paint;
const tint = (top: string, left: string, right: string, rim: string, seam: string, print: string) =>
  ({ "--top": top, "--left": left, "--right": right, "--rim": rim, "--seam": seam, "--print": print }) as React.CSSProperties;

const BEECH = tint("#ecd3ac", "#dfbf92", "#b98f60", "#fbeed6", "#6b4a28", "#4b331a");
const CHERRY = tint("#b87549", "#a26139", "#743f22", "#dda67c", "#38190a", "#2b1408");
const LINEN = tint("#efe7d6", "#e2d8c3", "#b9ad94", "#fffaf0", "#83775f", "#5b5241");

/* ————— any flat thing in the world: u along +x, v along whatever it is given ————— */

const planeAt = (origin: Point3, v: Point3) => {
  const [ox, oy] = iso(origin, VIEW);
  const [ux, uy] = iso([origin[0] + 1, origin[1], origin[2]], VIEW);
  const [vx, vy] = iso([origin[0] + v[0], origin[1] + v[1], origin[2] + v[2]], VIEW);
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map((n) => n.toFixed(4)).join(" ")})`;
};

/** A round bar lying along x. The end you see is the one at high x. */
function Rod(props: { x: number; w: number; y: number; z: number; r: number; end?: boolean }) {
  return useOutline() ? <LineRod {...props} /> : <SolidRod {...props} />;
}

function SolidRod({ x, w, y, z, r, end = false }: { x: number; w: number; y: number; z: number; r: number; end?: boolean }) {
  const id = React.useId();
  // the bar turns out of sight where its surface runs along the line of sight
  const from = Math.atan2(0.5, 0.612) + Math.PI / 2;
  const at = (angle: number, along: number) => iso([along, y + r * Math.cos(angle), z + r * Math.sin(angle)], VIEW);
  const [a, b, c, d] = [at(from, x), at(from, x + w), at(from - Math.PI, x + w), at(from - Math.PI, x)];
  // tones run square to the bar, so they never slide along it
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const long = Math.hypot(dx, dy);
  const n: Flat = [-dy / long, dx / long];
  const across = (d[0] - a[0]) * n[0] + (d[1] - a[1]) * n[1];
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={a[0] + n[0] * across} y2={a[1] + n[1] * across}>
        <stop offset="0" style={{ stopColor: "var(--top)" }} />
        <stop offset="0.22" style={{ stopColor: "color-mix(in oklab, var(--top) 60%, var(--rim))" }} />
        <stop offset="0.6" style={{ stopColor: "var(--left)" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 82%, var(--seam))" }} />
      </linearGradient>
      <path d={pathOf([a, b, c, d], true)} fill={`url(#${id})`} />
      {end ? (
        <OnFace face="right" at={[x + w, y, z]}>
          <circle r={r} fill="var(--right)" />
        </OnFace>
      ) : null}
    </>
  );
}

/** The same bar in lines: its two sides, and how each end meets what it stands on. */
function LineRod({ x, w, y, z, r, end = false }: { x: number; w: number; y: number; z: number; r: number; end?: boolean }) {
  const from = Math.atan2(0.5, 0.612) + Math.PI / 2;
  const half = (first: number, along: number) =>
    Array.from({ length: 17 }, (_, i) => first - (i / 16) * Math.PI).map((angle) => iso([along, y + r * Math.cos(angle), z + r * Math.sin(angle)], VIEW));
  return (
    <>
      <path d={pathOf([...half(from, x), ...half(from - Math.PI, x + w)], true)} fill="var(--left)" />
      {end ? <path d={pathOf(half(from, x + w))} fill="none" /> : null}
    </>
  );
}

/* ————— the warp: 86 ends, drawn as two sheets that change places ————— */

const ENDS = 43;
const PITCH = CLOTH.w / ENDS;
const THREAD = 0.055;
const SHEET = Array.from({ length: ENDS }, (_, i) => `M${(i * PITCH + 0.025).toFixed(3)} 0h${THREAD}v1h${-THREAD}Z`).join("");
const HEDDLES = Array.from({ length: ENDS }, (_, i) => `M${(CLOTH.x - 1.2 + (i + 0.5) * PITCH).toFixed(3)} 0V3.05`).join("");
const DENTS = Array.from({ length: 74 }, (_, i) => `M${(0.12 + i * 0.1326).toFixed(3)} 0V2.15`).join("");

/* in lines, every other thread of the upper sheet: the sheet hides what is under it */
const LINE_SHEET = Array.from({ length: Math.ceil(ENDS / 2) }, (_, i) => `M${(i * PITCH * 2 + 0.05).toFixed(3)} 0V1`).join("");
const LINE_HEDDLES = Array.from({ length: Math.ceil(ENDS / 2) }, (_, i) => `M${(CLOTH.x - 1.2 + (i * 2 + 0.5) * PITCH).toFixed(3)} 0V1.9`).join("");
/* one dent to a thread, so each thread runs up to its own */
const LINE_DENTS = Array.from({ length: Math.ceil(ENDS / 2) }, (_, i) => `M${(CLOTH.x - 1.5 + i * PITCH * 2 + 0.05).toFixed(3)} 0.16V2`).join("");
/** a flat face in the page colour with no edge of its own */
const BLANK = { fill: "var(--ground)", stroke: "none" } as const;

/** the ends that sing when a hand runs over them */
const STRINGS = [2, 8, 14, 21, 28, 34, 40];
const TWANG = [1500, 7] as const;

/* ————— the word, turned into picks of thread ————— */

const PICK = 0.1;
const PICKS = 23;
const END = 0.05;
const ROOM = { w: 7.5, from: 0.78 };
const ENDS_ACROSS = Math.round(ROOM.w / END);
const PITCH_OF_CLOTH = 5.6;

/**
 * Letters on a loom are made of whole threads. The word is set in type, laid over
 * the grid of picks and ends, and each pick floats wherever it covers a letter.
 */
function weave(word: string, family: string) {
  const none = { body: "", light: "", solid: "" };
  if (!word.trim()) return none;
  const fine = 4;
  const canvas = document.createElement("canvas");
  canvas.width = ENDS_ACROSS * fine;
  canvas.height = PICKS * fine;
  const ink = canvas.getContext("2d", { willReadFrequently: true });
  if (!ink) return none;
  ink.font = `800 100px ${family}`;
  if ("fontStretch" in ink) ink.fontStretch = word.length > 7 ? "condensed" : word.length > 5 ? "semi-condensed" : "normal";
  const box = ink.measureText(word);
  const wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
  const tall = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  if (!wide || !tall) return none;
  const size = Math.min(ROOM.w / wide, (PICKS * PICK) / tall, 0.031);
  ink.setTransform((size / END) * fine, 0, 0, (size / PICK) * fine, canvas.width / 2, canvas.height / 2);
  ink.fillText(word, box.actualBoundingBoxLeft - wide / 2, box.actualBoundingBoxAscent - tall / 2);
  const { data } = ink.getImageData(0, 0, canvas.width, canvas.height);
  const covered = (end: number, pick: number) => {
    let sum = 0;
    for (let y = 0; y < fine; y++) for (let x = 0; x < fine; x++) sum += data[((pick * fine + y) * canvas.width + end * fine + x) * 4 + 3]!;
    return sum > 127 * fine * fine;
  };
  let [body, light, solid] = ["", "", ""];
  for (let pick = 0; pick < PICKS; pick++) {
    for (let end = 0; end < ENDS_ACROSS; end++) {
      if (!covered(end, pick)) continue;
      const from = end;
      while (end < ENDS_ACROSS && covered(end, pick)) end++;
      const [x, y, w] = [from * END, pick * PICK, (end - from) * END];
      body += `M${x.toFixed(2)} ${(y + 0.004).toFixed(3)}h${w.toFixed(2)}v0.09h${(-w).toFixed(2)}Z`;
      // a hair taller than a pick, so in lines the letters close up
      solid += `M${x.toFixed(2)} ${(y - 0.006).toFixed(3)}h${w.toFixed(2)}v0.112h${(-w).toFixed(2)}Z`;
      light += `M${(x + 0.03).toFixed(2)} ${(y + 0.028).toFixed(3)}h${(w - 0.06).toFixed(2)}`;
    }
  }
  return { body, light, solid };
}

function useWoven(text: string, frame: React.RefObject<HTMLDivElement | null>) {
  const [woven, setWoven] = React.useState<ReturnType<typeof weave>[]>([]);
  React.useLayoutEffect(() => {
    let live = true;
    const set = () => {
      if (!live || !frame.current) return;
      const { fontFamily } = getComputedStyle(frame.current);
      setWoven(text.split("\n").map((word) => weave(word, fontFamily)));
    };
    set();
    document.fonts?.load('800 100px "Mona Sans Variable"', text || "a").then(set, () => {});
    return () => {
      live = false;
    };
  }, [text, frame]);
  return woven;
}

/* ————— the cloth, as flat strips along its path; `a` is how far it is from the fell ————— */

type Strip = { from: number; to: number; at: string; tone: string; shade: number };
const STRIPS: Strip[] = (() => {
  const strip = (from: number, to: number, [y, z]: Plane, [vy, vz]: Plane, tone: string, shade = 0): Strip => ({
    from,
    to,
    at: planeAt([CLOTH.x, y - vy * from, z - vz * from], [0, vy, vz]),
    tone,
    shade,
  });
  const round = (steps: number, first: number, turn: number, bar: { y: number; z: number; r: number }, start: number, tone: (t: number) => string, shade: (t: number) => number) =>
    Array.from({ length: steps }, (_, i) => {
      const [a, b] = [first + (turn * i) / steps, first + (turn * (i + 1)) / steps];
      const point = (angle: number): Plane => [bar.y + bar.r * Math.sin(angle), bar.z + bar.r * Math.cos(angle)];
      const [p, q] = [point(a), point(b)];
      const long = bar.r * (b - a);
      return strip(start + bar.r * (a - first), start + bar.r * (b - first), p, [(q[0] - p[0]) / long, (q[1] - p[1]) / long], tone((i + 0.5) / steps), shade((i + 0.5) / steps));
    });
  const blend = (t: number) => `color-mix(in oklab, var(--left) ${Math.round(t * 100)}%, var(--top))`;
  return [
    strip(0, FLAT, [FELL, CLOTH.z], [1, 0], "var(--top)"),
    ...round(7, 0, Math.PI / 2, BEAM, FLAT, blend, (t) => t * 0.05),
    strip(FLAT + BEND, FLAT + BEND + DROP, [BEAM.y + BEAM.r, BEAM.z], [0, -1], "var(--left)", 0.05),
    ...round(5, Math.PI / 2, 0.88, ROLL, FLAT + BEND + DROP, () => "var(--left)", (t) => 0.06 + t * 0.32),
  ];
})();
const PICK_LINES = Array.from({ length: 84 }, (_, i) => `M0 ${(-PITCH_OF_CLOTH + i * 0.2).toFixed(1)}h${CLOTH.w}`).join("");

/** the two long edges of the cloth and its last one, for the line drawing */
const CLOTH_EDGE = (() => {
  const side = (x: number) => {
    const point = (y: number, z: number) => iso([x, y, z], VIEW);
    const round = (bar: { y: number; z: number; r: number }, first: number, turn: number) =>
      Array.from({ length: 13 }, (_, i) => first + (turn * i) / 12).map((angle) => point(bar.y + bar.r * Math.sin(angle), bar.z + bar.r * Math.cos(angle)));
    return [point(FELL, CLOTH.z), ...round(BEAM, 0, Math.PI / 2), ...round(ROLL, Math.PI / 2, 0.88)];
  };
  return pathOf([...side(CLOTH.x), ...side(EDGE).reverse()], true);
})();

/* ————— the shuttle ————— */

const HULL = (inset: number): Plane[] => {
  const [half, deep] = [SHUTTLE.w / 2 - inset * 1.6, SHUTTLE.d / 2 - inset];
  const side = Array.from({ length: 21 }, (_, i) => -1 + i / 10);
  const bow = (t: number) => deep * (1 - Math.abs(t) ** 2.4);
  return [...side.map((t): Plane => [t * half, -bow(t)]), ...side.slice(1, -1).reverse().map((t): Plane => [t * half, bow(t)])];
};
const HULLS = [0, 0.035, 0.09].map((inset, i) => extrude(HULL(inset), 0, SHUTTLE.h - 0.12 + [0, 0.08, 0.12][i]!, VIEW));

const LINE_HULL = extrude(HULL(0), 0, SHUTTLE.h, VIEW);

function Shuttle() {
  const id = React.useId();
  const [left, right] = [iso([-1.6, 0, 0], VIEW)[0], iso([1.6, 0, 0], VIEW)[0]];
  const outline = useOutline();
  const well = { x: -0.78, y: -0.2, w: 1.56, h: 0.4 };
  return (
    <>
      <g style={CHERRY}>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={left} x2={right} y1="0" y2="0">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 80%, var(--top))" }} />
          <stop offset="0.55" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" style={{ stopColor: "var(--right)" }} />
        </linearGradient>
        <path d={outline ? LINE_HULL.fill : HULLS[0]!.fill} fill={`url(#${id})`} />
        <path data-shade="" d={HULLS[1]!.top} fill="color-mix(in oklab, var(--top) 55%, var(--rim))" />
        <path d={outline ? LINE_HULL.top : HULLS[2]!.top} fill="var(--top)" />
      </g>
      <OnFace face="top" at={[0, 0, SHUTTLE.h]}>
        <clipPath id={`${id}w`}>
          <rect x={well.x} y={well.y} width={well.w} height={well.h} rx={0.2} />
        </clipPath>
        <g clipPath={`url(#${id}w)`}>
          <rect x={well.x} y={well.y} width={well.w} height={well.h} fill="#35180b" />
          {/* the bobbin, wound with your thread */}
          <path d="M-0.78 0.06H0.78" stroke="#c9ccd1" strokeWidth={0.06} />
          <g data-paint="accent">
            <rect x={-0.55} y={-0.1} width={1.1} height={0.32} rx={0.09} fill="var(--left)" />
            <rect x={-0.5} y={-0.06} width={1} height={0.09} rx={0.04} fill="var(--rim)" opacity={0.6} data-shade="" />
            <path d={outline ? "M-0.27 -0.1v0.32M0 -0.1v0.32M0.27 -0.1v0.32" : "M-0.36 -0.1v0.32M-0.18 -0.1v0.32M0 -0.1v0.32M0.18 -0.1v0.32M0.36 -0.1v0.32"} stroke="var(--right)" strokeWidth={0.025} />
          </g>
        </g>
        <rect x={well.x} y={well.y} width={well.w} height={well.h} rx={0.2} fill="none" stroke="#38190a" strokeWidth={0.035} />
      </OnFace>
    </>
  );
}

/* ————— the ratchets that hold the tension, on the outside of the legs ————— */

const TEETH = 16;
const GEAR = `M${Array.from({ length: TEETH }, (_, i) => {
  const on = (part: number, r: number) => {
    const angle = ((i + part) / TEETH) * Math.PI * 2;
    return `${(Math.cos(angle) * r).toFixed(3)} ${(Math.sin(angle) * r).toFixed(3)}`;
  };
  return `${on(0, 0.44)}L${on(0.12, 0.54)}L${on(0.9, 0.45)}`;
}).join("L")}Z`;

function Ratchet({ y, gear }: { y: number; gear: React.Ref<SVGGElement> }) {
  const out = 0.55;
  return (
    <g>
      <OnFace face="right" at={[W + 0.02, y, ROLL.z]}>
        <circle r={0.57} data-shade="" cx={0.03} cy={0.05} fill="#3a2410" opacity={0.4} />
      </OnFace>
      <OnFace face="right" at={[W + 0.12, y, ROLL.z]} data-paint="steel">
        <path d="M-0.1 -0.92L0.1 -0.92L0.12 -0.6L0 -0.45L-0.1 -0.56Z" fill="var(--left)" stroke="var(--seam)" strokeWidth={0.03} strokeLinejoin="round" />
        {useOutline() ? null : <Screw x={0} y={-0.8} r={0.09} turn={30} />}
        <circle r={0.47} data-shade="" cx={-0.05} cy={-0.041} fill="var(--right)" />
        <g ref={gear}>
          
          <path d={GEAR} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.02} />
        </g>
      </OnFace>
      {/* a turned beech knob */}
      <Rod x={W + 0.12} w={out} y={y} z={ROLL.z} r={0.29} end />
      <OnFace face="right" at={[W + 0.12 + out, y, ROLL.z]}>
        <circle r={0.235} data-shade="" fill="color-mix(in oklab, var(--right) 70%, var(--left))" />
        <Screw x={0} y={0} r={0.08} turn={50} />
      </OnFace>
    </g>
  );
}

/* ————— the frame ————— */

/**
 * A planed timber with its edges broken by hand. The kit's Block rolls every
 * edge through six bands; two dozen timbers of that is more than a page wants.
 */
function Plank({ x, y, w, d, z, h, seat = false }: { x: number; y: number; w: number; d: number; z: number; h: number; seat?: boolean }) {
  const at = (px: number, py: number, pz: number) => iso([px, py, pz], VIEW);
  const [a, b, c, e] = [at(x, y + d, z + h), at(x + w, y + d, z + h), at(x + w, y, z + h), at(x, y, z + h)];
  const [f, g, k] = [at(x, y + d, z), at(x + w, y + d, z), at(x + w, y, z)];
  const soft = { strokeWidth: 1.6, strokeLinejoin: "round" } as const;
  return (
    <>
      <path d={pathOf([b, c, k, g], true)} fill="var(--right)" stroke="var(--right)" {...soft} />
      <path d={pathOf([a, b, g, f], true)} fill="var(--left)" stroke="var(--left)" {...soft} />
      <path d={pathOf([a, b, c, e], true)} fill="var(--top)" stroke="var(--top)" {...soft} />
      <path d={pathOf([b, g])} data-shade="" stroke="color-mix(in oklab, var(--left) 60%, var(--right))" strokeWidth={2.2} strokeLinecap="round" />
      <path data-shade="" d={pathOf([a, b, c])} fill="none" stroke="color-mix(in oklab, var(--top) 35%, var(--rim))" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      {seat ? <path className="figure-seat" d={pathOf([f, g, k])} /> : null}
    </>
  );
}

function Side({ x }: { x: number }) {
  return (
    <>
      {[0, D - LEG].map((y) => (
        <React.Fragment key={y}>
          <g data-paint="rubber">
            <Plank x={x + 0.1} y={y + 0.12} w={RAIL.w - 0.2} d={LEG - 0.24} z={0} h={0.17} />
          </g>
          {y ? <Plank x={x + 0.2} y={LEG} w={0.5} d={D - LEG * 2} z={0.5} h={0.7} /> : null}
          <Plank x={x} y={y} w={RAIL.w} d={LEG} z={0.17} h={RAIL.z - 0.17} />
        </React.Fragment>
      ))}
      <Plank x={x} y={0} w={RAIL.w} d={D} z={RAIL.z} h={RAIL.h} seat />
      <OnFace face="left" at={[x, D, DECK]}>
        <path d="M0.12 0.72Q0.45 0.36 0.78 0.72M0.12 0.5Q0.45 0.12 0.78 0.5" fill="none" stroke="var(--seam)" strokeWidth={0.025} opacity={0.28} data-shade="" />
      </OnFace>
    </>
  );
}

function Post({ x }: { x: number }) {
  return <Plank x={x + 0.08} y={CASTLE.y + 0.1} w={RAIL.w - 0.16} d={CASTLE.d - 0.2} z={DECK} h={CASTLE.z - DECK} seat />;
}

function Shaft({ y, ref }: { y: number; ref: React.Ref<SVGGElement> }) {
  const [x, w] = [1.25, 10.3];
  const outline = useOutline();
  const low = <Plank x={x} y={y} w={w} d={0.18} z={1.6} h={0.36} />;
  return (
    <g ref={ref}>
      {/* under the beater its lines would only crowd */}
      {outline ? null : low}
      <OnFace face="left" at={[x, y + 0.09, 5]}>
        {outline ? <rect y={-0.36} width={w + 0.35} height={2.56} data-tube="" style={BLANK} /> : null}
        <path d={outline ? LINE_HEDDLES : HEDDLES} transform={`translate(${1.2 - x} 0)`} stroke="#7d828a" strokeWidth={0.032} />
        <path data-shade="" d={HEDDLES} transform={`translate(${1.2 - x} 1.48)`} stroke="#e6e8eb" strokeWidth={0.075} strokeDasharray="0.2 9" />
        <path d={outline ? `M0.12 0V2.2M${w - 0.12} 0V2.2` : `M0.12 0V3.1M${w - 0.12} 0V3.1`} stroke="#8d9299" strokeWidth={0.09} />
        <path data-shade="" d="M2 -0.3V-1.45M8.3 -0.3V-1.45" stroke="#d8ccb2" strokeWidth={0.07} />
      </OnFace>
      <Plank x={x} y={y} w={w} d={0.18} z={5} h={0.36} />
    </g>
  );
}

function Beater() {
  const outline = useOutline();
  return (
    <>
      <Plank x={1} y={BEATER.y} w={10.8} d={BEATER.d} z={2.35} h={0.5} />
      <Plank x={1} y={BEATER.y + 0.05} w={0.5} d={0.4} z={2.85} h={2.15} />
      <OnFace face="left" at={[1.5, BEATER.reed, 5]} data-paint="steel">
        <rect width={9.8} height={2.15} fill="var(--right)" opacity={outline ? 1 : 0.26} />
        <path d={outline ? LINE_DENTS : DENTS} stroke="var(--right)" strokeWidth={0.05} />
        <path data-shade="" d={DENTS} transform="translate(-0.03 0)" stroke="var(--rim)" strokeWidth={0.02} />
        <rect width={9.8} height={0.16} fill="var(--left)" />
        <rect y={2.0} width={9.8} height={0.15} fill="var(--left)" />
        <path d="M0 0.16H9.8M0 2H9.8" stroke="var(--seam)" strokeWidth={0.03} opacity={0.7} data-shade="" />
      </OnFace>
      <Plank x={11.3} y={BEATER.y + 0.05} w={0.5} d={0.4} z={2.85} h={2.15} />
      <Block x={0.92} y={BEATER.y - 0.05} w={10.96} d={0.6} z={BEATER.top} h={0.56} paint={NATURAL} r={0.2} bevel={0.2} />
    </>
  );
}

/** The foot the beater slides on. */
const Shoe = ({ x }: { x: number }) => <Plank x={x} y={BEATER.y - 0.15} w={0.6} d={0.8} z={DECK} h={0.3} seat />;

/* ————— the loop: ten picks, slow to start, quick in the middle, slow to finish ————— */

const START = 0.35;
const PACE = [0.74, 0.62, 0.52, 0.46, 0.44, 0.44, 0.44, 0.47, 0.54, 0.68];
const STARTS = PACE.map((_, i) => START + PACE.slice(0, i).reduce((sum, one) => sum + one, 0));
const WOVEN = START + PACE.reduce((sum, one) => sum + one, 0);
const DONE = WOVEN + 0.3;
/** how long a finished word is left alone; a sentence has to keep moving */
const HOLD = { one: 3.1, many: 1.5 };
const HIT = 0.8;

const glide = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

const poseAt = (now: number) => {
  let [cloth, swing, over] = [0, 0, 0];
  PACE.forEach((long, i) => {
    const at = STARTS[i]!;
    const hit = at + long * HIT;
    cloth += during(now, hit - 0.01, 0.26, ease.out);
    swing += during(now, at + long * 0.6, long * (HIT - 0.6), (t) => t * t) - during(now, hit + 0.03, 0.24, glide);
    over += during(now, at, long * 0.34, glide);
  });
  const found = STARTS.filter((at) => now >= at).length - 1;
  const pick = Math.max(0, found);
  const t = found < 0 ? 0 : (now - STARTS[pick]!) / PACE[pick]!;
  // it leaves from the right, so even picks go left
  const [from, to] = pick % 2 ? [0, 1] : [1, 0];
  const thrown = glide(clamp((t - 0.14) / 0.44));
  const aside = 1 - glide(clamp((t - 0.02) / 0.14)) + glide(clamp((t - 0.52) / 0.16));
  // each sheet is up on every other pick
  const shed = Math.cos(Math.PI * over);
  return { cloth: cloth / PACE.length, swing, shed, from, to, x: mix(SIDES[from]!, SIDES[to]!, thrown), y: mix(IN_SHED, AT_REST, aside), packed: t >= HIT, t };
};

const still = (part: Parameters<typeof cornersOf>, r = 0.08) => {
  const [x, y, z, w, d, h] = part;
  return extrude(ringOf({ x, y, w, d, r }), z, h, VIEW).fill;
};
const HIT_BEATER = still([0.9, BEATER.y - 0.1, 3.7, 11, 0.7, 1.9]);
const HIT_SHUTTLE = still([SIDES[1] - 1.6, AT_REST - 0.42, DECK, 3.2, 0.84, 0.7], 0.3);

function Strings({ parts, lines }: { parts: Parts; lines: React.RefObject<(SVGPathElement | null)[]> }) {
  const wide = CLOTH.w / STRINGS.length;
  return STRINGS.map((_, i) => (
    <g key={i} data-hot="hover" onPointerEnter={() => parts.kick(`string-${i}`, 34, TWANG)}>
      <path d={pathOf([[0, 5.45], [wide, 5.45], [wide, FELL], [0, FELL]].map(([x, y]) => iso([CLOTH.x + i * wide + x!, y!, CLOTH.z], VIEW)), true)} fill="transparent" />
      <path
        ref={(el) => {
          lines.current[i] = el;
        }}
        fill="none"
        stroke="var(--rim)"
        strokeWidth={1.7}
        style={{ pointerEvents: "none" }}
      />
    </g>
  ));
}

const WORDS = ["Together", "we ship", "faster"];

export function TheLoom({ words = WORDS, maker = "Acme", accent = "#2f4c86", playing = true, outline = false, ...rest }: TheLoomProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const shafts = React.useRef<(SVGGElement | null)[]>([]);
  const sheets = React.useRef<Record<string, SVGPathElement | null>>({});
  const beater = React.useRef<SVGGElement>(null);
  const shoes = React.useRef<(SVGGElement | null)[]>([]);
  const shuttle = React.useRef<SVGGElement>(null);
  const cast = React.useRef<SVGGElement>(null);
  const weft = React.useRef<SVGPathElement>(null);
  const cloth = React.useRef<SVGGElement>(null);
  const gears = React.useRef<(SVGGElement | null)[]>([]);
  const strings = React.useRef<(SVGPathElement | null)[]>([]);
  const clock = React.useRef(0);
  const id = React.useId();
  const parts = useParts();
  const filled = words.map((word) => word.trim()).filter(Boolean);
  const count = Math.max(1, filled.length);
  const round = DONE + (count > 1 ? HOLD.many : HOLD.one);
  const woven = useWoven(filled.join("\n"), frame);
  const lengths = React.useRef<(SVGGElement | null)[][]>([[], [], []]);

  const jump = useTimeline({
    frame,
    duration: round * count,
    still: DONE + 0.3,
    playing,
    parts,
    draw: (time) => {
      clock.current = time;
      // each word is one round: the last length is rolled on while the next is woven behind it
      const turn = Math.floor(time / round) % count;
      const now = time % round;
      lengths.current.forEach((length, back) => {
        length.forEach((el, i) => {
          if (el && i < count) el.style.display = i === (((turn - back) % count) + count) % count ? "" : "none";
        });
      });
      const pose = poseAt(now);
      const swing = SWING * Math.max(pose.swing, 0.55 * parts.at("beater"));
      const reed = BEATER.reed + swing;

      place(shafts.current[0], VIEW, [0, 0, pose.shed * SHED]);
      place(shafts.current[1], VIEW, [0, 0, -pose.shed * SHED]);
      // the sheets swap names as they cross, so the upper one is always drawn last
      const open = Math.abs(pose.shed) * SHED;
      const rise = (open * (FELL - reed)) / (FELL - EYES);
      [-1, 1].forEach((way) => {
        const x = CLOTH.x + (outline || way * pose.shed > 0 ? 0 : PITCH / 2);
        const at = (name: string, matrix: string) => {
          sheets.current[`${name}${way}`]?.setAttribute("transform", matrix);
          // the blank that hides what is under the upper sheet goes with it
          if (way > 0) sheets.current[`${name}0`]?.setAttribute("transform", matrix);
        };
        at("back", planeAt([x, BEAM.r + 0.1, CLOTH.z], [0, EYES - BEAM.r - 0.1, way * open]));
        at("mid", planeAt([x, EYES, CLOTH.z + way * open], [0, reed - EYES, way * (rise - open)]));
        at("front", planeAt([x, reed, CLOTH.z + way * rise], [0, FELL - reed, -way * rise]));
      });

      place(beater.current, VIEW, [0, swing, 0]);
      shoes.current.forEach((shoe) => place(shoe, VIEW, [0, swing, 0]));

      const lift = parts.at("shuttle") * 0.6 * (now < START || now > WOVEN ? 1 : 0);
      place(shuttle.current, VIEW, [pose.x, pose.y, DECK + lift]);
      place(cast.current, VIEW, [pose.x, pose.y, DECK]);

      // the thread runs from the edge of the cloth, along the shed, to the shuttle
      const edges = [CLOTH.x, EDGE] as const;
      const sideways = pose.to ? 1 : -1;
      const line: Point3[] = [[edges[pose.packed ? pose.to : pose.from], FELL, CLOTH.z]];
      if (!pose.packed && (pose.x - edges[pose.to]) * sideways > 0) line.push([edges[pose.to], Math.min(FELL, Math.max(IN_SHED, reed)), CLOTH.z - 0.05]);
      line.push([pose.x, pose.y, DECK + 0.2 + lift]);
      weft.current?.setAttribute("d", pathOf(line.map((point) => iso(point, VIEW))));

      cloth.current?.setAttribute("transform", `translate(0 ${(pose.cloth * PITCH_OF_CLOTH).toFixed(3)})`);
      // two teeth a pick
      gears.current.forEach((gear, i) =>
        gear?.setAttribute("transform", `rotate(${(-(pose.cloth * PACE.length * 2 + parts.at(`gear-${i}`) * 0.8) * (360 / TEETH)).toFixed(2)})`),
      );

      STRINGS.forEach((end, i) => {
        const x = CLOTH.x + (outline ? end - (end % 2) + 0.05 : end + (pose.shed > 0 ? 0 : 0.5)) * PITCH + 0.05;
        const [a, b] = [iso([x, reed, CLOTH.z + rise], VIEW), iso([x, FELL, CLOTH.z], VIEW)];
        const off = parts.at(`string-${i}`) * 9;
        strings.current[i]?.setAttribute("d", `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + off} ${(a[1] + b[1]) / 2 + off * 0.5} ${b[0]} ${b[1]}`);
        if (strings.current[i]) strings.current[i]!.style.opacity = String(clamp(Math.abs(off) * 2));
      });
    },
  });
  // a loom that is already weaving carries on
  const again = () => {
    const now = clock.current % round;
    const turn = Math.floor(clock.current / round);
    if (now < START) jump(turn * round + START);
    else if (now > DONE) jump(((turn + 1) % count) * round + START);
  };

  const blank = (name: string) =>
    outline ? (
      <path
        ref={(el) => {
          sheets.current[`${name}0`] = el;
        }}
        d={`M0 0H${CLOTH.w}V1H0Z`}
        data-tube=""
        style={BLANK}
      />
    ) : null;
  const sheet = (name: string, way: 1 | -1) => (
    <path
      ref={(el) => {
        sheets.current[`${name}${way}`] = el;
      }}
      // in lines the frame hides the threads behind it, and the upper sheet the lower
      d={!outline ? SHEET : way > 0 && name !== "back" ? LINE_SHEET : undefined}
      fill={outline ? "none" : way > 0 ? "var(--top)" : "var(--right)"}
    />
  );
  const spoken = [filled.length ? `weaving ${filled.join(", ")} into linen` : "weaving plain linen", maker.trim() ? `Plate: ${maker.trim()}` : ""].filter(Boolean).join(". ");

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A table loom ${spoken}`}>
      <defs>
        {/* everything woven, laid out flat from the fell; the strips below show pieces of it */}
        <g id={`${id}ink`}>
          <g ref={cloth}>
            {/* the outline's own rules do not reach into a <use>, so its lines are drawn here */}
            {outline ? null : <path d={PICK_LINES} stroke="#83775f" strokeWidth={0.03} opacity={0.12} />}
            {[-1, 0, 1].map((k, back) => (
              <g key={k} transform={`translate(0 ${k * PITCH_OF_CLOTH})`} data-paint="accent">
                <path
                  d={`M0 0.34h${CLOTH.w}M0 3.56h${CLOTH.w}`}
                  stroke={outline ? "var(--line)" : "var(--left)"}
                  strokeWidth={outline ? 1 : 0.11}
                  vectorEffect={outline ? "non-scaling-stroke" : undefined}
                />
                {woven.map((word, i) => (
                  <g
                    key={i}
                    ref={(el) => {
                      lengths.current[back]![i] = el;
                    }}
                    transform={`translate(${(CLOTH.w - ROOM.w) / 2} ${ROOM.from})`}
                  >
                    {outline ? (
                      <path d={word.solid} fill="var(--line)" />
                    ) : (
                      <>
                        {/* the thread stands a little proud of the linen */}
                        <path d={word.body} transform="translate(0.025 0.045)" fill="var(--right)" />
                        <path d={word.body} fill="var(--left)" />
                        <path d={word.light} stroke="var(--rim)" strokeWidth={0.022} opacity={0.34} />
                      </>
                    )}
                  </g>
                ))}
              </g>
            ))}
          </g>
        </g>
        {STRIPS.map((strip, i) => (
          <clipPath key={i} id={`${id}s${i}`}>
            <rect y={strip.from} width={CLOTH.w} height={strip.to - strip.from + 0.012} />
          </clipPath>
        ))}
        <linearGradient id={`${id}fell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2c14" stopOpacity={0.26} />
          <stop offset="0.12" stopColor="#3b2c14" stopOpacity={0.05} />
          <stop offset="0.3" stopColor="#3b2c14" stopOpacity={0} />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={0.4} />

      <g style={BEECH}>
        <Side x={0} />
        <Plank x={INNER.x} y={0.4} w={INNER.w} d={0.5} z={0.35} h={0.6} />
        <g style={LINEN}>
          <Rod x={CLOTH.x} w={CLOTH.w} y={0.75} z={ROLL.z} r={0.62} />
        </g>
        <Rod x={INNER.x} w={INNER.w} y={BEAM.r + 0.1} z={BEAM.z} r={BEAM.r} />
        <Plank x={INNER.x} y={10.4} w={INNER.w} d={0.5} z={0.35} h={0.6} />
        <Rod x={INNER.x} w={INNER.w} y={ROLL.y} z={ROLL.z} r={0.36} />
        <g style={LINEN}>
          <Rod x={CLOTH.x} w={CLOTH.w} y={ROLL.y} z={ROLL.z} r={ROLL.r - 0.01} end />
          <OnFace face="right" at={[EDGE, ROLL.y, ROLL.z]}>
            {[0.45, 0.53, 0.61].map((r) => (
              <circle key={r} r={r} fill="none" stroke="var(--seam)" strokeWidth={0.025} opacity={0.6} data-shade="" />
            ))}
          </OnFace>
        </g>
        <Rod x={EDGE} w={INNER.x + INNER.w - EDGE} y={ROLL.y} z={ROLL.z} r={0.36} />

        <Post x={0} />
        <g style={LINEN}>
          {sheet("back", -1)}
          {sheet("back", 1)}
        </g>
        {SHAFTS.map((y, i) => (
          <Shaft
            key={y}
            y={y}
            ref={(el) => {
              shafts.current[i] = el;
            }}
          />
        ))}
        <g style={LINEN}>
          {sheet("mid", -1)}
          {blank("mid")}
          {sheet("mid", 1)}
        </g>

        <g
          ref={(el) => {
            shoes.current[0] = el;
          }}
        >
          <Shoe x={0.5} />
        </g>
        <g ref={beater}>
          <Beater />
        </g>
        <Rod x={INNER.x} w={INNER.w} y={BEAM.y} z={BEAM.z} r={BEAM.r} />

        <Side x={W - RAIL.w} />
        <OnFace face="right" at={[W, D, DECK]}>
          <Screw x={0.6} y={0.45} r={0.13} turn={18} />
          <Screw x={D - 0.6} y={0.45} r={0.13} turn={52} />
          <Screw x={D - CASTLE.y - CASTLE.d / 2} y={0.45} r={0.13} turn={74} />
        </OnFace>
        {[0.75, ROLL.y].map((y, i) => (
          <g key={y} {...parts.hover(`gear-${i}`, FEEL.key)}>
            <Ratchet
              y={y}
              gear={(el) => {
                gears.current[i] = el;
              }}
            />
          </g>
        ))}
        <Post x={W - RAIL.w} />
        <g
          ref={(el) => {
            shoes.current[1] = el;
          }}
        >
          <Shoe x={W - 1.1} />
        </g>

        <Plank x={-0.08} y={CASTLE.y} w={W + 0.16} d={CASTLE.d} z={CASTLE.z} h={CASTLE.h} seat />
        <OnFace face="left" at={[0, CASTLE.y + CASTLE.d, CASTLE.z + CASTLE.h]}>
          {maker.trim() ? (
            <g transform={`translate(${W / 2 - 1.9} 0.2)`} data-paint="brass">
              <rect x={0.03} y={0.05} width={3.8} height={0.74} rx={0.1} fill="#3a2410" opacity={0.45} data-shade="" />
              <rect width={3.8} height={0.74} rx={0.1} fill="var(--left)" />
              <rect x={0.02} y={0.02} width={3.76} height={0.7} rx={0.09} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.8} data-shade="" />
              <Screw x={0.26} y={0.37} r={0.075} turn={25} />
              <Screw x={3.54} y={0.37} r={0.075} turn={70} />
              <Words x={0.55} y={0.37} width={2.7} size={0.56} weight={700} stretch={112} align="middle" finish={outline ? "print" : "engrave"}>
                {maker}
              </Words>
            </g>
          ) : null}
          <Screw x={0.45} y={0.55} r={0.13} turn={40} />
          <Screw x={W - 0.45} y={0.55} r={0.13} turn={12} />
        </OnFace>
      </g>

      <g style={LINEN}>
        {sheet("front", -1)}
        {blank("front")}
        <g ref={cast}>
          <path className="figure-cast" d={extrude(HULL(0), 0, 0, VIEW).top} transform="translate(1 3)" />
        </g>
        <path ref={weft} data-paint="accent" fill="none" stroke="var(--accent)" strokeWidth={1.8} strokeLinejoin="round" />
        {/* the raised threads run over the shuttle, but in lines they would only cross it */}
        {outline ? sheet("front", 1) : null}
        <g ref={shuttle}>
          <Shuttle />
        </g>
        {outline ? null : sheet("front", 1)}

        {outline ? <path d={CLOTH_EDGE} fill="var(--top)" /> : null}
        {STRIPS.map((strip, i) => (
          <g key={i} transform={strip.at} clipPath={`url(#${id}s${i})`}>
            <rect y={strip.from} width={CLOTH.w} height={strip.to - strip.from + 0.012} fill={strip.tone} data-shade="" />
            <use href={`#${id}ink`} />
            <path d={`M0.03 ${strip.from}V${strip.to + 0.012}M${CLOTH.w - 0.03} ${strip.from}V${strip.to + 0.012}`} stroke="var(--seam)" strokeWidth={0.06} opacity={0.35} data-shade="" />
            {strip.shade ? <rect y={strip.from} width={CLOTH.w} height={strip.to - strip.from + 0.012} fill="#2a1d0a" opacity={strip.shade} data-shade="" /> : null}
            {i === 0 ? <rect width={CLOTH.w} height={FLAT} fill={`url(#${id}fell)`} data-shade="" /> : null}
          </g>
        ))}

        <Strings parts={parts} lines={strings} />
      </g>

      {/* still shapes for the pointer, so nothing slides out from under it */}
      <path d={HIT_BEATER} fill="transparent" {...parts.press("beater", undefined, FEEL.heavy)} onClick={again} />
      <path d={HIT_SHUTTLE} fill="transparent" {...parts.press("shuttle", undefined, FEEL.solid)} onClick={again} />
    </Figure>
  );
}
