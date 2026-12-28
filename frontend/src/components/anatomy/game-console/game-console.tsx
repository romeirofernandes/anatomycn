"use client";

import * as React from "react";
import {
  Block,
  Cast,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  type Feel,
  Figure,
  type FigureBaseProps,
  Glare,
  Lamp,
  OnFace,
  type Paint,
  place,
  Recess,
  Seam,
  Shadow,
  Tube,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { extrude, iso, pathOf, ringOf, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type GameConsoleProps = FigureBaseProps & {
  /** one to three cartridges, played in this order */
  names?: string[];
  /** follows the cartridge's name on the console's display */
  line?: string;
  brand?: string;
};

const NAMES = ["Calendar", "Payments", "Search"];

/*
  A 16-bit home console: 240 mm wide, 173 deep and 58 high, with cartridges
  72 mm wide, 86 high and 18 thick. One unit is 24 mm.
*/
const W = 10;
const D = 7.2;
const H = 2.4;
const BASE = 0.42;
const DECK = { x: 2.6, y: 1.75, w: 4.8, d: 2.3, h: 0.2 };
const TOP = H + DECK.h;
const SLOT = { x: 3.35, y: 2.38, w: 3.3, d: 1.02 };

const CART = { w: 3, d: 0.75, h: 3.6 };
const DEEP = 1.3;
const ROW_Y = -2.85;
const PITCH = CART.w + 1.05;
/* where a cartridge stands when it is in, before it goes down */
const IN_X = SLOT.x + (SLOT.w - CART.w) / 2;
const IN_Y = SLOT.y + (SLOT.d - CART.d) / 2;
const CLEAR = 1.95;
const OVER = TOP + 0.14;

const PAD = { x: 0.7, y: 8.7, w: 5.3, d: 2.4, h: 0.5 };
const PORTS = [6.75, 8.25];
const PORT = { w: 1.05, h: 0.86, z: 1.76 };
const SCREEN = { x: 0.85, z: 1.8, w: 5.1, h: 0.94 };

/* how high it has been lifted and how far carried, 0 to 1, on its way in and back out */
const wayIn = (t: number) => ({ lift: during(t, 0, 0.34, ease.inOut), over: during(t, 0.24, 0.44, ease.inOut) });
const wayOut = (t: number) => ({ lift: 1 - during(t, 0.54, 0.3, ease.inOut), over: 1 - during(t, 0.18, 0.44, ease.inOut) });

const FAR_X = 5 - PITCH - CART.w / 2;
const topOf = ({ lift, over }: { lift: number; over: number }): Point3 => [
  FAR_X + (IN_X - FAR_X) * over,
  ROW_Y + (IN_Y - ROW_Y) * over,
  CART.h + lift * CLEAR + over * (OVER - CLEAR),
];

const VIEW = viewOf(
  [
    ...cornersOf(0, 0, 0, W, D, H),
    ...cornersOf(5 - PITCH - CART.w / 2, ROW_Y, 1, PITCH * 2 + CART.w, CART.d, CART.h - 1),
    // the highest anything goes is the far cartridge on its way
    ...Array.from({ length: 40 }, (_, i) => [topOf(wayIn(i / 40)), topOf(wayOut(i / 40))]).flat(),
    [7.6, 10.35, 0],
    ...cornersOf(PAD.x + 0.4, PAD.y + 0.4, 0, PAD.w - 0.8, PAD.d - 0.8, PAD.h),
  ],
  26,
);

/* pale grey ABS and the darker grey moulded with it. The names match no paint in
   the kit, so a part takes its tones from the group round the whole object */
const SHELL = "shell" as Paint;
const TONES = {
  "--top": "#dddee0",
  "--left": "#cbccd0",
  "--right": "#9b9da4",
  "--rim": "#fafafb",
  "--seam": "#5d5f66",
  "--print": "#3a3b40",
} as React.CSSProperties;

/* one turn: in, held, out */
const IN = 0.9;
const OUT = 0.84;
const LONG = 2.75;
const SHORT = 1.05;
const REST = 0.5;

const BEND: Feel = [120, 9];

const at = (p: Point3) => iso(p, VIEW);
const cartBody = (x: number, y: number, z: number, h: number) =>
  extrude(ringOf({ x, y, w: CART.w, d: CART.d, r: 0.16 }), z, h, VIEW).fill;

/* a cartridge going in is cut off along the slot, on the two sides you can see */
const INSIDE = (() => {
  const [a, b, c] = [at([IN_X, IN_Y + CART.d, TOP]), at([IN_X + CART.w, IN_Y + CART.d, TOP]), at([IN_X + CART.w, IN_Y, TOP])];
  return pathOf([[a[0] - 2, a[1]], a, b, c, [c[0] + 2, c[1]], [c[0] + 2, -900], [a[0] - 2, -900]], true);
})();
const OPENING = extrude(ringOf({ ...SLOT, r: 0.1 }), TOP, 0, VIEW).top;

/* the flap hangs from the far edge and swings down, out of the cartridge's way */
const flapAt = (open: number, sunk: number) => {
  const angle = open * 1.45;
  const y = SLOT.y + SLOT.d * Math.cos(angle);
  const z = TOP - sunk - SLOT.d * Math.sin(angle);
  return pathOf([at([SLOT.x, SLOT.y, TOP - sunk]), at([SLOT.x + SLOT.w, SLOT.y, TOP - sunk]), at([SLOT.x + SLOT.w, y, z]), at([SLOT.x, y, z])], true);
};

/* out of the port, down to the table, and round to the back of the controller */
const cableAt = (sway: number) => {
  const p = (x: number, y: number, z: number) => at([x, y, z]).map((v) => Math.round(v * 10) / 10).join(" ");
  const s = sway * 0.55;
  return `M${p(PORTS[0]! + PORT.w / 2, D + 0.5, 1.33)}C${p(7.3, 8.5, 1.2)} ${p(7.6 + s, 9, 0.08)} ${p(7.75 + s, 9.7, 0.08)}C${p(7.95 + s, 10.7, 0.08)} ${p(6.7 + s, 10.5, 0.08)} ${p(6.75 + s * 0.8, 9.4, 0.08)}C${p(6.8 + s * 0.4, 8.2, 0.08)} ${p(4.6, 7.6, 0.08)} ${p(3.35, PAD.y + 0.1, 0.2)}`;
};

/** A moulded plus sign, rocking on a ball under its middle. */
function Cross({ x, y, z, h, arm, half }: { x: number; y: number; z: number; h: number; arm: number; half: number }) {
  const view = useView();
  const outline = useOutline();
  const ring = (
    [[half, -arm], [half, -half], [arm, -half], [arm, half], [half, half], [half, arm], [-half, arm], [-half, half], [-arm, half], [-arm, -half], [-half, -half], [-half, -arm]] as Plane[]
  ).map(([a, b]): Plane => [x + a, y + b]);
  const body = extrude(ring, z, h, view, { convex: false });
  return (
    <g data-paint="charcoal">
      <path d={outline ? body.shades.join("") : body.fill} fill="var(--right)" />
      <path d={body.shades[3]} fill="var(--left)" data-shade="" />
      <path d={body.top} fill="var(--top)" />
      <path className="figure-rim" d={body.crease} />
      {outline ? null : <path d={extrude(ringOf({ x: x - 0.13, y: y - 0.13, w: 0.26, d: 0.26, r: 0.13 }), z + h, 0, view).top} fill="var(--left)" />}
    </g>
  );
}

const ART = [0.17, 0.12, 0.075, 0.04];

/** One cartridge, standing at the origin of its own place. */
function Cartridge({ name, x, y, z = 0 }: { name: string; x: number; y: number; z?: number }) {
  const outline = useOutline();
  return (
    <>
      <Block x={x} y={y} w={CART.w} d={CART.d} r={0.16} z={z} h={CART.h} bevel={0.1} paint="charcoal" />
      <OnFace face="right" at={[x + CART.w, y + CART.d, z + CART.h]} data-paint="charcoal">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M0.2 ${0.5 + i * 0.2}H${CART.d - 0.2}`} fill="none" stroke="var(--seam)" strokeWidth={0.07} strokeLinecap="round" data-shade="" />
        ))}
      </OnFace>
      <OnFace face="left" at={[x, y + CART.d, z + CART.h]} data-paint="charcoal">
        {/* which way in, moulded under the label */}
        <path d={`M${CART.w / 2 - 0.26} 2.72h0.52l-0.26 0.34Z`} fill="var(--right)" stroke="var(--rim)" strokeWidth={0.02} strokeLinejoin="round" />
        <g transform="translate(0.24 0.3)" data-paint="paper">
          <rect x={-0.04} y={-0.04} width={2.6} height={1.74} rx={0.16} fill="#000000" opacity={0.4} data-shade="" />
          <rect width={2.52} height={1.66} rx={0.13} fill="var(--left)" />
          <Words x={0.2} y={0.5} width={2.12} size={0.56} weight={740} stretch={104}>
            {name}
          </Words>
          {outline
            ? [0, 1, 2].map((i) => <path key={i} d={`M0.2 ${0.98 + i * 0.2}H2.32`} fill="none" />)
            : ART.map((thick, i) => <rect key={i} x={0.2} y={0.93 + i * 0.16} width={2.12} height={thick * 0.8} fill="var(--print)" opacity={0.86} />)}
        </g>
      </OnFace>
    </>
  );
}

/** A key standing in its well on the top of the shell. */
function Key({ x, y, w, d, paint, icon, ref, ...rest }: { x: number; y: number; w: number; d: number; paint: Paint; icon: string } & Omit<React.ComponentPropsWithRef<"g">, "x" | "y" | "d">) {
  return (
    <g {...rest}>
      <g ref={ref}>
        <Block x={x} y={y} w={w} d={d} r={0.16} z={H - 0.02} h={0.26} bevel={0.09} paint={paint} />
        <OnFace face="top" at={[x + w / 2, y + d / 2, H + 0.24]} data-paint={paint}>
          <path d={icon} fill="none" stroke="var(--print)" strokeWidth={0.075} strokeLinecap="round" strokeLinejoin="round" />
        </OnFace>
      </g>
    </g>
  );
}
const POWER = "M0 -0.24V-0.02M-0.14 -0.15A0.21 0.21 0 1 0 0.14 -0.15";
const AGAIN = "M0.2 -0.06A0.21 0.21 0 1 0 0.19 0.1M0.22 -0.24V-0.05H0.04";

export function GameConsole({
  names = NAMES,
  line = "ready",
  brand = "Acme",
  accent = "#d8402f",
  playing = true,
  outline = false,
  ...rest
}: GameConsoleProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const rows = React.useRef<(SVGGElement | null)[]>([]);
  const grounds = React.useRef<(SVGGElement | null)[]>([]);
  const hits = React.useRef<(SVGPathElement | null)[]>([]);
  const flying = React.useRef<(SVGGElement | null)[]>([]);
  const screens = React.useRef<(SVGGElement | null)[]>([]);
  const mask = React.useRef<SVGGElement>(null);
  const seated = React.useRef<SVGPathElement>(null);
  const cast = React.useRef<SVGGElement>(null);
  const flap = React.useRef<SVGPathElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const power = React.useRef<SVGGElement>(null);
  const reset = React.useRef<SVGGElement>(null);
  const cross = React.useRef<SVGGElement>(null);
  const pads = React.useRef<(SVGGElement | null)[]>([]);
  const cables = React.useRef<(SVGPathElement | null)[]>([]);
  const clock = React.useRef(0);
  const order = React.useRef<number[]>([0, 1, 2]);
  const clip = React.useId();
  const mouth = React.useId();
  const parts = useParts();

  const given = names.filter((name) => name.trim()).slice(0, 3);
  const carts = given.length ? given : [""];
  const count = carts.length;
  // the first one stands in the middle, so the row is balanced while it is away
  const spot = (i: number) => (count === 3 ? [1, 0, 2][i]! : i);
  const homeX = (i: number) => 5 - CART.w / 2 + (spot(i) - (count - 1) / 2) * PITCH;

  const holds = carts.map((_, i) => (i && count > 2 ? SHORT : LONG) + (count === 1 ? 1 : 0));
  const rests = count === 1 ? REST : 0;
  const starts = holds.map((_, i) => holds.slice(0, i).reduce((sum, hold) => sum + hold + IN + OUT, 0));
  const duration = starts.at(-1)! + IN + holds.at(-1)! + OUT + rests;
  const still = IN + 0.4;

  const sequence = () => {
    const kept = order.current.filter((i) => i < count);
    return [...kept, ...carts.map((_, i) => i).filter((i) => !kept.includes(i))];
  };
  const turnAt = (now: number) => {
    const turn = starts.filter((start) => now >= start).length - 1;
    return { turn, since: now - starts[turn]!, hold: holds[turn]! };
  };

  const jump = useTimeline({
    frame,
    duration,
    still,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const { turn, since, hold } = turnAt(now);
      const live = sequence()[turn]!;
      const out = since - IN - hold;
      const going = out >= 0;
      const { lift, over } = going ? wayOut(out) : wayIn(since);
      // it leans on the flap, then goes home
      const push = going ? 1 - during(out, 0, 0.3, ease.out) : during(since, 0.68, 0.22, ease.in);
      const knock = going || since < IN ? 0 : Math.exp(-(since - IN) * 16) * Math.sin((since - IN) * 34) * 0.07;
      const isIn = !going && since >= IN;
      const on = isIn ? during(since, IN + 0.06, 0.12, ease.out) : going ? 1 - during(out, 0, 0.08, ease.out) : 0;

      carts.forEach((_, i) => {
        const mine = i === live;
        const airborne = mine && over > 0;
        const row = rows.current[i];
        const ground = grounds.current[i];
        if (ground) ground.style.opacity = String(mine ? 1 - lift : 1);
        if (row) row.style.opacity = airborne ? "0" : "1";
        const hit = hits.current[i];
        if (hit) hit.style.pointerEvents = airborne ? "none" : "all";
        place(row, VIEW, [0, 0, mine && lift > 0 ? lift * CLEAR + parts.at(`cart${i}`) * 0.36 * (1 - lift) : parts.at(`cart${i}`) * 0.36]);
        const fly = flying.current[i];
        if (fly) fly.style.opacity = airborne ? "1" : "0";
        if (airborne) {
          const x = (homeX(i) - IN_X) * (1 - over);
          const y = (ROW_Y - IN_Y) * (1 - over);
          const z = lift * CLEAR + over * (OVER - CLEAR) - push * (OVER - TOP + DEEP) + knock + parts.at("seated") * 0.14 * push;
          place(fly, VIEW, [x, y, z]);
        }
        const screen = screens.current[i];
        if (screen) screen.style.opacity = mine ? String(on) : "0";
      });
      if (mask.current) {
        // only once it is square above the slot: on its way it passes lower down the page
        if (over >= 1) mask.current.setAttribute("clip-path", `url(#${clip})`);
        else mask.current.removeAttribute("clip-path");
      }
      if (seated.current) seated.current.style.pointerEvents = isIn ? "all" : "none";
      place(cast.current, VIEW, [(homeX(live) - IN_X) * (1 - over), (ROW_Y - IN_Y) * (1 - over), 0]);
      if (cast.current) cast.current.style.opacity = String(Math.max(0, over * 2 - 1) * (1 - push * 0.45));
      const open = Math.min(1, Math.max(0, push * (OVER - TOP + DEEP) - (OVER - TOP)) / 0.55);
      flap.current?.setAttribute("d", flapAt(open, outline ? 0 : 0.05));
      // once it hangs straight down only its edge would show, beside the cartridge
      if (flap.current) flap.current.style.opacity = outline ? (open > 0 ? "0" : "1") : String(1 - open);
      if (lamp.current) lamp.current.style.opacity = String(on);

      place(power.current, VIEW, [0, 0, -0.14 * parts.at("power")]);
      place(reset.current, VIEW, [0, 0, -0.14 * parts.at("reset")]);
      place(cross.current, VIEW, [0, 0, -0.1 * parts.at("cross")]);
      pads.current.forEach((el, i) => place(el, VIEW, [0, 0, -0.12 * parts.at(`pad${i}`)]));
      const d = cableAt(parts.at("cable"));
      cables.current.forEach((el) => el?.setAttribute("d", d));
    },
  });

  /* the one that is in comes out, and the next in line goes in */
  const eject = () => {
    const { turn, since, hold } = turnAt(clock.current);
    if (since >= IN && since < IN + hold) jump(starts[turn]! + IN + hold);
  };
  const plug = (i: number) => {
    const { turn, since } = turnAt(clock.current);
    const line = sequence();
    if (line[turn] === i) return;
    const next = (turn + 1) % count;
    const from = line.indexOf(i);
    [line[next], line[from]] = [line[from]!, line[next]!];
    order.current = line;
    if (since >= IN) eject();
  };
  const restart = () => {
    const { turn, since, hold } = turnAt(clock.current);
    if (since >= IN && since < IN + hold) jump(starts[turn]! + IN);
  };

  const shown = (name: string) => [name, line].filter((word) => word.trim()).join(" ");
  const keyY = 5;

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`${brand} game console with cartridges: ${carts.filter(Boolean).join(", ")}. The display reads ${carts.map(shown).join(", then ")}`}
    >
      <defs>
        <clipPath id={clip}>
          <path d={INSIDE} />
        </clipPath>
        <clipPath id={mouth}>
          <path d={OPENING} />
        </clipPath>
      </defs>

      <g style={TONES}>
        <Shadow x={0} y={0} w={W} d={D} r={0.9} />
        <Shadow {...PAD} r={1.1} />

        {/* the cartridges waiting their turn, behind the console */}
        {[...carts.keys()].sort((a, b) => spot(a) - spot(b)).map((i) => (
          <g key={i}>
            <g ref={(el) => void (grounds.current[i] = el)}>
              <Shadow x={homeX(i)} y={ROW_Y} w={CART.w} d={CART.d} r={0.16} />
            </g>
            <g ref={(el) => void (rows.current[i] = el)} style={{ pointerEvents: "none" }}>
              <Cartridge name={carts[i]!} x={homeX(i)} y={ROW_Y} />
            </g>
            <path
              ref={(el) => void (hits.current[i] = el)}
              d={cartBody(homeX(i), ROW_Y, 0, CART.h)}
              fill="transparent"
              {...parts.hover(`cart${i}`, FEEL.solid)}
              onClick={() => plug(i)}
              style={{ cursor: "pointer" }}
            />
          </g>
        ))}

        {/* the console: a dark foot, the shell, the deck round the slot */}
        <Block x={0.14} y={0.14} w={W - 0.28} d={D - 0.28} r={0.8} h={BASE + 0.1} bevel={0} paint="charcoal" />
        <Block x={0} y={0} w={W} d={D} r={0.9} z={BASE} h={H - BASE} bevel={0.3} paint={SHELL} />

        <OnFace face="top" at={[0, 0, H]}>
          {[0.85, 7.95].flatMap((from) =>
            [0, 1, 2, 3].map((i) => (
              <Recess key={`${from}${i}`} face="top" x={from + i * 0.32} y={DECK.y + 0.15} w={0.17} h={2} r={0.085} depth={0.06} paint={SHELL} floor="black" />
            )),
          )}
        </OnFace>

        <Block {...DECK} r={0.4} z={H} bevel={0.09} paint="grey" seat />
        <OnFace face="top" at={[SLOT.x, SLOT.y, TOP]}>
          <Recess face="top" w={SLOT.w} h={SLOT.d} r={0.1} depth={outline ? 0 : 0.4} paint="charcoal" floor="black" />
        </OnFace>
        <g clipPath={`url(#${mouth})`} data-paint="charcoal">
          <path ref={flap} fill="var(--left)" stroke="var(--rim)" strokeWidth={0.7} strokeOpacity={0.6} />
        </g>

        {/* the top in front of the slot: the maker's name, a lamp, two keys */}
        <OnFace face="top" at={[0, 0, H]} data-paint={SHELL}>
          <Words x={0.85} y={keyY + 0.45} width={3.9} size={0.86} weight={780} stretch={112}>
            {brand}
          </Words>
          <Lamp x={5.75} y={keyY + 0.45} r={0.13} ref={lamp} />
          <rect x={6.33} y={keyY - 0.07} width={1.34} height={1.04} rx={0.22} fill="var(--seam)" data-shade="" />
          <rect x={7.88} y={keyY - 0.07} width={1.34} height={1.04} rx={0.22} fill="var(--seam)" data-shade="" />
        </OnFace>
        <Key ref={power} {...parts.press("power", eject)} x={6.4} y={keyY} w={1.2} d={0.9} paint="accent" icon={POWER} />
        <Key ref={reset} {...parts.press("reset", restart)} x={7.95} y={keyY} w={1.2} d={0.9} paint="charcoal" icon={AGAIN} />

        {/* the front: a display, then two ports */}
        <OnFace face="left" at={[0, D, 0]} data-paint={SHELL}>
          <Recess face="left" x={SCREEN.x} y={-SCREEN.z} w={SCREEN.w} h={SCREEN.h} r={0.14} depth={0.07} paint={SHELL} floor="glass">
            {carts.map((name, i) => (
              <g key={i} ref={(el) => void (screens.current[i] = el)}>
                <Words x={0.28} y={SCREEN.h / 2 + 0.03} width={SCREEN.w - 0.62} size={0.58} weight={600} stretch={104} finish="glow">
                  {shown(name)}
                </Words>
              </g>
            ))}
            <Glare w={SCREEN.w} h={SCREEN.h} from={0.66} />
          </Recess>
          {PORTS.map((x) => (
            <Recess key={x} face="left" x={x} y={-PORT.z} w={PORT.w} h={PORT.h} r={0.2} depth={0.08} paint="charcoal" floor="black">
              {outline
                ? null
                : [0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <circle key={i} cx={(i < 4 ? 0.145 : 0.245) + (i % 4) * 0.2} cy={i < 4 ? 0.39 : 0.62} r={0.05} data-paint="brass" fill="var(--left)" />
                  ))}
            </Recess>
          ))}
        </OnFace>

        <OnFace face="right" at={[W, D, 0]}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Recess key={i} face="right" x={2.4 + i * 0.4} y={-1.78} w={0.18} h={0.9} r={0.09} depth={0.06} paint={SHELL} floor="black" />
          ))}
        </OnFace>

        {/* the cartridge in play, above everything on the console */}
        <g ref={cast} data-shade="">
          <Cast x={IN_X} y={IN_Y + 0.12} w={CART.w} d={CART.d} z={TOP} />
        </g>
        <g ref={mask} style={{ pointerEvents: "none" }}>
          {carts.map((name, i) => (
            <g key={i} ref={(el) => void (flying.current[i] = el)}>
              <Cartridge name={name} x={IN_X} y={IN_Y} />
            </g>
          ))}
        </g>
        <path
          ref={seated}
          d={cartBody(IN_X, IN_Y, TOP, CART.h - DEEP)}
          fill="transparent"
          {...parts.hover("seated", FEEL.solid)}
          onClick={eject}
          style={{ cursor: "pointer" }}
        />

        {/* the plug and its cable */}
        <Block x={PORTS[0]! + 0.1} y={D - 0.05} w={PORT.w - 0.2} d={0.55} r={0.1} z={PORT.z - PORT.h + 0.1} h={PORT.h - 0.2} bevel={0.06} paint="charcoal" />
        <OnFace face="left" at={[PORTS[0]! + PORT.w / 2, D + 0.5, PORT.z - PORT.h / 2]} data-paint="charcoal">
          <circle r={0.2} fill="var(--right)" stroke="var(--rim)" strokeWidth={0.02} />
        </OnFace>
        <g {...parts.hover("cable", BEND)}>
          {outline ? (
            <Tube ref={(el) => void (cables.current[0] = el)} core={(el) => void (cables.current[1] = el)} width={6} />
          ) : (
            <g data-paint="charcoal" fill="none" strokeLinecap="round">
              <path ref={(el) => void (cables.current[0] = el)} stroke="var(--seam)" strokeWidth={5.6} />
              <path ref={(el) => void (cables.current[1] = el)} stroke="var(--left)" strokeWidth={4.2} />
              <path ref={(el) => void (cables.current[2] = el)} stroke="var(--rim)" strokeWidth={1.1} transform="translate(-0.8 -0.9)" />
            </g>
          )}
          <path d={cableAt(0.4)} fill="none" stroke="transparent" strokeWidth={26} />
        </g>

        {/* the controller */}
        <Block {...PAD} r={1.1} bevel={0.2} paint={SHELL} />
        {outline ? null : <Seam x={PAD.x + 0.05} y={PAD.y + 0.05} w={PAD.w - 0.1} d={PAD.d - 0.1} r={1.05} z={0.21} paint={SHELL} />}
        <OnFace face="top" at={[PAD.x, PAD.y, PAD.h]} data-paint={SHELL}>
          <circle cx={1.25} cy={1.2} r={0.84} fill="var(--left)" stroke="var(--right)" strokeWidth={0.03} />
          <rect x={3.17} y={0.7} width={1.78} height={1} rx={0.5} data-paint="grey" fill="var(--left)" stroke="var(--right)" strokeWidth={0.03} />
          {[2.42, 2.77].map((x) => (
            <rect key={x} x={x} y={0.98} width={0.2} height={0.5} rx={0.1} data-paint="charcoal" fill="var(--top)" />
          ))}
        </OnFace>
        <g {...parts.press("cross")}>
          <g ref={cross}>
            <Cross x={PAD.x + 1.25} y={PAD.y + 1.2} z={PAD.h} h={0.16} arm={0.62} half={0.21} />
          </g>
        </g>
        {[0, 1].map((i) => (
          <g key={i} {...parts.press(`pad${i}`)}>
            <g ref={(el) => void (pads.current[i] = el)}>
              <Cylinder x={PAD.x + 3.66 + i * 0.8} y={PAD.y + 1.2} radius={0.33} z={PAD.h} h={0.17} bevel={0.06} paint="charcoal" />
            </g>
          </g>
        ))}
      </g>
    </Figure>
  );
}
