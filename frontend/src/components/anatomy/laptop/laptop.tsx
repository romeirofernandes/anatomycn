"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  faceMatrix,
  FEEL,
  Figure,
  type FigureBaseProps,
  Glare,
  mix,
  OnFace,
  type Parts,
  place,
  Recess,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, pathOf, ringOf, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type LaptopProps = FigureBaseProps & {
  /** what the address bar says */
  url?: string;
  /** set over one or two lines, whichever comes out bigger */
  headline?: string;
  line?: string;
  button?: string;
};

/*
  A 14 inch aluminium laptop, after the MacBook Pro 14: 312 x 221 x 15.5 mm,
  keys on a 19 mm pitch, a 130 mm trackpad. One unit is 20 mm.
*/
const W = 15.6;
const D = 11.05;
const R = 0.62;
const FEET = 0.16;
const DECK = 0.74;
const BASE = DECK - FEET;

/* the lid, leaning back 22 degrees from upright, and 3 more when it is nudged */
const LID = { h: 10.7, t: 0.2, r: 0.55 };
const HINGE = { y: 0.42, z: DECK - 0.03 };
const LEAN = 22;
const GIVE = 3;
const GLASS = { x: 0.25, y: 0.36, w: W - 0.5, h: 9.86, r: 0.2 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;
/** a point on the lid: across from its left edge, down from its top, `back` behind the glass */
const onLid = (u: number, v: number, back = 0, lean = LEAN): Point3 => {
  const [sin, cos] = [Math.sin(radians(lean)), Math.cos(radians(lean))];
  return [u, HINGE.y - (LID.h - v) * sin - back * cos, HINGE.z + (LID.h - v) * cos - back * sin];
};

const VIEW = viewOf(
  [
    ...cornersOf(0.18, 0.18, 0, W - 0.36, D - 0.36, DECK),
    ...[LEAN, LEAN + GIVE].flatMap((lean) => [onLid(0.15, 0.1, 0, lean), onLid(W - 0.15, 0.1, LID.t, lean)]),
  ],
  26,
);

/** Artwork in the plane of the lid: x across, y down from its top edge. */
const lidMatrix = (lean: number) => {
  const [o, a, b] = [onLid(0, 0, 0, lean), onLid(1, 0, 0, lean), onLid(0, 1, 0, lean)].map((point) => iso(point, VIEW)) as [Flat, Flat, Flat];
  return `matrix(${[a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], ...o].map((value) => value.toFixed(4)).join(" ")})`;
};

/* the lid's edge: the strips of it that face the reader, in the lid's own plane */
const edgeOf = (thick: number) => {
  const [o, a, b, c] = [onLid(0, 0), onLid(1, 0), onLid(0, 1), onLid(0, 0, thick)].map((point) => iso(point, VIEW)) as [Flat, Flat, Flat, Flat];
  const [ax, ay, bx, by, cx, cy] = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], c[0] - o[0], c[1] - o[1]];
  const det = ax * by - ay * bx;
  const back: Flat = [(cx * by - cy * bx) / det, (ax * cy - ay * cx) / det];
  const [sin, cos] = [Math.sin(radians(LEAN)), Math.cos(radians(LEAN))];
  const ring = ringOf({ x: 0, y: 0, w: W, d: LID.h, r: LID.r }, 10);
  return ring.flatMap(([px, py], i) => {
    const [qx, qy] = ring[(i + 1) % ring.length]!;
    const length = Math.hypot(qx - px, qy - py);
    if (length < 1e-6) return [];
    const [across, up] = [(qy - py) / length, (qx - px) / length];
    if (across * 0.612 + up * (cos * 0.5 - sin * 0.612) <= 1e-6) return [];
    const top = Math.max(0, up) ** 2;
    const share = Math.round((top / (top + Math.max(0, across) ** 2)) * 100);
    return [{
      d: `M${px} ${py}L${qx} ${qy}L${qx + back[0]} ${qy + back[1]}L${px + back[0]} ${py + back[1]}Z`,
      tone: `color-mix(in oklab, color-mix(in oklab, var(--top) 72%, var(--left)) ${share}%, var(--right))`,
    }];
  });
};
const EDGE = edgeOf(LID.t);
/* a little thicker in lines, so its two edges stay apart */
const EDGE_LINES = edgeOf(0.42);
const LID_AT_REST = pathOf(([[0, 0], [W, 0], [W, LID.h], [0, LID.h]] as Plane[]).map(([u, v]) => iso(onLid(u, v), VIEW)), true);

/* ——— the keyboard: 14.5 keys across, six rows, in one black well ——— */
const PITCH = 0.95;
const GAP = 0.13;
const WELL = { x: (W - PITCH * 14.5) / 2 - 0.05, y: 1.05, w: PITCH * 14.5 + 0.1, d: PITCH * 6 + 0.1, sunk: 0.13 };
const CAP = 0.06;
const TOP = DECK - 0.01;
const DIP = 0.085;
const PAD = { w: 6.5, d: 3.6, y: 7.14 };

type Key = { id: string; legend: string; x: number; y: number; w: number; d: number; arrow?: string };
const LAYOUT: (string | [string, number])[][] = [
  [["esc", 1.5], ...Array.from({ length: 12 }, (_, i) => `F${i + 1}`), ["power", 1]],
  [..."`1234567890-=", ["delete", 1.5]],
  [["tab", 1.5], ..."QWERTYUIOP[]\\"],
  [["caps", 1.75], ..."ASDFGHJKL;'", ["return", 1.75]],
  [["shift", 2.25], ..."ZXCVBNM,./", ["shift ", 2.25]],
  [["fn", 1], ["ctrl", 1], ["alt", 1], ["cmd", 1.25], [" ", 5], ["cmd ", 1.25], ["alt ", 1]],
];
const KEYS: Key[] = LAYOUT.flatMap((keys, row) => {
  let column = 0;
  const at = (span: number, id: string, legend = id.trim()): Key => {
    const x = WELL.x + 0.05 + column * PITCH + GAP / 2;
    column += span;
    return { id, legend, x, y: WELL.y + 0.05 + row * PITCH + GAP / 2, w: span * PITCH - GAP, d: PITCH - GAP };
  };
  const made = keys.map((key) => (typeof key === "string" ? at(1, key) : at(key[1], key[0], key[0] === "power" ? "" : key[0].trim())));
  if (row < 5) return made;
  // the arrows: half keys, the way a laptop fits them in
  const [left, middle, right] = [at(1, "left", ""), at(1, "up", ""), at(1, "right", "")];
  const half = (left!.d - 0.06) / 2;
  const low = left!.y + left!.d - half;
  return [
    ...made,
    { ...left!, y: low, d: half, arrow: "M0.07 -0.09V0.09L-0.08 0Z" },
    { ...middle!, d: half, arrow: "M-0.09 0.07H0.09L0 -0.08Z" },
    { ...middle!, id: "down", y: low, d: half, arrow: "M-0.09 -0.07H0.09L0 0.08Z" },
    { ...right!, y: low, d: half, arrow: "M-0.07 -0.09V0.09L0.08 0Z" },
  ];
});

/** A low cap standing clear of the floor of the well: it sinks its own travel and no further. */
const Keycap = React.memo(function Keycap({ cap, parts, act, hold }: { cap: Key; parts: Parts; act: () => void; hold: (id: string, el: SVGGElement | null) => void }) {
  const outline = useOutline();
  const { fill, top, crease } = React.useMemo(() => {
    // in lines a key is its top alone, drawn in from its neighbours
    const by = outline ? 0.045 : 0;
    const plan = { x: cap.x + by, y: cap.y + by, w: cap.w - by * 2, d: cap.d - by * 2, r: 0.11 };
    return extrude(ringOf(plan, 3), TOP - CAP, CAP, VIEW);
  }, [cap, outline]);
  const face = faceMatrix("top", [cap.x, cap.y, TOP], VIEW);
  const word = cap.legend.length > 1 && !/^F\d/.test(cap.legend);
  const end = cap.id === "delete" || cap.id === "return" || cap.id === "shift ";
  return (
    <g {...parts.press(cap.id, act)}>
      {/* stays put, so the key never dips out from under the pointer */}
      <path d={top} fill="transparent" />
      <g ref={(el) => hold(cap.id, el)}>
        <path d={fill} fill="var(--right)" data-shade="" />
        <path d={top} fill="var(--top)" />
        <path data-shade="" d={crease} fill="none" stroke="var(--rim)" strokeWidth={0.5} opacity={0.6} />
        {cap.arrow ? (
          <path data-shade="" d={cap.arrow} transform={`${face} translate(${cap.w / 2} ${cap.d / 2})`} fill="var(--print)" opacity={0.85} />
        ) : cap.legend && !outline ? (
          <text
            transform={face}
            x={end ? cap.w - 0.1 : word && cap.w > 1 ? 0.1 : cap.w / 2}
            y={word ? cap.d - 0.2 : cap.d / 2}
            dy="0.35em"
            textAnchor={end ? "end" : word && cap.w > 1 ? "start" : "middle"}
            style={{ fontSize: word ? 0.23 : cap.legend.length > 1 ? 0.24 : 0.36, fontWeight: 500, opacity: 0.88 }}
          >
            {cap.legend}
          </text>
        ) : null}
      </g>
    </g>
  );
});

/** Everything under the lid that never moves. */
const Base = React.memo(function Base() {
  const outline = useOutline();
  return (
    <>
      {/* what shows of the feet is thinner than two lines */}
      {outline ? null : ([[0.86, D - 0.72], [W - 0.72, 0.86], [W - 0.8, D - 0.8]] as Plane[]).map(([x, y]) => (
        <Cylinder key={`${x}${y}`} x={x} y={y} radius={0.6} h={FEET + 0.04} bevel={0.03} paint="rubber" />
      ))}
      <Block x={0} y={0} w={W} d={D} r={R} z={FEET} h={BASE} bevel={0.06} paint="steel" />

      {/* card slot, USB-C and HDMI, back toward the hinge */}
      <OnFace face="right" at={[W, D, DECK]}>
        <Recess face="right" x={5.9} y={0.24} w={1.24} h={0.13} r={0.06} depth={0.08} paint="steel" floor="black" />
        <Recess face="right" x={7.75} y={0.21} w={0.47} h={0.19} r={0.095} depth={0.08} paint="steel" floor="black">
          <rect data-shade="" x={0.12} y={0.085} width={0.3} height={0.045} fill="var(--rim)" />
        </Recess>
        <Recess face="right" x={8.8} y={0.19} w={0.76} h={0.24} r={0.05} depth={0.08} paint="steel" floor="black">
          <rect data-shade="" x={0.18} y={0.13} width={0.5} height={0.05} fill="var(--rim)" />
        </Recess>
      </OnFace>
      {/* the scoop a thumb opens the lid with */}
      <OnFace face="left" at={[0, D, DECK]}>
        <Recess face="left" x={W / 2 - 1.3} y={outline ? 0.2 : 0.05} w={2.6} h={0.15} r={0.075} depth={0.1} paint="steel" floor="steel" />
      </OnFace>

      <OnFace face="top" at={[0, 0, DECK]}>
        {/* the channel the hinge turns in */}
        <Recess face="top" x={1.5} y={0.2} w={W - 3} h={0.42} r={0.08} depth={0.12} paint="steel" floor="black" />
        {/* a speaker either side: rows of drilled holes */}
        <g data-paint="steel" stroke="var(--seam)" strokeWidth={0.062} strokeLinecap="round" strokeDasharray={outline ? "0 3.4" : "0 0.15"} opacity={outline ? 1 : 0.75}>
          {(outline ? [0.34, 0.56, W - 0.56, W - 0.34] : [0.3, 0.45, 0.6, W - 0.6, W - 0.45, W - 0.3]).map((x) => (
            <path key={x} fill="none" d={`M${x} ${WELL.y + 0.12}V${WELL.y + WELL.d - 0.1}`} />
          ))}
        </g>
        <Recess face="top" x={WELL.x} y={WELL.y} w={WELL.w} h={WELL.d} r={0.18} depth={WELL.sunk} paint="steel" floor="rubber">
          <rect data-shade="" width={WELL.w} height={WELL.d} fill="#0c0c0d" />
        </Recess>
      </OnFace>
    </>
  );
});

/* ——— type: widths in hundredths of an em, so lines break the same everywhere ——— */
const ADVANCE = Object.fromEntries(
  Object.entries({
    24: " .,:;!'ijlI|`",
    36: '()[]{}"ft1r/-\\*',
    52: "sz7?JTvyY_^~",
    61: "aebcdghknopqux023456890LFEZ+<=>",
    70: "VPSBKRU#$4",
    78: "ACDHNXw&",
    88: "OGQ%@M",
    96: "Wm",
  }).flatMap(([width, letters]) => [...letters].map((letter) => [letter, Number(width) / 100])),
);
const widthOf = (text: string) => [...text].reduce((sum, letter) => sum + (ADVANCE[letter] ?? 1), 0) * 1.05;

/* ——— the page, in the glass's own units ——— */
const BAR = 1.12;
const SIDE = 1.05;
const ROOM = GLASS.w - SIDE * 2;
const NAV = BAR + 0.8;
const FIRST = NAV + 0.68;
const LAST = GLASS.h - 0.78;
const BIGGEST = 1.6;
const LEADING = 1.05;
const SMALL = 0.76;
const PUSH = { h: 1.22, size: 0.72, pad: 0.56, icon: 0.5, gap: 0.34 };

/** Every way to break the headline in two, and not at all: the one that sets largest wins. */
function setHeadline(text: string) {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return { size: 0, lines: [] as string[] };
  const ways = words.map((_, i) => [words.slice(0, words.length - i).join(" "), words.slice(words.length - i).join(" ")].filter(Boolean));
  const set = ways.map((lines) => ({ lines, size: Math.min(BIGGEST, ROOM / Math.max(...lines.map(widthOf))) }));
  return set.reduce((best, one) => (one.size > best.size + 0.01 ? one : best));
}

function layOut(headline: string, line: string, button: string) {
  const { lines, size } = setHeadline(headline);
  const head = lines.length * size * LEADING;
  const gaps = [head && (line || button) ? (line ? 0.45 : 0.8) : 0, line && button ? 0.85 : 0] as const;
  const tall = head + gaps[0] + (line ? 0.9 : 0) + gaps[1] + (button ? PUSH.h : 0);
  const top = FIRST + Math.max(0, (LAST - FIRST - tall) / 2);
  const under = top + head + gaps[0];
  return {
    size,
    lines: lines.map((text, i) => ({ text, y: top + (i + 0.5) * size * LEADING, w: Math.min(ROOM, widthOf(text) * size) })),
    line: { y: under + 0.45, w: Math.min(ROOM, widthOf(line) * SMALL) },
    push: {
      y: under + (line ? 0.9 : 0) + gaps[1],
      w: Math.min(ROOM - 1.6, widthOf(button) * PUSH.size + PUSH.pad * 2 + PUSH.gap + PUSH.icon),
    },
  };
}

const POINTER = "M0 0V1.02L0.24 0.8L0.41 1.19L0.59 1.11L0.42 0.73H0.74Z";

const BUILD = 0.55;
const STEP = 0.2;

export function Laptop({
  url = "acme.com",
  headline = "Ship your best work yet",
  line = "Plan, build and launch from one place.",
  button = "Get started",
  accent = "#2f6bff",
  playing = true,
  outline = false,
  ...rest
}: LaptopProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const lid = React.useRef<SVGGElement>(null);
  const page = React.useRef<SVGGElement>(null);
  const nav = React.useRef<SVGGElement>(null);
  const covers = React.useRef<(SVGRectElement | null)[]>([]);
  const shown = React.useRef<(SVGRectElement | null)[]>([]);
  const push = React.useRef<SVGGElement>(null);
  const lit = React.useRef<SVGRectElement>(null);
  const arrow = React.useRef<SVGGElement>(null);
  const check = React.useRef<SVGPathElement>(null);
  const wash = React.useRef<SVGCircleElement>(null);
  const pointer = React.useRef<SVGGElement>(null);
  const loading = React.useRef<SVGRectElement>(null);
  const reload = React.useRef<SVGGElement>(null);
  const pad = React.useRef<SVGRectElement>(null);
  const clock = React.useRef(0);
  const [keys] = React.useState(() => new Map<string, SVGGElement>());
  const hold = React.useCallback((name: string, el: SVGGElement | null) => {
    if (el) keys.set(name, el);
    else keys.delete(name);
  }, [keys]);
  const id = React.useId();
  const parts = useParts();

  const [title, sub, label] = [headline.trim(), line.trim(), button.trim()];
  const plan = React.useMemo(() => layOut(title, sub, label), [title, sub, label]);
  // what is wiped in: the headline a line at a time, then the sentence under it
  const rows = [
    ...plan.lines.map((one) => ({ ...one, h: plan.size * 0.86, head: true })),
    ...(sub ? [{ text: sub, y: plan.line.y, w: plan.line.w, h: SMALL * 0.86, head: false }] : []),
  ];

  const placed = BUILD + rows.length * STEP + 0.4;
  const enters = placed + 0.35;
  const presses = enters + 1.15;
  const done = presses + 0.9;
  const leaves = done + 3.4;
  const duration = leaves + 0.42;
  const aim: Flat = [SIDE + plan.push.w - 0.5, plan.push.y + PUSH.h * 0.66];

  const jump = useTimeline({
    frame,
    duration,
    still: done + 0.5,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      lid.current?.setAttribute("transform", lidMatrix(LEAN + GIVE * parts.at("lid")));

      // return goes down, the old page goes, and the next one starts to load
      const gone = during(now, leaves + 0.08, 0.26, ease.out);
      if (page.current) page.current.style.opacity = String(1 - gone);
      const load = during(now, 0, BUILD + 0.35);
      loading.current?.setAttribute("width", String(GLASS.w * load));
      if (loading.current) loading.current.style.opacity = String(load > 0 ? 1 - during(now, BUILD + 0.3, 0.25, ease.out) : 0);
      reload.current?.setAttribute("transform", `rotate(${360 * during(now, leaves + 0.05, 0.37, ease.in) + 360 * during(now, 0, 0.7, ease.out)})`);

      if (nav.current) nav.current.style.opacity = String(during(now, BUILD - 0.15, 0.35, ease.out));
      rows.forEach((row, i) => {
        const at = BUILD + i * STEP;
        const laid = during(now, at, 0.36, ease.out) * row.w;
        const open = during(now, at + 0.26, 0.5) * row.w;
        covers.current[i]?.setAttribute("x", String(open));
        covers.current[i]?.setAttribute("width", String(Math.max(0, laid - open)));
        // an empty one would still leave a line
        if (outline && covers.current[i]) covers.current[i]!.style.display = laid - open > 0.3 ? "" : "none";
        shown.current[i]?.setAttribute("width", String(open >= row.w ? ROOM + 1 : open));
      });

      const click = during(now, presses, 0.09, ease.out) - during(now, presses + 0.13, 0.25, ease.out);
      const there = during(now, placed, 0.4, ease.out);
      const over = Math.max(during(now, presses - 0.3, 0.2, ease.out) - during(now, done - 0.2, 0.25, ease.out), Math.min(1, parts.at("push") * 2.5));
      const size = mix(0.94, 1, there) - 0.05 * Math.max(click, parts.at("push"));
      const [cx, cy] = [SIDE + plan.push.w / 2, plan.push.y + PUSH.h / 2];
      push.current?.setAttribute("transform", `translate(${cx} ${cy}) scale(${size}) translate(${-cx} ${-cy})`);
      if (push.current) push.current.style.opacity = String(there);
      if (lit.current) lit.current.style.opacity = String(0.16 * over);

      // the page answers: its colour runs out from under the pointer, and the arrow turns into a tick
      const spread = during(now, presses + 0.1, 0.85, ease.out);
      wash.current?.setAttribute("transform", `translate(${aim[0]} ${aim[1]}) scale(${label ? spread * 15.5 : 0})`);
      const away = during(now, presses + 0.12, 0.22, ease.out);
      arrow.current?.setAttribute("transform", `translate(${0.13 * over + 0.3 * away} 0)`);
      if (arrow.current) arrow.current.style.opacity = String(1 - away);
      const ticked = during(now, presses + 0.26, 0.34, ease.out);
      if (check.current) {
        check.current.style.strokeDashoffset = String(1 - ticked);
        check.current.style.opacity = ticked > 0 ? "1" : "0";
      }

      // comes in from the corner, presses, then gets out of the way of the words
      const [x, y] = [during(now, enters, 0.9), during(now, enters + 0.05, 0.92)];
      const clear = during(now, presses + 0.45, 0.45);
      pointer.current?.setAttribute(
        "transform",
        `translate(${mix(GLASS.w - 1.4, aim[0], x) + clear * 1.05} ${mix(GLASS.h + 0.2, aim[1], y) - clear * 0.5}) scale(${1 - 0.08 * click})`,
      );
      // a pointer hides itself when somebody types
      if (pointer.current) pointer.current.style.opacity = String(label ? 1 - during(now, leaves, 0.12, ease.out) : 0);

      if (pad.current) pad.current.style.opacity = String(Math.max(label ? click : 0, parts.at("pad")) * 0.08);
      const stroke = during(now, leaves - 0.05, 0.07, ease.out) - during(now, leaves + 0.1, 0.16, ease.out);
      keys.forEach((el, key) => {
        const down = Math.min(1.1, Math.max(key === "return" ? stroke : 0, parts.at(key)));
        place(el, VIEW, [0, 0, -DIP * down]);
        // out of the light and into the well
        el.style.opacity = String(1 - 0.42 * down);
      });
    },
  });
  // a page that is still loading starts over; a finished one leaves first
  const again = React.useCallback(() => jump(clock.current > presses ? leaves : 0), [jump, presses, leaves]);
  const clickAgain = () => jump(presses - 0.02);

  const spoken = [title, sub, label && `Button: ${label}`].filter(Boolean).join(". ");
  const box = PUSH.icon / 2;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A laptop showing the website ${url}. ${spoken}`}>
      <defs>
        <clipPath id={`${id}glass`}>
          <rect width={GLASS.w} height={GLASS.h} rx={GLASS.r} />
        </clipPath>
        <clipPath id={`${id}page`}>
          <rect y={BAR} width={GLASS.w} height={GLASS.h - BAR} />
        </clipPath>
        {rows.map((row, i) => (
          <clipPath key={i} id={`${id}row${i}`}>
            <rect
              ref={(el) => {
                shown.current[i] = el;
              }}
              x={-0.1}
              y={-row.h}
              height={row.h * 2}
            />
          </clipPath>
        ))}
        <linearGradient id={`${id}paper`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f4f5f7" />
        </linearGradient>
      </defs>

      <Shadow x={0.1} y={0.1} w={W - 0.2} d={D - 0.2} r={R} />
      <Base />

      <g {...parts.hover("lid", FEEL.heavy)}>
        <path d={LID_AT_REST} fill="transparent" />
        <g ref={lid} transform={lidMatrix(LEAN)} style={outline ? ({ "--line-width": 1.15 } as React.CSSProperties) : undefined}>
          <g data-paint="steel">
            {/* the edge in lines: all its strips stroked as one, then covered but for the outside */}
            {outline ? (
              <>
                {EDGE_LINES.map(({ d }, i) => (
                  <path key={i} d={d} data-tube="edge" fill="none" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2.3 }} />
                ))}
                {EDGE_LINES.map(({ d }, i) => (
                  <path key={i} d={d} data-tube="edge" fill="var(--top)" style={{ stroke: "none" }} />
                ))}
              </>
            ) : null}
            {outline ? null : EDGE.map(({ d, tone }, i) => (
              <path key={i} d={d} strokeWidth={0.02} strokeLinejoin="round" style={{ fill: tone, stroke: tone }} />
            ))}
            <rect width={W} height={LID.h} rx={LID.r} fill="var(--left)" />
            <rect data-shade="" x={0.03} y={0.03} width={W - 0.06} height={LID.h - 0.06} rx={LID.r - 0.03} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.8} />
          </g>
          <g data-paint="glass">
            <rect data-shade="" x={0.08} y={0.08} width={W - 0.16} height={LID.h - 0.16} rx={LID.r - 0.08} fill="var(--right)" />
            <circle cx={W / 2} cy={0.22} r={0.065} fill="var(--rim)" data-shade="" />
            {outline ? <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} rx={GLASS.r} /> : null}
            <circle cx={W / 2} cy={0.22} r={0.035} fill="#0a1422" data-shade="" />
          </g>

          <g transform={`translate(${GLASS.x} ${GLASS.y})`} clipPath={`url(#${id}glass)`} data-paint="paper" style={outline ? ({ "--line-width": 0.8 } as React.CSSProperties) : undefined}>
            <rect width={GLASS.w} height={GLASS.h} fill={`url(#${id}paper)`} data-shade="" />

            <g clipPath={`url(#${id}page)`}>
              <g ref={page}>
                <circle ref={wash} data-shade="" r={1} style={{ fill: "color-mix(in oklab, var(--accent) 11%, white)" }} />
                <g ref={nav} fill="var(--print)">
                  <circle cx={SIDE + 0.3} cy={NAV} r={0.2} fill="none" stroke="var(--print)" strokeWidth={0.17} />
                  {[1.15, 0.9, 1.3].map((w, i) => (
                    <rect key={i} x={GLASS.w - SIDE - [4.35, 2.7, 1.3][i]!} y={NAV - 0.09} width={w} height={0.18} rx={0.09} opacity={outline ? 1 : 0.26} />
                  ))}
                </g>
                {rows.map((row, i) => (
                  <g key={i} transform={`translate(${SIDE} ${row.y})`}>
                    <g clipPath={`url(#${id}row${i})`}>
                      <Words
                        width={ROOM}
                        size={row.head ? plan.size : SMALL}
                        weight={row.head ? 740 : 500}
                        tone={row.head || outline ? "ink" : "soft"}
                        style={row.head ? { letterSpacing: "-0.022em", fill: "#16171b", opacity: 1 } : { fill: "#2b2d33" }}
                      >
                        {row.text}
                      </Words>
                    </g>
                    <rect
                      ref={(el) => {
                        covers.current[i] = el;
                      }}
                      y={-row.h / 2}
                      height={row.h}
                      rx={0.12}
                      fill="#dfe1e6"
                    />
                  </g>
                ))}
                {label ? (
                  <g ref={push} data-paint="accent" {...parts.press("push", again)}>
                    <rect x={SIDE} y={plan.push.y} width={plan.push.w} height={PUSH.h} rx={0.34} fill="var(--left)" />
                    <rect ref={lit} data-shade="" x={SIDE} y={plan.push.y} width={plan.push.w} height={PUSH.h} rx={0.34} fill="#000" />
                    <Words
                      x={SIDE + PUSH.pad}
                      y={plan.push.y + PUSH.h / 2}
                      width={plan.push.w - PUSH.pad * 2 - PUSH.gap - PUSH.icon}
                      size={PUSH.size}
                      weight={640}
                    >
                      {label}
                    </Words>
                    <g
                      transform={`translate(${SIDE + plan.push.w - PUSH.pad - box} ${plan.push.y + PUSH.h / 2})`}
                      fill="none"
                      stroke="var(--print)"
                      strokeWidth={0.1}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <g ref={arrow}>
                        <path d={`M${-box} 0H${box}M${box - 0.2} -0.2L${box} 0L${box - 0.2} 0.2`} fill="none" />
                      </g>
                      <path ref={check} fill="none" d="M-0.25 0.02L-0.07 0.2L0.27 -0.18" pathLength={1} strokeDasharray={outline ? undefined : "1 1"} strokeWidth={0.12} />
                    </g>
                  </g>
                ) : null}
              </g>
              <g ref={pointer} style={{ pointerEvents: "none" }}>
                <path d={POINTER} fill="#111214" stroke="#ffffff" strokeWidth={0.09} strokeLinejoin="round" />
              </g>
            </g>

            {/* the browser */}
            <rect width={GLASS.w} height={BAR} fill="#e9ebee" data-shade="" />
            <path d={`M0 ${BAR}H${GLASS.w}`} stroke="#c9ccd2" strokeWidth={0.04} />
            <rect ref={loading} data-shade="" y={BAR - 0.04} height={0.09} fill="#5b5f68" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={0.68 + i * 0.44} cy={BAR / 2} r={0.13} fill="#b7bbc2" />
            ))}
            <rect x={3.3} y={0.15} width={GLASS.w - 6.6} height={BAR - 0.3} rx={0.28} fill="#ffffff" />
            <g transform={`translate(3.78 ${BAR / 2})`} fill="none" stroke="#7b7f88" strokeWidth={0.07}>
              <rect x={-0.15} y={-0.04} width={0.3} height={0.24} rx={0.05} fill="#7b7f88" />
              <path fill="none" d="M-0.095 -0.04V-0.12a0.095 0.095 0 0 1 0.19 0V-0.04" />
            </g>
            <Words x={4.2} y={BAR / 2} width={GLASS.w - 8.4} size={0.64} weight={560} align="middle">
              {url}
            </Words>
            <g transform={`translate(${GLASS.w - 0.86} ${BAR / 2})`} stroke="#6b6f78" fill="none" strokeWidth={0.075} strokeLinecap="round" strokeLinejoin="round">
              <g ref={reload}>
                <path fill="none" d="M0.2 -0.09A0.22 0.22 0 1 0 0.22 0.04M0.22 -0.24V-0.08H0.06" />
              </g>
            </g>
            <g opacity={0.4}>
              <Glare w={GLASS.w} h={GLASS.h} from={0.7} />
            </g>
          </g>
        </g>
      </g>

      <g data-paint="black">
        {KEYS.map((cap) => (
          <Keycap key={cap.id} cap={cap} parts={parts} act={again} hold={hold} />
        ))}
      </g>

      <OnFace face="top" at={[(W - PAD.w) / 2, PAD.y, DECK]} data-paint="steel" {...parts.press("pad", clickAgain)}>
        <rect width={PAD.w} height={PAD.d} rx={0.2} fill="color-mix(in oklab, var(--top) 84%, var(--left))" stroke="var(--seam)" strokeWidth={0.035} strokeOpacity={outline ? 1 : 0.55} />
        <path data-shade="" d={`M0.2 ${PAD.d + 0.035}H${PAD.w - 0.2}M${PAD.w + 0.035} 0.2V${PAD.d - 0.2}`} stroke="var(--rim)" strokeWidth={0.035} />
        <rect ref={pad} data-shade="" width={PAD.w} height={PAD.d} rx={0.2} fill="#000" />
      </OnFace>
    </Figure>
  );
}
