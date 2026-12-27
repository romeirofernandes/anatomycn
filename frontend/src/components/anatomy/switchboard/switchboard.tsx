"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  type Feel,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Screw,
  Seam,
  Shadow,
  Tube,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { cameraOf, circleRing, iso, onTop, pathOf, ringOf, sideSeam, topMatrix, type Flat, type Plane } from "@/components/anatomy/iso-kit";

export type SwitchboardProps = FigureBaseProps & {
  /** your product: the name on the unit */
  hub?: string;
  /** up to six; a channel without a name stays an empty socket */
  apps?: string[];
};

const APPS = ["Slack", "Notion", "Stripe", "GitHub", "Linear", "Figma"];

/* A desktop patch bay with quarter inch sockets along the front, about 190 mm wide,
   95 mm deep and 37 mm high, wired through an 80 mm desk grommet. One unit is about 15 mm */
const W = 12.7;
const D = 6.3;
const H = 2.5;
const PANEL = 0.1;
const TOP = H + PANEL;
const PITCH = 1.6;
const CHANNELS = 6;
const laneOf = (i: number) => 1.2 + PITCH * i;
const JACK_Z = 1.12;
const NUT = 0.2;

/** a thin plate is one edge in the outline, not two */
const THIN = 0.001;

const PLATE = { w: 1.14, from: 5.05, to: 0.75 };
const LAMP_Y = 5.62;
const MASTER_X = 11.13;
const BUTTON_Y = 5.02;

const GROMMET = { x: 4.35, y: 12.7, w: 5.9, d: 1.9, r: 0.95, h: 0.14 };
const SLOT = { x: 4.9, y: 13.18, w: 4.8, d: 0.94 };
const dropOf = (i: number) => SLOT.x + SLOT.w / 2 + (i - (CHANNELS - 1) / 2) * 0.74 - 0.2;

/* the plug, measured out from the nut */
const SHAFT = 1.45;
const BARREL = 1.25;
const BOOT = 0.72;
const TRAVEL = 1.6;
const CABLE = 0.19;

const VIEW = viewOf([...cornersOf(0, 0, 0, W, D, TOP), ...cornersOf(GROMMET.x + 0.3, GROMMET.y + 0.3, 0, GROMMET.w - 0.6, GROMMET.d - 0.6, 0)], 24);
const K = cameraOf(VIEW).k;

/* a turned part lies along y: this lays it out flat, `t` along its axis and `v` across it, lit side positive */
const [O, ALONG] = [iso([0, 0, 0], VIEW), iso([0, 1, 0], VIEW)];
const SHORT = Math.hypot(ALONG[0] - O[0], ALONG[1] - O[1]) / K;
const ROUND = Math.sqrt(1 - SHORT * SHORT);
const TURN = (Math.atan2(ALONG[1] - O[1], ALONG[0] - O[0]) * 180) / Math.PI;
const axisAt = (x: number, y: number, z: number) => {
  const [a, b] = iso([x, y, z], VIEW);
  return `translate(${a} ${b}) rotate(${TURN}) scale(${K})`;
};

/* flat art on the top, read from the front edge to the back */
const depthwise = (x: number, y: number, z = TOP) => topMatrix([x, y], z, VIEW, "y");

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const line = (points: Flat[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");

/** One cable, from the plug's boot down onto the desk and away through the grommet. */
function cableOf(i: number, out: number, sway: number) {
  const x = laneOf(i);
  const drop = dropOf(i);
  // pulled out, the outer cables have further to turn, and must clear the ones still in
  const side = i / (CHANNELS - 1);
  const from = D + NUT + BARREL + BOOT + 0.06 + out * TRAVEL;
  const length = SLOT.y - from;
  const points: Flat[] = [];
  const ground: Flat[] = [iso([x, from - BARREL - BOOT, 0], VIEW)];
  for (let step = 0; step <= 40; step++) {
    const s = step / 40;
    const q = 1 - s;
    const [b0, b1, b2, b3] = [q * q * q, 3 * q * q * s, 3 * q * s * s, s * s * s];
    const swing = Math.sin(Math.PI * s) ** 2 * sway;
    // it comes at the grommet on the slant, so it can tip over the lip without a kink
    const px = x * (b0 + b1) + (drop - length * mix(0.26, mix(0.12, 0.24, side), out)) * b2 + drop * b3 + swing * 0.3;
    const py = from * b0 + (from + length * mix(0.46, mix(0.22, 0.42, side), out)) * b1 + (SLOT.y - length * 0.42) * b2 + SLOT.y * b3;
    const pz = mix(JACK_Z, CABLE, smooth(s / 0.62)) + 0.14 * smooth((s - 0.6) / 0.4) + Math.abs(swing) * 0.12;
    points.push(iso([px, py, pz], VIEW));
    if (s < 0.97) ground.push(iso([px, py, 0], VIEW));
  }
  for (let step = 1; step <= 8; step++) {
    const a = (step / 8) * (Math.PI / 2);
    points.push(iso([drop + Math.sin(a) * 0.3, SLOT.y + Math.sin(a) * 0.45, CABLE + 0.14 - (1 - Math.cos(a)) * 0.9], VIEW));
  }
  return { d: line(points), ground: line(ground) };
}
const AT_REST = Array.from({ length: CHANNELS }, (_, i) => cableOf(i, 0, 0));

/* everything past the near lip of the grommet's slot is under the desk */
const LIP = ringOf({ ...SLOT, r: SLOT.d / 2 }, 14)
  .filter(([, y]) => y > SLOT.y + SLOT.d / 2 - 0.01)
  .sort((a, b) => a[0] - b[0])
  .map(([x, y]) => iso([x, y, GROMMET.h], VIEW));
const [LIP_LEFT, LIP_RIGHT] = [LIP[0]!, LIP.at(-1)!];
const OVER_DESK = pathOf([[-900, -900], [-900, LIP_LEFT[1]], ...LIP, [1500, LIP_RIGHT[1]], [1500, -900]], true);

type Turned = { from: number; to: number; r: number; r2?: number; paint: Paint };

const arc = (t: number, r: number) => `M${t * SHORT} ${r}A${r * ROUND} ${r} 0 0 1 ${t * SHORT} ${-r}`;

/** Parts turned on a lathe, far end first. */
function Turnings({ parts, metal, matte }: { parts: Turned[]; metal: string; matte: string }) {
  return parts.map(({ from, to, r, r2 = r, paint }) => (
    <g key={from} data-paint={paint}>
      <path
        d={`${arc(from, r)}L${to * SHORT} ${-r2}A${r2 * ROUND} ${r2} 0 0 1 ${to * SHORT} ${r2}Z`}
        fill={`url(#${paint === "steel" || paint === "brass" ? metal : matte})`}
      />
      <ellipse cx={to * SHORT} rx={r2 * ROUND} ry={r2} fill="var(--left)" />
      <path data-shade="" d={`M${to * SHORT} ${-r2}A${r2 * ROUND} ${r2} 0 0 0 ${to * SHORT} ${r2}`} fill="none" stroke="var(--rim)" strokeWidth={0.022} opacity={0.7} />
    </g>
  ));
}

const SHAFT_PARTS: Turned[] = [
  { from: NUT - SHAFT, to: NUT - SHAFT + 0.1, r: 0.09, r2: 0.18, paint: "steel" },
  { from: NUT - SHAFT + 0.1, to: NUT - SHAFT + 0.24, r: 0.18, r2: 0.13, paint: "steel" },
  { from: NUT - SHAFT + 0.24, to: NUT - SHAFT + 0.31, r: 0.19, paint: "rubber" },
  { from: NUT - SHAFT + 0.31, to: NUT - SHAFT + 0.55, r: 0.2, paint: "steel" },
  { from: NUT - SHAFT + 0.55, to: NUT - SHAFT + 0.62, r: 0.2, paint: "rubber" },
  { from: NUT - SHAFT + 0.62, to: NUT + 0.02, r: 0.2, paint: "steel" },
];
/* the outline keeps the tip, one contact ring and the shank */
const PLAIN_SHAFT: Turned[] = [
  { from: NUT - SHAFT, to: NUT - SHAFT + 0.24, r: 0.09, r2: 0.2, paint: "steel" },
  { from: NUT - SHAFT + 0.24, to: NUT - SHAFT + 0.6, r: 0.2, paint: "steel" },
  { from: NUT - SHAFT + 0.6, to: NUT + 0.02, r: 0.2, paint: "steel" },
];
const BODY_PARTS: Turned[] = [
  { from: NUT, to: NUT + 0.16, r: 0.34, paint: "steel" },
  { from: NUT + 0.16, to: NUT + BARREL, r: 0.4, paint: "steel" },
  { from: NUT + BARREL, to: NUT + BARREL + BOOT, r: 0.3, r2: 0.23, paint: "rubber" },
];
const KNURL = Array.from({ length: 9 }, (_, i) => {
  const v = 0.4 * Math.sin(((i - 4) / 9) * Math.PI);
  const bow = -Math.sqrt(0.16 - v * v) * ROUND;
  return `M${(NUT + 0.92) * SHORT + bow} ${v}h${0.22 * SHORT}`;
});

/* the socket's hex nut, seen from the front left */
const HEX = Array.from({ length: 6 }, (_, i): Plane => [Math.cos((i * Math.PI) / 3 + 0.26) * 0.55, Math.sin((i * Math.PI) / 3 + 0.26) * 0.55]);

function Socket({ i, metal, matte }: { i: number; metal: string; matte: string }) {
  const x = laneOf(i);
  const at = ([a, b]: Plane, y: number) => iso([x + a, D + y, JACK_Z + b], VIEW);
  return (
    <>
      <g data-paint="steel">
        <OnFace face="left" at={[x, D, JACK_Z]} data-shade="">
          <circle r={0.66} fill="var(--seam)" opacity={0.7} />
          <circle r={0.62} fill="var(--right)" />
          <circle r={0.6} cx={-0.02} cy={-0.02} fill="var(--left)" />
        </OnFace>
        {HEX.map((a, k) => {
          const b = HEX[(k + 1) % 6]!;
          const up = (a[1] + b[1]) / 2;
          return (a[0] + b[0]) * 0.612 + (a[1] + b[1]) * 0.5 > 0 ? (
            <path
              key={k}
              d={pathOf([at(a, 0), at(b, 0), at(b, 0.13), at(a, 0.13)], true)}
              fill={up > 0.3 ? "var(--top)" : up > 0 ? "color-mix(in oklab, var(--top) 40%, var(--right))" : "var(--right)"}
            />
          ) : null;
        })}
        <path d={pathOf(HEX.map((p) => at(p, 0.13)), true)} fill="var(--left)" stroke="var(--rim)" strokeWidth={0.7} strokeLinejoin="round" />
      </g>
      <g transform={axisAt(x, D, JACK_Z)}>
        <Turnings parts={useOutline() ? [] : [{ from: 0.12, to: NUT, r: 0.35, paint: "steel" }]} metal={metal} matte={matte} />
        <ellipse cx={NUT * SHORT} rx={0.245 * ROUND} ry={0.245} fill="#08080a" />
      </g>
    </>
  );
}

const BUTTON_HIT = onTop(circleRing(MASTER_X, BUTTON_Y, 0.8), TOP + 0.16, VIEW, true);

/* a plug is heavier than a key: it leaves with a tug and goes home without a bounce */
const TUG: Feel = [210, 27];
const SWAY: Feel = [95, 8];

/* ——— time. Each plug sets off as the one before it lands, a little quicker every time ——— */
const PUSH = 0.44;
const GAPS = [0.62, 0.56, 0.5, 0.45, 0.42, 0.42];
const startOf = (i: number) => 0.3 + GAPS.slice(0, i).reduce((sum, gap) => sum + gap, 0);
export function Switchboard({ hub = "Acme", apps = APPS, accent = "#2fc777", playing = true, outline = false, ...rest }: SwitchboardProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const moving = React.useRef<Record<string, SVGElement | null>>({});
  const time = React.useRef(0);
  const timers = React.useRef<Record<number, number>>({});
  const id = React.useId();
  const [halo, metal, matte, bore, desk] = [`${id}h`, `${id}m`, `${id}r`, `${id}b`, `${id}d`];
  const parts = useParts();

  const names = Array.from({ length: CHANNELS }, (_, i) => apps[i]?.trim() ?? "");
  const wired = names.flatMap((name, i) => (name ? [i] : []));

  const patched = startOf(Math.max(wired.length - 1, 0)) + PUSH;
  const release = patched + 3.7;
  const duration = release + 1.1;

  const jump = useTimeline({
    frame,
    duration,
    still: patched + 0.9,
    playing,
    parts,
    draw: (now) => {
      time.current = now;
      for (const [turn, i] of wired.entries()) {
        const part = (name: string) => moving.current[`${name}${i}`];
        const start = startOf(turn);
        const leave = release + 0.14 + (wired.length - 1 - turn) * 0.07;
        const landed = start + PUSH * 0.8;
        const away = 1 - during(now, start, PUSH) + during(now, leave, 0.5);
        const held = parts.at(`pull${i}`);
        const out = Math.min(1.04, Math.max(0, away, held + parts.at(`plug${i}`) * 0.1));

        // the push runs down the cable after the plug has stopped
        const since = Math.max(0, now - landed);
        const shiver = Math.exp(-5 * since) * Math.sin(15 * since) * 0.45;
        const { d, ground } = cableOf(i, out, parts.at(`cable${i}`) + shiver);
        part("wire")?.querySelectorAll("path").forEach((el) => el.setAttribute("d", d));
        part("shade")?.setAttribute("d", ground);
        const slide = `translate(${(out * TRAVEL * SHORT).toFixed(4)} 0)`;
        part("shaft")?.setAttribute("transform", slide);
        part("body")?.setAttribute("transform", slide);

        const live = during(now, landed, 0.12, ease.out) * (1 - during(now, leave + 0.1, 0.12, ease.out)) * (1 - during(held, 0.12, 0.2, ease.linear));
        const near = Math.min(1, Math.max(parts.at(`cable${i}`), parts.at(`plug${i}`), 0));
        const flash = Math.exp(-4 * since) * (now > landed ? 1 : 0);
        const lamp = part("lamp");
        if (lamp) lamp.style.opacity = String(live * mix(0.9, 1, Math.max(near, flash)));
        const glow = part("glow");
        if (glow) glow.style.opacity = String(live * mix(0.35, 1, Math.max(near, flash)));
      }
      const ring = moving.current.ring;
      if (ring) ring.style.opacity = String(wired.length && during(now, patched - 0.05, 0.3, ease.out) * (1 - during(now, release, 0.2, ease.out)));
      const press = Math.max(parts.at("button"), during(now, release - 0.12, 0.1, ease.out) - during(now, release + 0.08, 0.22, ease.out));
      place(moving.current.button, VIEW, [0, 0, -0.16 * press]);
    },
  });

  // while it is still patching there is nothing to start again
  const again = () => {
    if (time.current >= patched && time.current < release) jump(release);
  };

  React.useEffect(() => {
    const pending = timers.current;
    return () => Object.values(pending).forEach((timer) => window.clearTimeout(timer));
  }, []);
  const pull = (i: number) => {
    window.clearTimeout(timers.current[i]);
    parts.to(`pull${i}`, 1, TUG);
    timers.current[i] = window.setTimeout(() => parts.to(`pull${i}`, 0, TUG), 620);
  };

  const keep = (name: string) => (el: SVGElement | null) => {
    moving.current[name] = el;
  };
  const cable = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A patch bay called ${hub || "your product"} with ${wired.map((i) => names[i]).join(", ") || "nothing"} plugged in`}
    >
      <defs>
        <clipPath id={bore}>
          <path d={`${arc(NUT, 0.24)}H9V0.24Z`} />
        </clipPath>
        <clipPath id={desk}>
          <path d={OVER_DESK} />
        </clipPath>
        <radialGradient id={halo}>
          <stop offset="0.25" stopColor="var(--accent)" stopOpacity={0.75} />
          <stop offset="0.6" stopColor="var(--accent)" stopOpacity={0.24} />
          <stop offset="1" stopColor="var(--accent)" stopOpacity={0} />
        </radialGradient>
        {/* a polished round: dark edge, the desk's light, a hard highlight, sky */}
        <linearGradient id={metal} data-paint="steel" x1="0" y1="0" x2="0" y2="1">
          {[
            [0, "var(--seam)"],
            [0.1, "var(--right)"],
            [0.24, "var(--left)"],
            [0.42, "var(--right)"],
            [0.6, "var(--top)"],
            [0.7, "var(--rim)"],
            [0.8, "var(--top)"],
            [1, "var(--right)"],
          ].map(([at, tone]) => (
            <stop key={at} offset={at} style={{ stopColor: String(tone) }} />
          ))}
        </linearGradient>
        <linearGradient id={matte} data-paint="rubber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--right)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--left)" }} />
          <stop offset="0.74" style={{ stopColor: "var(--rim)" }} />
          <stop offset="1" style={{ stopColor: "var(--left)" }} />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={0.35} />
      <Shadow {...GROMMET} />

      <Block x={0} y={0} w={W} d={D} r={0.35} h={H} bevel={0.08} paint="charcoal" />
      {outline ? (
        <path d={sideSeam({ x: 0, y: 0, w: W, d: D, r: 0.35 }, 0.24, VIEW)} fill="none" stroke="var(--seam)" />
      ) : (
        <Seam x={0} y={0} w={W} d={D} r={0.35} z={0.24} paint="charcoal" />
      )}

      {/* the end: vents, and the two screws that hold the shell */}
      <OnFace face="right" at={[W, D, H]} data-paint="charcoal">
        {Array.from({ length: 9 }, (_, i) => (
          <Recess key={i} face="right" x={1.55 + i * 0.36} y={0.72} w={0.17} h={1.1} r={0.085} depth={0.06} paint="charcoal" floor="black" />
        ))}
        <Screw x={0.75} y={1.27} r={0.15} turn={24} />
        <Screw x={D - 0.75} y={1.27} r={0.15} turn={63} />
      </OnFace>

      {/* the panel: brushed steel, one engraved plate and one lamp to a channel */}
      <Block x={0.14} y={0.14} w={W - 0.28} d={D - 0.28} r={0.24} z={outline ? TOP - THIN : H} h={outline ? THIN : PANEL} bevel={0.04} paint="steel" seat />
      <OnFace face="top" at={[0, 0, TOP]} data-paint="steel">
        {[[0.42, 0.42], [W - 0.42, 0.42], [0.42, D - 0.42], [W - 0.42, D - 0.42]].map(([x, y], i) => (
          <Screw key={i} x={x!} y={y!} r={0.13} turn={18 + i * 31} />
        ))}
        {names.map((_, i) => (
          <React.Fragment key={i}>
            <circle data-shade="" ref={keep(`glow${i}`)} cx={laneOf(i)} cy={LAMP_Y} r={0.62} fill={`url(#${halo})`} style={{ opacity: 0 }} />
            <g transform={`translate(${laneOf(i)} ${LAMP_Y})`}>
              <circle data-shade="" r={0.25} fill="var(--seam)" />
              <circle r={outline ? 0.24 : 0.17} fill="color-mix(in oklab, var(--accent) 26%, #0b0b0c)" />
              <g ref={keep(`lamp${i}`)} data-paint={outline ? "accent" : undefined} style={{ opacity: 0 }}>
                <circle r={outline ? 0.24 : 0.17} fill="var(--accent)" />
                <circle data-shade="" r={0.07} cx={-0.035} cy={-0.04} fill="#ffffff" opacity={0.85} />
              </g>
            </g>
          </React.Fragment>
        ))}
      </OnFace>
      {names.map((name, i) => (
        <React.Fragment key={i}>
          <Block x={laneOf(i) - PLATE.w / 2} y={PLATE.to} w={PLATE.w} d={PLATE.from - PLATE.to} r={0.1} z={outline ? TOP + 0.05 : TOP} h={outline ? THIN : 0.05} bevel={0.03} paint="black" seat />
          <g transform={depthwise(laneOf(i), PLATE.from, TOP + 0.05)} data-paint="black">
            <Words x={0.32} y={0} width={PLATE.from - PLATE.to - 0.64} size={0.82} weight={620} stretch={106}>
              {name}
            </Words>
          </g>
        </React.Fragment>
      ))}

      {/* the master end: the maker's name and the key that patches it all again */}
      <g transform={depthwise(MASTER_X, 3.86)} data-paint="steel">
        <Words x={0} y={0} width={3.12} size={1.5} weight={740} stretch={108}>
          {hub}
        </Words>
      </g>
      <Cylinder x={MASTER_X} y={BUTTON_Y} radius={outline ? 0.86 : 0.8} z={outline ? TOP + 0.08 : TOP} h={outline ? THIN : 0.08} bevel={0.04} paint="black" seat />
      <OnFace face="top" at={[MASTER_X, BUTTON_Y, TOP + 0.08]}>
        <circle r={0.68} fill="#0b0b0c" />
        <g ref={keep("ring")} data-paint={outline ? "accent" : undefined}>
          <circle data-shade="" r={1.2} fill={`url(#${halo})`} opacity={0.7} />
          <circle r={outline ? 0.68 : 0.66} fill="var(--accent)" />
        </g>
      </OnFace>
      <g ref={keep("button")}>
        <Cylinder x={MASTER_X} y={BUTTON_Y} radius={outline ? 0.5 : 0.54} z={TOP + 0.08} h={0.26} bevel={0.07} paint="charcoal" />
      </g>
      <g {...parts.press("button")} onClick={again}>
        <path d={BUTTON_HIT} fill="transparent" />
      </g>

      {/* the front: a number and a socket to a channel */}
      <OnFace face="left" at={[0, D, H]} data-paint="charcoal">
        {names.map((_, i) => (
          <Words key={i} x={laneOf(i) - 0.4} y={0.4} width={0.8} size={0.42} weight={620} align="middle" tone={outline ? "ink" : "soft"}>
            {String(i + 1)}
          </Words>
        ))}
      </OnFace>
      {names.map((_, i) => (
        <Socket key={i} i={i} metal={metal} matte={matte} />
      ))}

      <Block {...GROMMET} bevel={0.06} paint="charcoal" />
      <OnFace face="top" at={[0, 0, GROMMET.h]}>
        <Recess face="top" {...SLOT} h={SLOT.d} r={0.47} depth={outline ? 0 : 0.35} paint="charcoal" floor="black" />
      </OnFace>

      <g className="figure-shadow" data-close="" style={{ fill: "none" }}>
        {wired.map((i) => (
          <path key={i} ref={keep(`shade${i}`)} stroke="var(--shadow)" strokeWidth={CABLE * 2.4 * K} transform="translate(2 4)" {...cable} />
        ))}
      </g>

      {/* far to near: a channel's plug, then the cable hanging off it */}
      {wired.map((i) => (
        <React.Fragment key={i}>
          <g transform={axisAt(laneOf(i), D, JACK_Z)}>
            <g clipPath={`url(#${bore})`}>
              <g ref={keep(`shaft${i}`)}>
                <Turnings parts={outline ? PLAIN_SHAFT : SHAFT_PARTS} metal={metal} matte={matte} />
              </g>
            </g>
            <g ref={keep(`body${i}`)}>
              <Turnings parts={BODY_PARTS} metal={metal} matte={matte} />
              <path d={(outline ? KNURL.slice(2, 7) : KNURL).join("")} data-paint="steel" stroke="var(--seam)" strokeWidth={0.035} opacity={outline ? 1 : 0.6} />
            </g>
          </g>
          <g clipPath={`url(#${desk})`} data-paint="beige">
            <g ref={keep(`wire${i}`)}>
              {outline ? (
                <Tube width={CABLE * 2 * K} />
              ) : (
                <>
                  <path {...cable} stroke="var(--seam)" strokeWidth={CABLE * 2 * K} />
                  <path {...cable} stroke="var(--right)" strokeWidth={CABLE * 1.8 * K} />
                  <path {...cable} stroke="var(--left)" strokeWidth={CABLE * 1.25 * K} transform="translate(-0.9 -1.1)" />
                  <path {...cable} stroke="var(--rim)" strokeWidth={CABLE * 0.45 * K} transform="translate(-1.5 -2)" opacity={0.8} />
                  {/* the turns of the braid */}
                  <path {...cable} strokeLinecap="butt" stroke="var(--seam)" strokeWidth={CABLE * 1.7 * K} strokeDasharray="0.8 2.4" opacity={0.3} />
                </>
              )}
            </g>
          </g>
        </React.Fragment>
      ))}

      {/* the cables end on the near lip of the slot, so it is drawn once more over them */}
      {outline ? <path d={pathOf(LIP)} fill="none" stroke="var(--seam)" style={{ "--line-width": 0.8 } as React.CSSProperties} /> : null}

      {/* what the pointer finds: these never move, whatever the parts do */}
      {wired.map((i) => (
        <path
          key={i}
          data-tube="hit"
          d={AT_REST[i]!.d}
          {...cable}
          stroke="transparent"
          strokeWidth={0.7 * K}
          {...parts.hover(`cable${i}`, SWAY)}
          style={{ pointerEvents: "stroke" }}
        />
      ))}
      {wired.map((i) => (
        <g key={i} transform={axisAt(laneOf(i), D, JACK_Z)}>
          <path d={`${arc(0, 0.46)}H${(NUT + BARREL + BOOT) * SHORT}V0.46Z`} fill="transparent" {...parts.hover(`plug${i}`, FEEL.solid)} onPointerDown={() => pull(i)} style={{ cursor: "pointer" }} />
        </g>
      ))}
    </Figure>
  );
}
