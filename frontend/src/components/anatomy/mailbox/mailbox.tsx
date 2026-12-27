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
  Seam,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type MailboxProps = FigureBaseProps & {
  /** painted on the side of the box */
  name?: string;
  /** the envelope's main line, set over two lines when that makes it bigger */
  message?: string;
  /** the small line under it */
  note?: string;
};

/*
  A rural post box of the Gibraltar Elite kind: 480 x 165 x 220 mm of pressed
  steel with a half-round top, on a short steel post. The envelope is a C5,
  229 x 162 mm, standing on its long edge. One unit is 20 mm.
*/
const L = 24;
const B = 8.25;
const H = 11;
const R = B / 2;
const WALL = H - R;
const POST = 8.5;
const TRAY = 0.7;
const Z = POST + TRAY;
const BODY: Paint = "white";

/* the door: a shallow pan whose lip goes over the end of the body */
const LIP = 0.6;
const SKIN = 0.12;
const PROUD = 0.12;
const OPEN = 94;

const MAIL = { w: 11.45, h: 8.1, thick: 0.14, y: B / 2 + 0.1, z: Z + 0.3 };
const OUT = L - 0.35;
const IN = L - 0.9 - MAIL.w;

const FLAG = { x: 18.9, z: 5.35, y: B + 0.42, reach: 8.1, thick: 0.14 };

const RADIANS = Math.PI / 180;

/** a point of the door: `a` across, `b` up from the hinge, `c` out through its face, swung open by `turn` degrees */
const onDoor = (a: number, b: number, c: number, turn: number): Point3 => {
  const [s, k] = [Math.sin(turn * RADIANS), Math.cos(turn * RADIANS)];
  return [L + b * s + c * k, a, Z + b * k - c * s];
};

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, Z, L, B, WALL),
    [0, R, Z + H],
    [OUT + MAIL.w, MAIL.y, MAIL.z],
    onDoor(R, H + 0.6, 0, OPEN),
    onDoor(B, WALL + 1.5, 0, OPEN),
    ...cornersOf(7.6, 0.6, 0, 7, 7, 0),
  ],
  24,
);
const at = (point: Point3) => iso(point, VIEW);

/* ————— the shape everything is pressed to: a flat floor, two walls, a half-round top ————— */

/** the outline, from the foot of the near wall, over the top, to the foot of the far one */
const arch = (grow: number, from = 0, steps = 30): Plane[] => [
  [B + grow, from],
  ...Array.from({ length: steps + 1 }, (_, i): Plane => {
    const angle = (i / steps) * Math.PI;
    return [R + Math.cos(angle) * (R + grow), WALL + Math.sin(angle) * (R + grow)];
  }),
  [-grow, from],
];

/* the last heading on the round top the reader can see */
const CREST = Math.atan2(0.612, -0.5);
const ACROSS: Flat = [1 / Math.sqrt(5), -2 / Math.sqrt(5)];
const share = (point: Flat) => point[0] * ACROSS[0] + point[1] * ACROSS[1];
const tone = (a: string, part: number, b: string) => `color-mix(in oklab, var(--${a}) ${part}%, var(--${b}))`;

/** A length of the body, `grow` proud of it. */
function Barrel({ from, to, foot = 0, grow: proud = 0 }: { from: number; to: number; foot?: number; grow?: number }) {
  // in lines a hoop lies flush, or its ends would stick out past the skyline
  const grow = useOutline() ? 0 : proud;
  const id = React.useId();
  const { d, near, skyline, line, stops } = React.useMemo(() => {
    const radius = R + grow;
    const on = (x: number, angle: number) => at([x, R + Math.cos(angle) * radius, Z + WALL + Math.sin(angle) * radius]);
    const angles = Array.from({ length: 25 }, (_, i) => (i / 24) * CREST);
    const edge = (x: number): Flat[] => [at([x, B + grow, Z + foot]), ...angles.map((angle) => on(x, angle))];
    const low = share(at([to, B + grow, Z + foot]));
    const high = share(on(to, CREST));
    const part = (angle: number) => (share(on(to, angle)) - low) / (high - low);
    return {
      d: pathOf([...edge(to), ...edge(from).reverse()], true),
      // stops short of the skyline, where a line would stick out past it
      near: pathOf(edge(to).slice(0, -2)),
      skyline: pathOf([on(from, CREST), on(to, CREST)]),
      line: { x1: ACROSS[0] * low, y1: ACROSS[1] * low, x2: ACROSS[0] * high, y2: ACROSS[1] * high },
      stops: [
        [0, tone("left", 90, "right")],
        [part(0) * 0.35, "var(--left)"],
        [part(0), "var(--left)"],
        [part(0.5), tone("left", 62, "top")],
        [part(0.95), tone("top", 70, "rim")],
        [part(1.12), tone("rim", 84, "top")],
        [part(1.3), tone("top", 74, "rim")],
        [part(1.6), tone("top", 88, "left")],
        [part(1.95), tone("left", 88, "right")],
        [1, tone("left", 45, "right")],
      ] as const,
    };
  }, [from, to, foot, grow]);
  return (
    <g data-paint={BODY}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" {...line}>
        {stops.map(([offset, colour], i) => (
          <stop key={i} offset={offset} style={{ stopColor: colour }} />
        ))}
      </linearGradient>
      <path d={d} fill={`url(#${id})`} />
      {grow ? (
        <>
          <path data-shade="" className="figure-seam" d={near} style={{ opacity: 0.5 }} />
          <path className="figure-rim" d={near} transform={`translate(${(from - to) * 14} ${(from - to) * 7})`} style={{ opacity: 0.7 }} />
        </>
      ) : (
        <path data-shade="" d={skyline} stroke="var(--seam)" strokeWidth={0.8} opacity={0.5} />
      )}
    </g>
  );
}

const standing = (ring: Plane[], x: number) => ring.map(([y, z]) => at([x, y, Z + z]));
const MOUTH = pathOf(standing(arch(-SKIN, SKIN), L), true);
const END = pathOf(standing(arch(0), L), true);
/* a letter in the box shows only through the mouth; past the mouth it shows whole */
const [EDGE] = at([L, MAIL.y, Z]);
const PAST = `M${EDGE.toFixed(1)} -200H900V900H${EDGE.toFixed(1)}Z`;

const quad = (...points: Point3[]) => pathOf(points.map(at), true);
const FLOOR = quad([L, 0, Z + SKIN], [L, B, Z + SKIN], [L - 14, B, Z + SKIN], [L - 14, 0, Z + SKIN]);
const DEEP = [at([L, 0, Z]), at([L - 9, 0, Z])] as const;

/* ————— the door ————— */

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

const SHAPE = arch(PROUD, 0, 22);
const PAN = arch(PROUD - 0.14, 0, 22);
const PANEL = arch(-1.05, 1.05, 22);
const TONGUE: Plane[] = [[R + 0.8, H + 0.02], [R + 0.8, H + 0.66], [R - 0.8, H + 0.66], [R - 0.8, H + 0.02]];
/* on the flat of the door, x from the reader's left and y down from the top */
const flat = (ring: Plane[]) => `M${ring.map(([a, b]) => `${(B - a).toFixed(3)} ${(H - b).toFixed(3)}`).join("L")}Z`;
const PRESSED = flat(PANEL);

const doorMatrix = (c: number, turn: number) => {
  const [o, u, v] = [at(onDoor(B, H, c, turn)), at(onDoor(B - 1, H, c, turn)), at(onDoor(B, H - 1, c, turn))];
  return `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], ...o].map((value) => value.toFixed(3)).join(" ")})`;
};

type DoorHandle = { set: (turn: number, base: number, shown: boolean) => void };

function Door({ ref, parts, act, shade }: { ref: React.Ref<DoorHandle>; parts: Parts; act: () => void; shade?: React.Ref<SVGPathElement> }) {
  const id = React.useId();
  const outline = useOutline();
  const root = React.useRef<SVGGElement>(null);
  const el = (name: string) => root.current?.querySelector<SVGElement>(`[data-part="${name}"]`);
  React.useImperativeHandle(ref, () => {
    let last = NaN;
    let lastBase = NaN;
    return {
      set(turn, base, shown) {
        if (!root.current) return;
        root.current.style.display = shown ? "" : "none";
        if (!shown || (turn === last && base === lastBase)) return;
        last = turn;
        lastBase = base;
        const ring = (shape: Plane[], c: number, angle = turn) => shape.map(([a, b]) => at(onDoor(a, b, c, angle)));
        const d = (name: string, path: string) => el(name)?.setAttribute("d", path);
        d("hit", hull([...ring(SHAPE, -LIP, base), ...ring(SHAPE, PROUD, base)]));
        d("walls", hull([...ring(SHAPE, -LIP), ...ring(SHAPE, PROUD)]));
        d("tongue", hull([...ring(TONGUE, 0), ...ring(TONGUE, PROUD)]));

        const [s, c] = [Math.sin(turn * RADIANS), Math.cos(turn * RADIANS)];
        // the lip turns from the lit side, over the round top, to whatever way the top now points
        const [from, to] = [at(onDoor(B, WALL, 0, turn)), at(onDoor(R - 1, H, 0, turn))];
        const wall = el("tones");
        wall?.setAttribute("x1", String(from[0]));
        wall?.setAttribute("y1", String(from[1]));
        wall?.setAttribute("x2", String(to[0]));
        wall?.setAttribute("y2", String(to[1]));
        const tip = el("tip");
        if (tip) tip.style.stopColor = tone("top", Math.round(Math.max(0, c) ** 2 * 100), "right");

        const outside = 0.612 * c - 0.5 * s > 0;
        const [front, back] = [el("front"), el("back")];
        if (front) front.style.display = outside ? "" : "none";
        if (back) back.style.display = outside ? "none" : "";
        if (outside) {
          d("face", pathOf(ring(SHAPE, PROUD), true));
          const face = el("face");
          if (face) face.style.fill = `color-mix(in oklab, var(--right) ${Math.round(100 - 45 * s)}%, var(--seam))`;
          el("art")?.setAttribute("transform", doorMatrix(PROUD, turn));
        } else {
          d("lip", pathOf(ring(SHAPE, -LIP), true));
          d("pan", pathOf(ring(PAN, -LIP), true));
          d("pit", pathOf(ring(PAN, -LIP), true));
          d("floor", pathOf(ring(PAN, 0), true));
          const floor = el("floor");
          if (floor) floor.style.fill = tone("top", Math.round(Math.max(0, s) ** 3 * 82), "right");
          el("inside")?.setAttribute("transform", doorMatrix(0, turn));
        }
      },
    };
  }, []);

  return (
    <g ref={root} data-paint={BODY} {...parts.hover("door", FEEL.solid)} onClick={act} style={{ cursor: "pointer" }}>
      <defs>
        <linearGradient id={`${id}w`} data-part="tones" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: "var(--left)" }} />
          <stop offset="1" data-part="tip" />
        </linearGradient>
        <clipPath id={`${id}p`}>
          <path data-part="pit" />
        </clipPath>
      </defs>
      <path data-part="hit" fill="transparent" />
      <path data-part="walls" fill={`url(#${id}w)`} stroke="var(--seam)" strokeOpacity={outline ? 1 : 0.45} strokeWidth={0.7} />
      <path data-part="tongue" data-paint="steel" fill="var(--left)" stroke="var(--seam)" strokeWidth={0.6} />
      <g data-part="front">
        <path data-part="face" stroke="var(--rim)" strokeWidth={0.9} strokeOpacity={outline ? 1 : 0.7} />
        <g data-part="art">
          <path data-shade="" d={PRESSED} transform="translate(0.06 0.08)" fill="none" stroke="var(--rim)" strokeWidth={0.07} opacity={0.75} />
          <path d={PRESSED} fill="none" stroke="var(--seam)" strokeWidth={0.07} opacity={outline ? 1 : 0.75} />
          <Pull />
        </g>
      </g>
      <g data-part="back">
        <path data-part="lip" fill="var(--rim)" />
        <path data-shade="" data-part="pan" fill={tone("left", 45, "right")} />
        <g clipPath={`url(#${id}p)`}>
          <path data-part="floor" />
          {shade ? <path ref={shade} className="figure-cast" d={UNDER} /> : null}
          <g data-part="inside">
            <path data-shade="" d={PRESSED} transform="translate(0.06 0.06)" fill="none" stroke="var(--rim)" strokeWidth={0.07} />
            <path d={PRESSED} fill="none" stroke="var(--seam)" strokeWidth={0.06} opacity={outline ? 1 : 0.6} />
            <Screw x={R - 0.75} y={2.35} r={0.15} turn={12} />
            <Screw x={R + 0.75} y={2.35} r={0.15} turn={50} />
          </g>
        </g>
      </g>
    </g>
  );
}

/* what the letter shades on the open door */
const UNDER = quad([L - 1, MAIL.y + 0.5, Z - 0.1], [OUT + MAIL.w, MAIL.y + 0.5, Z - 0.9], [OUT + MAIL.w, MAIL.y - 0.7, Z - 0.9], [L - 1, MAIL.y - 0.7, Z - 0.1]);

/** The tab a finger goes under: folded steel on two rivets. */
const Pull = () => (
  <g transform={`translate(${R} 2.5)`}>
    <rect data-shade="" x={-1.18} y={0.02} width={2.6} height={1.32} rx={0.2} fill="var(--seam)" opacity={0.4} />
    <g data-paint="steel">
      <rect x={-1.35} y={-0.62} width={2.7} height={1.0} rx={0.14} fill="var(--left)" />
      <path d="M-1.35 0.3H1.35L1.17 1.12Q1.13 1.24 1 1.24H-1Q-1.13 1.24 -1.17 1.12Z" fill="var(--top)" />
      <path data-shade="" d="M-1.35 0.3H1.35" stroke="var(--rim)" strokeWidth={0.07} />
      <path data-shade="" d="M-1.08 1.2H1.08" stroke="var(--right)" strokeWidth={0.09} strokeLinecap="round" />
    </g>
    <Screw x={-0.8} y={-0.16} r={0.17} turn={30} />
    <Screw x={0.8} y={-0.16} r={0.17} turn={71} />
  </g>
);

/* ————— the flag: standing up, with its hub at 0 0 ————— */

const PADDLE = `M-0.32 0.2V${-FLAG.reach + 0.2}Q-0.32 ${-FLAG.reach} -0.12 ${-FLAG.reach}H3.1Q3.3 ${-FLAG.reach} 3.3 ${-FLAG.reach + 0.2}V${-FLAG.reach + 2.2}Q3.3 ${-FLAG.reach + 2.4} 3.1 ${-FLAG.reach + 2.4}H0.62Q0.32 ${-FLAG.reach + 2.4} 0.32 ${-FLAG.reach + 2.7}V0.2A0.32 0.32 0 0 1 -0.32 0.2Z`;

/* ————— the envelope ————— */

const STAMP = { x: 8.9, y: 0.52, w: 2, h: 2.35 };
/* perforations: a bite out of the edge at every step */
const perforated = (w: number, h: number, across = 9, down = 11) => {
  const run = (length: number, count: number, dx: number, dy: number) => {
    const step = length / count;
    const [gap, bite] = [step * 0.46, step * 0.54];
    return `l${(dx * gap) / 2} ${(dy * gap) / 2}`.concat(
      Array.from({ length: count }, (_, i) => {
        const rest = i === count - 1 ? gap / 2 : gap;
        return `a${bite / 2} ${bite / 2} 0 0 0 ${dx * bite} ${dy * bite}l${dx * rest} ${dy * rest}`;
      }).join(""),
    );
  };
  return `M0 0${run(w, across, 1, 0)}${run(h, down, 0, 1)}${run(w, across, -1, 0)}${run(h, down, 0, -1)}Z`;
};
const PERFORATED = perforated(STAMP.w, STAMP.h);
const FEWER = perforated(STAMP.w, STAMP.h, 5, 6);
const WAVES = [0, 1, 2, 3].map((i) => `M0 ${i * 0.4}q0.36 -0.26 0.72 0t0.72 0t0.72 0t0.72 0`).join("");
const SHORT_WAVES = [0, 1, 2, 3].map((i) => `M0.06 ${i * 0.4}q0.29 -0.22 0.58 0`).join("");
/* the sorting office's bars along the foot */
const BARS = Array.from({ length: 24 }, (_, i) => {
  const kind = (i * 7 + (i >> 2) * 5) % 4;
  return `M${(i * 0.105).toFixed(3)} ${kind & 1 ? 0 : 0.1}V${kind & 2 ? 0.36 : 0.24}`;
});

const PAD = 0.75;
const ROOM = MAIL.w - PAD * 2;

/* rough widths in ems: enough to choose where a line breaks; <Words> measures the rest */
const widthOf = (text: string) =>
  [...text].reduce((sum, letter) => sum + (/[ilj.,'!|:;]/.test(letter) ? 0.3 : /[MWmw@%]/.test(letter) ? 0.9 : /[A-Z0-9&]/.test(letter) ? 0.7 : letter === " " ? 0.26 : 0.6), 0);

const BIG = 1.9;
/** One line or two, whichever lets the words be bigger. */
function setLines(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const options = words.map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")].filter(Boolean));
  const sized = options.map((lines) => ({ lines, fits: ROOM / Math.max(...lines.map(widthOf)) }));
  const best = sized.reduce((most, one) => (one.fits > most.fits ? one : most), sized[0] ?? { lines: [], fits: BIG });
  return { lines: best.lines, size: Math.min(BIG, best.fits) };
}

const Envelope = React.memo(function Envelope({ message, note }: { message: string; note: string }) {
  const outline = useOutline();
  const { lines, size } = setLines(message);
  const middle = (note ? 4.84 : 5.4) - (note && lines.length > 1 ? 0.22 : 0);
  const { w, h, thick } = MAIL;
  // into the picture, in the envelope's own axes
  const [ix, iy] = [thick, -0.8165 * thick];
  return (
    <g data-paint="paper">
      <path data-shade="" d={`M0 0L${ix} ${iy}H${w + ix}L${w} 0Z`} fill="var(--rim)" stroke="var(--seam)" strokeWidth={0.02} />
      <path data-shade="" d={`M${w} 0L${w + ix} ${iy}V${h + iy}L${w} ${h}Z`} fill="var(--right)" />
      <rect className="figure-edge" width={w} height={h} rx={0.08} fill="var(--left)" />
      {/* the flaps folded behind, just showing through */}
      <path
        data-shade=""
        d={`M0.1 0.1L${w / 2 - 0.4} ${h * 0.56}Q${w / 2} ${h * 0.62} ${w / 2 + 0.4} ${h * 0.56}L${w - 0.1} 0.1M0.1 ${h - 0.1}L${w * 0.36} ${h * 0.45}M${w - 0.1} ${h - 0.1}L${w * 0.64} ${h * 0.45}`}
        fill="none"
        stroke="var(--seam)"
        strokeWidth={0.035}
        opacity={0.22}
      />
      <g transform={`translate(${STAMP.x} ${STAMP.y})`}>
        <path data-shade="" d={PERFORATED} transform="translate(0.05 0.06)" fill="#000000" opacity={0.18} />
        <path d={outline ? FEWER : PERFORATED} fill="#ffffff" stroke="var(--seam)" strokeWidth={0.025} />
        <Picture />
      </g>
      <g fill="none" stroke="#34363c" strokeWidth={0.065} opacity={outline ? 1 : 0.72} transform="translate(7.05 1.7)">
        <circle r={0.98} />
        <circle r={0.66} strokeWidth={0.045} />
        <path d="M-0.36 -0.14H0.36M-0.24 0.14H0.24" strokeWidth={0.09} />
        {/* in the outline the cancellation stops at the stamp */}
        <path d={outline ? SHORT_WAVES : WAVES} transform="translate(1.06 -0.6)" />
      </g>
      {lines.map((line, i) => (
        <Words key={i} x={PAD} y={middle + (i - (lines.length - 1) / 2) * size * 0.98} width={ROOM} size={size} weight={740} stretch={104}>
          {line}
        </Words>
      ))}
      <Words x={PAD} y={7.5} width={note ? 6.3 : 1} size={0.78} weight={540} stretch={102} tone={outline ? "ink" : "soft"}>
        {note}
      </Words>
      <path d={(outline ? BARS.filter((_, i) => i % 3 === 0) : BARS).join("")} transform={`translate(${w - PAD - 23 * 0.105} 7.18)`} stroke="var(--print)" strokeWidth={0.045} opacity={outline ? 1 : 0.7} />
    </g>
  );
});

/** A two-ink landscape: what small stamps have always had on them. */
const Picture = () => useOutline() ? (
  <g transform="translate(0.22 0.24)">
    <circle cx={1.08} cy={0.52} r={0.23} fill="#fffaf0" />
    <path d="M0 1.5L0.48 0.86L0.86 1.3L1.08 1.08L1.56 1.5" fill="none" stroke="var(--seam)" />
  </g>
) : (
  <g transform="translate(0.22 0.24)">
    <rect width={1.56} height={1.87} fill="#c9d8e2" />
    <circle cx={1.08} cy={0.52} r={0.23} fill="#fffaf0" />
    <path d="M0 1.3L0.48 0.76L0.8 1.1L1.02 0.9L1.56 1.38V1.87H0Z" fill="#5d7f97" />
    <path d="M0 1.5Q0.46 1.28 0.88 1.48T1.56 1.48V1.87H0Z" fill="#2f4d63" />
  </g>
);

/* ————— the round ————— */

const LEAVE = 2.7;
const SHUT = LEAVE + 0.62;
const SLAM = SHUT + 0.5;
const RAISE = SLAM + 1.15;
const DROP = RAISE + 0.42;
const SLIDE = DROP + 0.5;
const READ = SLIDE + 0.95;
const DURATION = READ + 0.9;

/** falls open, meets its stop, comes back a little, rests */
const fall = (t: number) => (t < 0.6 ? (t / 0.6) ** 2 : 1 - 0.05 * Math.sin(((t - 0.6) / 0.4) * Math.PI));

export function Mailbox({
  name = "Acme",
  message = "You have mail",
  note = "Open when ready",
  accent = "#d1332a",
  playing = true,
  outline = false,
  ...rest
}: MailboxProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const clock = React.useRef(0);
  const before = React.useRef<DoorHandle>(null);
  const after = React.useRef<DoorHandle>(null);
  const shade = React.useRef<SVGPathElement>(null);
  const mail = React.useRef<SVGGElement>(null);
  const letter = React.useRef<SVGGElement>(null);
  const flags = React.useRef<(SVGGElement | null)[]>([]);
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
      const open = 1 - during(now, SHUT, SLAM - SHUT) + during(now, DROP, 0.62, fall);
      const base = open * OPEN;
      // shut, a finger eases it open a crack; open, it lifts off its stop
      const turn = Math.max(0, base + parts.at("door") * mix(13, -5, open));
      const out = 1 - during(now, LEAVE, 0.75) + during(now, SLIDE, 0.95, ease.out);
      // the letter only passes the door once it is down
      const passing = out > 0.001;
      before.current?.set(turn, base, passing);
      after.current?.set(turn, base, !passing);
      if (shade.current) shade.current.style.opacity = String(0.3 * out);

      place(mail.current, VIEW, [mix(IN, OUT, out) - OUT, 0, 0]);
      const lift = parts.at("mail") * out;
      // the door takes the letter up with it
      const tip = 1.6 * lift + 3.4 * parts.at("door") * out;
      letter.current?.setAttribute("transform", `translate(0 ${-0.42 * lift}) rotate(${-tip} 0 ${MAIL.h})`);

      const up = 1 - during(now, SLAM - 0.04, 0.55, fall) + during(now, RAISE, 0.75, ease.settle);
      const rest = -90 * (1 - up);
      // down, it lies on a stop and never reaches the name
      const wag = Math.max(-90, rest + parts.at("flag") * mix(11, -9, Math.min(1, Math.max(0, up))));
      flags.current.forEach((el, i) => el?.setAttribute("transform", `rotate(${(i === 3 ? rest : wag).toFixed(2)})`));
    },
  });
  // a letter already on its way is left to arrive
  const again = () => {
    parts.kick("flag", 9);
    if (playing && (clock.current >= READ || clock.current < LEAVE)) jump(LEAVE);
  };
  const flag = (i: number) => (el: SVGGElement | null) => {
    flags.current[i] = el;
  };

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A post box${name ? ` marked ${name}` : ""}. Its flag goes up, the door drops and a letter slides out: ${[message, note].filter(Boolean).join(", ")}`}
    >
      <defs>
        <clipPath id={`${id}mouth`}>
          <path d={outline ? END : MOUTH} />
        </clipPath>
        <clipPath id={`${id}seen`}>
          <path d={outline ? END : MOUTH} />
          <path d={PAST} />
        </clipPath>
        {/* the flag's shadow thins out as the side curves away under it */}
        <linearGradient id={`${id}curve`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.45" stopColor="#ffffff" />
        </linearGradient>
        <mask id={`${id}wall`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={60} height={60}>
          <rect width={L} height={H} y={0.5} fill={`url(#${id}curve)`} />
        </mask>
        <linearGradient id={`${id}under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity={0.55} />
          <stop offset="1" stopColor="#000000" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}deep`} gradientUnits="userSpaceOnUse" x1={DEEP[0][0]} y1={DEEP[0][1]} x2={DEEP[1][0]} y2={DEEP[1][1]}>
          <stop offset="0" stopColor="#6b6d72" />
          <stop offset="0.45" stopColor="#35363a" />
          <stop offset="1" stopColor="#141517" />
        </linearGradient>
      </defs>

      <Shadow x={7.6} y={0.6} w={7} d={7} r={0.4} />
      <Post under={`${id}under`} />
      {/* the tray under it would only double the bottom edge of the box */}
      {outline ? null : <Block x={1.4} y={0.7} w={L - 3} d={B - 1.4} r={0.1} z={POST} h={TRAY} bevel={0.04} paint="charcoal" />}

      <Barrel from={0} to={L} />
      {[1.1, 2.1, 20.9, 21.9].map((x) => (
        <Barrel key={x} from={x} to={x + 0.42} foot={0.62} grow={0.1} />
      ))}
      <OnFace face="left" at={[0, B, Z + H]} data-paint={BODY}>
        {/* the hem, and the screws that hold the box to its tray */}
        <path d={`M0 ${H - 0.62}H${L}`} stroke="var(--seam)" strokeWidth={0.05} opacity={outline ? 1 : 0.55} />
        <path data-shade="" d={`M0 ${H - 0.56}H${L}`} stroke="var(--rim)" strokeWidth={0.05} opacity={0.8} />
        {[4, 11.7, 19.4].map((x, i) => (
          <Screw key={x} x={x} y={H - 0.31} r={0.15} turn={20 + i * 37} />
        ))}
        <Words x={3.6} y={H - 2.75} width={13} size={3.3} weight={760} stretch={110}>
          {name}
        </Words>
      </OnFace>

      {/* the mouth, and what of the inside can be seen through it */}
      <g data-paint={BODY}>
        <path d={END} fill="var(--rim)" stroke="var(--seam)" strokeWidth={0.6} />
        <g clipPath={`url(#${id}mouth)`}>
          <path data-shade="" d={MOUTH} fill={`url(#${id}deep)`} />
          <path data-shade="" d={FLOOR} fill="#ffffff" opacity={0.12} />
          {[1.4, 2.8, 4.1, 5.5, 6.9].map((y) => (
            <path key={y} data-shade="" d={quad([L, y, Z + SKIN], [L - 14, y, Z + SKIN])} stroke="#000000" strokeWidth={1} opacity={0.3} />
          ))}
          {outline ? <path d={pathOf([at([L, 0, Z + SKIN]), at([L - 14, 0, Z + SKIN])])} fill="none" stroke="var(--seam)" /> : null}
        </g>
      </g>

      <Door ref={before} parts={parts} act={again} shade={shade} />
      <g clipPath={`url(#${id}seen)`}>
        <g ref={mail} {...parts.hover("mail", FEEL.loose)} onClick={again} style={{ cursor: "pointer" }}>
          <OnFace face="left" at={[OUT, MAIL.y, MAIL.z + MAIL.h]}>
            {/* stays put, so the letter never lifts out from under the pointer */}
            <rect width={MAIL.w} height={MAIL.h} fill="transparent" />
            <g ref={letter}>
              <Envelope message={message} note={note} />
            </g>
          </OnFace>
        </g>
      </g>
      <Door ref={after} parts={parts} act={again} />

      {/* the flag, on its hub */}
      <OnFace face="left" at={[0, B, Z + H]} style={{ pointerEvents: "none" }}>
        <g mask={`url(#${id}wall)`}>
          <g transform={`translate(${FLAG.x + 0.25} ${H - FLAG.z + 0.35})`}>
            <g ref={flag(0)}>
              <path data-shade="" d={PADDLE} fill="#000000" opacity={0.2} />
            </g>
          </g>
        </g>
      </OnFace>
      <g {...parts.hover("flag", FEEL.loose)} data-hot="press" onClick={again}>
        <OnFace face="left" at={[FLAG.x, FLAG.y, Z + FLAG.z]} data-paint="accent">
          <g ref={flag(3)}>
            <rect x={-0.8} y={-FLAG.reach - 0.3} width={4.4} height={3} fill="transparent" />
            <rect x={-0.8} y={-FLAG.reach} width={1.6} height={FLAG.reach + 0.8} fill="transparent" />
          </g>
          <g transform={`translate(${FLAG.thick} ${-0.8165 * FLAG.thick})`}>
            <g ref={flag(1)}>
              <path data-shade="" d={PADDLE} fill="var(--right)" stroke="var(--right)" strokeWidth={0.05} />
            </g>
          </g>
          <g ref={flag(2)}>
            <path d={PADDLE} fill="var(--left)" />
            <path data-shade="" d={PADDLE} fill="none" stroke="var(--rim)" strokeWidth={0.045} opacity={0.55} />
            <rect x={0.42} y={-FLAG.reach + 0.42} width={2.46} height={1.56} rx={0.14} fill="none" stroke="var(--right)" strokeWidth={0.07} opacity={outline ? 1 : 0.7} />
          </g>
          <circle data-shade="" r={0.62} fill="var(--right)" />
          <circle r={0.58} cx={-0.05} cy={0.04} fill="var(--left)" />
          <Screw x={-0.05} y={0.04} r={0.27} turn={38} />
        </OnFace>
      </g>
    </Figure>
  );
}

/** A square steel post on a bolted plate. */
const Post = React.memo(function Post({ under }: { under: string }) {
  const [x, y, w] = [9.5, 2.55, 3.2];
  const outline = useOutline();
  return (
    <>
      <Block x={7.6} y={0.6} w={7} d={7} r={0.4} h={0.36} bevel={0.06} paint="charcoal" />
      <OnFace face="top" at={[7.6, 0.6, 0.36]}>
        {[[0.85, 0.85], [6.15, 0.85], [0.85, 6.15], [6.15, 6.15]].map(([a, b], i) => (
          <Screw key={i} x={a!} y={b!} r={0.32} turn={15 + i * 31} />
        ))}
      </OnFace>
      <Block x={x} y={y} w={w} d={w} r={0.22} z={0.36} h={(outline ? Z : POST) - 0.36} bevel={0} paint="charcoal" seat />
      {outline ? null : <Seam x={x} y={y} w={w} d={w} r={0.22} z={0.6} paint="charcoal" />}
      <OnFace face="left" at={[x, y + w, POST]}>
        <rect data-shade="" x={0.09} width={w - 0.13} height={4.4} fill={`url(#${under})`} />
      </OnFace>
      <OnFace face="right" at={[x + w, y + w, POST]}>
        <rect data-shade="" x={0.04} width={w - 0.13} height={4.4} fill={`url(#${under})`} />
      </OnFace>
    </>
  );
});
