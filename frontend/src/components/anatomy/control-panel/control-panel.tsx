"use client";

import * as React from "react";
import {
  Cylinder,
  during,
  ease,
  type Feel,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  type Parts,
  Recess,
  Screw,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { insetPlan, iso, pathOf, ringOf, sideSeam, type Flat, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type ControlPanelProps = FigureBaseProps & {
  /** pressed into the front of the case */
  brand?: string;
  /** up to four, one to a switch */
  switches?: string[];
  /** the small line at the top of the readout */
  title?: string;
  /** what the readout says while any switch is off */
  before?: string;
  /** what it says once they are all on */
  after?: string;
  /** on the big button */
  master?: string;
};

const SWITCHES = ["Search", "Alerts", "Backups", "Sharing"];

/*
  A sloped steel desk console, 270 x 175 x 100 mm, with full-size bat-handle
  toggles held in by magnets, so the master can let go of all of them at once.
  One unit is 20 mm.
*/
const W = 13.6;
const R = 0.55;
const LIP = 0.2;
const TILT = (26 * Math.PI) / 180;
const LENGTH = 8.1;
const CREST = 1.45;
const LOW = 1.5;
const D = CREST + LENGTH * Math.cos(TILT);
const H = LOW + LENGTH * Math.sin(TILT);
const SPLIT = 0.42;

const EDGE = 1.3;
const GLASS = { x: EDGE, y: 0.78, w: 7.4, h: 1.8 };
const MASTER = { x: 11.12, y: 1.94, collar: 1.2, cap: 0.95, guard: 0.36, top: 0.68, travel: 0.3 };
const ROW = 5.05;
const LAMP = 6.13;
const PLATE = { y: 6.56, w: 2.54, h: 0.8, gap: 0.28, thick: 0.07 };

const BAT = { foot: 0.42, length: 1.58, neck: 0.17, tip: 0.33, throw: (23 * Math.PI) / 180 };

const VIEW = viewOf(
  [
    [0, 0, H],
    [W, 0, H],
    [W, 0, 0],
    [0, D, LOW],
    [0, D, -0.4],
    [W, D, -0.4],
  ],
  28,
);

/* ————— the slope: x runs along +x, y down it, and `up` straight out of it ————— */

const onSlope = (x: number, y: number, up = 0): Point3 => [
  x,
  CREST + y * Math.cos(TILT) + up * Math.sin(TILT),
  H - y * Math.sin(TILT) + up * Math.cos(TILT),
];

const SLOPE = (() => {
  const [ox, oy] = iso(onSlope(0, 0), VIEW);
  const [ux, uy] = iso(onSlope(1, 0), VIEW);
  const [vx, vy] = iso(onSlope(0, 1), VIEW);
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map((value) => value.toFixed(4)).join(" ")})`;
})();

/** where one unit straight out of the slope lands, in the slope's own axes */
const UP: Flat = (() => {
  const [across, up] = [Math.sqrt(0.375), 0.5];
  const facing = across * Math.sin(TILT) + up * Math.cos(TILT);
  return [-across / facing, -(across * Math.cos(TILT) - up * Math.sin(TILT)) / facing];
})();
const lift = (by: number) => `translate(${UP[0] * by} ${UP[1] * by})`;

const line = (points: Flat[]) => `M${points.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`;
const shift = (points: Plane[], by: number): Flat[] => points.map(([x, y]) => [x + UP[0] * by, y + UP[1] * by]);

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

const blend = (a: string, share: number, b: string) => `color-mix(in oklab, var(--${a}) ${share}%, var(--${b}))`;

/* ————— the case: one rounded outline whose height follows the side view ————— */

const heightAt = (y: number) => {
  const soft = 0.22;
  if (Math.abs(y - CREST) < soft) return H - (Math.tan(TILT) * (y - CREST + soft) ** 2) / (4 * soft);
  return y < CREST ? H : H - (y - CREST) * Math.tan(TILT);
};

/** the stretch of an outline that faces the reader, left to right */
const nearSide = (ring: Plane[]) =>
  ring
    .filter((a, i) => {
      const b = ring[(i + 1) % ring.length]!;
      return b[1] - a[1] - (b[0] - a[0]) > -1e-9;
    })
    .sort((a, b) => a[0] - a[1] - (b[0] - b[1]));

const CASE = (() => {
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
    return ring.map(([x, y]) => iso([x, y, heightAt(y) - LIP * (1 - Math.sin(angle))], VIEW));
  };
  const near = nearSide(fine(ringOf(plan, 12)));
  const foot = near.map(([x, y]) => iso([x, y, 0], VIEW));
  const head = near.map(([x, y]) => iso([x, y, heightAt(y) - LIP], VIEW));
  const brow = near.map(([x, y]) => iso([x, y, heightAt(y)], VIEW));
  const sharp = fine(ringOf(plan, 12)).map(([x, y]) => iso([x, y, heightAt(y)], VIEW));
  const rim = nearSide(fine(ringOf(insetPlan(plan, LIP), 12))).map(([x, y]) => iso([x, y, heightAt(y)], VIEW));
  const column = (x: number, y: number) => iso([x, y, 0], VIEW)[0];
  const across: Flat = [-1 / Math.sqrt(5), 2 / Math.sqrt(5)];
  const along = (y: number) => {
    const p = iso([0, y, heightAt(y)], VIEW);
    return p[0] * across[0] + p[1] * across[1];
  };
  const [from, to] = [along(0), along(D)];
  const turn = R * (1 - Math.SQRT1_2);
  const corner: Flat = [W - turn, D - turn];
  return {
    walls: pathOf([...foot, ...head.reverse()], true),
    bands: [0, 0.2, 0.4, 0.6, 0.8].map((part) => ({ part, d: pathOf(level(part), true) })),
    top: pathOf(level(1), true),
    lines: [pathOf([...foot, ...brow.reverse()], true), pathOf(sharp, true)],
    corner: pathOf([iso([...corner, 0], VIEW), iso([...corner, heightAt(corner[1])], VIEW)]),
    crest: pathOf([iso([0, CREST, H], VIEW), iso([W, CREST, H], VIEW)]),
    split: sideSeam(plan, SPLIT, VIEW),
    rim: pathOf(rim),
    spans: [column(0, D - R), column(W - R, D), column(W, D - R), column(W, 0)] as const,
    fall: { x1: across[0] * from, y1: across[1] * from, x2: across[0] * to, y2: across[1] * to },
    stop: (y: number) => `${((along(y) - from) / (to - from)) * 100}%`,
  };
})();

function Case() {
  const id = React.useId();
  const [a, b, c, d] = CASE.spans;
  if (useOutline())
    return (
      <g data-paint="beige">
        {CASE.lines.map((d) => (
          <path key={d} d={d} fill="var(--top)" />
        ))}
        <path d={CASE.corner} fill="none" />
        <path d={CASE.crest} fill="none" />
        <path d={CASE.split} fill="none" />
      </g>
    );
  const tones = (name: string, by: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={a} x2={d} y1={0} y2={0}>
      {([[a, "left"], [b, "left"], [c, "right"], [d, "right"]] as const).map(([at, tone], i) => (
        <stop key={i} offset={(at - a) / (d - a)} style={{ stopColor: blend("top", by, tone) }} />
      ))}
    </linearGradient>
  );
  return (
    <g data-paint="beige">
      {tones("w", 0)}
      <path d={CASE.walls} fill={`url(#${id}w)`} />
      {CASE.bands.map(({ part, d: band }) => (
        <React.Fragment key={part}>
          {tones(`b${part}`, part * 92)}
          <path d={band} fill={`url(#${id}b${part})`} />
        </React.Fragment>
      ))}
      <linearGradient id={`${id}t`} gradientUnits="userSpaceOnUse" {...CASE.fall}>
        <stop offset="0" style={{ stopColor: blend("top", 70, "rim") }} />
        <stop offset={CASE.stop(CREST - 0.24)} style={{ stopColor: blend("top", 78, "rim") }} />
        <stop offset={CASE.stop(CREST)} style={{ stopColor: blend("top", 50, "rim") }} />
        <stop offset={CASE.stop(CREST + 0.24)} style={{ stopColor: blend("top", 92, "left") }} />
        <stop offset="1" style={{ stopColor: blend("top", 74, "left") }} />
      </linearGradient>
      <path d={CASE.top} fill={`url(#${id}t)`} />
      <path className="figure-rim" d={CASE.rim} style={{ opacity: 0.6 }} />
      <path className="figure-seam" d={CASE.split} style={{ strokeLinecap: "butt" }} />
      <path className="figure-seam" data-lip="" d={CASE.split} transform="translate(0 1.1)" style={{ strokeLinecap: "butt" }} />
    </g>
  );
}

/* ————— round and six-sided parts standing on the slope ————— */

const circle = (r: number, steps = 40): Plane[] =>
  Array.from({ length: steps }, (_, i) => [r * Math.cos((i / steps) * Math.PI * 2), r * Math.sin((i / steps) * Math.PI * 2)]);

/* across the way a wall runs: from its left edge on screen to its right */
const ACROSS: Flat = [-UP[1] / Math.hypot(...UP), UP[0] / Math.hypot(...UP)];

/** the near half of a circle: where a round part goes into what it stands in */
const nearArc = (r: number) => {
  const [x, y] = [ACROSS[0] * r, ACROSS[1] * r];
  return `M${-x} ${-y}A${r} ${r} 0 0 0 ${x} ${y}`;
};

function Puck({ r, from = 0, to, bevel = 0.06, paint }: { r: number; from?: number; to: number; bevel?: number; paint: Paint }) {
  const id = React.useId();
  const { walls, bands } = React.useMemo(
    () => ({
      walls: line(hullOf([...shift(circle(r), from), ...shift(circle(r), to - bevel)])),
      bands: [0.25, 0.5, 0.75].map((part) => {
        const angle = (part * Math.PI) / 2;
        return { part, r: r - bevel * (1 - Math.cos(angle)), up: to - bevel + bevel * Math.sin(angle) };
      }),
    }),
    [r, from, to, bevel],
  );
  const outline = useOutline();
  if (outline)
    return (
      <g data-paint={paint}>
        <path d={line(hullOf([...shift(circle(r), from), ...shift(circle(r), to)]))} fill="var(--left)" />
        <circle r={r} transform={lift(to)} fill="var(--top)" />
      </g>
    );
  const tones = (name: string, by: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={-ACROSS[0] * r} y1={-ACROSS[1] * r} x2={ACROSS[0] * r} y2={ACROSS[1] * r}>
      <stop offset="0" style={{ stopColor: blend("top", by, "left") }} />
      <stop offset="0.24" style={{ stopColor: `color-mix(in oklab, ${blend("top", 60, "rim")} ${40 + by * 0.5}%, var(--left))` }} />
      <stop offset="0.52" style={{ stopColor: blend("top", by, "left") }} />
      <stop offset="1" style={{ stopColor: blend("top", by, "right") }} />
    </linearGradient>
  );
  return (
    <g data-paint={paint}>
      {tones("w", 0)}
      <path d={walls} fill={`url(#${id}w)`} />
      {bands.map((band) => (
        <React.Fragment key={band.part}>
          {tones(`b${band.part}`, band.part * 90)}
          <circle r={band.r} transform={lift(band.up)} fill={`url(#${id}b${band.part})`} />
        </React.Fragment>
      ))}
      <linearGradient id={`${id}t`} x1="0" y1="0.2" x2="1" y2="0.8">
        <stop offset="0" style={{ stopColor: paint === "accent" ? blend("top", 60, "left") : blend("top", 74, "rim") }} />
        <stop offset="1" style={{ stopColor: paint === "accent" ? "var(--left)" : blend("top", 78, "left") }} />
      </linearGradient>
      <circle r={r - bevel} transform={lift(to)} fill={`url(#${id}t)`} />
    </g>
  );
}

/* the nut that holds a toggle in: six flats, turned a little as nuts are */
const NUT = { r: 0.6, h: 0.2 };
const NUT_RING = Array.from({ length: 6 }, (_, i): Plane => {
  const angle = (i / 6) * Math.PI * 2 + 0.2;
  return [NUT.r * Math.cos(angle), NUT.r * Math.sin(angle)];
});
const NUT_FLATS = NUT_RING.flatMap((a, i) => {
  const b = NUT_RING[(i + 1) % 6]!;
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (mx * UP[0] + my * UP[1] >= 0) return [];
  const turn = (mx * ACROSS[0] + my * ACROSS[1]) / (NUT.r * 0.87);
  return [{ d: line([a, b, ...shift([b, a], NUT.h)]), lit: Math.round(50 - turn * 50) }];
});

function Nut() {
  return (
    <g data-paint="steel">
      <circle r={NUT.r * 1.14} fill="var(--seam)" opacity={0.18} data-shade="" />
      {NUT_FLATS.map(({ d, lit }) => (
        <path key={d} d={d} fill={blend("left", lit, "right")} />
      ))}
      <path d={line(shift(NUT_RING, NUT.h))} fill="var(--top)" />
      <circle r={NUT.r * 0.82} transform={lift(NUT.h)} fill={blend("top", 70, "rim")} data-shade="" />
    </g>
  );
}

/* ————— a toggle's handle ————— */

/* a ball is a circle from anywhere; this is its size on screen */
const BALL = VIEW.scale * Math.sqrt(1.6);
const [NECK, TIP] = [BAT.neck * BALL, BAT.tip * BALL];

/** the handle at `off`, 0 thrown up the slope and 1 down it: both ends on screen, and its shadow */
const batAt = (x: number, off: number) => {
  const angle = mix(-BAT.throw, BAT.throw, off);
  const [along, up] = [BAT.length * Math.sin(angle), BAT.foot + BAT.length * Math.cos(angle)];
  return {
    foot: iso(onSlope(x, ROW, BAT.foot), VIEW),
    tip: iso(onSlope(x, ROW + along, up), VIEW),
    shade: pathOf([iso(onSlope(x + 0.2, ROW + 0.05), VIEW), iso(onSlope(x + up * 0.52, ROW + along + up * 0.12), VIEW)]),
  };
};

/** the outline round two balls, along +x from the first */
const batPath = (length: number) => {
  const sin = (TIP - NECK) / length;
  const cos = Math.sqrt(1 - sin * sin);
  const f = (value: number) => value.toFixed(2);
  return `M${f(-NECK * sin)} ${f(-NECK * cos)}L${f(length - TIP * sin)} ${f(-TIP * cos)}A${f(TIP)} ${f(TIP)} 0 1 1 ${f(length - TIP * sin)} ${f(TIP * cos)}L${f(-NECK * sin)} ${f(NECK * cos)}A${f(NECK)} ${f(NECK)} 0 0 1 ${f(-NECK * sin)} ${f(-NECK * cos)}Z`;
};

/* what a hand can reach for: everywhere the handle goes, so it never slips out from under the pointer */
const batReach = (x: number) => {
  const round = ([cx, cy]: Flat, r: number) => circle(r, 16).map(([px, py]): Flat => [cx + px, cy + py]);
  const { foot, tip } = batAt(x, 0);
  return pathOf(hullOf([...round(foot, NUT.r * BALL * 0.8), ...round(tip, TIP * 1.15), ...round(batAt(x, 0.5).tip, TIP * 1.15), ...round(batAt(x, 1).tip, TIP * 1.15)]), true);
};

type Bat = { turn: SVGGElement | null; body: SVGPathElement | null; light: SVGLinearGradientElement | null; shine: SVGCircleElement | null; shade: SVGPathElement | null };

const poseBat = (bat: Bat, x: number, off: number) => {
  const { foot, tip, shade } = batAt(x, off);
  const [dx, dy] = [tip[0] - foot[0], tip[1] - foot[1]];
  bat.turn?.setAttribute("transform", `translate(${foot[0].toFixed(2)} ${foot[1].toFixed(2)}) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(2)})`);
  bat.body?.setAttribute("d", batPath(Math.hypot(dx, dy)));
  // the light stays where it is while the handle turns under it
  bat.light?.setAttribute("gradientTransform", `translate(0 ${mix(-0.12, 0.26, off) * TIP})`);
  bat.shine?.setAttribute("transform", `translate(${tip[0].toFixed(2)} ${tip[1].toFixed(2)})`);
  bat.shade?.setAttribute("d", shade);
};

const GREEN = "#35c46f";

type Held = Bat & { lamp: SVGGElement | null; posed: string };
type Keep = (i: number, part: Partial<Held>) => void;

function Toggle({ i, x, name, size, keep, parts, flip }: { i: number; x: number; name: string; size: number; keep: Keep; parts: Parts; flip: (i: number) => void }) {
  const press = parts.press(`hand${i}`, () => flip(i));
  const id = React.useId();
  const outline = useOutline();
  const plate = { width: PLATE.w, height: PLATE.h, rx: 0.12 };
  return (
    <g>
      <g transform={SLOPE}>
        <g transform={`translate(${x} ${LAMP})`}>
          <circle r={0.27} data-paint="steel" fill="var(--right)" data-shade="" />
          <circle r={0.25} data-paint="steel" fill="var(--top)" data-shade="" />
          <circle r={0.19} fill={`color-mix(in oklab, ${GREEN} 24%, #101312)`} />
          <g ref={(lamp) => keep(i, { lamp })}>
            <radialGradient id={`${id}g`}>
              <stop offset="0.3" stopColor={GREEN} stopOpacity={0.55} />
              <stop offset="1" stopColor={GREEN} stopOpacity={0} />
            </radialGradient>
            <circle r={0.62} fill={`url(#${id}g)`} data-shade="" />
            <circle r={outline ? 0.08 : 0.19} fill={GREEN} />
            <circle r={0.07} cx={-0.05} cy={-0.06} fill="#ffffff" opacity={0.9} data-shade="" />
          </g>
        </g>
        {/* engraved laminate: black skin, white core */}
        <g {...press} data-paint="black" transform={`translate(${x - PLATE.w / 2} ${PLATE.y})`}>
          <rect {...plate} x={0.03} y={0.06} fill="var(--seam)" opacity={0.45} data-shade="" />
          <rect {...plate} fill="var(--right)" data-shade="" />
          <g transform={outline ? undefined : lift(PLATE.thick)}>
            <rect {...plate} fill="var(--top)" />
            <rect x={0.03} y={0.03} width={PLATE.w - 0.06} height={PLATE.h - 0.06} rx={0.1} fill="var(--left)" data-shade="" />
            <Words x={0.2} y={PLATE.h / 2} width={PLATE.w - 0.4} size={size} weight={640} stretch={104} align="middle">
              {name}
            </Words>
          </g>
        </g>
      </g>
      <path ref={(shade) => keep(i, { shade })} data-shade="" fill="none" stroke="#000000" strokeWidth={TIP * 1.5} strokeLinecap="round" opacity={0.2} style={{ filter: "blur(3px)", pointerEvents: "none" }} />
      <g transform={SLOPE}>
        <g transform={`translate(${x} ${ROW})`}>
          <Nut />
          <g transform={lift(NUT.h)}>
            <Puck r={0.36} to={0.2} bevel={0.03} paint="steel" />
            <circle r={0.27} transform={lift(0.2)} fill="#17181a" data-shade="" />
          </g>
        </g>
      </g>
      <g data-paint="steel">
        <linearGradient id={`${id}s`} ref={(light) => keep(i, { light })} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={-TIP} y2={TIP}>
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--right) 82%, var(--seam))" }} />
          <stop offset="0.2" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.38" style={{ stopColor: "var(--rim)" }} />
          <stop offset="0.56" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.82" style={{ stopColor: "var(--right)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--right) 62%, var(--seam))" }} />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="0.36" cy="0.32" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity={0.5} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
        <g ref={(turn) => keep(i, { turn })}>
          <path ref={(body) => keep(i, { body })} fill={`url(#${id}s)`} />
        </g>
        <circle ref={(shine) => keep(i, { shine })} r={TIP * 0.92} fill={`url(#${id}h)`} data-shade="" />
      </g>
      <path {...press} d={batReach(x)} fill="transparent" />
    </g>
  );
}

/* ————— the master: a cap in a guard ring, too low to lean on by accident ————— */

const CAP_CLIP = (r: number) => line(hullOf([...shift(circle(r), MASTER.guard), ...shift(circle(r), 3)]));

function Master({ word, cap, parts, again }: { word: string; cap: React.Ref<SVGGElement>; parts: Parts; again: () => void }) {
  const id = React.useId();
  const outline = useOutline();
  const { collar, guard, top } = MASTER;
  return (
    <g transform={SLOPE}>
      <g transform={`translate(${MASTER.x} ${MASTER.y})`} {...parts.press("master", again)}>
        <radialGradient id={`${id}s`}>
          <stop offset="0.72" stopColor="#000000" stopOpacity={0.36} />
          <stop offset="1" stopColor="#000000" stopOpacity={0} />
        </radialGradient>
        <circle cx={0.16} cy={0.14} r={collar * 1.22} fill={`url(#${id}s)`} data-shade="" />
        <Puck r={collar} to={guard} bevel={0.09} paint="steel" />
        <circle r={MASTER.cap + 0.028} transform={lift(guard)} fill="#141416" data-shade="" />
        <clipPath id={`${id}c`}>
          <path d={CAP_CLIP(MASTER.cap + (outline ? 0 : 0.028))} />
        </clipPath>
        <g clipPath={`url(#${id}c)`}>
          <g ref={cap}>
            <Puck r={MASTER.cap} to={top} bevel={0.13} paint="accent" />
            <g transform={lift(top)} data-paint="accent">
              <Words x={-0.74} width={1.48} size={0.5} weight={680} stretch={104} align="middle">
                {word}
              </Words>
            </g>
          </g>
        </g>
        {outline ? <path d={nearArc(MASTER.cap)} transform={lift(guard)} fill="none" /> : null}
      </g>
    </g>
  );
}

/* ————— the readout ————— */

const SINK = 0.16;

function Readout({ title, before, after, total, count, lines }: { title: string; before: string; after: string; total: number; count: React.RefObject<(SVGGElement | null)[]>; lines: React.RefObject<(SVGGElement | null)[]> }) {
  const id = React.useId();
  const outline = useOutline();
  const { w, h } = GLASS;
  const sunk = outline ? 0 : SINK;
  const [dx, dy] = [-UP[0] * sunk, -UP[1] * sunk];
  const inner = w - 1;
  return (
    <g transform={`${SLOPE} translate(${GLASS.x} ${GLASS.y})`} data-paint="beige">
      <clipPath id={`${id}c`}>
        <rect width={w} height={h} rx={0.2} />
      </clipPath>
      <g data-paint="charcoal">
        <rect x={-0.13} y={-0.13} width={w + 0.26} height={h + 0.26} rx={0.32} fill="var(--left)" data-shade="" />
        <rect x={-0.13} y={-0.13} width={w + 0.26} height={h + 0.26} rx={0.32} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.7} data-shade="" />
      </g>
      <g clipPath={`url(#${id}c)`}>
        <rect width={w} height={h} fill="#1b1c1f" data-shade="" />
        <path d={`M0 0L${dx} ${dy}V${h + dy}L0 ${h}Z`} fill="#0a0a0b" data-shade="" />
        <g transform={`translate(${dx} ${dy})`} data-paint="glass">
          <rect width={w} height={h} rx={0.2} fill="var(--left)" data-shade="" />
          <g transform={`translate(${0.5 - dx / 2} ${-dy / 2})`}>
            <Words y={0.49} width={inner * 0.72} size={0.42} weight={520} stretch={104} tone={outline ? "ink" : "soft"}>
              {title}
            </Words>
            {Array.from({ length: total + 1 }, (_, i) => (
              <g key={i} ref={(el) => void (count.current[i] = el)}>
                <Words x={inner * 0.76} y={0.49} width={inner * 0.24} size={0.42} weight={600} stretch={104} align="end">
                  {`${i}/${total}`}
                </Words>
              </g>
            ))}
            {[after, before].map((text, i) => (
              <g key={i} ref={(el) => void (lines.current[i] = el)}>
                <Words y={1.24} width={inner} size={0.74} weight={640} stretch={106} finish="glow">
                  {text}
                </Words>
              </g>
            ))}
          </g>
        </g>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.02} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.12} />
        </linearGradient>
        <path d={`M${w * 0.62} 0H${w}V${h}H${w * 0.5}Z`} fill={`url(#${id}l)`} data-shade="" style={{ pointerEvents: "none" }} />
      </g>
      {outline ? <rect width={w} height={h} rx={0.2} fill="none" /> : null}
    </g>
  );
}

/* ————— the loop: let go of them all, then throw them one by one, quicker as it goes ————— */

const RELEASE = 3;
const THROWS = [4.15, 4.85, 5.4, 5.85];
const DURATION = 7.4;
/* a stiff spring over centre: slow to give, then all at once */
const SNAP: Feel = [1300, 50];
const REACH = 0.2;

const thrown = (now: number, i: number) => now < RELEASE || now >= THROWS[i]!;

/** a spring's 0 to 1 as a lever against two stops: it hangs, snaps, and barely bounces */
const overCentre = (at: number) => {
  if (at < 0) return -at * 0.3;
  if (at > 1) return 1 - (at - 1) * 0.3;
  return at - 0.13 * Math.sin(at * Math.PI * 2);
};

export function ControlPanel({
  brand = "Acme",
  switches = SWITCHES,
  title = "Settings",
  before = "Switching on",
  after = "You're in control",
  master = "Reset",
  accent = "#d8402f",
  playing = true,
  outline = false,
  ...rest
}: ControlPanelProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const cap = React.useRef<SVGGElement>(null);
  const count = React.useRef<(SVGGElement | null)[]>([]);
  const lines = React.useRef<(SVGGElement | null)[]>([]);
  const parts = useParts();

  const names = switches.slice(0, 4);
  const total = names.length;
  const xs = names.map((_, i) => W / 2 + (i - (total - 1) / 2) * (PLATE.w + PLATE.gap));
  // one size for the set, as one engraver would cut it
  const size = Math.min(0.55, (PLATE.w - 0.4) / (Math.max(1, ...names.map((name) => name.length)) * 0.56));

  const bats = React.useRef(THROWS.map((): Held => ({ turn: null, body: null, light: null, shine: null, shade: null, lamp: null, posed: "" })));
  // what the loop last asked of each switch, and whether a hand has since said otherwise
  const hands = React.useRef(THROWS.map(() => ({ asked: true, flipped: false, off: false })));
  const aim = (i: number) => {
    const hand = hands.current[i]!;
    const off = hand.asked === hand.flipped;
    if (off === hand.off) return;
    hand.off = off;
    parts.to(`off${i}`, off ? 1 : 0, SNAP);
  };

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: 6.9,
    playing,
    parts,
    draw: (now) => {
      let on = 0;
      xs.forEach((x, i) => {
        const hand = hands.current[i]!;
        const asked = thrown(now, i);
        if (asked !== hand.asked) {
          // the loop has the last word when it comes to a switch
          hand.asked = asked;
          hand.flipped = false;
        }
        aim(i);
        const at = overCentre(parts.at(`off${i}`));
        // a finger leaning on the lever before it gives, the loop's or the reader's
        const push = during(now, THROWS[i]! - REACH, REACH, ease.in) - during(now, THROWS[i]!, 0.09, ease.out);
        const lean = Math.max(push * (hand.flipped ? 0 : 0.24), parts.at(`hand${i}`) * 0.26);
        const off = at + lean * (1 - 2 * at);
        const bat = bats.current[i]!;
        // straight after a render the refs may be new, so write whenever it is not known to be the same
        const pose = `${x} ${off}`;
        if (pose !== bat.posed || !bat.body?.hasAttribute("d")) {
          bat.posed = pose;
          poseBat(bat, x, off);
        }
        const lit = Math.min(1, Math.max(0, (0.5 - at) / 0.25));
        if (bat.lamp) bat.lamp.style.opacity = lit.toFixed(2);
        if (at < 0.4) on += 1;
      });

      parts.to("line", on < total ? 1 : 0, FEEL.solid);
      const turn = parts.at("line");
      const show = [1 - turn * 2, turn * 2 - 1];
      lines.current.forEach((el, i) => {
        if (el) el.style.opacity = Math.min(1, Math.max(0, show[i]!)).toFixed(2);
      });
      for (let i = 0; i <= total; i += 1) {
        const el = count.current[i];
        if (el) el.style.opacity = i === on ? "1" : "0";
      }

      const down = Math.max(parts.at("master"), during(now, RELEASE - 0.12, 0.12, ease.out) - during(now, RELEASE + 0.14, 0.24, ease.out));
      cap.current?.setAttribute("transform", lift(-MASTER.travel * down));
    },
  });

  const keep = React.useCallback<Keep>((i, part) => void Object.assign(bats.current[i]!, part), []);
  const flip = (i: number) => {
    hands.current[i]!.flipped = !hands.current[i]!.flipped;
    aim(i);
  };
  const again = () => {
    hands.current.forEach((hand) => {
      hand.flipped = false;
    });
    jump(RELEASE);
  };

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A control panel${brand ? ` marked ${brand}` : ""}, its switches thrown one after another: ${names.join(", ")}. The readout says ${title}, ${total} of ${total}, ${after}`}
    >
      <Shadow x={0} y={0} w={W} d={D} r={R} />
      {[
        [W - 0.85, 0.85],
        [0.85, D - 0.85],
        [W - 0.85, D - 0.85],
      ].map(([x, y]) => (
        <Cylinder key={`${x}${y}`} x={x!} y={y!} radius={0.55} z={-0.36} h={0.46} bevel={0.05} paint="rubber" />
      ))}
      <Case />

      <OnFace face="left" at={[0, D, LOW]} data-paint="beige">
        <Words x={EDGE} y={0.6} width={4.4} size={0.6} weight={760} stretch={112} finish={outline ? "print" : "engrave"}>
          {brand}
        </Words>
      </OnFace>

      {/* the end: air for the electronics, and what holds the lid on */}
      <OnFace face="right" at={[W, D, H]} data-paint="beige">
        {Array.from({ length: outline ? 5 : 7 }, (_, i) => (
          <Recess key={i} face="right" x={outline ? 5.2 + i * 0.5 : 5.1 + i * 0.35} y={2} w={0.17} h={1.5} r={0.085} depth={0.07} paint="beige" floor="black" />
        ))}
        <Screw x={1.1} y={H - 0.95} r={0.15} turn={24} />
        <Screw x={D - 0.75} y={H - 0.95} r={0.15} turn={63} />
        <Screw x={D - 0.75} y={0.8} r={0.15} turn={-12} />
      </OnFace>

      {/* the panel is a plate of its own, let into the slope */}
      <g transform={SLOPE} data-paint="beige">
        <rect x={0.34} y={0.28} width={W - 0.68} height={LENGTH - 0.6} rx={0.28} fill="none" stroke="var(--rim)" strokeWidth={0.05} transform="translate(0.03 0.04)" data-shade="" />
        <rect x={0.34} y={0.28} width={W - 0.68} height={LENGTH - 0.6} rx={0.28} fill="none" stroke="var(--seam)" strokeWidth={0.035} opacity={outline ? 1 : 0.7} />
        <Screw x={0.7} y={0.64} r={0.13} turn={35} />
        <Screw x={W - 0.7} y={0.64} r={0.13} turn={-20} />
        <Screw x={0.7} y={LENGTH - 0.68} r={0.13} turn={70} />
        <Screw x={W - 0.7} y={LENGTH - 0.68} r={0.13} turn={12} />
      </g>

      <Readout title={title} before={before} after={after} total={total} count={count} lines={lines} />
      <Master word={master} cap={cap} parts={parts} again={again} />
      {names.map((name, i) => (
        <Toggle key={i} i={i} x={xs[i]!} name={name} size={size} keep={keep} parts={parts} flip={flip} />
      ))}
    </Figure>
  );
}
