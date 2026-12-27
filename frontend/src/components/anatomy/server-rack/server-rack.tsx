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
  Figure,
  type FigureBaseProps,
  Glare,
  Lamp,
  LiveText,
  OnFace,
  place,
  Recess,
  Screw,
  Shadow,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Point3 } from "@/components/anatomy/iso-kit";

export type ServerRackProps = FigureBaseProps & {
  /** up to four, top to bottom; blanking panels fill the rest */
  services?: string[];
  /** the display says this while everything is up */
  status?: string;
  /** and this, with the service's name after it, during a repair */
  fixing?: string;
};

const SERVICES = ["Website", "Payments", "Database", "Storage"];

/*
  A 12U network cabinet, 600 mm wide and 400 deep, holding 19 inch gear: 482.6 mm
  faceplates, 44.45 mm to a unit. One world unit is 50 mm, and everything below
  is given in millimetres.
*/
const mm = (value: number) => value / 50;
const U = mm(44.45);
const W = mm(600);
const D = mm(400);
const FEET = mm(30);
const FRAME = mm(40);
const H = U * 12 + mm(8) + FRAME * 2;
const TOP = FEET + H;
const FLOOR = FEET + FRAME + mm(4);

/** the rails the gear is screwed to stand a little inside the frame */
const RAIL = D - mm(14);
const FACE = RAIL + mm(9);
const PLATE = { x: mm(58.7), w: mm(482.6), h: U * 2 - mm(2) };
const BODY = { x: mm(80), w: mm(440), d: mm(350), h: U * 2 - mm(9) };
const REACH = mm(235);
const SLIDE = mm(8);
const EASE_OUT = mm(30);

const SLOTS = [3, 2, 1, 0].map((row) => FLOOR + row * U * 2);
const LABEL = { x: mm(58), y: mm(15), w: mm(230), h: mm(57) };
const BAY = { x: mm(302), y: mm(10), w: mm(98), h: mm(67) };
const PITCH = BAY.w / 6;
const DISPLAY = { x: mm(38), y: mm(13), w: mm(406), h: mm(62), deep: mm(5) };
const SWAP = mm(34);

const VIEW = viewOf(
  [...cornersOf(0, 0, 0, W, D, TOP), ...cornersOf(PLATE.x, D, SLOTS[2]!, PLATE.w, REACH + mm(20), U * 2)],
  22,
);

/* the story, in seconds */
const FAIL = 2.2;
const OUT = FAIL + 0.45;
const PULL = OUT + 1.05;
const PUSH = PULL + 0.65;
const FIXED = PUSH + 0.3;
const HOME = FIXED + 0.4;
const SEATED = HOME + 0.75;
const DURATION = 8.2;

const AMBER = "#ffab2e";
const GREEN = "#3ddc78";

/** everything in front of an upright opening whose top right corner is `corner` */
const mouth = (corner: Point3) => {
  const [x, y] = iso(corner, VIEW);
  const [fx, fy] = iso([corner[0] - 40, corner[1], corner[2]], VIEW);
  return pathOf([[fx, fy], [x, y], [x, y + 900], [fx, y + 900]], true);
};

const FRONT = pathOf(
  [iso([0, D, TOP], VIEW), iso([W, D, TOP], VIEW), iso([W, D, FEET], VIEW), iso([0, D, FEET], VIEW)],
  true,
);

/** the shade a drawn-out unit throws down the front of the rack */
const shadeOf = (z: number, out: number) => {
  const [x0, x1, z1] = [PLATE.x, PLATE.x + PLATE.w, z + PLATE.h];
  const [across, down] = [out * 0.28, out * 0.62];
  return pathOf(
    (
      [[x0, z], [x1, z1], [x1 + across, z1 - down], [x1 + across, z - down], [x0 + across, z - down]] as const
    ).map(([x, h]) => iso([x, FACE, h], VIEW)),
    true,
  );
};

const holes = (count: number, pitch: number, size: number, x: number, y: number) =>
  Array.from({ length: count }, (_, i) => `M${x} ${y + i * pitch}h${size}v${size}h${-size}Z`).join("");

/** staggered round holes, the way intake steel is punched */
const punched = (() => {
  const [step, rise, r] = [mm(7.4), mm(6.6), mm(2.5)];
  const [w, h] = [PITCH * 4 - mm(4), BAY.h - mm(3)];
  const rows = Math.floor(h / rise);
  return Array.from({ length: rows }, (_, row) => {
    const shift = row % 2 ? step / 2 : 0;
    const count = Math.floor((w - shift) / step);
    return Array.from({ length: count }, (_, i) => {
      const [x, y] = [step * (i + 0.5) + shift, rise * (row + 0.5) + mm(1)];
      return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
    }).join("");
  }).join("");
})();

/** a rolled groove in sheet steel: the cut, and the light on its lower lip */
function Groove({ d }: { d: string }) {
  return (
    <>
      <path d={d} fill="none" stroke="var(--rim)" strokeWidth={0.035} opacity={0.3} transform="translate(0.02 0.05)" />
      <path d={d} fill="none" stroke="var(--seam)" strokeWidth={0.045} />
    </>
  );
}

const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

function Ears({ h }: { h: number }) {
  const at = h > U * 1.5 ? [mm(14), h - mm(14)] : [h / 2];
  return at.map((y, i) => (
    <React.Fragment key={i}>
      <Screw x={mm(10)} y={y} r={mm(4.6)} turn={18 + i * 37} />
      <Screw x={PLATE.w - mm(10)} y={y} r={mm(4.6)} turn={52 - i * 31} />
    </React.Fragment>
  ));
}

/** a faceplate on the rails, and what is on it */
function Plate({ z, h, children }: { z: number; h: number; children?: React.ReactNode }) {
  return (
    <>
      <Block x={PLATE.x} y={RAIL} w={PLATE.w} d={FACE - RAIL} r={0.02} z={z} h={h} bevel={0} paint="black" />
      <OnFace face="left" at={[PLATE.x, FACE, z + h]} data-paint="black">
        <Ears h={h} />
        {children}
      </OnFace>
    </>
  );
}

/** a 2.5 inch drive in its carrier: a lamp, a grille, and the lever that pulls it */
function Drive({ x, z, lamp, move }: { x: number; z: number; lamp: string; move: React.Ref<SVGGElement> }) {
  const w = PITCH - mm(1.8);
  const h = BAY.h - mm(3);
  const id = React.useId();
  return (
    <>
      <clipPath id={id}>
        <path d={mouth([x + w, FACE, z + h])} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g ref={move}>
          <Block x={x} y={FACE - SWAP - mm(4)} w={w} d={SWAP + mm(4)} r={0.01} z={z} h={h} bevel={0} paint="charcoal" />
          <OnFace face="left" at={[x, FACE, z + h]} data-paint="charcoal">
            <circle cx={w / 2} cy={mm(7)} r={mm(2.7)} fill={lamp} />
            <path d={`M${w * 0.3} ${mm(15)}v${mm(20)}M${w * 0.7} ${mm(15)}v${mm(20)}`} stroke="var(--seam)" strokeWidth={mm(2)} />
            <g data-paint="steel">
              <rect x={mm(2.4)} y={h - mm(24)} width={w - mm(4.8)} height={mm(20)} rx={mm(1)} fill="var(--right)" />
              <path d={`M${mm(2.4)} ${h - mm(23.4)}h${w - mm(4.8)}`} stroke="var(--rim)" strokeWidth={mm(1.2)} opacity={0.8} />
            </g>
          </OnFace>
        </g>
      </g>
    </>
  );
}

/** the steel box behind a faceplate, with its lid and the rail along its side */
function Chassis({ z }: { z: number }) {
  const [back, top] = [RAIL - BODY.d, z + BODY.h];
  // how far back from the faceplate, in the lid's own axes
  const from = (value: number) => BODY.d - mm(value);
  const rail = BODY.h / 2;
  return (
    <>
      <Block x={BODY.x} y={back} w={BODY.w} d={BODY.d} r={0.02} z={z} h={BODY.h} bevel={0.03} paint="steel" />
      <OnFace face="top" at={[BODY.x, back, top]} data-paint="steel">
        <Groove d={`M0 ${from(46)}H${BODY.w}`} />
        <Screw x={mm(24)} y={from(23)} r={mm(4)} turn={24} />
        <Screw x={BODY.w - mm(24)} y={from(23)} r={mm(4)} turn={71} />
        <Recess face="top" x={BODY.w / 2 - mm(46)} y={from(122)} w={mm(92)} h={mm(34)} r={mm(5)} depth={mm(4)} paint="steel" floor="charcoal">
          <rect x={mm(12)} y={mm(8)} width={mm(68)} height={mm(14)} rx={mm(3)} fill="var(--top)" />
        </Recess>
      </OnFace>
      <OnFace face="right" at={[BODY.x + BODY.w, RAIL, top]} data-paint="steel">
        <rect y={rail - mm(15)} width={BODY.d} height={mm(30)} fill="var(--left)" />
        <path d={`M0 ${rail - mm(15)}h${BODY.d}M0 ${rail + mm(15)}h${BODY.d}`} stroke="var(--seam)" strokeWidth={mm(1.6)} />
        <path d={`M${mm(20)} ${rail}H${BODY.d}`} stroke="var(--seam)" strokeWidth={mm(6)} strokeDasharray={`${mm(14)} ${mm(26)}`} strokeLinecap="round" />
      </OnFace>
    </>
  );
}

/** the middle member of the slide: it follows at half the distance */
function Slide({ z }: { z: number }) {
  const [x, middle] = [BODY.x + BODY.w, z + BODY.h / 2];
  return (
    <>
      <Block x={x} y={RAIL - REACH} w={SLIDE} d={REACH} r={0.01} z={middle - mm(20)} h={mm(40)} bevel={0} paint="steel" />
      <OnFace face="right" at={[x + SLIDE, RAIL, middle + mm(20)]} data-paint="steel">
        <rect y={mm(12)} width={REACH} height={mm(16)} fill="var(--seam)" opacity={0.45} />
        <circle cx={mm(18)} cy={mm(20)} r={mm(4.5)} fill="var(--left)" />
      </OnFace>
    </>
  );
}

/** a bar handle: two stubs, then the bar that joins them */
function Handle({ x, z }: { x: number; z: number }) {
  const [w, h, off] = [mm(8), mm(54), mm(14)];
  return (
    <>
      <OnFace face="left" at={[x, FACE, z + h]}>
        <rect x={mm(5)} y={mm(4)} width={w} height={h} rx={mm(2)} fill="#000000" opacity={0.42} />
      </OnFace>
      {[z, z + h - w].map((at) => (
        <Block key={at} x={x} y={FACE} w={w} d={off} r={0.01} z={at} h={w} bevel={0} paint="steel" />
      ))}
      <Block x={x} y={FACE + off} w={w} d={w} r={mm(2.5)} z={z} h={h} bevel={mm(2)} paint="steel" />
    </>
  );
}

const HANDLES = [mm(40), mm(451)];
const PORTS = Array.from({ length: 12 }, (_, i) => mm(48 + i * 25 + (i > 5 ? 22 : 0)));
const CORDS = [1, 2, 4, 7, 8, 10];
/** the one patch cord that is yours */
const MINE = 4;
const PLUG = iso([PLATE.x + PORTS[MINE]! + mm(9), FACE + mm(12), 0], VIEW)[0];

function Ports({ h }: { h: number }) {
  return PORTS.map((x) => (
    <g key={x} transform={`translate(${x} ${h / 2 - mm(8)})`}>
      <g data-paint="steel">
        <rect width={mm(18)} height={mm(16)} rx={mm(1.4)} fill="var(--right)" />
        <path d={`M${mm(1)} ${mm(0.6)}h${mm(16)}`} stroke="var(--rim)" strokeWidth={mm(1.2)} opacity={0.7} />
      </g>
      <path d={`M${mm(3)} ${mm(3)}h${mm(12)}v${mm(8)}h${mm(-3)}v${mm(2.6)}h${mm(-6)}v${mm(-2.6)}h${mm(-3)}Z`} fill="#08090a" />
    </g>
  ));
}

/** a short patch cord from the panel to the switch right under it */
function Cord({ port, from, to, paint, hang }: { port: number; from: number; to: number; paint: "accent" | "grey"; hang?: React.Ref<SVGGElement> }) {
  const view = useView();
  const x = PLATE.x + PORTS[port]! + mm(9);
  const at = (y: number, z: number) => iso([x, FACE + mm(y), z], view).map((n) => n.toFixed(1)).join(" ");
  const line = `M${at(12, from)}C${at(34, from)} ${at(34, to)} ${at(12, to)}`;
  return (
    <g data-paint={paint}>
      {[to, from].map((z) => (
        <Block key={z} x={x - mm(6)} y={FACE} w={mm(12)} d={mm(13)} r={0.01} z={z - mm(5)} h={mm(10)} bevel={0} paint={paint} />
      ))}
      <g ref={hang}>
        <path d={line} fill="none" stroke="var(--seam)" strokeWidth={3.6} strokeLinecap="round" />
        <path d={line} fill="none" stroke="var(--left)" strokeWidth={2.4} strokeLinecap="round" />
        <path d={line} fill="none" stroke="var(--rim)" strokeWidth={0.7} strokeLinecap="round" opacity={0.7} transform="translate(-0.5 -0.4)" />
      </g>
    </g>
  );
}

/** a foot that screws up and down */
function Foot({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Cylinder x={x} y={y} radius={mm(24)} h={mm(12)} bevel={mm(3)} paint="rubber" />
      <Cylinder x={x} y={y} radius={mm(9)} z={mm(12)} h={mm(20)} bevel={0} paint="steel" />
    </>
  );
}

function Fan({ x, y }: { x: number; y: number }) {
  const r = mm(62);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="var(--seam)" />
      <circle r={r} fill="none" stroke="var(--rim)" strokeWidth={0.04} opacity={0.4} />
      <g fill="none" stroke="var(--left)" strokeWidth={mm(4)}>
        <circle r={r * 0.78} />
        <circle r={r * 0.54} />
        <path d={`M${-r} 0H${r}M0 ${-r}V${r}`} transform="rotate(45)" />
      </g>
      <circle r={r * 0.3} fill="var(--left)" />
      {[45, 135, 225, 315].map((turn) => (
        <g key={turn} transform={`rotate(${turn}) translate(${r * 1.24} 0)`}>
          <Screw x={0} y={0} r={mm(4)} turn={turn / 2} />
        </g>
      ))}
    </g>
  );
}

type Refs = {
  back: SVGGElement | null;
  front: SVGGElement | null;
  middle: SVGGElement | null;
  group: SVGGElement | null;
  shade: SVGPathElement | null;
  floor: SVGGElement | null;
  lamp: SVGGElement | null;
  drives: (SVGGElement | null)[];
};
const noRefs = (): Refs => ({ back: null, front: null, middle: null, group: null, shade: null, floor: null, lamp: null, drives: [] });

export function ServerRack({
  services = SERVICES,
  status = "All systems normal",
  fixing = "Fixing",
  accent = "#2f7bff",
  playing = true,
  ...rest
}: ServerRackProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const units = React.useRef<Refs[]>(SLOTS.map(noRefs));
  const cord = React.useRef<SVGGElement>(null);
  const parts = useParts();
  const id = React.useId();
  const [down, setDown] = React.useState(false);
  const [picked, setPicked] = React.useState<number | null>(null);
  // a unit that was still out when somebody picked another one
  const left = React.useRef<{ unit: number; out: number } | null>(null);
  const reached = React.useRef<number[]>([]);

  const names = services.length ? services.slice(0, 4) : [""];
  const faulty = Math.min(picked ?? 1, names.length - 1);
  const repair = `${fixing} ${names[faulty]}`.trim();
  const baysOf = (unit: number) => (unit % 2 ? [0, 1, 2, 3, 4, 5] : [4, 5]);
  const bad = 5;

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: 1,
    playing,
    parts,
    draw: (now) => {
      const story = during(now, OUT, 0.8) - during(now, HOME, SEATED - HOME);
      // it lands on its stops, gives a hair, and sits
      const give = 0.05 * Math.sin(Math.PI * during(now, SEATED - 0.06, 0.26, ease.linear));
      if (now < FAIL - 0.05 || now > FAIL + 0.6) left.current = null;

      names.forEach((_, i) => {
        const unit = units.current[i]!;
        const mine = i === faulty;
        const lean = Math.max(-0.1, parts.at(`unit${i}`) - parts.at(`push${i}`) * 0.8) * EASE_OUT;
        const carried = left.current?.unit === i ? left.current.out * (1 - during(now, FAIL, 0.45, ease.out)) : 0;
        const run = mine ? story * REACH + give : 0;
        const out = Math.max(0, carried, run + lean * (1 - run / REACH));
        reached.current[i] = out;
        place(unit.back, VIEW, [0, out, 0]);
        place(unit.front, VIEW, [0, out, 0]);
        place(unit.middle, VIEW, [0, out / 2, 0]);
        if (unit.shade) {
          unit.shade.setAttribute("d", shadeOf(SLOTS[i]!, out));
          unit.shade.style.opacity = String(Math.min(1, out / mm(14)) * 0.5);
        }
        if (unit.floor) unit.floor.style.opacity = String((out / REACH) * 0.5);

        const ill = mine && now >= FAIL && now < FIXED;
        unit.group?.style.setProperty("--lamp", ill ? AMBER : GREEN);
        if (unit.lamp) {
          // it stutters once as it goes, and comes back up slowly
          const stutter = during(now, FAIL, 0.05) - during(now, FAIL + 0.14, 0.05) + during(now, FAIL + 0.24, 0.05) - during(now, FAIL + 0.36, 0.08);
          const wake = now >= FIXED ? during(now, FIXED, 0.3, ease.out) : 1;
          unit.lamp.style.opacity = String(mine ? Math.min(1 - stutter, wake) : 1);
        }
        baysOf(i).forEach((bay) => {
          const swap = mine && bay === bad ? during(now, PULL, 0.35, ease.out) - during(now, PUSH, 0.3) : 0;
          place(unit.drives[bay], VIEW, [0, mm(1.5) + Math.max(swap * SWAP, parts.at(`drive${i}-${bay}`) * mm(13)), 0]);
        });
      });

      // both ends are plugged in, so only the loop between them swings
      const swing = 1 + parts.at("cord") * 0.4;
      cord.current?.setAttribute("transform", `matrix(${swing} 0 0 1 ${PLUG * (1 - swing)} 0)`);

      const isDown = now >= FAIL + 0.1 && now < SEATED;
      if (isDown !== down) setDown(isDown);
    },
  });

  const again = (unit: number) => {
    const out = reached.current[unit] ?? 0;
    const was = reached.current[faulty] ?? 0;
    left.current = unit === faulty ? { unit, out } : { unit: faulty, out: was };
    setPicked(unit);
    jump(FAIL);
  };

  const panel = FLOOR + U * 9;
  const network = FLOOR + U * 8;
  const slim = U - mm(2);
  const screen = FLOOR + U * 10;

  return (
    <Figure
      {...rest}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A server cabinet running ${names.filter(Boolean).join(", ")}. ${status}. One unit slides out for a repair: ${repair}`}
      layer={
        <LiveText
          face="left"
          at={[PLATE.x + DISPLAY.x + mm(16), FACE - DISPLAY.deep, screen + PLATE.h - DISPLAY.y]}
          width={DISPLAY.w - mm(38)}
          height={DISPLAY.h}
          size={mm(42)}
          weight={600}
          stretch={96}
        >
          {down ? repair : status}
        </LiveText>
      }
    >
      <defs>
        <clipPath id={`${id}front`}>
          <path d={FRONT} />
        </clipPath>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={0.1} />
      {names.map((_, i) => (
        <g key={i} ref={(el) => void (units.current[i]!.floor = el)} style={{ opacity: 0, filter: "blur(6px)" }}>
          <Cast x={PLATE.x + mm(20)} y={D - mm(40)} w={PLATE.w - mm(20)} d={REACH * 0.62} z={0} />
        </g>
      ))}
      <Foot x={mm(48)} y={D - mm(48)} />
      <Foot x={W - mm(48)} y={mm(48)} />
      <Foot x={W - mm(48)} y={D - mm(48)} />

      {/* the cabinet: a powder-coated steel shell, open at the front */}
      <Block x={0} y={0} w={W} d={D} r={mm(6)} z={FEET} h={H} bevel={0.06} paint="charcoal" />
      <OnFace face="top" at={[0, 0, TOP]} data-paint="charcoal">
        <Groove d={box(mm(60), mm(90), mm(480), mm(220))} />
        <Fan x={mm(185)} y={mm(200)} />
        <Fan x={mm(415)} y={mm(200)} />
      </OnFace>
      <OnFace face="right" at={[W, D, TOP]} data-paint="charcoal">
        <Groove d={box(mm(26), mm(26), D - mm(52), H - mm(52))} />
        {Array.from({ length: 9 }, (_, i) => (
          <Recess key={i} face="right" x={mm(88 + i * 26)} y={mm(66)} w={mm(12)} h={mm(84)} r={mm(6)} depth={mm(5)} paint="charcoal" floor="rubber" />
        ))}
        <g transform={`translate(${D / 2} ${H - mm(70)})`}>
          <circle r={mm(14)} fill="var(--seam)" />
          <g data-paint="steel">
            <circle r={mm(12)} fill="var(--right)" />
            <circle r={mm(11)} cx={mm(-0.8)} cy={mm(-0.8)} fill="var(--left)" />
            <path d={`M0 ${mm(-6)}V${mm(6)}`} stroke="var(--seam)" strokeWidth={mm(4)} strokeLinecap="round" />
          </g>
        </g>
      </OnFace>
      <OnFace face="left" at={[0, D, TOP]} data-paint="charcoal">
        <Recess face="left" x={FRAME} y={FRAME} w={W - FRAME * 2} h={H - FRAME * 2} r={0.03} depth={D - RAIL} paint="charcoal" floor="rubber">
          {[PLATE.x - FRAME, PLATE.x + PLATE.w - FRAME - mm(21)].map((x) => (
            <g key={x} data-paint="steel">
              <rect x={x} width={mm(21)} height={H - FRAME * 2} fill="var(--right)" />
              <path d={holes(36, U / 3, mm(8.5), x + mm(6), mm(7))} fill="#08090a" />
            </g>
          ))}
        </Recess>
      </OnFace>

      {/* low to high, so a unit that is out is drawn over the ones under it */}
      {SLOTS.map((z, i) => {
        if (i < names.length) return null;
        return (
          <Plate key={i} z={z} h={PLATE.h}>
            {[0, 1, 2].map((row) => (
              <Recess key={row} face="left" x={mm(52)} y={mm(26 + row * 14)} w={PLATE.w - mm(104)} h={mm(6)} r={mm(3)} depth={mm(3)} paint="black" floor="rubber" />
            ))}
          </Plate>
        );
      }).reverse()}
      {names
        .map((name, i) => {
          const z = SLOTS[i]!;
          const under = z + mm(3);
          const top = under + BODY.h;
          const right = BODY.x + BODY.w;
          const bays = baysOf(i);
          return (
            <React.Fragment key={i}>
              <g clipPath={`url(#${id}front)`} style={{ pointerEvents: "none" }}>
                <path ref={(el) => void (units.current[i]!.shade = el)} className="figure-cast" />
              </g>
              <g
                ref={(el) => void (units.current[i]!.group = el)}
                {...parts.hover(`unit${i}`, FEEL.heavy)}
                onPointerDown={() => parts.to(`push${i}`, 1, FEEL.key)}
                onPointerUp={() => parts.to(`push${i}`, 0, FEEL.solid)}
                onPointerLeave={() => {
                  parts.to(`unit${i}`, 0, FEEL.heavy);
                  parts.to(`push${i}`, 0, FEEL.solid);
                }}
                onClick={() => again(i)}
                style={{ cursor: "pointer" }}
              >
                {/* stays put, so the pointer never loses the unit it is moving */}
                <OnFace face="left" at={[PLATE.x, FACE, z + U * 2]}>
                  <rect width={PLATE.w} height={U * 2} fill="transparent" />
                </OnFace>
                <clipPath id={`${id}body${i}`}>
                  <path d={mouth([right, RAIL, top])} />
                </clipPath>
                <clipPath id={`${id}slide${i}`}>
                  <path d={mouth([right + SLIDE, RAIL, top])} />
                </clipPath>
                <g clipPath={`url(#${id}body${i})`}>
                  <g ref={(el) => void (units.current[i]!.back = el)}>
                    <Chassis z={under} />
                  </g>
                </g>
                <g clipPath={`url(#${id}slide${i})`}>
                  <g ref={(el) => void (units.current[i]!.middle = el)}>
                    <Slide z={under} />
                  </g>
                </g>
                <g ref={(el) => void (units.current[i]!.front = el)}>
                  <Plate z={z} h={PLATE.h}>
                    <Recess face="left" {...LABEL} r={mm(3)} depth={mm(1.5)} paint="black" floor="paper">
                      <Words x={mm(13)} y={LABEL.h / 2} width={LABEL.w - mm(28)} size={mm(43)} weight={640} stretch={98}>
                        {name}
                      </Words>
                    </Recess>
                    <Recess face="left" x={BAY.x - mm(2)} y={BAY.y - mm(2)} w={BAY.w + mm(4)} h={BAY.h + mm(4)} r={mm(2)} depth={mm(2)} paint="black" floor="rubber" />
                    {bays[0] ? <path d={punched} transform={`translate(${BAY.x + mm(2)} ${BAY.y})`} fill="#000000" /> : null}
                    <Lamp x={mm(414)} y={mm(25)} r={mm(5.4)} color="var(--lamp)" ref={(el) => void (units.current[i]!.lamp = el)} />
                    <g transform={`translate(${mm(414)} ${mm(58)})`} data-paint="steel">
                      <circle r={mm(8)} fill="#000000" />
                      <circle r={mm(6.4)} fill="var(--right)" />
                      <circle r={mm(5.6)} cx={mm(-0.5)} cy={mm(-0.6)} fill="var(--left)" />
                    </g>
                  </Plate>
                  {bays.map((bay) => {
                    const x = PLATE.x + BAY.x + bay * PITCH + mm(0.9);
                    const foot = z + PLATE.h - BAY.y - BAY.h + mm(1.5);
                    return (
                      <g key={bay} {...parts.hover(`drive${i}-${bay}`, FEEL.solid)}>
                        <OnFace face="left" at={[x - mm(0.9), FACE, foot + BAY.h]}>
                          <rect width={PITCH} height={BAY.h} fill="transparent" />
                        </OnFace>
                        <Drive x={x} z={foot} lamp={bay === bad ? "var(--lamp)" : GREEN} move={(el) => void (units.current[i]!.drives[bay] = el)} />
                      </g>
                    );
                  })}
                  {HANDLES.map((x) => (
                    <Handle key={x} x={PLATE.x + x} z={z + mm(25)} />
                  ))}
                </g>
              </g>
            </React.Fragment>
          );
        })
        .reverse()}

      {/* the switch, the patch panel over it, and the cords that join them */}
      <Plate z={network} h={slim}>
        <Ports h={slim} />
        {[0, 1].map((i) => (
          <circle key={i} cx={mm(420 + i * 13)} cy={slim / 2} r={mm(3)} fill={GREEN} />
        ))}
      </Plate>
      <Plate z={panel} h={slim}>
        <Ports h={slim} />
      </Plate>
      <g {...parts.hover("cord", FEEL.loose)}>
        {CORDS.map((port) => (
          <Cord key={port} port={port} from={panel + slim / 2} to={network + slim / 2} paint={port === MINE ? "accent" : "grey"} hang={port === MINE ? cord : undefined} />
        ))}
      </g>

      <Plate z={screen} h={PLATE.h}>
        <Recess face="left" x={DISPLAY.x} y={DISPLAY.y} w={DISPLAY.w} h={DISPLAY.h} r={mm(4)} depth={DISPLAY.deep} paint="black" floor="glass">
          <Glare w={DISPLAY.w} h={DISPLAY.h} from={0.6} />
        </Recess>
      </Plate>
    </Figure>
  );
}
