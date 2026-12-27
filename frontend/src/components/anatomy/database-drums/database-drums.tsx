"use client";

import * as React from "react";
import {
  Block,
  Cylinder,
  during,
  ease,
  fade,
  FEEL,
  Figure,
  type FigureBaseProps,
  Lamp,
  mix,
  OnFace,
  Recess,
  Glare,
  Seam,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type DatabaseDrumsProps = FigureBaseProps & {
  /** what each drum holds, from the top one down */
  drums?: string[];
  /** on the screen. If there is a number in it, it counts up to it */
  count?: string;
  /** beside the lamp that lights when everything is in */
  status?: string;
  /** cut into the lid */
  brand?: string;
};

const DRUMS = ["Customers", "Orders", "Products"];

/* three satin aluminium disk drums, 200 mm across and 49 mm tall, that lock one on
   another, on a 235 mm square base. One unit is 24.5 mm */
const R = 4.1;
const H = 2;
const BASE = { s: 9.6, r: 1.5, h: 1.55 };
const SEAT = BASE.h + 0.1;
const TOP = SEAT + H * 3;
const SLOT = { low: 0.18, high: 0.52, r: R - 0.06 };
const GROOVE = 1.72;
const PLATE = { low: 0.66, high: 1.58, half: 0.8, r: 0.15 };
const WELL = { r: 3.4, deep: 0.5 };
const DISC = { r: 3.15, thick: 0.1, down: -0.16, over: 0.5, from: 7.2 };
const LAMPS = 30;
/** how far the middle drum and the lid come up */
const LIFT = { middle: 0.4, lid: 2.75 };

/*
  The drums stand on the world's own axis, so they are drawn in what the reader
  sees: `a` to the right, `b` toward them, `z` up. A heading is 0 toward the
  reader and positive to the right.
*/
const world = (a: number, b: number, z: number): Point3 => [(a + b) * Math.SQRT1_2, (b - a) * Math.SQRT1_2, z];
const VIEW = viewOf([world(-9.9, 0, 3), world(9.9, 0, 3), world(0, 6.2, -0.2), world(0, -R, TOP + LIFT.lid)], 20);
const at = (a: number, b: number, z: number): Flat => iso(world(a, b, z), VIEW);
const [AX, AY] = at(0, 0, 0);
const ACROSS = at(1, 0, 0)[0] - AX;
const TOWARD = at(0, 1, 0)[1] - AY;
const UP = AY - at(0, 0, 1)[1];
const f = (value: number) => value.toFixed(2);

/** the plane that touches a drum at a heading: x runs right, y runs down */
const tangent = (heading: number, radius: number, z: number) => {
  const [s, c] = [Math.sin(heading), Math.cos(heading)];
  const [x, y] = at(radius * s, radius * c, z);
  return `matrix(${(ACROSS * c).toFixed(3)} ${(-TOWARD * s).toFixed(3)} 0 ${UP.toFixed(3)} ${f(x)} ${f(y)})`;
};
/** a level plane: x runs right, y runs toward the reader */
const level = (z: number) => `matrix(${f(ACROSS)} 0 0 ${f(TOWARD)} ${f(AX)} ${f(AY - z * UP)})`;
const rise = (z: number, a = 0) => `translate(${f(a * ACROSS)} ${f(-z * UP)})`;
const ellipse = (r: number, z: number) => ({ cx: AX, cy: AY - z * UP, rx: r * ACROSS, ry: r * TOWARD });

/** the reader's half of a ring, left to right */
const arc = (r: number, z: number) =>
  `M${f(AX - r * ACROSS)} ${f(AY - z * UP)}a${f(r * ACROSS)} ${f(r * TOWARD)} 0 0 0 ${f(2 * r * ACROSS)} 0`;
/** the light on an edge: it dies out before the drum turns away */
const lip = (r: number, z: number) =>
  pathOf(Array.from({ length: 33 }, (_, i) => mix(-1.36, 1.36, i / 32)).map((h) => at(r * Math.sin(h), r * Math.cos(h), z)));
/** a straight wall, and everything above it up to its far edge */
const wall = (r: number, low: number, high: number) => {
  const [x, y] = [f(r * ACROSS), f(r * TOWARD)];
  return `${arc(r, low)}V${f(AY - high * UP)}a${x} ${y} 0 0 0 ${f(-2 * r * ACROSS)} 0Z`;
};

/** only the part of a wall the reader sees */
const band = (r: number, low: number, high: number) =>
  `${arc(r, low)}V${f(AY - high * UP)}a${f(r * ACROSS)} ${f(r * TOWARD)} 0 0 1 ${f(-2 * r * ACROSS)} 0Z`;

/** a drum turned to a heading: its plate, cut where it goes out of sight */
const plateAt = (turn: number, z: number) => {
  const edge = Math.PI / 2;
  const corner = PLATE.r / R;
  const point = (heading: number, height: number): Flat => {
    const h = Math.min(edge, Math.max(-edge, heading + turn));
    return at(R * Math.sin(h), R * Math.cos(h), z + height);
  };
  const round = [0, 0.25, 0.5, 0.75, 1].map((t) => (t * Math.PI) / 2);
  const [a, b] = [-PLATE.half + corner, PLATE.half - corner];
  const run = Array.from({ length: 17 }, (_, i) => mix(a, b, i / 16));
  return pathOf(
    [
      ...round.map((t) => point(a - corner * Math.cos(t), PLATE.high - PLATE.r + PLATE.r * Math.sin(t))),
      ...run.map((h) => point(h, PLATE.high)),
      ...round.map((t) => point(b + corner * Math.sin(t), PLATE.high - PLATE.r + PLATE.r * Math.cos(t))),
      ...round.map((t) => point(b + corner * Math.cos(t), PLATE.low + PLATE.r - PLATE.r * Math.sin(t))),
      ...run.reverse().map((h) => point(h, PLATE.low)),
      ...round.map((t) => point(a - corner * Math.sin(t), PLATE.low + PLATE.r - PLATE.r * Math.cos(t))),
    ],
    true,
  );
};

/* ————— what goes round with a drum ————— */

type Skin = {
  turn: number;
  letters: { heading: number; el: SVGGElement }[];
  lamps: (SVGGElement | null)[];
  plates: (SVGPathElement | null)[];
};
const newSkin = (): Skin => ({ turn: NaN, letters: [], lamps: [], plates: [] });
const lampAt = (i: number) => ((i + 0.5) / LAMPS) * Math.PI * 2 - Math.PI;
const wrapped = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

const show = (el: SVGGElement, heading: number, radius: number, z: number) => {
  const seen = Math.cos(heading) > 0.06;
  el.style.display = seen ? "" : "none";
  if (seen) el.setAttribute("transform", tangent(heading, radius, z));
};
const turnTo = (skin: Skin, turn: number, z: number) => {
  if (Math.abs(skin.turn - turn) < 1e-5) return;
  skin.turn = turn;
  skin.letters.forEach(({ heading, el }) => show(el, heading + turn, R, z + (PLATE.low + PLATE.high) / 2 + 0.03));
  skin.lamps.forEach((el, i) => el && show(el, wrapped(lampAt(i) + turn), SLOT.r, z + (SLOT.low + SLOT.high) / 2));
  const d = plateAt(turn, z);
  skin.plates.forEach((el) => el?.setAttribute("d", d));
};

/**
 * The name on a drum. Every letter lies in the plane that touches the drum where
 * it is. The line is measured whole, kerning included, and set smaller if long.
 */
function Name({ children, skin, z }: { children: string; skin: Skin; z: number }) {
  const probe = React.useRef<SVGTextElement>(null);
  const group = React.useRef<SVGGElement>(null);
  React.useLayoutEffect(() => {
    const set = () => {
      const el = probe.current;
      if (!el || !group.current) return;
      const length = el.textContent ? el.getComputedTextLength() / 100 : 0;
      const room = PLATE.half * 2 * R - 0.9;
      const size = length > 0 ? Math.min(0.68, room / length) : 0.68;
      skin.letters = [...(group.current.children as unknown as SVGGElement[])].map((glyph) => {
        const i = Number(glyph.dataset.at);
        const middle = (el.getStartPositionOfChar(i).x + el.getEndPositionOfChar(i).x) / 200 - length / 2;
        glyph.style.fontSize = `${size}px`;
        return { heading: (middle * size) / R, el: glyph };
      });
      const turn = Number.isNaN(skin.turn) ? 0 : skin.turn;
      skin.turn = NaN;
      turnTo(skin, turn, z);
    };
    set();
    let live = true;
    document.fonts?.ready.then(() => live && set());
    return () => {
      live = false;
    };
  }, [children, skin, z]);

  const type = { fontWeight: 680, fontStretch: "106%" };
  let index = 0;
  const glyphs = [...children].flatMap((char) => {
    const i = index;
    index += char.length;
    return char.trim() ? [{ char, i }] : [];
  });
  return (
    <g data-paint="white">
      <text ref={probe} style={{ ...type, fontSize: 100, opacity: 0 }} xmlSpace="preserve">
        {children}
      </text>
      <g ref={group}>
        {glyphs.map(({ char, i }) => (
          <g key={i} data-at={i}>
            <text textAnchor="middle" dy="0.35em" style={{ ...type, fontSize: "inherit" }}>
              {char}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}

/** Everything of one drum but its top. `id` is where the figure keeps its gradients. */
function Drum({ id, z, name, skin }: { id: string; z: number; name: string; skin: Skin }) {
  const outline = useOutline();
  const metal = `url(#${id}metal)`;
  return (
    <g data-paint="steel">
      {outline ? (
        <>
          <path d={wall(R, z, z + H)} fill={metal} />
          <path d={arc(R, z + 0.42)} fill="none" />
        </>
      ) : (
        <>
          <path d={wall(R - 0.05, z, z + 1)} fill={`url(#${id}foot)`} />
          <path d={wall(R, z + 0.05, z + 1)} fill={metal} />
          {/* the lamp channel: a cut with dark glass in it, and light on its lower lip */}
          <path d={band(R, z + SLOT.low, z + SLOT.high)} fill={`url(#${id}channel)`} />
          <path d={lip(R, z + SLOT.low)} fill="none" stroke="#ffffff" strokeWidth={0.9} opacity={0.75} />
          <path d={wall(R, z + SLOT.high, z + H - 0.12)} fill={metal} />
          <path d={lip(R, z + GROOVE)} fill="none" stroke="#5d626a" strokeWidth={1.2} />
          <path d={lip(R, z + GROOVE - 0.045)} fill="none" stroke="#ffffff" strokeWidth={0.8} opacity={0.7} />
          {/* the top edge, broken by hand */}
          <path d={wall(R - 0.03, z + H - 0.12, z + H - 0.05)} fill={`url(#${id}edge)`} />
          <path d={wall(R - 0.09, z + H - 0.05, z + H)} fill={`url(#${id}edge)`} />
        </>
      )}
      {Array.from({ length: LAMPS }, (_, i) => (
        <g key={i} ref={(el) => void (skin.lamps[i] = el)}>
          {outline ? (
            <path d="M-0.13 0.14H0.13" fill="none" />
          ) : (
            <>
              <rect x={-0.16} y={-0.065} width={0.32} height={0.13} rx={0.065} fill="#3a3d42" />
              <rect x={-0.16} y={-0.065} width={0.32} height={0.13} rx={0.065} fill="var(--accent)" />
            </>
          )}
        </g>
      ))}
      {name.trim() ? (
        <>
          <path ref={(el) => void (skin.plates[0] = el)} data-shade="" fill="none" stroke="#4c5057" strokeWidth={1.6} opacity={0.55} transform="translate(0.4 0.7)" />
          <path ref={(el) => void (skin.plates[1] = el)} fill={`url(#${id}plate)`} />
        </>
      ) : null}
      <Name skin={skin} z={z}>
        {name}
      </Name>
    </g>
  );
}

/* ————— the loop ————— */

const OPEN = 0.4;
const SLIDE = OPEN + 0.7;
const LOWER = SLIDE + 1.1;
const WRITE = LOWER + 0.3;
const CLOSE = WRITE + 0.95;
const LAND = CLOSE + 0.55;
const LOCK = LAND + 0.06;
const RUN = LOCK + 0.34;
const LAP = 0.42;
const SAVED = RUN + LAP * 3;
const STILL = SAVED + 0.4;
const DURATION = STILL + 3.2;

const fall = (t: number) => t * t;
/** a heavy part finding its seat: two small knocks */
const knock = (since: number) => (since <= 0 ? 0 : 0.11 * Math.abs(Math.sin(since * 17)) * Math.exp(-since * 11));
const CELLS = 6;

/** the first number in a line, and the same line with another number in it */
const counting = (line: string) => {
  const found = /\d[\d,]*(?:\.\d+)?/.exec(line);
  if (!found) return () => line;
  const digits = found[0];
  const places = digits.split(".")[1]?.length ?? 0;
  const to = Number(digits.replaceAll(",", ""));
  return (share: number) => {
    if (share >= 1) return line;
    const value = (Math.floor(to * share * 10 ** places) / 10 ** places).toLocaleString("en-US", {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
      useGrouping: digits.includes(","),
    });
    return line.slice(0, found.index) + value + line.slice(found.index + digits.length);
  };
};

export function DatabaseDrums({
  drums = DRUMS,
  count = "1.2M rows",
  status = "Backed up",
  brand = "Acme",
  accent = "#22b573",
  playing = true,
  outline = false,
  ...rest
}: DatabaseDrumsProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const groups = React.useRef<(SVGGElement | null)[]>([]);
  const hits = React.useRef<(SVGGElement | null)[]>([]);
  const disc = React.useRef<SVGGElement>(null);
  const spin = React.useRef<SVGGElement>(null);
  const shade = React.useRef<SVGEllipseElement>(null);
  const discShade = React.useRef<SVGEllipseElement>(null);
  const middleShade = React.useRef<SVGGElement>(null);
  const lidText = React.useRef<SVGGElement>(null);
  const readout = React.useRef<SVGGElement>(null);
  const cells = React.useRef<(SVGElement | null)[]>([]);
  const lamp = React.useRef<SVGGElement>(null);
  const button = React.useRef<SVGGElement>(null);
  const clock = React.useRef(STILL);
  const [skins] = React.useState(() => [newSkin(), newSkin(), newSkin()]);
  const id = React.useId();
  const parts = useParts();
  const line = React.useMemo(() => counting(count), [count]);

  // from the bottom up, the order they are drawn in
  const names = [2, 1, 0].map((i) => drums[i] ?? "");
  const floors = [0, 1, 2].map((i) => SEAT + i * H);

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const middle = LIFT.middle * (during(now, OPEN + 0.16, 0.6) - during(now, CLOSE + 0.1, 0.2, fall));
      const lid = LIFT.lid * (during(now, OPEN, 0.85) - during(now, CLOSE, LAND - CLOSE, fall)) + knock(now - LAND);
      const ups = [0, middle, lid];
      // the lid turns out of its lock before it lifts, and back into it once it is down
      const unlock = during(now, OPEN - 0.25, 0.5) - during(now, LOCK, 0.36, ease.out);
      const turns = [0, 0, -0.34 * unlock];
      skins.forEach((skin, i) => {
        const hover = parts.at(`drum${i}`);
        const extra = i === 2 ? Math.max(0, parts.at("lid")) * 0.42 : 0;
        const turn = turns[i]! + hover * (i === 1 ? -0.2 : 0.2);
        groups.current[i]?.setAttribute("transform", rise(ups[i]! + extra));
        hits.current[i]?.setAttribute("transform", rise(ups[i]!));
        turnTo(skin, turn, floors[i]!);
        if (i === 2) lidText.current?.setAttribute("transform", `rotate(${f((-turn * 180) / Math.PI)})`);

        /* the lamps go out when it opens, and run round again, bottom drum first */
        const out = during(now, OPEN - 0.2, 0.3, ease.linear);
        const head = now >= RUN ? ((now - RUN) / LAP - i) * 3.6 - 1.75 : -9;
        skin.lamps.forEach((el, k) => {
          const lit = el?.lastElementChild as SVGElement | null | undefined;
          if (!lit) return;
          const behind = head - wrapped(lampAt(k) + turn);
          const on = now >= RUN ? Math.min(1, Math.max(0, behind * 6)) : 1 - out;
          fade(lit, on);
        });
      });

      /* the new disc: in from the side, down on the spindle, up to speed */
      if (disc.current) {
        const along = during(now, SLIDE, LOWER - SLIDE, (t) => 1 - (1 - t) ** 2.4 * (1 + 1.4 * t));
        const down = during(now, LOWER, 0.36, (t) => t * t * (3 - 2 * t));
        disc.current.setAttribute("transform", rise(middle + mix(DISC.over, DISC.down, down), DISC.from * (1 - along)));
        const held = now >= SLIDE && now < LAND + 0.05;
        disc.current.style.display = held ? "" : "none";
        fade(disc.current, during(now, SLIDE, 0.14, ease.linear), outline);
        if (along >= 1) disc.current.parentElement?.setAttribute("clip-path", `url(#${id}well)`);
        else disc.current.parentElement?.removeAttribute("clip-path");
      }
      const s = Math.max(0, now - WRITE);
      const up = Math.min(s, 0.7);
      spin.current?.setAttribute("transform", `rotate(${f(900 * (up * up * 0.7 + (s - up)) + 25)})`);
      middleShade.current?.setAttribute("transform", rise(middle));
      const dim = String(mix(0.62, 0.1, Math.min(1, (lid - middle) / 2.2)));
      if (shade.current) shade.current.style.opacity = dim;
      if (discShade.current) discShade.current.style.opacity = dim;

      /* the screen clears, then counts what is being written */
      const share = now < WRITE ? 1 : during(now, WRITE + 0.1, SAVED - WRITE - 0.1, (t) => 1 - (1 - t) ** 2.2);
      const wiped = during(now, WRITE - 0.2, 0.14, ease.linear) - during(now, WRITE + 0.02, 0.14, ease.linear);
      const text = readout.current?.querySelector("text");
      if (text) {
        const words = line(share);
        if (text.textContent !== words) text.textContent = words;
      }
      fade(readout.current, 1 - wiped);
      cells.current.forEach((el, i) => {
        if (el) fade(el, share >= 1 ? 1 - wiped : Math.min(1, Math.max(0, share * CELLS - i)));
      });
      if (lamp.current) lamp.current.style.opacity = String(1 - during(now, OPEN - 0.1, 0.2, ease.linear) + during(now, SAVED - 0.05, 0.16, ease.out));
      button.current?.setAttribute("transform", `translate(${f(-0.13 * parts.at("open"))} ${f(-0.106 * parts.at("open"))})`);
    },
  });

  // while it is open there is nothing to open
  const again = () => {
    if (clock.current > LAND + 0.1 || clock.current < OPEN - 0.25) jump(OPEN - 0.25);
  };

  const face = BASE.s;
  const half = face / 2;
  const screen = { x: 1.55, w: 6.5, h: 0.96 };
  const words = [...drums.slice(0, 3), count, status, brand].filter((word) => word?.trim()).join(", ");
  const drum = (i: number) => (
    <g ref={(el) => void (groups.current[i] = el)}>
      <Drum id={id} z={floors[i]!} name={names[i]!} skin={skins[i]!} />
      {i < 2 ? <Land id={id} z={floors[i]! + H} well={i === 1} /> : null}
      {i === 2 ? (
        <>
          {outline ? <ellipse {...ellipse(3.5, TOP)} fill="var(--top)" /> : <Lid id={id} />}
          <g transform={level(TOP)} data-paint="steel">
            <g ref={lidText}>
              <Words x={-2.6} y={0.1} width={5.2} size={1.45} weight={700} stretch={88} align="middle" finish={outline ? "print" : "engrave"} exact>
                {brand}
              </Words>
            </g>
          </g>
        </>
      ) : null}
    </g>
  );

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`Three stacked database drums: ${words}`}>
      <defs>
        <Across id={`${id}metal`} stops={METAL} />
        <Across id={`${id}foot`} stops={METAL.map(([h, c]) => [h, `color-mix(in oklab, ${c} 55%, #3f434a)`])} />
        <Across id={`${id}edge`} stops={METAL.map(([h, c]) => [h, `color-mix(in oklab, ${c} 45%, #ffffff)`])} />
        <Across id={`${id}channel`} stops={[[-90, "#101114"], [-46, "#33363c"], [-10, "#17181b"], [90, "#08090a"]]} />
        <Across id={`${id}plate`} stops={[[-90, "#d9d7d1"], [-44, "#ffffff"], [0, "#f6f5f1"], [40, "#dedcd5"], [90, "#aaa79f"]]} />
        <linearGradient id={`${id}face`} x1="0" y1="0.2" x2="1" y2="0.8">
          <stop offset="0" stopColor="#f6f7f8" />
          <stop offset="0.3" stopColor="#dfe2e5" />
          <stop offset="0.52" stopColor="#eff0f2" />
          <stop offset="0.8" stopColor="#cfd3d8" />
          <stop offset="1" stopColor="#dde0e4" />
        </linearGradient>
        <linearGradient id={`${id}dish`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#c9cdd2" />
          <stop offset="0.5" stopColor="#dfe2e5" />
          <stop offset="1" stopColor="#f3f4f6" />
        </linearGradient>
        <radialGradient id={`${id}cast`}>
          <stop offset="0.78" stopColor="#000000" stopOpacity={0.6} />
          <stop offset="1" stopColor="#000000" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}well`}>
          <path d={`${arc(WELL.r, floors[1]! + H + LIFT.middle)}V-400H${f(AX - WELL.r * ACROSS)}Z`} />
        </clipPath>
      </defs>

      <Shadow x={-half} y={-half} w={face} d={face} r={BASE.r} />
      {[[-1, 1], [1, -1], [1, 1]].map(([x, y]) => (
        <Cylinder key={`${x}${y}`} x={x! * (half - 1.1)} y={y! * (half - 1.1)} radius={0.6} z={-0.2} h={0.4} bevel={0.04} paint="rubber" />
      ))}
      <Block x={-half} y={-half} w={face} d={face} r={BASE.r} h={BASE.h} bevel={0.16} paint="charcoal" />
      {outline ? null : <Seam x={-half} y={-half} w={face} d={face} r={BASE.r} z={0.2} paint="charcoal" />}

      <OnFace face="left" at={[-half, half, BASE.h]} data-paint="charcoal">
        <Recess face="left" x={screen.x} y={0.29} w={screen.w} h={screen.h} r={0.16} depth={0.05} paint="charcoal" floor="glass">
          <g ref={readout}>
            <Words x={0.36} y={screen.h / 2 + 0.04} width={4.1} size={0.62} weight={600} stretch={104} finish="glow" exact>
              {count}
            </Words>
          </g>
          {Array.from({ length: CELLS }, (_, i) => (
            <React.Fragment key={i}>
              {outline ? <path ref={(el) => void (cells.current[i] = el)} d={`M${4.88 + i * 0.22} 0.34v0.36`} fill="none" /> : null}
              <rect data-shade="" x={4.82 + i * 0.22} y={0.34} width={0.12} height={0.36} rx={0.03} fill="#2b2e34" />
              {outline ? null : (
                <rect ref={(el) => void (cells.current[i] = el)} x={4.82 + i * 0.22} y={0.34} width={0.12} height={0.36} rx={0.03} fill="#eef0f2" />
              )}
            </React.Fragment>
          ))}
          <Glare w={screen.w} h={screen.h} from={0.8} />
        </Recess>
      </OnFace>

      <OnFace face="right" at={[half, half, BASE.h]} data-paint="charcoal">
        <Lamp x={1.72} y={0.77} r={0.13} ref={lamp} />
        <Words x={2.12} y={0.78} width={4.4} size={0.62} weight={600} stretch={104} exact>
          {status}
        </Words>
        <circle cx={7.75} cy={0.77} r={0.47} fill="#0c0d0e" data-shade="" />
      </OnFace>
      <g {...parts.press("open", again)}>
        <g ref={button}>
          <OnFace face="right" at={[half + 0.1, half, BASE.h]} data-paint="steel">
            <circle cx={7.75} cy={0.77} r={0.4} fill="var(--right)" transform="translate(0.1 0.08)" data-shade="" />
            <circle cx={7.75} cy={0.77} r={outline ? 0.44 : 0.4} fill="var(--left)" stroke="var(--rim)" strokeWidth={0.03} />
            {outline ? <path d="M7.6 0.84L7.75 0.64L7.9 0.84Z" fill="none" /> : null}
            <path d="M7.56 0.79L7.75 0.57L7.94 0.79ZM7.56 0.93H7.94" fill="var(--print)" stroke="var(--print)" strokeWidth={0.05} strokeLinejoin="round" data-shade="" />
          </OnFace>
        </g>
        <OnFace face="right" at={[half, half, BASE.h]}>
          <circle cx={7.75} cy={0.77} r={0.62} fill="transparent" />
        </OnFace>
      </g>

      {/* the seat the drums stand on */}
      <ellipse {...ellipse(5, BASE.h)} fill={`url(#${id}cast)`} data-shade="" transform="translate(4 3)" />
      <g data-shade="">
        <path d={wall(R + 0.12, BASE.h, SEAT)} fill="#17181a" />
        <path d={lip(R + 0.12, SEAT)} fill="none" stroke="#6d7077" strokeWidth={0.8} />
      </g>

      {drum(0)}
      {drum(1)}
      {/* the lid keeps the light off the drum, and off the disc on its way in */}
      <g ref={middleShade} data-shade="" style={{ pointerEvents: "none" }}>
        <ellipse ref={shade} {...ellipse(R - 0.12, floors[2]!)} fill="#000000" />
      </g>
      <g>
        <g ref={disc}>
          <Platter id={id} z={floors[2]!} spin={spin} />
          <ellipse ref={discShade} {...ellipse(DISC.r, floors[2]! + DISC.thick)} fill="#000000" data-shade="" />
        </g>
      </g>
      {drum(2)}

      {/* what the pointer touches stays where the drum was */}
      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => void (hits.current[i] = el)} onClick={again} style={{ cursor: "pointer" }}>
          <path d={wall(R, floors[i]!, floors[i]! + H)} fill="transparent" {...parts.hover(`drum${i}`, [120, 13])} />
          {i === 2 ? <ellipse {...ellipse(R, TOP)} fill="transparent" {...parts.hover("lid", FEEL.heavy)} /> : null}
        </g>
      ))}
    </Figure>
  );
}

/** satin aluminium as it turns away: a broad window on the left, a thin strip on the right */
const METAL: [heading: number, color: string][] = [
  [-90, "#868b93"],
  [-74, "#b4b8be"],
  [-56, "#eceef0"],
  [-42, "#f9fafb"],
  [-24, "#d9dce0"],
  [6, "#c3c7cc"],
  [34, "#a4a9b0"],
  [54, "#8b9098"],
  [68, "#a9aeb5"],
  [78, "#9a9fa7"],
  [90, "#6d727a"],
];

function Across({ id, stops }: { id: string; stops: [heading: number, color: string][] }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={AX - R * ACROSS} x2={AX + R * ACROSS} y1={0} y2={0}>
      {stops.map(([heading, color]) => (
        <stop key={heading} offset={((Math.sin((heading * Math.PI) / 180) + 1) / 2).toFixed(3)} style={{ stopColor: color }} />
      ))}
    </linearGradient>
  );
}

/** the lid: a flat turned rim, and a shallow dish inside it */
function Lid({ id }: { id: string }) {
  return (
    <>
      <ellipse {...ellipse(R - 0.12, TOP)} fill={`url(#${id}face)`} />
      <ellipse {...ellipse(3.5, TOP)} fill="#8e939b" />
      <ellipse {...ellipse(3.46, TOP - 0.05)} fill={`url(#${id}dish)`} />
      <path d={lip(3.5, TOP)} fill="none" stroke="#ffffff" strokeWidth={1.1} />
    </>
  );
}

/** the top of a drum that carries another: the land it stands on, and the well for a disc */
function Land({ id, z, well }: { id: string; z: number; well: boolean }) {
  const outline = useOutline();
  const clip = React.useId();
  const floor = z - WELL.deep;
  return (
    <>
      <ellipse {...ellipse(outline ? R : R - 0.12, z)} fill={`url(#${id}face)`} />
      {well ? (
        <>
          <clipPath id={clip}>
            <ellipse {...ellipse(WELL.r, z)} />
          </clipPath>
          <ellipse {...ellipse(WELL.r, z)} fill="#6f747c" />
          <g clipPath={`url(#${clip})`}>
            <ellipse {...ellipse(WELL.r, floor)} fill="#1b1c1f" data-shade="" />
            <ellipse {...ellipse(DISC.r, floor + 0.12)} fill="#a9aeb5" data-shade="" />
            <ellipse {...ellipse(DISC.r - 0.08, floor + 0.12)} fill={`url(#${id}face)`} data-shade="" />
            <path d={wall(0.42, floor + 0.12, floor + 0.3)} fill={`url(#${id}metal)`} />
            <ellipse {...ellipse(0.42, floor + 0.3)} fill="#eef0f2" data-shade="" />
          </g>
          <path d={lip(WELL.r, z)} fill="none" stroke="#ffffff" strokeWidth={1} data-shade="" />
        </>
      ) : (
        <ellipse {...ellipse(WELL.r, z)} fill="#2a2c30" />
      )}
    </>
  );
}

/** one disc: polished, with the hub it is held by. Only the hub's holes show it turn */
function Platter({ id, z, spin }: { id: string; z: number; spin: React.Ref<SVGGElement> }) {
  const outline = useOutline();
  return (
    <g>
      <path d={wall(DISC.r, z, z + DISC.thick)} fill="#6f747c" />
      <ellipse {...ellipse(DISC.r, z + DISC.thick)} fill={`url(#${id}face)`} data-shade="" />
      <path d={lip(DISC.r, z + DISC.thick)} fill="none" stroke="#ffffff" strokeWidth={1} data-shade="" />
      <g transform={level(z + DISC.thick)}>
        {outline ? null : [2.72, 2.3, 1.88].map((r) => <circle key={r} r={r} fill="none" stroke="#9298a1" strokeWidth={0.03} opacity={0.6} />)}
        <g data-paint="accent">
          <circle r={1.3} fill="var(--left)" />
          <circle r={1.3} fill="none" stroke="var(--right)" strokeWidth={0.05} data-shade="" />
          <g ref={spin}>
            {[0, 120, 240].map((turn) => (
              <circle key={turn} r={0.2} cx={0.88} transform={`rotate(${turn})`} fill="var(--seam)" />
            ))}
          </g>
        </g>
        <circle r={0.42} fill="#eef0f2" stroke="#6f747c" strokeWidth={0.05} />
      </g>
    </g>
  );
}
