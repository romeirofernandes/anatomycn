"use client";

import * as React from "react";
import { Block, Cylinder, Figure, OnFace, Recess } from "@/components/anatomy/figure-kit/figure-kit";
import { line, SHOP_VIEW } from "@/components/templates/corner/iso";
import { ACROSS, at, BEACONS, FAR, KERB, LAMPS, LEFT_HOUSE, PILLAR, RIGHT_HOUSE, ROAD, SIDE, TREES, UNIT, ZEBRA } from "@/components/templates/corner/street-plan";

const quad = (x: number, y: number, w: number, d: number, z = 0) => line([at([x, y, z]), at([x + w, y, z]), at([x + w, y + d, z]), at([x, y + d, z])]);

/* ————— what the street is made of ————— */

/** Four lumps of leaf, lit from the upper left like everything else. */
const LUMPS = [
  [-0.52, 0.18, 0.62],
  [0.5, 0.24, 0.6],
  [0.04, -0.42, 0.7],
  [0.02, 0.2, 0.72],
];
function Tree({ x, y, tall, r }: (typeof TREES)[number]) {
  const [cx, cy] = at([x, y, tall]);
  return (
    <>
      <Cylinder x={x} y={y} radius={0.24} h={tall - r * 0.4} bevel={0} paint="cardboard" />
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(r * UNIT * 1.2).toFixed(2)})`}>
        {["deep", "leaf", "lit"].map((tone, i) => (
          <g key={tone} className="corner-tree" data-tone={tone}>
            {LUMPS.map(([lx, ly, size]) => (
              <circle key={lx} cx={lx - i * 0.075} cy={ly - i * 0.1} r={size * [1, 0.86, 0.5][i]} />
            ))}
          </g>
        ))}
      </g>
    </>
  );
}

function StreetLamp({ x, y, tall }: (typeof LAMPS)[number]) {
  return (
    <>
      <Cylinder x={x} y={y} radius={0.34} h={1.3} bevel={0.1} paint="charcoal" />
      <Cylinder x={x} y={y} radius={0.14} z={1.3} h={tall - 2.6} bevel={0} paint="charcoal" />
      <Cylinder x={x} y={y} radius={0.42} z={tall - 1.4} h={0.2} bevel={0.05} paint="charcoal" />
      <Cylinder x={x} y={y} radius={0.52} z={tall - 1.2} h={1.15} bevel={0.05} paint="paper" />
      <Cylinder x={x} y={y} radius={0.7} z={tall - 0.05} h={0.3} bevel={0.14} paint="charcoal" />
    </>
  );
}

/** A Belisha beacon, for the zebra crossing. */
function Beacon({ x, y }: (typeof BEACONS)[number]) {
  const [cx, cy] = at([x, y, 6.5]);
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Cylinder key={i} x={x} y={y} radius={0.17} z={i} h={1} bevel={0} paint={i % 2 ? "paper" : "black"} />
      ))}
      <circle cx={cx} cy={cy} r={UNIT * 0.62} fill="#d97f16" />
      <circle cx={cx - 1.4} cy={cy - 1.6} r={UNIT * 0.44} fill="#f7a92f" />
      <circle cx={cx - 2.8} cy={cy - 3.2} r={UNIT * 0.14} fill="#ffe3ab" />
    </>
  );
}

type WindowSpot = { x: number; y: number; w: number; h: number };

function Windows({ face, all }: { face: "left" | "right"; all: WindowSpot[] }) {
  return all.map(({ x, y, w, h }) => (
    <g key={`${x} ${y}`}>
      <Recess face={face} x={x} y={y} w={w} h={h} r={0.03} depth={0.22} paint="white" floor="glass">
        <path d={`M${w / 2} 0V${h}M0 ${h / 2}H${w}`} stroke="#ffffff" strokeWidth={0.17} />
      </Recess>
      <g data-paint="white">
        <rect x={x - 0.2} y={y + h} width={w + 0.4} height={0.26} fill="var(--top)" />
      </g>
    </g>
  ));
}

const LEFT_WINDOWS: WindowSpot[] = [2.2, 7.1, 12, 16.9].flatMap((x) => [
  { x, y: 1.1, w: 2.2, h: 2.7 },
  ...(x === 12 ? [] : [{ x, y: 5.2, w: 2.2, h: 2.9 }]),
]);
const RIGHT_WINDOWS: WindowSpot[] = [1.8, 6.4, 11, 15.6, 20.2, 24.8].flatMap((x) => [
  { x, y: 1.3, w: 2.1, h: 2.7 },
  { x, y: 5.5, w: 2.1, h: 2.7 },
]);

function LeftHouse() {
  const { x, y, w, d, h } = LEFT_HOUSE;
  return (
    <>
      <Block x={x} y={y} w={w} d={d} r={0.03} h={h} bevel={0.03} paint="beige" seat />
      <Block x={x - 0.2} y={y - 0.2} w={w + 0.4} d={d + 0.4} r={0.04} z={h} h={0.5} bevel={0.06} paint="white" />
      <OnFace face="top" at={[x, y, h + 0.5]} data-paint="white">
        <Recess face="top" x={0.4} y={0.4} w={w - 0.8} h={d - 0.8} r={0.03} depth={0.4} floor="grey" />
      </OnFace>
      {[4, 13.5].map((from) => (
        <React.Fragment key={from}>
          <Block x={x + w - from} y={y + 1.6} w={1.5} d={2.4} r={0.04} z={h + 0.1} h={2.4} bevel={0.04} paint="beige" />
          <Cylinder x={x + w - from + 0.75} y={y + 2.25} radius={0.34} z={h + 2.5} h={0.8} bevel={0.05} paint="cardboard" />
          <Cylinder x={x + w - from + 0.75} y={y + 3.3} radius={0.34} z={h + 2.5} h={0.8} bevel={0.05} paint="cardboard" />
        </React.Fragment>
      ))}
      <OnFace face="left" at={[x, y + d, h]}>
        <Windows face="left" all={LEFT_WINDOWS} />
        <Recess face="left" x={12} y={4.3} w={2.3} h={4.8} r={0.03} depth={0.25} paint="white" floor="accent">
          <path d="M0.4 0.5H1.9V2H0.4ZM0.4 2.5H1.9V4.2H0.4Z" fill="none" stroke="var(--right)" strokeWidth={0.09} />
        </Recess>
      </OnFace>
      <Block x={x + 11.6} y={y + d} w={3.1} d={1} r={0.05} h={0.35} bevel={0.05} paint="white" seat />
    </>
  );
}

function RightHouse() {
  const { x, y, w, d, h } = RIGHT_HOUSE;
  return (
    <>
      <Block x={x} y={y} w={w} d={d} r={0.03} h={h} bevel={0.03} paint="white" seat />
      <Block x={x - 0.2} y={y - 0.2} w={w + 0.4} d={d + 0.4} r={0.04} z={h} h={0.5} bevel={0.06} paint="white" />
      <OnFace face="top" at={[x, y, h + 0.5]} data-paint="white">
        <Recess face="top" x={0.4} y={0.4} w={w - 0.8} h={d - 0.8} r={0.03} depth={0.4} floor="grey" />
      </OnFace>
      <Block x={x + 2.2} y={y + d - 6} w={2.4} d={1.5} r={0.04} z={h + 0.1} h={2.3} bevel={0.04} paint="white" />
      {[2.8, 4].map((from) => (
        <Cylinder key={from} x={x + from} y={y + d - 5.25} radius={0.32} z={h + 2.4} h={0.8} bevel={0.05} paint="cardboard" />
      ))}
      <OnFace face="right" at={[x + w, y + d, h]}>
        <Windows face="right" all={RIGHT_WINDOWS} />
      </OnFace>
    </>
  );
}

/** Leaning on the wall, with a crate on the front. */
function Bike() {
  return (
    <OnFace face="left" at={[-15.6, 4.7, 3.4]} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[1.4, 5.5].map((x) => (
        <g key={x}>
          <circle cx={x} cy={2.06} r={1.24} stroke="#2a2c30" strokeWidth={0.2} />
          <circle cx={x} cy={2.06} r={1.1} stroke="#c0c4c9" strokeWidth={0.06} />
          <path d={`M${x - 1.1} 2.06H${x + 1.1}M${x} 0.96V3.16M${x - 0.78} 1.28L${x + 0.78} 2.84M${x + 0.78} 1.28L${x - 0.78} 2.84`} stroke="#8f959c" strokeWidth={0.035} />
        </g>
      ))}
      <path d="M1.4 2.06L2.3 0.5L4.7 0.4L3.2 2.1ZM2.2 0.15L3.2 2.1M4.55 -0.2L5.5 2.06" stroke="#0b6b3a" strokeWidth={0.24} />
      <path d="M1.75 0.08H2.75" stroke="#2a2c30" strokeWidth={0.32} />
      <path d="M4.55 -0.2L4.45 -0.55L5 -0.72" stroke="#2a2c30" strokeWidth={0.18} />
      <path d="M4.9 -0.3H6.6V0.6H4.9Z" fill="#c29a68" stroke="#8b693f" strokeWidth={0.08} />
      <path d="M4.9 0.15H6.6" stroke="#8b693f" strokeWidth={0.07} />
      <circle cx={3.2} cy={2.1} r={0.28} fill="#2a2c30" />
    </OnFace>
  );
}

function PillarBox() {
  const { x, y } = PILLAR;
  return (
    <>
      <Cylinder x={x} y={y} radius={0.86} h={0.5} bevel={0.04} paint="black" />
      <Cylinder x={x} y={y} radius={0.78} z={0.5} h={3.4} bevel={0} paint="accent" />
      <Cylinder x={x} y={y} radius={0.94} z={3.9} h={0.3} bevel={0.08} paint="accent" />
      <Cylinder x={x} y={y} radius={0.8} z={4.2} h={0.34} bevel={0.3} paint="accent" />
      <OnFace face="left" at={[x - 0.5, y + 0.72, 3.5]}>
        <rect x={0.16} width={0.78} height={0.16} rx={0.04} fill="#1b0b08" />
        <rect x={0.24} y={0.5} width={0.62} height={0.76} rx={0.04} fill="#fbfaf7" />
      </OnFace>
    </>
  );
}

const PAVING = { r: 0.12, z: ROAD, h: 0.7, bevel: 0.07, paint: "grey" } as const;
const slabs = (from: number, to: number) => {
  const joints = [];
  for (let x = from; x > to; x -= 4.7) joints.push([x, 6.3, 8.7], [x - 2.35, 4.4, 6.3]);
  return joints.map(([x, a, b]) => line([at([x, a, 0]), at([x, b, 0])], false)).join("") + [6.3, 8.7].map((y) => line([at([from + 2, y, 0]), at([to, y, 0])], false)).join("");
};

/** The roads and the paving. */
export const StreetGround = React.memo(function StreetGround() {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <Figure view={SHOP_VIEW} frame={frame} label="" accent="#cc2e1a" className="corner-town">
      <path className="corner-road" d={quad(-90, KERB - 1, 200, FAR - KERB + 60, ROAD)} />
      <path className="corner-road" d={quad(SIDE - 1, -90, ACROSS - SIDE + 2, 110, ROAD)} />

      {/* across Fennel Street: paving, then the green */}
      <Block x={ACROSS} y={-90} w={90} d={90 + KERB} {...PAVING} r={2.4} />
      <path className="corner-grass" d={quad(ACROSS + 4.6, -90, 90, 90 + KERB - 4.8)} />
      {/* across Dock Road */}
      <Block x={-90} y={FAR} w={90 + SIDE} d={60} {...PAVING} r={2.4} />
      <Block x={ACROSS} y={FAR} w={80} d={60} {...PAVING} r={2.4} />

      {/* the shop's own two pavements */}
      <Block x={7} y={-90} w={SIDE - 7} d={90 - 0.4} {...PAVING} />
      <Block x={-90} y={-5.4} w={90 - 0.7} d={KERB + 5.4} {...PAVING} />
      <path className="corner-joints" d={slabs(-1.7, -60)} />

      <g className="corner-paint">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={quad(ZEBRA.x, KERB + 0.55 + i * 1.86, ZEBRA.w, 1.06, ROAD)} />
        ))}
        {/* the middle of each road, and where to give way */}
        {[-14, -20, -26, -32, -38, -44].map((x) => (
          <path key={x} d={quad(x, (KERB + FAR) / 2 - 0.12, 3.4, 0.24, ROAD)} />
        ))}
        {[-6, -12, -18, -24, -30, -36, -42, -48].map((y) => (
          <path key={y} d={quad((SIDE + ACROSS) / 2 - 0.12, y, 0.24, 3.4, ROAD)} />
        ))}
        {[0, 1, 2, 3, 4].flatMap((i) => [0, 0.75].map((off) => <path key={`${i} ${off}`} d={quad(SIDE + 0.7 + i * 1.3, KERB - 1.6 + off, 0.85, 0.3, ROAD)} />))}
      </g>

    </Figure>
  );
});

/** The one layer that is drawn again as the day goes by, so it is a drawing of its own. */
export function StreetShadows({ ref }: { ref: React.Ref<SVGPathElement> }) {
  const ground = React.useId();
  return (
    <svg viewBox="0 0 640 480">
      {/* past the pavements there is only sky, and no shadow falls on that */}
      <clipPath id={ground}>
        <path d={quad(-90, -5.4, 200, 120) + quad(7, -90, 140, 90)} />
      </clipPath>
      <g clipPath={`url(#${ground})`}>
        <path ref={ref} className="corner-shadows" />
      </g>
    </svg>
  );
}

/** What stands behind the shop. */
export const StreetBehind = React.memo(function StreetBehind() {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <Figure view={SHOP_VIEW} frame={frame} label="" accent="#cc2e1a" className="corner-town">
      <RightHouse />
      <Block x={16.7} y={-19} w={0.5} d={18.4} r={0.03} h={4} bevel={0.03} paint="beige" seat />
      <Block x={16.55} y={-19} w={0.8} d={18.4} r={0.03} z={4} h={0.25} bevel={0.05} paint="white" />

      <LeftHouse />
      <Tree {...TREES[0]} />
      <Block x={-31.6} y={3.2} w={30.7} d={0.6} r={0.03} h={2.6} bevel={0.03} paint="beige" seat />
      <Block x={-31.6} y={3.05} w={30.7} d={0.9} r={0.03} z={2.6} h={0.25} bevel={0.05} paint="white" />
      <Bike />
      <StreetLamp {...LAMPS[0]} />
    </Figure>
  );
});

/** What stands nearer than the shop. */
export const StreetBefore = React.memo(function StreetBefore() {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <Figure view={SHOP_VIEW} frame={frame} label="" accent="#cc2e1a" className="corner-town">
      <Beacon {...BEACONS[0]} />
      <StreetLamp {...LAMPS[1]} />
      <Tree {...TREES[1]} />
      <PillarBox />
      <Tree {...TREES[2]} />
      <Beacon {...BEACONS[1]} />
      <Tree {...TREES[3]} />
    </Figure>
  );
});

/* ————— after dark ————— */

const LIT_LEFT = [LEFT_WINDOWS[1], LEFT_WINDOWS[4], LEFT_WINDOWS[5], LEFT_WINDOWS[6]];
const LIT_RIGHT = [0, 3, 4, 7, 10].map((i) => RIGHT_WINDOWS[i]);

/** Light, laid over the street once the dark has been. `open` lights the shop as well. */
export const StreetGlow = React.memo(function StreetGlow({ open }: { open: boolean }) {
  const id = React.useId();
  const pool = (x: number, y: number, r: number) => {
    const [cx, cy] = at([x, y, 0]);
    return <ellipse key={`${x} ${y}`} cx={cx} cy={cy} rx={r * UNIT * 1.41} ry={r * UNIT * 0.71} fill={`url(#${id})`} />;
  };
  const halo = (x: number, y: number, z: number, r: number) => {
    const [cx, cy] = at([x, y, z]);
    return <circle key={`${x} ${y}`} cx={cx} cy={cy} r={r * UNIT} fill={`url(#${id})`} />;
  };
  const left = ({ x, y, w, h }: WindowSpot) => {
    const [px, py, pz] = [LEFT_HOUSE.x + x, LEFT_HOUSE.y + LEFT_HOUSE.d, LEFT_HOUSE.h - y];
    return line([at([px, py, pz]), at([px + w, py, pz]), at([px + w, py, pz - h]), at([px, py, pz - h])]);
  };
  const right = ({ x, y, w, h }: WindowSpot) => {
    const [px, py, pz] = [RIGHT_HOUSE.x + RIGHT_HOUSE.w, RIGHT_HOUSE.y + RIGHT_HOUSE.d - x, RIGHT_HOUSE.h - y];
    return line([at([px, py, pz]), at([px, py - w, pz]), at([px, py - w, pz - h]), at([px, py, pz - h])]);
  };
  return (
    <svg viewBox="0 0 640 480" aria-hidden="true">
      <radialGradient id={id}>
        <stop offset="0" stopColor="#ffd890" stopOpacity="0.75" />
        <stop offset="0.45" stopColor="#ffce7d" stopOpacity="0.26" />
        <stop offset="1" stopColor="#ffc56b" stopOpacity="0" />
      </radialGradient>
      {LAMPS.map(({ x, y }) => pool(x, y, 7))}
      <path d={[...LIT_LEFT.map(left), ...LIT_RIGHT.map(right)].join("")} fill="#ffd58a" opacity="0.85" />
      {LAMPS.map(({ x, y, tall }) => (
        <g key={x}>
          {halo(x, y, tall - 0.6, 4.4)}
          <circle cx={at([x, y, tall - 0.6])[0]} cy={at([x, y, tall - 0.6])[1]} r={UNIT * 0.6} fill="#fff1cf" />
        </g>
      ))}
      {BEACONS.map(({ x, y }) => (
        <g key={x}>
          {halo(x, y, 6.5, 2.4)}
          <circle cx={at([x, y, 6.5])[0]} cy={at([x, y, 6.5])[1]} r={UNIT * 0.6} fill="#ffb53d" />
        </g>
      ))}
      <g className="corner-glow-shop" data-open={open || undefined}>
        {pool(9, 6.4, 7.4)}
        {halo(6, 4, 5.2, 6)}
        {halo(14, 4, 4.6, 4.6)}
      </g>
    </svg>
  );
});
