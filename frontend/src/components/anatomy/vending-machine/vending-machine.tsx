"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  fade,
  FEEL,
  Figure,
  type FigureBaseProps,
  LiveText,
  mix,
  OnFace,
  type Paint,
  type Parts,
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
import { iso, pathOf, type Point3 } from "@/components/anatomy/iso-kit";

export type VendingMachineProps = FigureBaseProps & {
  /** on the lit sign over the door */
  brand?: string;
  /** up to six, two to a shelf: what is on the box, and its price */
  items?: { label: string; value: string }[];
  /** the label of the one that is bought, or its code: A1 to C2 */
  chosen?: string;
};

const ITEMS = [
  { label: "Free", value: "$0" },
  { label: "Basic", value: "$9" },
  { label: "Plus", value: "$19" },
  { label: "Pro", value: "$29" },
  { label: "Team", value: "$49" },
  { label: "Studio", value: "$79" },
];

/*
  A glass-front snack machine of the AMS 39 kind: 1000 wide, 760 deep, 1830 tall.
  One unit is 100 mm, so the boxes are 220 x 175 x 42 mm and the cans are the
  330 ml kind.
*/
const W = 10;
const D = 7.6;
const TOP = 18.3;
const FEET = 0.5;
const SIGN = { x: 0.55, z: 16.3, w: W - 1.1, h: 1.45 };
const WIN = { x: 0.55, z: 5.5, w: 6.85, h: 10.25, deep: 0.22 };
const PANEL = { x: 7.78, w: 1.67 };

/* the front edge of the shelves: what is between it and the glass is the drop */
const S = D - 1.35;
const BACK = 1.6;
const WALL = 0.4;
const FLOORS = [12.15, 9.4, 6.65];
const LIP = 0.46;
const BOX = { w: 2.2, d: 0.42, h: 1.75 };
const COLUMNS = [0.55, 3.15];
const REST = S - 0.54;
/* one turn of the coil. Two of them carry a box off the edge and bring up the next */
const PITCH = 0.52;
const STEP = PITCH * 2;
const COIL = { r: 0.38, end: S };
const CAN = { r: 0.33, h: 0.92, z: 4.6, y: S - 0.42, gap: 0.8 };
const CANS = Array.from({ length: 5 }, (_, i) => 0.95 + i * 1.02);

const MOUTH = { x: 0.55, z: 1.75, w: 5.7, h: 2.85 };
const TRAY = { x: 0.3, w: 6.2, out: 1.78, lip: 0.24, thick: 0.18 };
/* hung from the top of the mouth, clear of the floor by most of a box */
const FLAP = { z: 4.54, x: 0.6, w: 5.6, l: 1.25 };
const TAKEN = D + 1.5;

const VIEW = viewOf([...cornersOf(0, 0, 0, W, D, TOP), ...cornersOf(TRAY.x, D, 1.3, TRAY.w, TRAY.out, 0.7)], 22);
const at = (...point: Point3) => iso(point, VIEW);
const shape = (...points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)), true);
const trace = (...points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)));
const ORIGIN = at(0, 0, 0);

const paintOf = (i: number): Paint => (["white", "cardboard", "beige", "white", "cardboard", "white"] as const)[i]!;
const codeOf = (i: number) => `${"ABC"[Math.floor(i / 2)]}${(i % 2) + 1}`;

/* ——— the story, in seconds ——— */
const T = { take: 0, gone: 0.36, letter: 0.6, digit: 0.98, turn: 1.35, tip: 2.36, fall: 2.72 };
const TURN = 1.5;
const LEAN = 20;
/* 9.81 metres a second, every second */
const GRAVITY = 98;
const PUSHED = 0.8;
const landOf = (i: number) => {
  const high = FLOORS[Math.floor(i / 2)]! - 0.4 * Math.sin((LEAN * Math.PI) / 180) - MOUTH.z;
  return T.fall + (Math.sqrt(PUSHED ** 2 + 2 * GRAVITY * high) - PUSHED) / GRAVITY;
};
const SLIDE = 0.62;
const STILL = 5.1;
const DURATION = 8.4;

const motor = (t: number) => t * t * (3 - 2 * t);

/** Where the bought box is: the foot of its front face, and how far it leans, in degrees. */
const boxAt = (now: number, i: number) => {
  const floor = FLOORS[Math.floor(i / 2)]!;
  const land = landOf(i);
  // carried by the coil until most of it hangs over the edge, then it goes by itself
  const tip = during(now, T.tip, T.fall - T.tip, (t) => t * t);
  const lean = LEAN * tip * (1 - during(now, land, 0.5, ease.settle));
  const off = REST + STEP * during(now, T.turn, TURN, motor) + 0.06 * tip;
  const y = mix(off, TAKEN, during(now, land + 0.08, SLIDE, ease.out));
  const t = Math.max(0, now - T.fall);
  const drop = 0.4 * Math.sin((LEAN * tip * Math.PI) / 180) + PUSHED * t + (GRAVITY * t * t) / 2;
  return { y, z: Math.max(MOUTH.z, floor - drop), lean };
};

/* the box shoves the flap out, runs under it, and lets it fall back behind */
const UNDER = FLAP.z - MOUTH.z - BOX.h;
const WIDEST = Math.acos(UNDER / FLAP.l);
const letGo = (i: number) => {
  const from = REST + STEP + 0.06;
  const share = (D + FLAP.l * Math.sin(WIDEST) + BOX.d - from) / (TAKEN - from);
  return landOf(i) + 0.08 + SLIDE * (1 - (1 - share) ** 0.25);
};
const flapAt = (now: number, i: number) => {
  const free = letGo(i);
  if (now > free) return WIDEST * Math.exp(-3.4 * (now - free)) * Math.cos(10.8 * (now - free));
  const { y, lean } = boxAt(now, i);
  const ahead = y + BOX.h * Math.sin((lean * Math.PI) / 180) - D;
  return now < landOf(i) ? 0 : Math.min(WIDEST, Math.atan2(Math.max(0, ahead), UNDER));
};

/* ——— solids that turn ——— */
const matrixOf = (from: Point3, across: Point3, down: Point3) => {
  const [[ox, oy], [ax, ay], [bx, by]] = [at(...from), at(...across), at(...down)];
  return `matrix(${[ax - ORIGIN[0], ay - ORIGIN[1], bx - ORIGIN[0], by - ORIGIN[1], ox, oy].map((v) => v.toFixed(3)).join(" ")})`;
};

/** The top, the end and the front of a box leaning toward the glass about the foot of its front face. */
const sidesOf = (x: number, y: number, z: number, lean = 0) => {
  const [sin, cos] = [Math.sin((lean * Math.PI) / 180), Math.cos((lean * Math.PI) / 180)];
  const [ty, tz] = [y + BOX.h * sin, z + BOX.h * cos];
  return [
    matrixOf([x, ty - BOX.d * cos, tz + BOX.d * sin], [1, 0, 0], [0, cos, -sin]),
    matrixOf([x + BOX.w, ty, tz], [0, -cos, sin], [0, -sin, -cos]),
    matrixOf([x, ty, tz], [1, 0, 0], [0, -sin, -cos]),
  ];
};
const pose = (el: SVGGElement | null | undefined, ...where: Parameters<typeof sidesOf>) => {
  const sides = sidesOf(...where);
  [...(el?.children ?? [])].forEach((side, i) => side.setAttribute("transform", sides[i]!));
};

/** A folded carton: a tuck flap on top, a printed foot, its name. `draw` moves its three sides. */
const Carton = React.memo(function Carton({ x, y, z, paint, label = "", ref }: { x: number; y: number; z: number; paint: Paint; label?: string; ref?: React.Ref<SVGGElement> }) {
  const sides = sidesOf(x, y, z);
  const line = { "--line-width": 1 } as React.CSSProperties;
  return (
    <g ref={ref} data-paint={paint} strokeWidth={0.03} strokeLinejoin="round">
      <g transform={sides[0]} style={line}>
        <rect width={BOX.w} height={BOX.d} fill="var(--top)" stroke="var(--top)" />
        <path data-shade="" d={`M0.1 ${BOX.d - 0.1}H${BOX.w - 0.1}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.45} />
      </g>
      <g transform={sides[1]} style={line}>
        <rect width={BOX.d} height={BOX.h} fill="var(--right)" stroke="var(--right)" />
        <rect data-shade="" y={BOX.h - 0.42} width={BOX.d} height={0.42} fill="var(--seam)" opacity={0.3} />
      </g>
      <g transform={sides[2]} style={line}>
        <rect width={BOX.w} height={BOX.h} fill="var(--left)" stroke="var(--left)" />
        <rect data-shade="" y={BOX.h - 0.42} width={BOX.w} height={0.42} fill="var(--seam)" opacity={0.22} />
        <path data-shade="" d={`M0 0.02H${BOX.w}V${BOX.h}`} fill="none" stroke="var(--rim)" strokeWidth={0.04} opacity={0.7} />
        <Words x={0.2} y={0.54} width={BOX.w - 0.4} size={0.76} weight={760} stretch={label.length > 7 ? 80 : 102} align="middle">
          {label}
        </Words>
      </g>
    </g>
  );
});

/** The wire of a coil between two depths, turned by `turn` of a revolution. */
const wireOf = (x: number, floor: number, from: number, to: number, turn = 0, r = COIL.r) => {
  if (to - from < 0.02) return "";
  const steps = Math.max(2, Math.ceil(((to - from) / PITCH) * 26));
  return pathOf(
    Array.from({ length: steps + 1 }, (_, i) => {
      const y = mix(from, to, i / steps);
      // at rest the last turn stands in front of the box, clear of its name
      const a = Math.PI * 2 * ((y - REST) / PITCH + turn) + Math.PI * 1.5;
      return at(x + r * Math.cos(a), y, floor + r + 0.05 + r * Math.sin(a));
    }),
  );
};

function Wire({ d, ref }: { d?: string; ref?: React.Ref<SVGGElement> }) {
  if (useOutline())
    return (
      <g ref={ref}>
        {/* whatever runs behind the wire stops short of it */}
        <path d={d} data-tube="core" fill="none" style={{ strokeWidth: 5 }} />
        <path d={d} fill="none" />
      </g>
    );
  return (
    <g ref={ref} data-paint="steel" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="var(--seam)" strokeWidth={2.7} />
      <path d={d} stroke="var(--left)" strokeWidth={1.5} transform="translate(-0.3 -0.3)" />
    </g>
  );
}
const rewire = (el: SVGGElement | null | undefined, d: string) => [...(el?.children ?? [])].forEach((path) => path.setAttribute("d", d));

/** A flat length of sheet: its near edge, then its face. */
function Slab({ x, y, z, w, d, h, paint }: { x: number; y: number; z: number; w: number; d: number; h: number; paint: Paint }) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <g data-paint={paint} strokeWidth={0.5} strokeLinejoin="round">
      <path d={shape([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])} fill="var(--left)" stroke="var(--left)" />
      <path d={shape([X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z])} fill="var(--right)" stroke="var(--right)" />
      <path d={shape([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill="var(--top)" stroke="var(--top)" />
      <path className="figure-rim" d={trace([x, Y, Z], [X, Y, Z], [X, y, Z])} />
    </g>
  );
}

const Can = React.memo(function Can({ x, y }: { x: number; y: number }) {
  if (useOutline()) return <Cylinder x={x} y={y} radius={CAN.r} z={CAN.z} h={CAN.h} />;
  return (
    <>
      <Cylinder x={x} y={y} radius={CAN.r - 0.03} z={CAN.z} h={0.2} bevel={0} paint="steel" />
      <Cylinder x={x} y={y} radius={CAN.r} z={CAN.z + 0.08} h={CAN.h - 0.18} bevel={0.05} paint="white" />
      <Cylinder x={x} y={y} radius={CAN.r - 0.07} z={CAN.z + CAN.h - 0.1} h={0.1} bevel={0} paint="steel" />
    </>
  );
});

/* ——— clips ——— */
const WINDOW = shape([WIN.x, D, WIN.z], [WIN.x + WIN.w, D, WIN.z], [WIN.x + WIN.w, D, WIN.z + WIN.h], [WIN.x, D, WIN.z + WIN.h]);
/* the mouth, and everything straight out in front of it */
const outOfMouth = (t: number) => {
  const [l, r, b] = [MOUTH.x, MOUTH.x + MOUTH.w, MOUTH.z];
  const far = D + 4;
  return shape([l, D, t], [r, D, t], [r, D, b], [r, far, b], [l, far, b], [l, far, t]);
};

/* ——— the keypad ——— */
const KEY = { w: 0.74, h: 0.62, gap: 0.14, out: 0.12 };
const KEYS = ["A", "1", "B", "2", "C", "go"];
const KEYPAD = { x: PANEL.x + (PANEL.w - KEY.w * 2 - KEY.gap) / 2, y: TOP - 13.7 };

function Key({ i, act, parts, cap }: { i: number; act: () => void; parts: Parts; cap: (el: SVGGElement | null) => void }) {
  const name = KEYS[i]!;
  const go = name === "go";
  const x = KEYPAD.x + (i % 2) * (KEY.w + KEY.gap);
  const y = KEYPAD.y + Math.floor(i / 2) * (KEY.h + KEY.gap);
  const outline = useOutline();
  return (
    <g {...parts.press(`key${name}`, act)} data-paint={go ? undefined : "white"} style={go ? ({ "--left": "#2f8f5b", "--right": "#1c5c39", "--rim": "#7cc79c", "--print": "#ffffff" } as React.CSSProperties) : undefined}>
      <rect data-shade="" x={x} y={y} width={KEY.w} height={KEY.h} rx={0.1} fill="var(--right)" />
      <rect x={x - KEY.out} y={y} width={KEY.w + KEY.out} height={KEY.h + KEY.out} fill="transparent" />
      <g ref={cap}>
        <rect data-shade="" x={x + 0.05} y={y - 0.04} width={KEY.w} height={KEY.h} rx={0.1} fill="var(--right)" />
        <rect x={x} y={y} width={KEY.w} height={KEY.h} rx={0.1} fill="var(--left)" />
        <path data-shade="" d={`M${x + 0.1} ${y + 0.02}h${KEY.w - 0.2}`} stroke="var(--rim)" strokeWidth={0.04} strokeLinecap="round" />
        {go ? (
          <circle cx={x + KEY.w / 2} cy={y + KEY.h / 2} r={0.15} fill="none" stroke="var(--print)" strokeWidth={0.07} />
        ) : (
          <Words x={x} y={y + KEY.h / 2} width={KEY.w} size={outline ? 0.44 : 0.46} weight={720} align="middle">
            {name}
          </Words>
        )}
      </g>
    </g>
  );
}

export function VendingMachine({
  brand = "Pick your plan",
  items = ITEMS,
  chosen = "Pro",
  accent = "#d4502a",
  playing = true,
  outline = false,
  ...rest
}: VendingMachineProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const leads = React.useRef<(SVGGElement | null)[]>([]);
  const queues = React.useRef<(SVGGElement | null)[]>([]);
  const wires = React.useRef<(SVGGElement | null)[]>([]);
  const gaps = React.useRef<(SVGGElement | null)[]>([]);
  const cans = React.useRef<(SVGGElement | null)[]>([]);
  const caps = React.useRef<(SVGGElement | null)[]>([]);
  const flaps = React.useRef<(SVGGElement | null)[]>([]);
  const bought = React.useRef<SVGGElement>(null);
  const leaving = React.useRef<SVGGElement>(null);
  const shade = React.useRef<SVGPathElement>(null);
  const clock = React.useRef(STILL);
  const id = React.useId();
  const parts = useParts();

  const stock = items.slice(0, 6);
  const named = stock.findIndex((one, i) => one.label === chosen || codeOf(i) === chosen.toUpperCase());
  // a press on the machine overrules the prop until the prop changes
  const [press, setPress] = React.useState<{ over: string; pick: number } | null>(null);
  const wanted = press?.over === chosen ? press.pick : Math.max(0, named);
  const pick = Math.min(wanted, stock.length - 1);
  const some = pick >= 0;
  const row = Math.floor(Math.max(0, pick) / 2);
  const code = some ? codeOf(pick) : "";
  const [last, setLast] = React.useState(pick);
  const [typed, setTyped] = React.useState(2);
  const told = React.useRef({ typed: 2, last: pick });

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const figures = now < T.gone ? 2 : now < T.letter + 0.06 ? 0 : now < T.digit + 0.06 ? 1 : 2;
      if (told.current.typed !== figures) setTyped((told.current.typed = figures));
      // what is taken at the top of the loop is what came out in the last one
      if (now > 1 && told.current.last !== pick) setLast((told.current.last = pick));

      const turned = during(now, T.turn, TURN, motor);
      const one = some ? boxAt(now, pick) : null;
      stock.forEach((_, i) => {
        const [x, floor] = [COLUMNS[i % 2]!, FLOORS[Math.floor(i / 2)]!];
        const nudge = Math.max(-0.2, parts.at(`item${i}`)) * 18;
        const mine = one && i === pick;
        const at = mine ? one : { y: REST, z: floor, lean: 0 };
        const free = mine && now > T.turn;
        pose(leads.current[i], x, at.y, at.z, at.lean + (free ? 0 : nudge));
        const lead = leads.current[i];
        if (lead) lead.style.display = mine && now > landOf(i) ? "none" : "";
        const queue = queues.current[i];
        // in lines the edges of the next box would only crowd this one
        if (queue) queue.style.display = outline && !(mine && turned > 0) ? "none" : "";
        place(queue, VIEW, [0, mine ? STEP * turned : 0, 0]);
        const mid = x + BOX.w / 2;
        const turn = mine ? -2 * turned : 0;
        // the wire ahead of the box, and the wire between it and the one behind
        rewire(wires.current[i], wireOf(mid, floor, at.y + 0.02, COIL.end, turn));
        rewire(gaps.current[i], mine && turned > 0 ? wireOf(mid, floor, REST + STEP * (turned - 1) + 0.02, Math.min(COIL.end, at.y - BOX.d), turn) : "");
      });
      CANS.forEach((x, i) => {
        const [cx, cy] = at(x, CAN.y, CAN.z);
        cans.current[i]?.setAttribute("transform", `rotate(${(parts.at(`can${i}`) * 6).toFixed(3)} ${cx} ${cy})`);
      });

      if (bought.current && shade.current) {
        const out = one !== null && now > T.fall;
        bought.current.style.display = out ? "" : "none";
        const lift = Math.max(0, parts.at("bought")) * during(now, letGo(Math.max(0, pick)), 0.3);
        if (one) pose(bought.current, COLUMNS[pick % 2]!, one.y, one.z + lift * 0.3, one.lean);
        shade.current.style.opacity = String(out && now > landOf(pick) ? 0.34 - lift * 0.14 : 0);
        place(shade.current, VIEW, [COLUMNS[Math.max(0, pick) % 2]!, (one?.y ?? 0) - TAKEN, 0]);
        if (now < T.gone && last >= 0) {
          shade.current.style.opacity = String(0.34 * (1 - during(now, T.take, T.gone, ease.out)));
          place(shade.current, VIEW, [COLUMNS[last % 2]!, 0, 0]);
        }
      }
      if (leaving.current) {
        const gone = during(now, T.take, T.gone, ease.in);
        leaving.current.style.display = now < T.gone && last >= 0 ? "" : "none";
        fade(leaving.current, 1 - gone, outline);
        place(leaving.current, VIEW, [0, gone * 0.5, gone * 0.9 + Math.max(0, parts.at("bought")) * 0.3]);
      }

      const swing = (some ? flapAt(now, pick) : 0) - 0.62 * parts.at("flap");
      const [sin, cos] = [Math.sin(swing), Math.cos(swing)];
      const past = !some || now > letGo(pick) || now < landOf(pick);
      flaps.current.forEach((flap, i) => {
        if (!flap) return;
        flap.style.display = (i === 0) === past ? "" : "none";
        flap.setAttribute("transform", matrixOf([FLAP.x, outline ? D : D - 0.06, FLAP.z], [1, 0, 0], [0, sin, -cos]));
      });

      KEYS.forEach((name, i) => {
        const start = name === code[0] ? T.letter : name === code[1] ? T.digit : -1;
        const hit = start < 0 ? 0 : during(now, start, 0.09, ease.out) - during(now, start + 0.17, 0.2, ease.out);
        const up = KEY.out * (1 - 0.85 * Math.min(1, Math.max(hit, parts.at(`key${name}`))));
        // straight out of the panel, in the panel's own axes
        caps.current[i]?.setAttribute("transform", `translate(${(-up).toFixed(4)} ${(up * 0.8165).toFixed(4)})`);
      });
    },
  });

  const vend = (i: number) => {
    if (i < 0 || i >= stock.length) return;
    const now = clock.current;
    const inTray = some && (now > letGo(pick) || now < T.gone);
    setPress({ over: chosen, pick: i });
    if (!playing) return jump(STILL);
    jump(inTray ? 0 : T.gone);
  };
  const keyed = (name: string) => {
    const column = Math.max(0, pick) % 2;
    if (name === "go") return vend(pick);
    const next = name < "A" ? row * 2 + Number(name) - 1 : "ABC".indexOf(name) * 2 + column;
    vend(Math.min(next, stock.length - 1));
  };

  const flap = (i: number) => (
    <g key={i} ref={(el) => void (flaps.current[i] = el)} data-paint="grey" style={{ pointerEvents: "none" }}>
      {/* in lines it shares the sides of the mouth */}
      {outline ? (
        <rect x={MOUTH.x - FLAP.x} y={FLAP.z - MOUTH.z - MOUTH.h} width={MOUTH.w} height={FLAP.l + 0.12} fill="var(--right)" />
      ) : (
        <rect width={FLAP.w} height={FLAP.l} rx={0.08} fill="var(--right)" />
      )}
      <rect data-shade="" width={FLAP.w} height={FLAP.l} rx={0.08} fill={`url(#${id}flap)`} />
      <path data-shade="" d={`M0.08 ${FLAP.l - 0.04}H${FLAP.w - 0.08}`} stroke="var(--rim)" strokeWidth={0.06} opacity={0.8} />
      <rect x={FLAP.w / 2 - 0.9} y={FLAP.l - 0.5} width={1.8} height={0.2} rx={0.1} fill="var(--seam)" />
    </g>
  );

  /* a shelf: its floor, the price rail along its front, then what stands on it */
  const shelf = (r: number) => {
    const floor = FLOORS[r]!;
    return (
      <g key={r}>
        <path d={shape([WALL, BACK, floor], [W, BACK, floor], [W, S, floor], [WALL, S, floor])} fill={`url(#${id}shelf${r})`} />
        <OnFace face="left" at={[WALL, S, floor]} data-paint="paper">
          <rect width={W} height={LIP} fill="#c9ccd1" />
          <rect data-shade="" width={W} height={0.05} fill="#ffffff" />
          <rect data-shade="" y={LIP - 0.05} width={W} height={0.05} fill="#8b8f97" />
          {[0, 1].map((c) => {
            const one = stock[r * 2 + c];
            if (!one) return null;
            const x = COLUMNS[c]! - WALL;
            return (
              <g key={c}>
                <rect data-shade="" x={x} y={0.06} width={BOX.w} height={LIP - 0.12} rx={0.04} fill="var(--top)" />
                <Words x={x + 0.12} y={LIP / 2} width={0.6} size={0.37} weight={560}>
                  {codeOf(r * 2 + c)}
                </Words>
                <Words x={x + 0.8} y={LIP / 2} width={BOX.w - 0.92} size={0.38} weight={740} align="end">
                  {one.value}
                </Words>
              </g>
            );
          })}
        </OnFace>
        {[0, 1].map((c) => {
          const i = r * 2 + c;
          const x = COLUMNS[c]!;
          const one = stock[i];
          if (!one) return <Wire key={c} d={wireOf(x + BOX.w / 2, floor, S - 3.3, COIL.end)} />;
          const paint = i === pick ? "accent" : paintOf(i);
          return (
            <g key={c}>
              <path data-shade="" d={shape([x, REST - BOX.d, floor], [x + BOX.w + 0.25, REST - BOX.d, floor], [x + BOX.w + 0.25, REST + 0.1, floor], [x, REST + 0.1, floor])} fill="#000000" opacity={0.16} />
              <g ref={(el) => void (queues.current[i] = el)}>
                {outline ? null : <Carton x={x} y={REST - STEP * 2} z={floor} paint={paint} />}
                <Carton x={x} y={REST - STEP} z={floor} paint={paint} label={one.label} />
              </g>
              <Wire ref={(el) => void (gaps.current[i] = el)} />
              <Carton ref={(el) => void (leads.current[i] = el)} x={x} y={REST} z={floor} paint={paint} label={one.label} />
              <Wire ref={(el) => void (wires.current[i] = el)} />
            </g>
          );
        })}
      </g>
    );
  };

  const [bin, deck] = [MOUTH.z, D + TRAY.out];
  const spoken = stock.map((one) => `${one.label} ${one.value}`.trim()).join(", ");

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A vending machine${brand ? `, ${brand}` : ""}${spoken ? `: ${spoken}` : ""}${some ? `. ${stock[pick]!.label} is in the tray` : ""}`}
      layer={
        some ? (
          <>
            <LiveText face="left" at={[PANEL.x + 0.24, D, 15.56]} width={PANEL.w - 0.44} height={0.62} size={0.62} weight={680} stretch={106}>
              {code.slice(0, typed)}
            </LiveText>
            <LiveText face="left" at={[PANEL.x + 0.24, D, 14.8]} width={PANEL.w - 0.44} height={0.46} size={0.42} weight={560}>
              {typed === 2 ? stock[pick]!.value : ""}
            </LiveText>
          </>
        ) : null
      }
    >
      <defs>
        <clipPath id={`${id}window`}>
          <path d={WINDOW} />
        </clipPath>
        <clipPath id={`${id}mouth`}>
          <path d={outOfMouth(MOUTH.z + MOUTH.h)} />
        </clipPath>
        {/* the box never shows through the slit over the flap */}
        <clipPath id={`${id}under`}>
          <path d={outOfMouth(FLAP.z - 0.06)} />
        </clipPath>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f3ef" />
          <stop offset="1" stopColor="#bdbdbb" />
        </linearGradient>
        <linearGradient id={`${id}flap`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity={0.4} />
          <stop offset="0.4" stopColor="#000000" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}glare`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.2} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.03} />
        </linearGradient>
        <radialGradient id={`${id}lit`} cx="0.5" cy="0.5" r="0.62">
          <stop offset="0" stopColor="#fffefa" />
          <stop offset="1" stopColor="#efeadf" />
        </radialGradient>
        {[...FLOORS, CAN.z].map((z, i) => (
          <linearGradient key={z} id={`${id}shelf${i}`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={at(0, S, z)[1]} y2={at(0, S - 3.4, z)[1]}>
            <stop offset="0" stopColor="#d8dadd" />
            <stop offset="1" stopColor="#8f9299" />
          </linearGradient>
        ))}
      </defs>

      <Shadow x={0.1} y={0.1} w={W - 0.2} d={D - 0.2} r={0.3} />
      <Cylinder x={0.9} y={D - 0.9} radius={0.42} h={FEET + 0.1} bevel={0} paint="rubber" />
      <Cylinder x={W - 0.9} y={0.9} radius={0.42} h={FEET + 0.1} bevel={0} paint="rubber" />
      <Cylinder x={W - 0.9} y={D - 0.9} radius={0.42} h={FEET + 0.1} bevel={0} paint="rubber" />
      <Block x={0} y={0} w={W} d={D} r={0.2} z={FEET} h={TOP - FEET} bevel={0.1} paint="charcoal" />

      {/* a pressed lid, screwed down at its corners */}
      <OnFace face="top" at={[0, 0, TOP]} data-paint="charcoal">
        <rect data-shade="" x={0.84} y={0.84} width={W - 1.6} height={D - 1.6} rx={0.2} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.5} />
        <rect x={0.8} y={0.8} width={W - 1.6} height={D - 1.6} rx={0.2} fill="none" stroke="var(--seam)" strokeWidth={0.05} />
        {[1.3, W - 1.3].flatMap((x, i) => [1.3, D - 1.3].map((y, j) => <Screw key={`${i}${j}`} x={x} y={y} r={0.13} turn={18 + i * 40 + j * 25} />))}
      </OnFace>

      {/* the end: the edge of the door, its hinges, the air for the cooler */}
      <OnFace face="right" at={[W, D, TOP]} data-paint="charcoal">
        <path d={`M1.15 0.12V${TOP - FEET}`} stroke="var(--seam)" strokeWidth={0.07} fill="none" />
        <path data-shade="" d={`M1.21 0.12V${TOP - FEET}`} stroke="var(--rim)" strokeWidth={0.03} opacity={0.5} />
        <rect x={1.95} y={1} width={D - 2.75} height={11.2} rx={0.16} fill="none" stroke="var(--seam)" strokeWidth={0.05} />
        <rect data-shade="" x={1.99} y={1.04} width={D - 2.75} height={11.2} rx={0.16} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.4} />
        {Array.from({ length: outline ? 5 : 7 }, (_, i) => (
          <Recess key={i} face="right" x={2.5} y={13.5 + i * (outline ? 0.54 : 0.38)} w={D - 3.85} h={0.17} r={0.085} depth={0.08} paint="charcoal" floor="black" />
        ))}
      </OnFace>

      {/* behind the glass, from the bottom shelf up: each one hides the back of the one below */}
      <g clipPath={`url(#${id}window)`} style={{ pointerEvents: "none" }}>
        <path d={WINDOW} fill={`url(#${id}wall)`} />
        <path d={shape([WALL, BACK, 3], [WALL, D, 3], [WALL, D, TOP], [WALL, BACK, TOP])} fill={`url(#${id}wall)`} />
        <path data-shade="" d={shape([WALL, BACK, 3], [WALL, D, 3], [WALL, D, TOP], [WALL, BACK, TOP])} fill="#23262b" opacity={0.14} />
        <path d={shape([WALL, BACK, CAN.z], [W, BACK, CAN.z], [W, S, CAN.z], [WALL, S, CAN.z])} fill={`url(#${id}shelf3)`} />
        <OnFace face="left" at={[WALL, S, CAN.z]}>
          <rect width={W} height={1} fill="#c9ccd1" />
          <rect data-shade="" width={W} height={0.05} fill="#ffffff" />
        </OnFace>
        {outline ? null : CANS.map((x) => <Can key={x} x={x} y={CAN.y - CAN.gap} />)}
        {CANS.map((x, i) => (
          <g key={x} ref={(el) => void (cans.current[i] = el)}>
            <Can x={x} y={CAN.y} />
          </g>
        ))}
        {shelf(2)}
        {shelf(1)}
        {shelf(0)}
        <OnFace face="left" at={[WIN.x, D - WIN.deep, WIN.z + WIN.h]} data-shade="">
          <rect width={WIN.w + 1} height={WIN.h + 1} fill="#a9c3d0" opacity={0.06} />
          <g fill={`url(#${id}glare)`}>
            <path d={`M${WIN.w * 0.62} -1h1.5l-6 ${WIN.h + 2}h-1.5Z`} />
            <path d={`M${WIN.w * 0.9} -1h0.4l-6 ${WIN.h + 2}h-0.4Z`} />
          </g>
        </OnFace>
        {/* the door is as thick as this */}
        <g data-paint="black" data-shade="">
          <path d={shape([WIN.x, D, WIN.z], [WIN.x, D - WIN.deep, WIN.z], [WIN.x, D - WIN.deep, TOP], [WIN.x, D, TOP])} fill="var(--right)" />
          <path d={shape([WIN.x, D, WIN.z], [W, D, WIN.z], [W, D - WIN.deep, WIN.z], [WIN.x, D - WIN.deep, WIN.z])} fill="var(--top)" />
        </g>
      </g>
      {/* still shapes to touch, so nothing slips out from under the pointer */}
      <OnFace face="left" at={[0, REST, 0]}>
        {CANS.map((x, i) => (
          <rect key={x} x={x - 0.45} y={-CAN.z - CAN.h} width={0.9} height={CAN.h} fill="transparent" data-hot="hover" onPointerEnter={() => parts.kick(`can${i}`, 10, FEEL.loose)} />
        ))}
        {stock.map((_, i) => (
          <rect key={i} x={COLUMNS[i % 2]} y={-FLOORS[Math.floor(i / 2)]! - BOX.h} width={BOX.w} height={BOX.h + 0.3} fill="transparent" {...parts.press(`item${i}`, () => vend(i), FEEL.loose)} />
        ))}
      </OnFace>

      <OnFace face="left" at={[0, D, TOP]} data-paint="charcoal">
        <rect data-shade="" x={WIN.x - 0.06} y={TOP - WIN.z - WIN.h - 0.06} width={WIN.w + 0.12} height={WIN.h + 0.12} rx={0.1} fill="none" stroke="var(--seam)" strokeWidth={0.13} />
        <rect x={WIN.x - 0.13} y={TOP - WIN.z - WIN.h - 0.13} width={WIN.w + 0.26} height={WIN.h + 0.26} rx={0.14} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.6} data-shade="" />
        {outline ? <rect x={WIN.x} y={TOP - WIN.z - WIN.h} width={WIN.w} height={WIN.h} fill="none" /> : null}

        {/* the sign, lit from behind */}
        <g data-paint="paper">
          <rect data-shade="" x={SIGN.x - 0.09} y={TOP - SIGN.z - SIGN.h - 0.09} width={SIGN.w + 0.18} height={SIGN.h + 0.18} rx={0.2} fill="#0c0d0e" />
          <rect x={SIGN.x} y={TOP - SIGN.z - SIGN.h} width={SIGN.w} height={SIGN.h} rx={0.13} fill={`url(#${id}lit)`} />
          <Words x={SIGN.x + 0.5} y={TOP - SIGN.z - SIGN.h / 2} width={SIGN.w - 1} size={0.94} weight={780} stretch={106} align="middle">
            {brand}
          </Words>
        </g>

        {/* the display, the keys, then where the money goes */}
        <Recess face="left" x={PANEL.x} y={TOP - 15.75} w={PANEL.w} h={1.6} r={0.12} depth={0.05} paint="black" floor="glass" />
        {KEYS.map((name, i) => (
          <Key key={name} i={i} act={() => keyed(name)} parts={parts} cap={(el) => void (caps.current[i] = el)} />
        ))}
        <g data-paint="steel">
          <rect x={PANEL.x} y={TOP - 10.55} width={PANEL.w} height={1.9} rx={0.12} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.04} />
          <Recess face="left" x={PANEL.x + 0.3} y={TOP - 10.2} w={0.16} h={0.72} r={0.06} depth={0.1} paint="steel" floor="black" />
          <circle cx={PANEL.x + 1.18} cy={TOP - 9.84} r={0.24} fill="var(--top)" stroke="var(--seam)" strokeWidth={0.05} />
          <Recess face="left" x={PANEL.x + 0.3} y={TOP - 9.18} w={1.12} h={0.17} r={0.05} depth={0.1} paint="steel" floor="black" />
        </g>
        <Recess face="left" x={PANEL.x + 0.3} y={TOP - 7.4} w={PANEL.w - 0.6} h={0.95} r={0.1} depth={0.3} paint="charcoal" floor="black" />
        {/* the lock */}
        <Screw x={PANEL.x + PANEL.w / 2} y={TOP - 4.2} r={0.2} turn={90} />

        {/* where it comes out */}
        <Recess face="left" x={MOUTH.x} y={TOP - MOUTH.z - MOUTH.h} w={MOUTH.w} h={MOUTH.h} r={0.05} depth={outline ? 2.05 : 1.5} paint="charcoal" floor="black" />
      </OnFace>

      <Slab x={TRAY.x} y={D} z={bin - 0.4} w={TRAY.w} d={TRAY.out} h={0.4} paint="charcoal" />
      <g clipPath={`url(#${id}mouth)`}>{flap(0)}</g>
      <OnFace face="left" at={[MOUTH.x, D, MOUTH.z + MOUTH.h]}>
        <rect width={MOUTH.w} height={MOUTH.h} fill="transparent" {...parts.hover("flap", FEEL.loose)} />
      </OnFace>
      <g clipPath={`url(#${id}under)`}>
        <path ref={shade} data-shade="" d={shape([-0.05, TAKEN - BOX.d - 0.1, bin], [BOX.w + 0.3, TAKEN - BOX.d - 0.1, bin], [BOX.w + 0.3, TAKEN + 0.12, bin], [-0.05, TAKEN + 0.12, bin])} fill="#000000" />
        {some ? (
          <g {...parts.hover("bought", FEEL.solid)} onClick={() => vend(pick)} style={{ cursor: "pointer" }}>
            <Carton ref={bought} x={COLUMNS[pick % 2]!} y={TAKEN} z={bin} paint="accent" label={stock[pick]!.label} />
          </g>
        ) : null}
      </g>
      {stock[last] ? (
        <g ref={leaving} style={{ pointerEvents: "none" }}>
          <Carton x={COLUMNS[last % 2]!} y={TAKEN} z={bin} paint="accent" label={stock[last].label} />
        </g>
      ) : null}
      {flap(1)}
      {/* the rim that keeps it in the tray */}
      <g style={{ pointerEvents: "none" }}>
        <Slab x={TRAY.x + TRAY.w - TRAY.thick} y={D} z={bin - 0.4} w={TRAY.thick} d={TRAY.out} h={TRAY.lip + 0.4} paint="charcoal" />
        <Slab x={TRAY.x} y={deck - TRAY.thick} z={bin - 0.4} w={TRAY.w} d={TRAY.thick} h={TRAY.lip + 0.4} paint="charcoal" />
      </g>
    </Figure>
  );
}
