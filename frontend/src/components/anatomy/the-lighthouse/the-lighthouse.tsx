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
import { circleRing, extrude, iso, pathOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type TheLighthouseProps = FigureBaseProps & {
  /** engraved on the brass plate along the front of the base */
  title?: string;
  /** engraved on the plate round the corner */
  note?: string;
};

/* an architect's model at 1:100 of a 17 m masonry light station, on a base 180 mm
   wide with a button that lights it. One unit is 20 mm on the desk, 2 m on the coast */
const W = 9;
const D = 6.8;
const FOOT = 0.16;
const DECK = 1.62;
/** terrain is cut from sheets, one contour each */
const SHEET = 0.15;
const AT = { x: 2.95, y: 2.75 };
const GROUND = DECK + SHEET * 4;
const SHAFT = GROUND + 0.22;
const SHAFT_H = 5.15;
const GALLERY = SHAFT + SHAFT_H + 0.56;
const FLOOR = GALLERY + 0.13;
const SILL = FLOOR + 0.42;
const HEAD = SILL + 1.16;
const EAVES = HEAD + 0.12;
const LAMP = (SILL + HEAD) / 2;
const TIP = EAVES + 1.62;
const GLASS_R = 0.8;
const RAIL_R = 1.32;
const DECK_R = 1.4;
const BUTTON = { x: W - 1.15, y: D - 1.15 };

const VIEW = viewOf([...cornersOf(0, 0, 0, W, D, DECK), [AT.x, AT.y, TIP]], 24);

/* ————— round things about the tower's own axis ————— */

const AXIS = iso([AT.x, AT.y, 0], VIEW);
const K = iso([AT.x + 1, AT.y - 1, 0], VIEW)[0] - AXIS[0]; // screen px across for √2 units
const ACROSS = K / 2;
const DOWN = ACROSS / 2;
const UP = AXIS[1] - iso([AT.x, AT.y, 1], VIEW)[1];
const RADIUS = ACROSS * Math.SQRT2; // px in one unit of radius, seen square on
const TURN = Math.PI * 2;
const FRONT = Math.PI / 4; // the heading that points at the reader

const polar = (angle: number, radius: number, z: number): Flat =>
  iso([AT.x + Math.cos(angle) * radius, AT.y + Math.sin(angle) * radius, z], VIEW);

/** the reader's half of a ring, left to right, or the half behind */
const arc = (radius: number, z: number, near = true) =>
  pathOf(Array.from({ length: 25 }, (_, i) => polar(FRONT + Math.PI / 2 + (near ? -1 : 1) * (i / 24) * Math.PI, radius, z)));

const n = (value: number) => value.toFixed(3);

/** the plane that touches the tower at a heading: x runs right, y runs down */
const tangent = (angle: number, radius: number, z: number) => {
  const [s, c] = [Math.sin(angle), Math.cos(angle)];
  const [x, y] = polar(angle, radius, z);
  return `matrix(${n(ACROSS * (s + c))} ${n(DOWN * (s - c))} 0 ${n(UP)} ${n(x)} ${n(y)})`;
};

function hull(points: Flat[]) {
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
  return pathOf([...half(sorted), ...half(sorted.reverse())], true);
}

const disc = (radius: number, z: number) => circleRing(AT.x, AT.y, radius, 48).map(([x, y]) => iso([x, y, z], VIEW));

/** A turned solid: rings of radius and height, wrapped, lit from the left the way the kit lights a cylinder. */
function Turned({ rings, paint, lid = false }: { rings: [radius: number, z: number][]; paint: Paint; lid?: boolean }) {
  const id = React.useId();
  const [last, top] = rings.at(-1)!;
  return (
    <g data-paint={paint}>
      <linearGradient id={id}>
        <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--left) 90%, var(--right))" }} />
        <stop offset="0.2" style={{ stopColor: "color-mix(in oklab, var(--left) 45%, var(--top))" }} />
        <stop offset="0.5" style={{ stopColor: "color-mix(in oklab, var(--left) 78%, var(--right))" }} />
        <stop offset="0.86" style={{ stopColor: "var(--right)" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 84%, var(--left))" }} />
      </linearGradient>
      <path d={hull(rings.flatMap(([radius, z]) => disc(radius, z)))} fill={`url(#${id})`} />
      {lid ? <path d={pathOf(disc(last, top), true)} fill="var(--top)" /> : null}
      {lid ? <path className="figure-rim" d={arc(last, top)} /> : null}
    </g>
  );
}

/* ————— the shaft ————— */

const shaftR = (part: number) => mix(1.3, 0.94, part);
const BANDS: [from: number, to: number, paint: Paint][] = [
  [0, 0.31, "white"],
  [0.31, 0.48, "accent"],
  [0.48, 0.65, "white"],
  [0.65, 0.82, "accent"],
  [0.82, 1, "white"],
];
/** what the reader sees of one band of the shaft: down one side, round the front, up the other, and back along its top */
const bandOf = (from: number, to: number) => {
  const near = (part: number) =>
    Array.from({ length: 33 }, (_, i) => polar(FRONT + Math.PI / 2 - (i / 32) * Math.PI, shaftR(part), SHAFT + SHAFT_H * part));
  return pathOf([...near(from), ...near(to).reverse()], true);
};
const WINDOW_AT = FRONT + 0.3;
const WINDOWS = [0.565, 0.91];

/* ————— the ground: smooth outlines through a few points ————— */

const outline = (points: Plane[], steps = 7): Plane[] =>
  points.flatMap((b, i) => {
    const a = points.at(i - 1)!;
    const c = points[(i + 1) % points.length]!;
    const d = points[(i + 2) % points.length]!;
    return Array.from({ length: steps }, (_, j): Plane => {
      const t = j / steps;
      const on = (k: 0 | 1) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      return [on(0), on(1)];
    });
  });

const CONTOURS = [
  [[0.55, 1.6], [1.5, 0.5], [4.2, 0.42], [7.2, 0.5], [8.5, 1.5], [8.45, 3.6], [7.3, 4.85], [5.2, 5.2], [3.6, 6.2], [1.7, 6.1], [0.6, 4.6]],
  [[0.8, 1.8], [1.7, 0.75], [4.2, 0.66], [7, 0.75], [8.2, 1.65], [8.1, 3.4], [7, 4.5], [5, 4.75], [3.5, 5.75], [1.9, 5.65], [0.86, 4.4]],
  [[1.05, 2], [1.9, 1], [3.3, 0.92], [4.5, 1.5], [4.72, 2.8], [4.45, 4.2], [3.4, 5.25], [2.1, 5.2], [1.15, 4.1]],
  [[1.25, 2.15], [2.05, 1.2], [3.2, 1.14], [4.25, 1.75], [4.46, 2.8], [4.2, 3.95], [3.35, 4.8], [2.25, 4.8], [1.4, 3.9]],
].map((points, i) => ({ ...extrude(outline(points as Plane[]), DECK + SHEET * i, SHEET, VIEW, { convex: false }), foot: pathOf(outline(points as Plane[]).map(([x, y]) => iso([x, y, DECK + SHEET * i], VIEW)), true) }));
const FOOT_LINE = CONTOURS[0]!.foot;

function Ground({ from, to }: { from: number; to: number }) {
  // in lines each sheet is one contour, and only the lowest shows its thickness
  if (useOutline())
    return (
      <g data-paint="beige">
        <path d={FOOT_LINE} />
        {CONTOURS.slice(from, Math.min(to, 3)).map((sheet, i) => (
          <path key={i} d={sheet.top} />
        ))}
      </g>
    );
  return (
    <g data-paint="beige">
      {CONTOURS.slice(from, to).map((sheet, i) => (
        <React.Fragment key={i}>
          <path className="figure-cast" d={sheet.fill} transform="translate(2 2)" style={{ opacity: 0.16 }} />
          <path d={sheet.fill} fill="color-mix(in oklab, var(--left) 45%, var(--right))" />
          <path d={sheet.top} fill={`color-mix(in oklab, var(--top) ${88 + (from + i) * 4}%, var(--left))`} />
          <path className="figure-rim" d={sheet.crease} />
        </React.Fragment>
      ))}
    </g>
  );
}

/* ————— the keeper's cottage: 6 m by 4.4, under a standing seam roof ————— */

const HOME = { x: 5.05, y: 1.4, w: 2.85, d: 2.2, z: DECK + SHEET * 2, h: 1.22, rise: 1.14 };
const RIDGE = HOME.z + HOME.h + HOME.rise;
const OVER = 0.14;
const flat = (...points: Point3[]) => pathOf(points.map((point) => iso(point, VIEW)), true);
const slope = (x: number, down: number): Point3 => [
  x,
  HOME.y + HOME.d / 2 + down * (HOME.d / 2),
  RIDGE + 0.07 - down * HOME.rise,
];

const WARM = "#ffd07a";

/** A sash window in the plane of its wall, its sill standing proud. */
function Sash({ x, y, w, h, light }: { x: number; y: number; w: number; h: number; light: (el: SVGRectElement | null) => void }) {
  const outline = useOutline();
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect data-shade="" x={-0.07} y={-0.07} width={w + 0.14} height={h + 0.14} fill="var(--rim)" stroke="var(--seam)" strokeWidth={0.02} strokeOpacity={0.5} />
      <g data-paint="glass">
        <rect width={w} height={h} fill="#2a3036" />
        <path data-shade="" d={`M0 0H${w}L0 ${h * 0.75}Z`} fill="#ffffff" opacity={0.13} />
      </g>
      <rect ref={light} width={w} height={h} fill={WARM} data-lit="" style={{ opacity: 0, "--lit": WARM } as React.CSSProperties} />
      <path d={`M0 ${h / 2}H${w}M${w / 2} 0V${h}`} fill={outline ? "none" : undefined} stroke="var(--rim)" strokeWidth={0.045} />
      <rect data-shade="" x={-0.12} y={h + 0.05} width={w + 0.24} height={0.08} fill="var(--top)" stroke="var(--seam)" strokeWidth={0.018} strokeOpacity={0.55} />
      {outline && w > 0.4 ? <path d={`M-0.1 ${h + 0.13}H${w + 0.1}`} fill="none" /> : null}
    </g>
  );
}

/* ————— the porch and its door ————— */

const PORCH = { x: AT.x - 0.56, w: 1.12, front: AT.y + 2.02, h: 1.36 };
const DOOR = { x: PORCH.x + 0.24, w: 0.64, h: 1.02 };

/* ————— the lens: a bivalve Fresnel, two bull's-eyes back to back, so two beams ————— */

const LENS: [radius: number, z: number][] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
  const up = i / 4 - 1;
  return [0.46 - 0.17 * up * up, LAMP + up * 0.44];
});
const RIBS = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * TURN + TURN / 12 + TURN / 24);
const REACH = 8.6;
const NEAR = { from: 0.34, to: 1.32 };
/* the same beam as its two edges, stopping inside the picture */
const BEAM = { from: 0.34, to: 0.95, reach: 0.62 };

/** The beam, painted once. SVG has no gradient that both widens and fades, and stacked wedges show their edges. */
function paintBeam(colour: string, strength: number) {
  const canvas = document.createElement("canvas");
  const [w, h] = [(canvas.width = 192), (canvas.height = 128)];
  const pen = canvas.getContext("2d");
  if (!pen) return "";
  const picture = pen.createImageData(w, h);
  const [red, green, blue] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
  for (let i = 0; i < w * h; i++) {
    const along = ((i % w) + 0.5) / w;
    const across = ((Math.floor(i / w) + 0.5) / h) * 2 - 1;
    const off = Math.min(1, Math.abs(across * NEAR.to) / (NEAR.from + (NEAR.to - NEAR.from) * along));
    const glow = strength * (1 - along) ** 1.35 * (0.5 + 0.5 * Math.cos(Math.PI * off)) ** 0.9;
    picture.data.set([red!, green!, blue!, Math.round(255 * glow)], i * 4);
  }
  pen.putImageData(picture, 0, 0);
  return canvas.toDataURL();
}

/** x is 0 at the lantern and 1 at the far end, y is across the beam in units */
const beamMatrix = (angle: number, from: number, reach: number) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const [ax, ay] = [ACROSS * (c - s), DOWN * (c + s)];
  const length = Math.hypot(ax, ay);
  const [x, y] = polar(angle, from, LAMP);
  return `matrix(${n(ax * reach)} ${n(ay * reach)} ${n((-ay / length) * RADIUS)} ${n((ax / length) * RADIUS)} ${n(x)} ${n(y)})`;
};

const MULLIONS = 10;
const spokes = (count: number, near: boolean, radius: number, from: number, to: number) =>
  Array.from({ length: count }, (_, i) => ((i + 0.5) / count) * TURN)
    .filter((angle) => Math.cos(angle - FRONT) > 0 === near)
    .map((angle) => pathOf([polar(angle, radius, from), polar(angle, radius, to)]))
    .join("");

const halfRing = (radius: number, z: number) => Array.from({ length: 25 }, (_, i) => polar(FRONT + Math.PI / 2 - (i / 24) * Math.PI, radius, z));

function Railing({ near, ink }: { near: boolean; ink: string }) {
  if (useOutline())
    return (
      <g>
        {/* it stands on the rim here, which saves a line, and the near half hides the deck behind it */}
        {near ? <path d={pathOf([...halfRing(DECK_R, FLOOR), ...halfRing(DECK_R, FLOOR + 0.54).reverse()], true)} fill="var(--top)" /> : null}
        <path d={spokes(14, near, DECK_R, FLOOR, FLOOR + 0.54) + (near ? "" : arc(DECK_R, FLOOR + 0.54, false))} fill="none" />
      </g>
    );
  return (
    <g fill="none" stroke={ink} strokeLinecap="round">
      <path d={spokes(24, near, RAIL_R, FLOOR, FLOOR + 0.52)} strokeWidth={1.1} />
      <path d={arc(RAIL_R, FLOOR + 0.19, near) + arc(RAIL_R, FLOOR + 0.36, near)} strokeWidth={0.8} />
      <path d={arc(RAIL_R, FLOOR + 0.54, near)} strokeWidth={1.8} />
    </g>
  );
}

const ROOF: [number, number][] = [
  [0.98, EAVES],
  [0.9, EAVES + 0.16],
  [0.74, EAVES + 0.36],
  [0.5, EAVES + 0.56],
  [0.24, EAVES + 0.7],
  [0.13, EAVES + 0.74],
];

const LOOP = 10;
const OPENS = -0.62; // a beam to the right and a little toward the reader, its twin away to the left

export function TheLighthouse({
  title = "Always on",
  note = "99.99% uptime",
  accent = "#b8321f",
  theme = "light",
  playing = true,
  outline: lines = false,
  ...rest
}: TheLighthouseProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const beams = React.useRef<(SVGGElement | null)[]>([]);
  const rays = React.useRef<(SVGImageElement | null)[]>([]);
  const inner = React.useRef<(SVGPathElement | null)[]>([]);
  const eyes = React.useRef<(SVGGElement | null)[]>([]);
  const ribs = React.useRef<SVGPathElement>(null);
  const halo = React.useRef<SVGCircleElement>(null);
  const flare = React.useRef<SVGCircleElement>(null);
  const leaf = React.useRef<SVGGElement>(null);
  const spill = React.useRef<SVGGElement>(null);
  const stairs = React.useRef<(SVGRectElement | null)[]>([]);
  const rooms = React.useRef<(SVGRectElement | null)[]>([]);
  const button = React.useRef<SVGGElement>(null);
  const id = React.useId();
  const parts = useParts();

  useTimeline({
    frame,
    duration: LOOP,
    still: 0,
    playing,
    parts,
    draw: (now) => {
      // a press adds half a turn, which lands the two beams where they would have been
      const heading = OPENS + (now / LOOP) * TURN + parts.at("sweep") * Math.PI;
      const flash = Math.max(0, parts.at("flash"));
      const bright = Math.min(1, 0.74 + parts.at("lantern") * 0.4 + flash);

      [0, 1].forEach((i) => {
        const angle = heading + i * Math.PI;
        const facing = Math.cos(angle - FRONT);
        // one pair of beams is drawn behind the tower and one in front: each shows on its own side
        [0, 1].forEach((side) => {
          const beam = beams.current[i * 2 + side];
          if (!beam) return;
          const shown = side === 1 ? facing >= 0 : facing < 0;
          beam.style.display = shown ? "" : "none";
          if (!shown) return;
          beam.setAttribute("transform", beamMatrix(angle, GLASS_R * 0.98, REACH));
          beam.style.opacity = lines ? "1" : String(bright * (1 - 0.35 * Math.abs(facing) ** 3));
        });
        inner.current[i]?.setAttribute("transform", beamMatrix(angle, 0.3, GLASS_R - 0.3));
        const eye = eyes.current[i];
        if (eye) {
          eye.style.display = facing > 0.04 ? "" : "none";
          eye.setAttribute("transform", tangent(angle, 0.46, LAMP));
        }
      });
      ribs.current?.setAttribute(
        "d",
        RIBS.map((at) => at + heading)
          .filter((at) => Math.cos(at - FRONT) > 0)
          .map((at) => pathOf(LENS.map(([radius, z]) => polar(at, radius, z))))
          .join(""),
      );
      // the lens catches you as a beam goes by
      const caught = Math.abs(Math.cos(heading - FRONT)) ** 14;
      if (flare.current) flare.current.style.opacity = String(Math.min(1, 0.3 + caught * 0.7 + flash * 0.6));
      if (halo.current) halo.current.style.opacity = String(Math.min(1, 0.5 + caught * 0.2 + parts.at("lantern") * 0.3 + flash * 0.4));

      const open = Math.max(0, parts.at("door"));
      const swing = open * 0.46;
      const [x, y] = iso([DOOR.x, PORCH.front, GROUND + 0.1], VIEW);
      const [c, s] = [Math.cos(swing), Math.sin(swing)];
      leaf.current?.setAttribute("transform", `matrix(${n(ACROSS * (c - s))} ${n(DOWN * (c + s))} 0 ${n(UP)} ${n(x)} ${n(y)})`);
      if (spill.current) spill.current.style.opacity = String(Math.min(1, open));
      // somebody takes the stairs: the light goes up a landing at a time
      stairs.current.forEach((el, i) => {
        if (el) el.style.opacity = String(Math.min(1, Math.max(0, parts.at("climb") * 2.2 - 0.5 - i * 0.7)));
      });
      rooms.current.forEach((el) => {
        if (el) el.style.opacity = String(Math.min(1, Math.max(0, parts.at("cottage"))));
      });
      place(button.current, VIEW, [0, 0, -0.13 * parts.at("button")]);
    },
  });

  const flashAgain = () => {
    parts.to("sweep", Math.round(parts.at("sweep")) + 1, [26, 9.6]);
    parts.kick("flash", 9, [40, 9]);
  };
  const door = parts.hover("door", FEEL.heavy);
  const climb = parts.hover("climb", [22, 9]);

  const dark = theme === "dark";
  const light = dark ? "#ffe3a1" : "#ffb938";
  const iron = dark ? "#a3a6ad" : "#4a4c52";
  React.useEffect(() => {
    const beam = paintBeam(light, dark ? 0.8 : 0.9);
    for (const ray of rays.current) ray?.setAttribute("href", beam);
  }, [light, dark]);
  const beamPair = (side: 0 | 1) =>
    [0, 1].map((i) => (
      <g
        key={i}
        ref={(el) => {
          beams.current[i * 2 + side] = el;
        }}
        style={{ pointerEvents: "none" }}
      >
        {lines ? (
          <path d={`M0 ${-BEAM.from}L${BEAM.reach} ${-BEAM.to}M0 ${BEAM.from}L${BEAM.reach} ${BEAM.to}`} fill="none" />
        ) : (
        <image
          ref={(el) => {
            rays.current[i * 2 + side] = el;
          }}
          y={-NEAR.to}
          width={1}
          height={NEAR.to * 2}
          preserveAspectRatio="none"
        />
        )}
      </g>
    ));

  const front = HOME.y + HOME.d;
  const side = HOME.x + HOME.w;
  const middle = HOME.y + HOME.d / 2;
  const wall = HOME.z + HOME.h;

  return (
    <Figure {...rest} outline={lines} theme={theme} accent={accent} view={VIEW} frame={frame} label={`A model lighthouse, its beam turning. The plates read: ${[title, note].filter(Boolean).join(", ")}`}>
      <defs>
        <linearGradient id={`${id}top`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="84">
          <stop offset="0" stopColor="#000000" />
          <stop offset="0.5" stopColor="#8a8a8a" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <mask id={`${id}air`} maskUnits="userSpaceOnUse" x={0} y={0} width={640} height={300}>
          <rect width={640} height={300} fill={`url(#${id}top)`} />
        </mask>
        <radialGradient id={`${id}halo`}>
          <stop offset="0" stopColor={light} stopOpacity={0.5} />
          <stop offset="0.3" stopColor={light} stopOpacity={0.24} />
          <stop offset="0.6" stopColor={light} stopOpacity={0.07} />
          <stop offset="0.82" stopColor={light} stopOpacity={0.015} />
          <stop offset="1" stopColor={light} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}flare`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.22" stopColor="#fff6d9" stopOpacity={0.9} />
          <stop offset="0.5" stopColor="#ffdf95" stopOpacity={0.35} />
          <stop offset="1" stopColor="#ffd070" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}lens`}>
          <stop offset="0" stopColor="#8fa39b" />
          <stop offset="0.24" stopColor="#e9e6c4" />
          <stop offset="0.5" stopColor="#fffbe9" />
          <stop offset="0.76" stopColor="#ecdba6" />
          <stop offset="1" stopColor="#7f8f86" />
        </linearGradient>
        <linearGradient id={`${id}pane`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.4} />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity={0.06} />
          <stop offset="0.74" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#5b6a70" stopOpacity={0.3} />
        </linearGradient>
        <radialGradient id={`${id}roof`} cx="0.3" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.24} />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={0.2} />
      <circle ref={halo} data-shade="" cx={AXIS[0]} cy={AXIS[1] - LAMP * UP} r={RADIUS * 2.5} fill={`url(#${id}halo)`} style={{ pointerEvents: "none" }} />
      {/* the far beams climb out of the picture, so they thin out before its edge */}
      <g mask={lines ? undefined : `url(#${id}air)`}>{beamPair(0)}</g>
      {/* two edges in front of the tower would cross everything on it, so in lines both pairs pass behind */}
      {lines ? beamPair(1) : null}

      {/* the base, standing on a shadow gap */}
      <Block x={0.3} y={0.3} w={W - 0.6} d={D - 0.6} r={0.1} h={FOOT} bevel={0} paint="black" />
      <Block x={0} y={0} w={W} d={D} r={0.14} z={FOOT} h={DECK - FOOT} bevel={0.07} paint="charcoal" />
      <OnFace face="left" at={[0, D, DECK]}>
        <Plate x={1.5} w={6} y={0.27} h={0.94}>
          <Words x={0.5} y={0.47} width={5} size={0.76} weight={680} stretch={110} align="middle" finish={lines ? "print" : "engrave"}>
            {title}
          </Words>
        </Plate>
      </OnFace>
      <OnFace face="right" at={[W, D, DECK]}>
        <Plate x={0.95} w={4.9} y={0.27} h={0.94}>
          <Words x={0.65} y={0.47} width={3.6} size={0.52} weight={640} stretch={108} align="middle" finish={lines ? "print" : "engrave"}>
            {note}
          </Words>
        </Plate>
      </OnFace>

      <Ground from={0} to={4} />

      {/* the tower */}
      <g>
        <Cast x={AT.x - 1.3} y={AT.y - 1.45} w={3.1} d={2.9} r={1.45} z={GROUND} />
        <Turned rings={[[1.46, GROUND], [1.46, SHAFT]]} paint="grey" lid />
        {lines ? <Turned paint="white" rings={[[shaftR(0), SHAFT], [shaftR(1), SHAFT + SHAFT_H]]} /> : null}
        {BANDS.map(([from, to, paint]) => lines ? (
          paint === "accent" ? <path key={from} data-paint="accent" d={bandOf(from, to)} /> : null
        ) : (
          <Turned
            key={from}
            paint={paint}
            rings={[
              [shaftR(from), SHAFT + SHAFT_H * from],
              [shaftR(to), SHAFT + SHAFT_H * to],
            ]}
          />
        ))}
        <path className="figure-seat" data-paint="white" d={arc(shaftR(0), SHAFT)} />
        {WINDOWS.map((part, i) => (
          <g key={part} data-paint="white" transform={tangent(WINDOW_AT, shaftR(part) - 0.01, SHAFT + SHAFT_H * part + 0.27)}>
            <Sash
              x={-0.16}
              y={0}
              w={0.32}
              h={0.54}
              light={(el) => {
                stairs.current[i] = el;
              }}
            />
          </g>
        ))}
        {/* the corbelled cornice under the gallery */}
        <path className="figure-cast" d={hull([...disc(1, SHAFT + SHAFT_H - 0.22), ...disc(0.96, SHAFT + SHAFT_H)])} style={{ opacity: 0.16 }} />
        <Turned rings={[[1.03, SHAFT + SHAFT_H - 0.08], [1.03, SHAFT + SHAFT_H + 0.02]]} paint="white" />
        <Turned rings={[[0.97, SHAFT + SHAFT_H + 0.02], [1.28, GALLERY]]} paint="white" />
        {/* cast brackets, and the shade the deck throws on them */}
        <path
          data-paint="white"
          d={Array.from({ length: lines ? 12 : 24 }, (_, i) => ((i + 0.5) / (lines ? 12 : 24)) * TURN)
            .filter((at) => Math.cos(at - FRONT) > (lines ? 0.55 : 0.05))
            .map((at) => pathOf([polar(at, 1, SHAFT + SHAFT_H + 0.05), polar(at, 1.13, SHAFT + SHAFT_H + 0.22), polar(at, 1.34, GALLERY)]))
            .join("")}
          fill="none"
          stroke="var(--seam)"
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={lines ? 1 : 0.7}
        />
      </g>

      {/* the gallery and the lantern, from the back rail to the front one */}
      <Turned rings={[[DECK_R, GALLERY], [DECK_R, FLOOR]]} paint="charcoal" lid />
      <Railing near={false} ink={iron} />
      <Turned rings={[[lines ? GLASS_R : 0.88, FLOOR], [lines ? GLASS_R : 0.88, SILL]]} paint="white" lid />
      <path className="figure-seat" data-paint="charcoal" d={arc(0.88, FLOOR)} />
      <path d={hull([...disc(GLASS_R, SILL), ...disc(GLASS_R, HEAD)])} fill={light} opacity={0.26} data-shade="" />
      {lines ? <path d={hull([...disc(GLASS_R, SILL), ...disc(GLASS_R, HEAD)])} /> : null}
      <path data-shade="" d={spokes(MULLIONS, false, GLASS_R, SILL, HEAD)} stroke={iron} strokeWidth={1.2} opacity={0.7} />
      <Turned rings={[[0.3, SILL], [0.24, SILL + 0.12]]} paint="brass" />
      <g style={{ pointerEvents: "none" }}>
        <path d={hull(LENS.flatMap(([radius, z]) => disc(radius, z)))} fill={`url(#${id}lens)`} />
        <path data-shade="" d={LENS.map(([radius, z]) => arc(radius, z)).join("")} fill="none" stroke="#5f6f61" strokeWidth={0.7} opacity={0.6} />
        <path ref={ribs} data-shade="" fill="none" stroke="#8d6a2c" strokeWidth={1.1} />
        {[0, 1].map((i) => (
          <g
            key={i}
            ref={(el) => {
              eyes.current[i] = el;
            }}
          >
            <circle r={0.3} fill="#fff4cf" stroke="#8d6a2c" strokeWidth={0.05} />
            <circle data-shade="" r={0.21} fill="#fffaf0" stroke="#a98f52" strokeWidth={0.028} />
            <circle r={0.12} fill="#ffffff" stroke="#c9b070" strokeWidth={0.024} />
          </g>
        ))}
        <Turned rings={[[0.31, LAMP + 0.43], [0.2, LAMP + 0.52]]} paint="brass" lid />
        {[0, 1].map((i) => (
          <path
            key={i}
            ref={(el) => {
              inner.current[i] = el;
            }}
            data-shade=""
            d={`M0 -0.26L1 -${NEAR.from}V${NEAR.from}L0 0.26Z`}
            fill={light}
            opacity={0.3}
          />
        ))}
        <circle ref={flare} data-shade="" cx={AXIS[0]} cy={AXIS[1] - LAMP * UP} r={RADIUS * 0.95} fill={`url(#${id}flare)`} />
      </g>
      <path d={hull([...disc(GLASS_R, SILL), ...disc(GLASS_R, HEAD)])} fill={`url(#${id}pane)`} data-shade="" />
      {lines ? <path d={[-0.72, 0.72].map((at) => pathOf([polar(FRONT + at, GLASS_R, SILL), polar(FRONT + at, GLASS_R, HEAD)])).join("")} fill="none" /> : null}
      <g fill="none" stroke={iron} data-shade="">
        <path d={spokes(MULLIONS, true, GLASS_R, SILL, HEAD)} strokeWidth={1.5} />
        <path d={arc(GLASS_R, SILL + 0.02)} strokeWidth={2} />
      </g>
      <Turned rings={[[0.86, HEAD - 0.04], [0.98, EAVES]]} paint="charcoal" lid />
      <Turned rings={ROOF} paint="charcoal" />
      <path d={hull(ROOF.flatMap(([radius, z]) => disc(radius, z)))} fill={`url(#${id}roof)`} data-shade="" />
      <g data-paint="charcoal" fill="none">
        <path
          d={Array.from({ length: 10 }, (_, i) => ((i + 0.5) / 10) * TURN)
            .filter((at) => Math.cos(at - FRONT) > (lines ? 0.3 : -0.3))
            .map((at) => pathOf(ROOF.map(([radius, z]) => polar(at, radius, z))))
            .join("")}
          fill="none"
          stroke="var(--seam)"
          strokeWidth={0.9}
          opacity={lines ? 1 : 0.65}
        />
        <path className="figure-rim" d={arc(0.98, EAVES)} />
      </g>
      <Turned rings={[[0.12, EAVES + 0.72], [0.12, EAVES + 0.88]]} paint="charcoal" lid />
      <path d={pathOf([polar(0, 0, EAVES + 1.1), polar(0, 0, TIP)])} fill="none" stroke={iron} strokeWidth={1.4} strokeLinecap="round" />
      <Ball z={EAVES + 1.02} r={0.17} />
      <Railing near ink={iron} />

      {/* the porch: a door in it that opens on a lit stair */}
      <g>
        <Block x={PORCH.x - 0.16} y={PORCH.front - 0.5} w={PORCH.w + 0.32} d={0.92} r={0} z={GROUND} h={0.1} bevel={0.02} paint="grey" seat />
        <Block x={PORCH.x} y={AT.y + 0.9} w={PORCH.w} d={PORCH.front - AT.y - 0.9} r={0} z={GROUND + 0.1} h={PORCH.h} bevel={0.02} seat />
        <Block x={PORCH.x - 0.1} y={AT.y + 0.95} w={PORCH.w + 0.2} d={PORCH.front - AT.y - 0.83} r={0} z={GROUND + 0.1 + PORCH.h} h={0.12} bevel={0.03} paint="charcoal" />
        <OnFace face="left" at={[DOOR.x, PORCH.front, GROUND + 0.1 + DOOR.h]} data-paint="white">
          <rect data-shade="" x={-0.08} y={-0.08} width={DOOR.w + 0.16} height={DOOR.h + 0.08} fill="var(--rim)" stroke="var(--seam)" strokeWidth={0.02} strokeOpacity={0.5} />
          <Recess face="left" w={DOOR.w} h={DOOR.h} r={0} depth={0.14} floor="black">
            <rect width={DOOR.w} height={DOOR.h + 0.2} fill={WARM} />
          </Recess>
        </OnFace>
        <g ref={spill} data-shade="" style={{ pointerEvents: "none" }}>
          <path
            d={flat(
              [DOOR.x + 0.1, PORCH.front, GROUND + 0.1],
              [DOOR.x + DOOR.w, PORCH.front, GROUND + 0.1],
              [DOOR.x + DOOR.w + 0.1, PORCH.front + 0.42, GROUND + 0.1],
              [DOOR.x + 0.1, PORCH.front + 0.42, GROUND + 0.1],
            )}
            fill={WARM}
            opacity={0.75}
          />
        </g>
        <g ref={leaf} data-paint="charcoal">
          <rect y={-DOOR.h} width={DOOR.w} height={DOOR.h} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.025} />
          {[-DOOR.h + 0.1, -DOOR.h + 0.56].map((y) => (
            <rect key={y} x={0.1} y={y} width={DOOR.w - 0.2} height={0.36} fill="var(--right)" stroke="var(--rim)" strokeOpacity={lines ? 1 : 0.35} strokeWidth={0.02} />
          ))}
          <circle data-shade="" cx={DOOR.w - 0.07} cy={-0.5} r={0.042} fill="#e6c88a" />
        </g>
      </g>

      {/* one still shape for the tower and its porch, so the door cannot slide out from under the hand */}
      <g
        fill="transparent"
        data-hot="hover"
        onPointerEnter={() => {
          door.onPointerEnter();
          climb.onPointerEnter();
        }}
        onPointerLeave={() => {
          door.onPointerLeave();
          climb.onPointerLeave();
        }}
      >
        <path fill="transparent" d={hull([...disc(1.35, SHAFT), ...disc(1, SHAFT + SHAFT_H)])} />
        <path fill="transparent" d={hull(cornersOf(PORCH.x - 0.16, AT.y + 0.9, GROUND, PORCH.w + 0.32, 1.54, PORCH.h + 0.22).map((point) => iso(point, VIEW)))} />
      </g>

      {/* the cottage */}
      <g {...parts.hover("cottage", FEEL.heavy)} data-paint="white">
        <Cast x={HOME.x - 0.1} y={HOME.y} w={HOME.w + 0.4} d={HOME.d + 0.3} r={0.1} z={HOME.z} />
        <path d={flat([HOME.x, front, HOME.z], [side, front, HOME.z], [side, front, wall], [HOME.x, front, wall])} fill="var(--left)" />
        <path
          d={flat([side, front, HOME.z], [side, HOME.y, HOME.z], [side, HOME.y, wall], [side, middle, RIDGE], [side, front, wall])}
          fill="var(--right)"
        />
        <g data-paint="grey">
          <path d={flat([HOME.x, front, HOME.z], [side, front, HOME.z], [side, front, HOME.z + 0.16], [HOME.x, front, HOME.z + 0.16])} fill="var(--left)" />
          <path d={flat([side, front, HOME.z], [side, HOME.y, HOME.z], [side, HOME.y, HOME.z + 0.16], [side, front, HOME.z + 0.16])} fill="var(--right)" />
        </g>
        <path d={flat([HOME.x, front, wall], [side, front, wall], [side, front, wall - 0.3], [HOME.x, front, wall - 0.3])} fill="var(--seam)" opacity={0.3} data-shade="" />
        <OnFace face="left" at={[HOME.x, front, wall]}>
          {[0.42, 1.93].map((x, i) => (
            <Sash
              key={x}
              x={x}
              y={0.34}
              w={0.5}
              h={0.5}
              light={(el) => {
                rooms.current[i] = el;
              }}
            />
          ))}
          <g data-paint="charcoal">
            <rect x={1.21} y={0.27} width={0.44} height={0.86} fill="var(--left)" stroke="#ffffff" strokeWidth={0.06} />
            <circle cx={1.57} cy={0.73} r={0.035} fill="#e6c88a" />
          </g>
        </OnFace>
        <OnFace face="right" at={[side, front, wall]}>
          <Sash
            x={HOME.d / 2 - 0.25}
            y={0.2}
            w={0.5}
            h={0.56}
            light={(el) => {
              rooms.current[2] = el;
            }}
          />
        </OnFace>
        {/* the stack stands just behind the ridge, so the slope hides its foot */}
        <Block x={HOME.x + 0.42} y={middle - 0.36} w={0.42} d={0.36} r={0} z={RIDGE - 0.4} h={0.82} bevel={0.02} />
        <Block x={HOME.x + 0.37} y={middle - 0.41} w={0.52} d={0.46} r={0} z={RIDGE + 0.36} h={0.09} bevel={0.02} paint="grey" />
        <g data-paint="charcoal">
          <path d={flat(slope(HOME.x - OVER, 0), slope(side + OVER, 0), slope(side + OVER, 1.14), slope(HOME.x - OVER, 1.14))} fill="var(--top)" />
          <path
            d={Array.from({ length: 9 }, (_, i) => HOME.x - OVER + ((i + 1) / 10) * (HOME.w + OVER * 2))
              .map((x) => pathOf([iso(slope(x, 0), VIEW), iso(slope(x, 1.14), VIEW)]))
              .join("")}
            stroke="var(--right)"
            strokeWidth={1}
          />
          <path className="figure-rim" d={pathOf([iso(slope(HOME.x - OVER, 0), VIEW), iso(slope(side + OVER, 0), VIEW)])} />
        </g>
        {/* the verge, and the gutter board along the eaves */}
        <path
          d={flat(
            slope(side + OVER, 1.14),
            slope(side + OVER, 0),
            [side + OVER, HOME.y + 0.1, wall + 0.13],
            [side + OVER, HOME.y + 0.1, wall - 0.01],
            slope(side + OVER, 0).map((v, i) => (i === 2 ? v - 0.14 : v)) as Point3,
            slope(side + OVER, 1.14).map((v, i) => (i === 2 ? v - 0.14 : v)) as Point3,
          )}
          fill="color-mix(in oklab, var(--left) 60%, var(--right))"
        />
        <path
          d={flat(
            slope(HOME.x - OVER, 1.14),
            slope(side + OVER, 1.14),
            slope(side + OVER, 1.14).map((v, i) => (i === 2 ? v - 0.14 : v)) as Point3,
            slope(HOME.x - OVER, 1.14).map((v, i) => (i === 2 ? v - 0.14 : v)) as Point3,
          )}
          fill="var(--rim)"
        />
      </g>

      {/* the button that lights it */}
      <OnFace face="top" at={[BUTTON.x, BUTTON.y, DECK]} data-paint="brass">
        <circle r={0.56} fill="var(--right)" />
        <circle data-shade="" r={0.52} fill="var(--top)" />
        <circle data-shade="" r={0.41} fill="#1a1a1c" />
      </OnFace>
      <g ref={button}>
        <Cylinder x={BUTTON.x} y={BUTTON.y} radius={0.36} z={DECK - 0.02} h={0.26} bevel={0.09} paint="steel" />
      </g>

      {lines ? null : beamPair(1)}

      {/* and the same for the lantern and the button */}
      <path d={hull([...disc(1.5, GALLERY), ...disc(1.1, HEAD), ...disc(0.2, TIP - 0.4)])} fill="transparent" {...parts.press("lantern", flashAgain, FEEL.solid)} />
      <path
        d={hull(circleRing(BUTTON.x, BUTTON.y, 0.56, 24).flatMap(([x, y]) => [iso([x, y, DECK], VIEW), iso([x, y, DECK + 0.26], VIEW)]))}
        fill="transparent"
        {...parts.press("button", flashAgain)}
      />
    </Figure>
  );
}

/** A brass plate on the base, one screw at each end. */
function Plate({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`} data-paint="brass">
      <rect data-shade="" x={0.03} y={0.05} width={w} height={h} rx={0.08} fill="#000000" opacity={0.4} />
      <rect width={w} height={h} rx={0.08} fill="var(--left)" />
      <rect data-shade="" x={0.025} y={0.025} width={w - 0.05} height={h - 0.05} rx={0.06} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.6} />
      <Screw x={0.24} y={h / 2} r={0.07} turn={18} />
      <Screw x={w - 0.24} y={h / 2} r={0.07} turn={71} />
      {children}
    </g>
  );
}

function Ball({ z, r }: { z: number; r: number }) {
  const id = React.useId();
  const [x, y] = iso([AT.x, AT.y, z], VIEW);
  return (
    <g data-paint="brass">
      <radialGradient id={id} cx="0.34" cy="0.3" r="0.8">
        <stop offset="0" style={{ stopColor: "var(--rim)" }} />
        <stop offset="0.4" style={{ stopColor: "var(--left)" }} />
        <stop offset="1" style={{ stopColor: "var(--seam)" }} />
      </radialGradient>
      <circle cx={x} cy={y} r={r * RADIUS} fill={`url(#${id})`} />
    </g>
  );
}
