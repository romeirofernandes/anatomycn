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
  Seam,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, sideSeam, type Point3 } from "@/components/anatomy/iso-kit";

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
  Based on the DIGITUS Unique DN-19 12-U-SW (600 × 450 × 643 mm), door off,
  on levelling feet. 50 mm per world unit. The gear is 482.6 mm wide, 44.45 mm per U.
*/
const mm = (value: number) => value / 50;
const U = mm(44.45);
const W = mm(600);
const D = mm(450);
const FEET = mm(30);
const H = mm(643);
const FRAME = (H - U * 12 - mm(8)) / 2;
const TOP = FEET + H;
const FLOOR = FEET + FRAME + mm(4);

/** the rails the gear is screwed to stand a little inside the frame */
const RAIL = D - mm(14);
const FACE = RAIL + mm(5);
const PLATE = { x: mm(58.7), w: mm(482.6), h: U * 2 - mm(2) };
const BODY = { x: mm(80), w: mm(440), d: mm(350), h: U * 2 - mm(9) };
const REACH = mm(235);
const SLIDE = mm(8);
const EASE_OUT = mm(19);

const SLOTS = [3, 2, 1, 0].map((row) => FLOOR + row * U * 2);
const LABEL = { x: mm(64), y: mm(20), w: mm(222), h: mm(47) };
const BAY = { x: mm(302), y: mm(10), w: mm(98), h: mm(67) };
const PITCH = BAY.w / 6;
const DISPLAY = { x: mm(38), y: mm(15), w: mm(376), h: mm(58), deep: mm(4) };
const SWAP = mm(36);
const LAST_BAY = 5;
const baysOf = (unit: number) => (unit % 2 ? [0, 1, 2, 3, 4, 5] : [4, 5]);

const VIEW = viewOf(
  [...cornersOf(0, 0, 0, W, D, TOP), ...cornersOf(PLATE.x, D, FLOOR, PLATE.w, REACH + mm(20), U * 2)],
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

// Three square cage-nut holes per U. The gap across a U boundary is shorter.
const railHoles = Array.from({ length: 12 }, (_, unit) =>
  [6.35, 22.225, 38.1].map((offset) => box(mm(6), U * unit + mm(offset - 0.75), mm(9.5), mm(9.5))).join(""),
).join("");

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

/** a cable or a bar in the outline, with its ends closed */
function Bar({ d, width }: { d: string; width: number }) {
  const line = (part: string, strokeWidth: number) => <path d={d} data-tube={part} fill="none" style={{ strokeWidth, strokeLinecap: "round" }} />;
  return (
    <g>
      {line("edge", width)}
      {line("core", width - 2.2)}
    </g>
  );
}

/** the same steel in the outline: a few holes, big enough to be holes */
const mesh = [0, 1, 2, 3]
  .flatMap((row) =>
    [0, 1, 2].map((i) => {
      const [x, y, r] = [BAY.x + PITCH * 4 * ((i + 0.65) / 3.3), BAY.y + BAY.h * ((row + 0.65) / 4.3), mm(4)];
      return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
    }),
  )
  .join("");

/** a screw this small is a dot in the outline */
function Fix(props: React.ComponentProps<typeof Screw>) {
  if (useOutline()) return <circle cx={props.x} cy={props.y} r={mm(6)} fill="var(--left)" />;
  return <Screw {...props} />;
}

/** a rolled groove in sheet steel: the cut, and the light on its lower lip */
function Groove({ d }: { d: string }) {
  return (
    <>
      <path data-shade="" d={d} fill="none" stroke="var(--rim)" strokeWidth={0.035} opacity={0.3} transform="translate(0.02 0.05)" />
      <path d={d} fill="none" stroke="var(--seam)" strokeWidth={0.045} />
    </>
  );
}

function box(x: number, y: number, w: number, h: number) {
  return `M${x} ${y}h${w}v${h}h${-w}Z`;
}

/** The ears only cover the centre fixing in each U. */
function Plate({ z, h, children }: { z: number; h: number; children?: React.ReactNode }) {
  const ear = mm(19);
  const mounts = h > U ? [U / 2, U * 1.5] : [U / 2];
  // in lines a panel is one flat sheet, as tall as its slot, so two neighbours share an edge
  if (useOutline())
    return (
      <OnFace face="left" at={[PLATE.x, FACE, z + h]} data-paint="black">
        <rect y={mm(-2)} width={PLATE.w} height={h + mm(2)} fill="var(--left)" style={{ "--line-width": 1.15 } as React.CSSProperties} />
        {mounts.flatMap((offset) => [ear / 2, PLATE.w - ear / 2].map((x) => <circle key={x + offset} cx={x} cy={h - offset} r={mm(5.5)} fill="var(--left)" />))}
        {children}
      </OnFace>
    );
  const ears = (x: number) => mounts.map((offset) => (
    <React.Fragment key={offset}>
      <Block x={x} y={RAIL} w={ear} d={FACE - RAIL} r={0.02} z={z + offset - mm(11)} h={mm(22)} bevel={0} paint="black" />
      <OnFace face="left" at={[x, FACE, z + offset]} data-paint="black">
        <Fix x={ear / 2} y={0} r={mm(5.2)} turn={Math.round((z + offset + x) * 50)} />
      </OnFace>
    </React.Fragment>
  ));
  return (
    <>
      {ears(PLATE.x)}
      <Block x={PLATE.x + ear} y={RAIL} w={PLATE.w - ear * 2} d={FACE - RAIL} r={0.02} z={z} h={h} bevel={0} paint="black" />
      {ears(PLATE.x + PLATE.w - ear)}
      <OnFace face="left" at={[PLATE.x, FACE, z + h]} data-paint="black">
        {children}
      </OnFace>
    </>
  );
}

/** a 2.5 inch drive in its carrier: a lamp, a grille, and the lever that pulls it */
function Drive({ x, z, lamp, move }: { x: number; z: number; lamp: string; move: React.Ref<SVGGElement> }) {
  const outline = useOutline();
  const w = outline ? PITCH : PITCH - mm(1.8);
  const h = outline ? BAY.h : BAY.h - mm(3);
  const id = React.useId();
  return (
    <>
      <clipPath id={id}>
        <path d={mouth([x + w, FACE, z + h])} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g ref={move}>
          <Block x={x} y={FACE - SWAP - mm(4)} w={w} d={SWAP + mm(4)} r={0.01} z={z} h={h} bevel={0} paint="charcoal" />
          {outline ? (
            <OnFace face="left" at={[x, FACE, z + h]} data-paint="charcoal">
              <path d={`M0 ${h - mm(22)}h${w}`} fill="none" stroke="var(--seam)" />
            </OnFace>
          ) : null}
          <OnFace face="left" at={[x, FACE, z + h]} data-paint="charcoal" data-shade="">
            <circle cx={w / 2} cy={mm(7)} r={mm(2.7)} fill={lamp} />
            <path d={`M${w * 0.3} ${mm(15)}v${mm(20)}M${w * 0.7} ${mm(15)}v${mm(20)}`} stroke="var(--seam)" strokeWidth={mm(2)} />
            <g data-paint="steel">
              <rect x={mm(2.4)} y={h - mm(24)} width={w - mm(4.8)} height={mm(20)} rx={mm(1)} fill="var(--right)" />
              <path d={`M${mm(2.4)} ${h - mm(23.4)}h${w - mm(4.8)}`} stroke="var(--rim)" strokeWidth={mm(1.2)} opacity={0.8} />
              <path d={`M${mm(4)} ${h - mm(13)}h${w - mm(8)}m0 ${mm(4)}h${mm(8) - w}`} stroke="var(--seam)" strokeWidth={mm(1.5)} />
            </g>
          </OnFace>
          <OnFace face="right" at={[x + w, FACE, z + h]} data-paint="steel" data-shade="">
            <rect x={mm(8)} width={SWAP} height={h} fill="var(--right)" />
            <Fix x={mm(20)} y={mm(12)} r={mm(3.5)} />
            <Fix x={mm(20)} y={h - mm(12)} r={mm(3.5)} turn={65} />
          </OnFace>
        </g>
      </g>
    </>
  );
}

/** the steel box behind a faceplate, with its lid and the rail along its side */
function Chassis({ z }: { z: number }) {
  const outline = useOutline();
  const [back, top] = [RAIL - BODY.d, z + BODY.h];
  // how far back from the faceplate, in the lid's own axes
  const from = (value: number) => BODY.d - mm(value);
  const rail = BODY.h / 2;
  return (
    <>
      <Block x={BODY.x} y={back} w={BODY.w} d={BODY.d} r={0.02} z={z} h={BODY.h} bevel={0.03} paint="steel" />
      <OnFace face="top" at={[BODY.x, back, top]} data-paint="steel">
        <Groove d={`M0 ${from(46)}H${BODY.w}`} />
        {[32, 292].map((x) => (
          <g key={x} transform={`translate(${mm(x)} ${from(192)})`}>
            {outline ? <path d={[0, 1, 2, 3, 4, 5].map((i) => `M${mm(22 * i)} 0v${mm(42)}`).join("")} fill="none" stroke="var(--seam)" /> : null}
            {Array.from({ length: outline ? 0 : 12 }, (_, i) => (
              <rect key={i} x={mm(10 * i)} width={mm(5)} height={mm(42)} rx={mm(2.5)} fill="var(--seam)" />
            ))}
          </g>
        ))}
        <Fix x={mm(24)} y={from(23)} r={mm(4)} turn={24} />
        <Fix x={BODY.w - mm(24)} y={from(23)} r={mm(4)} turn={71} />
        <Recess face="top" x={BODY.w / 2 - mm(46)} y={from(122)} w={mm(92)} h={mm(34)} r={mm(5)} depth={mm(4)} paint="steel" floor="charcoal">
          <rect data-shade="" x={mm(12)} y={mm(8)} width={mm(68)} height={mm(14)} rx={mm(3)} fill="var(--top)" />
        </Recess>
      </OnFace>
      <OnFace face="right" at={[BODY.x + BODY.w, RAIL, top]} data-paint="steel">
        <rect y={rail - mm(15)} width={BODY.d} height={mm(30)} fill="var(--left)" />
        <path data-shade="" d={`M0 ${rail - mm(15)}h${BODY.d}M0 ${rail + mm(15)}h${BODY.d}`} stroke="var(--seam)" strokeWidth={mm(1.6)} />
        <path data-shade="" d={`M${mm(20)} ${rail}H${BODY.d}`} stroke="var(--seam)" strokeWidth={mm(6)} strokeDasharray={`${mm(14)} ${mm(26)}`} strokeLinecap="round" />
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
        <rect data-shade="" y={mm(12)} width={REACH} height={mm(16)} fill="var(--seam)" opacity={0.45} />
        <circle data-shade="" cx={mm(18)} cy={mm(20)} r={mm(4.5)} fill="var(--left)" />
      </OnFace>
    </>
  );
}

/** a bar handle: two stubs, then the bar that joins them */
function Handle({ x, z }: { x: number; z: number }) {
  const [w, h, off] = [mm(8), mm(54), mm(14)];
  if (useOutline()) {
    const at = (y: number, up: number) => iso([x + w / 2, FACE + y, z + up], VIEW);
    return <Bar d={pathOf([at(0, w / 2), at(off, w / 2), at(off, h - w / 2), at(0, h - w / 2)])} width={4.4} />;
  }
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

const HANDLES = [mm(40), mm(446)];
const PORTS = Array.from({ length: 12 }, (_, i) => mm(48 + i * 25 + (i > 5 ? 22 : 0)));
const CORDS = [1, 2, 4, 7, 8, 10];
/* two of them would run into the one beside them in the outline */
const SPARE = [2, 8];
/** the one patch cord that is yours */
const MINE = 4;
const PLUGS = PORTS.map((x) => iso([PLATE.x + x + mm(9), FACE + mm(12), 0], VIEW)[0]);

function Ports({ h }: { h: number }) {
  if (useOutline())
    return PORTS.map((x, i) => (
      <g key={x} data-paint={i === MINE ? "accent" : "steel"}>
        <rect x={x + mm(2)} y={h / 2 - mm(7.5)} width={mm(14)} height={mm(15)} rx={mm(1.4)} fill="var(--right)" />
      </g>
    ));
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
  const outline = useOutline();
  if (outline && SPARE.includes(port)) return null;
  const line = `M${at(12, from)}C${at(34, from)} ${at(34, to)} ${at(12, to)}`;
  return (
    <g data-paint={paint}>
      {(outline ? [] : [to, from]).map((z) => (
        <Block key={z} x={x - mm(6)} y={FACE} w={mm(12)} d={mm(13)} r={0.01} z={z - mm(5)} h={mm(10)} bevel={0} paint={paint} />
      ))}
      <path data-tube="hit" d={line} fill="none" stroke="transparent" strokeWidth={7} pointerEvents="stroke" />
      <g ref={hang} pointerEvents="none">
        {outline ? <Bar d={`M${at(0, from)}C${at(34, from)} ${at(34, to)} ${at(0, to)}`} width={4.6} /> : null}
        <path data-shade="" d={line} fill="none" stroke="var(--seam)" strokeWidth={3.6} strokeLinecap="round" />
        <path data-shade="" d={line} fill="none" stroke="var(--left)" strokeWidth={2.4} strokeLinecap="round" />
        <path data-shade="" d={line} fill="none" stroke="var(--rim)" strokeWidth={0.7} strokeLinecap="round" opacity={0.7} transform="translate(-0.5 -0.4)" />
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
  if (useOutline())
    return (
      <g transform={`translate(${x} ${y})`}>
        {[62, 41, 19].map((radius) => <circle key={radius} r={mm(radius)} fill="var(--top)" />)}
        {[45, 135, 225, 315].map((turn) => <path key={turn} d={`M${mm(19)} 0H${r}`} transform={`rotate(${turn})`} fill="none" stroke="var(--top)" />)}
      </g>
    );
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="var(--seam)" stroke="var(--rim)" strokeWidth={mm(1.5)} />
      <g data-paint="black">
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 360 / 7})`} d="M0 -.28Q-.8 -.68 -.24 -1.13Q.18 -1.2 .51 -.99Q0 -.86 .12 -.28Z" fill="var(--left)" />
        ))}
        <circle r={mm(19)} fill="var(--top)" stroke="var(--seam)" strokeWidth={mm(2)} />
      </g>
      <g fill="none" stroke="var(--top)" strokeWidth={mm(3.5)}>
        <path d={`M${-r} 0H${r}M0 ${-r}V${r}`} transform="rotate(45)" />
        {[21, 31, 41, 51, 60].map((radius) => <circle key={radius} r={mm(radius)} />)}
      </g>
      {[45, 135, 225, 315].map((turn) => (
        <g key={turn} transform={`rotate(${turn}) translate(${r * 1.24} 0)`}>
          <Fix x={0} y={0} r={mm(4)} turn={turn / 2} />
        </g>
      ))}
    </g>
  );
}

function unitRefs() {
  return {
    back: React.createRef<SVGGElement>(),
    front: React.createRef<SVGGElement>(),
    middle: React.createRef<SVGGElement>(),
    group: React.createRef<SVGGElement>(),
    hit: React.createRef<SVGGElement>(),
    shade: React.createRef<SVGPathElement>(),
    lip: React.createRef<SVGRectElement>(),
    floor: React.createRef<SVGGElement>(),
    lamp: React.createRef<SVGGElement>(),
    drives: Array.from({ length: LAST_BAY + 1 }, () => React.createRef<SVGGElement>()),
  };
}

export function ServerRack({
  services = SERVICES,
  status = "All systems normal",
  fixing = "Fixing",
  accent = "#2f7bff",
  playing = true,
  outline = false,
  ...rest
}: ServerRackProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const [units] = React.useState(() => SLOTS.map(unitRefs));
  const [cords] = React.useState(() => PORTS.map(() => React.createRef<SVGGElement>()));
  const parts = useParts();
  const id = React.useId();
  const [down, setDown] = React.useState(false);
  const [picked, setPicked] = React.useState<number | null>(null);
  // A second click can interrupt a repair anywhere along the rails.
  const left = React.useRef<number[]>([]);
  const reached = React.useRef<number[]>([]);

  const names = services.length ? services.slice(0, 4) : [""];
  const faulty = Math.min(picked ?? 1, names.length - 1);
  const repair = `${fixing} ${names[faulty]}`.trim();
  const spoken = names.filter(Boolean).join(", ");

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
      if (left.current.length && (now < FAIL || now >= OUT)) left.current = [];

      names.forEach((_, i) => {
        const unit = units[i]!;
        const mine = i === faulty;
        const hover = parts.at(`unit${i}`);
        const press = Math.max(0, (parts.at(`push${i}`) - 0.35) / 0.65);
        const lean = Math.max(0, hover - press * 0.8) * EASE_OUT;
        const carried = (left.current[i] ?? 0) * (1 - during(now, FAIL, OUT - FAIL, ease.out));
        const run = mine ? story * REACH + give : 0;
        const out = Math.max(0, carried, run + lean * (1 - run / REACH));
        reached.current[i] = out;
        // Only the timed repair moves the hit targets. A spring must never move its own target.
        place(unit.hit.current, VIEW, [0, Math.max(carried, run), 0]);
        place(unit.back.current, VIEW, [0, out, 0]);
        place(unit.front.current, VIEW, [0, out, 0]);
        place(unit.middle.current, VIEW, [0, out / 2, 0]);
        unit.lip.current?.setAttribute("transform", `scale(1 ${Math.min(1, out / mm(58))})`);
        if (unit.shade.current) {
          unit.shade.current.setAttribute("d", shadeOf(SLOTS[i]!, out));
          unit.shade.current.style.opacity = String(Math.min(1, out / mm(14)) * 0.5);
        }
        if (unit.floor.current) unit.floor.current.style.opacity = String((out / REACH) * 0.5);

        const ill = mine && now >= FAIL && now < FIXED;
        unit.group.current?.style.setProperty("--lamp", ill ? AMBER : GREEN);
        if (unit.lamp.current) {
          // it stutters once as it goes, and comes back up slowly
          const stutter = during(now, FAIL, 0.05) - during(now, FAIL + 0.14, 0.05) + during(now, FAIL + 0.24, 0.05) - during(now, FAIL + 0.36, 0.08);
          const wake = now >= FIXED ? during(now, FIXED, 0.3, ease.out) : 1;
          const light = ill ? 1 : 0.72 + hover * 0.28;
          unit.lamp.current.style.opacity = String(light * (mine ? Math.min(1 - stutter, wake) : 1));
        }
        baysOf(i).forEach((bay) => {
          const swap = mine && bay === LAST_BAY ? during(now, PULL, 0.35, ease.out) - during(now, PUSH, 0.3) : 0;
          place(unit.drives[bay]?.current, VIEW, [0, (outline ? 0 : mm(1.5)) + Math.max(swap * SWAP, parts.at(`drive${i}-${bay}`) * mm(13)), 0]);
        });
      });

      // both ends are plugged in, so only the loop between them swings
      CORDS.forEach((port) => {
        const swing = 1 + parts.at(`cord${port}`) * 0.45;
        cords[port]?.current?.setAttribute("transform", `matrix(${swing} 0 0 1 ${PLUGS[port]! * (1 - swing)} 0)`);
      });

      const isDown = now >= FAIL + 0.1 && now < SEATED;
      if (isDown !== down) setDown(isDown);
    },
  });

  const again = (unit: number) => {
    left.current = reached.current.slice(0, names.length);
    setPicked(unit);
    jump(FAIL);
  };

  // drives touch their frame in the outline: one line between two parts
  const lap = outline ? 0 : mm(2);
  const panel = FLOOR + U * 9;
  const network = FLOOR + U * 8;
  const slim = U - mm(2);
  const screen = FLOOR + U * 10;

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={[`Server cabinet${spoken ? ` running ${spoken}` : ""}`, status, "One unit slides out for repair", repair].filter(Boolean).join(". ")}
      layer={
        <LiveText
          face="left"
          at={[PLATE.x + DISPLAY.x + mm(16), FACE - DISPLAY.deep, screen + PLATE.h - DISPLAY.y]}
          width={DISPLAY.w - mm(38)}
          height={DISPLAY.h}
          size={mm(34)}
          weight={600}
          stretch={102}
        >
          {down ? repair : status}
        </LiveText>
      }
    >
      <defs>
        <linearGradient id={`${id}lip`} x1="0" y1="0" x2="0" y2="1">
          <stop stopOpacity={0.5} />
          <stop offset="1" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`${id}front`}>
          <path d={FRONT} />
        </clipPath>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={0.1} />
      {names.map((_, i) => (
        <g key={i} ref={units[i]!.floor} style={{ opacity: 0, filter: "blur(6px)" }}>
          <Cast x={PLATE.x + mm(20)} y={D - mm(40)} w={PLATE.w - mm(20)} d={REACH * 0.62} z={0} />
        </g>
      ))}
      <Foot x={mm(48)} y={D - mm(48)} />
      <Foot x={W - mm(48)} y={mm(48)} />
      <Foot x={W - mm(48)} y={D - mm(48)} />

      {/* the cabinet: a powder-coated steel shell, open at the front */}
      <Block x={0} y={0} w={W} d={D} r={mm(6)} z={FEET} h={H} bevel={0.04} paint="black" />
      {outline ? <path d={[TOP - mm(20), FEET + mm(20)].map((z) => sideSeam({ x: 0, y: 0, w: W, d: D, r: mm(6) }, z, VIEW)).join("")} fill="none" stroke="var(--seam)" /> : null}
      {(outline ? [] : [TOP - mm(28), FEET + mm(28)]).map((z) => (
        <Seam key={z} x={0} y={0} w={W} d={D} r={mm(6)} z={z} paint="black" />
      ))}
      <OnFace face="top" at={[0, 0, TOP]} data-paint="black">
        <Recess face="top" x={mm(85)} y={mm(135)} w={mm(430)} h={mm(180)} r={mm(5)} depth={mm(3)} paint="black" floor="charcoal">
          <rect data-shade="" width={mm(430)} height={mm(180)} fill="var(--top)" opacity={0.45} />
          <Fan x={mm(110)} y={mm(90)} />
          <Fan x={mm(320)} y={mm(90)} />
        </Recess>
        {[28, 572].flatMap((x) => [28, 422].map((y) => (
          <Fix key={x + y} x={mm(x)} y={mm(y)} r={mm(4)} turn={x + y} />
        )))}
      </OnFace>
      <OnFace face="right" at={[W, D, TOP]} data-paint="charcoal">
        <rect data-shade="" x={mm(32)} y={mm(44)} width={D - mm(64)} height={H - mm(88)} fill="var(--right)" />
        <Groove d={box(mm(32), mm(44), D - mm(64), H - mm(88))} />
        {[mm(90), H - mm(155)].map((y) => (
          <g key={y} data-paint="black" transform={`translate(${mm(89)} ${y})`}>
            {Array.from({ length: outline ? 8 : 16 }, (_, i) => (
              <g key={i} transform={`translate(${mm((outline ? 38 : 18) * i)} 0)`}>
                <rect data-shade="" width={mm(8)} height={mm(54)} rx={mm(4)} fill="var(--rim)" />
                <rect width={mm(outline ? 11 : 8)} height={mm(52)} rx={mm(4)} fill="var(--seam)" />
              </g>
            ))}
          </g>
        ))}
        <g transform={`translate(${D / 2} ${H - mm(70)})`}>
          <circle data-shade="" r={mm(14)} fill="var(--seam)" />
          <g data-paint="steel">
            <circle r={mm(12)} fill="var(--right)" />
            <circle data-shade="" r={mm(11)} cx={mm(-0.8)} cy={mm(-0.8)} fill="var(--left)" />
            <path d={`M0 ${mm(-6)}V${mm(6)}`} stroke="var(--seam)" strokeWidth={mm(4)} strokeLinecap="round" />
          </g>
        </g>
      </OnFace>
      <OnFace face="left" at={[0, D, TOP]} data-paint="black">
        <Recess face="left" x={mm(34)} y={FRAME - (outline ? mm(16) : 0)} w={W - mm(68)} h={H - FRAME * 2 + (outline ? mm(16) : 0)} r={0.03} depth={D - RAIL} paint="black" floor="glass">
          {[mm(23), mm(488)].map((x) => (
            <g key={x} data-paint="steel" data-shade="" transform={`translate(${x} 0)`}>
              <rect width={mm(21)} height={H - FRAME * 2} fill="var(--seam)" />
              <path d={railHoles} fill="var(--right)" transform="translate(0 0.024)" />
              <path d={railHoles} fill="black" />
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
              <Recess key={row} face="left" x={mm(52)} y={mm(outline ? 19 + row * 20 : 26 + row * 14)} w={PLATE.w - mm(104)} h={mm(outline ? 9 : 6)} r={mm(3)} depth={mm(3)} paint="black" floor="rubber" />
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
                <path ref={units[i]!.shade} className="figure-cast" />
              </g>
              <g ref={units[i]!.group} {...parts.hover(`unit${i}`, FEEL.heavy)}>
                <g {...parts.press(`push${i}`)} onClick={() => again(i)}>
                  <clipPath id={`${id}body${i}`}>
                    <path d={mouth([outline ? right + SLIDE : right, RAIL, top])} />
                  </clipPath>
                  <clipPath id={`${id}slide${i}`}>
                    <path d={mouth([right + SLIDE, RAIL, top])} />
                  </clipPath>
                  {/* the edge of the slot, which the drawn-out unit runs into */}
                  {outline ? <path d={pathOf([iso([right + SLIDE, RAIL, z], VIEW), iso([right + SLIDE, RAIL, z + U * 2 - mm(2)], VIEW)])} fill="none" stroke="var(--seam)" /> : null}
                  <g clipPath={`url(#${id}body${i})`} pointerEvents="visiblePainted">
                    <g ref={units[i]!.back}>
                      <Chassis z={under} />
                    </g>
                    <OnFace face="top" at={[BODY.x, RAIL, top]}>
                      <rect ref={units[i]!.lip} data-shade="" width={BODY.w} height={mm(58)} fill={`url(#${id}lip)`} />
                    </OnFace>
                  </g>
                  <g clipPath={`url(#${id}slide${i})`} pointerEvents="visiblePainted">
                    <g ref={units[i]!.middle}>
                      <Slide z={under} />
                    </g>
                  </g>
                  <g ref={units[i]!.front} pointerEvents="none">
                    <Plate z={z} h={PLATE.h}>
                      <rect data-shade="" x={LABEL.x - mm(4)} y={LABEL.y - mm(4)} width={LABEL.w + mm(8)} height={LABEL.h + mm(8)} rx={mm(4)} fill="var(--seam)" stroke="var(--top)" strokeWidth={mm(2)} />
                      <Recess face="left" {...LABEL} r={mm(2)} depth={mm(2)} paint="black" floor="steel">
                        <path data-shade="" d={`M0 0H${LABEL.w}`} stroke="var(--right)" strokeWidth={mm(6)} />
                        <Words x={mm(13)} y={LABEL.h / 2} width={LABEL.w - mm(28)} size={mm(36)} weight={690} stretch={101}>
                          {name}
                        </Words>
                      </Recess>
                      <Recess face="left" x={BAY.x - lap} y={BAY.y - lap} w={BAY.w + lap * 2} h={BAY.h + lap * 2} r={mm(2)} depth={mm(2)} paint="black" floor="rubber" />
                      {bays[0] && outline ? <path d={mesh} fill="none" stroke="var(--seam)" /> : null}
                      {bays[0] && !outline ? <path d={punched} transform={`translate(${BAY.x + mm(2)} ${BAY.y})`} fill="#000000" /> : null}
                      <Lamp x={mm(414)} y={mm(25)} r={mm(5.4)} color="var(--lamp)" ref={units[i]!.lamp} />
                      <g transform={`translate(${mm(414)} ${mm(58)})`} data-paint="steel">
                        <circle data-shade="" r={mm(8)} fill="#000000" />
                        <circle r={mm(6.4)} fill="var(--right)" />
                        <circle data-shade="" r={mm(5.6)} cx={mm(-0.5)} cy={mm(-0.6)} fill="var(--left)" />
                      </g>
                    </Plate>
                    {bays.map((bay) => {
                      const x = PLATE.x + BAY.x + bay * PITCH + (outline ? 0 : mm(0.9));
                      const foot = z + PLATE.h - BAY.y - BAY.h + (outline ? 0 : mm(1.5));
                      return (
                        <Drive
                          key={bay}
                          x={x}
                          z={foot}
                          lamp={bay === LAST_BAY ? "var(--lamp)" : GREEN}
                          move={units[i]!.drives[bay]!}
                        />
                      );
                    })}
                    {HANDLES.map((x) => (
                      <Handle key={x} x={PLATE.x + x} z={z + mm(23)} />
                    ))}
                  </g>
                  <g ref={units[i]!.hit}>
                    <OnFace face="left" at={[PLATE.x, FACE, z + PLATE.h]}>
                      <rect y={-mm(2)} width={PLATE.w} height={U * 2} fill="transparent" />
                      {bays.map((bay) => (
                        <rect
                          key={bay}
                          x={BAY.x + bay * PITCH}
                          y={BAY.y}
                          width={PITCH}
                          height={BAY.h}
                          fill="transparent"
                          {...parts.hover(`drive${i}-${bay}`, FEEL.solid)}
                        />
                      ))}
                    </OnFace>
                  </g>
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
          <circle key={i} cx={mm(420 + i * (outline ? 20 : 13))} cy={slim / 2} r={mm(outline ? 4.5 : 3)} fill={GREEN} />
        ))}
      </Plate>
      <Plate z={panel} h={slim}>
        <Ports h={slim} />
      </Plate>
      {CORDS.map((port) => (
        <g key={port} {...parts.hover(`cord${port}`, FEEL.loose)} style={{ pointerEvents: "visiblePainted" }}>
          <Cord
            port={port}
            from={panel + slim / 2}
            to={network + slim / 2}
            paint={port === MINE ? "accent" : "grey"}
            hang={cords[port]}
          />
        </g>
      ))}

      <Plate z={screen} h={PLATE.h}>
        <Recess face="left" x={DISPLAY.x} y={DISPLAY.y} w={DISPLAY.w} h={DISPLAY.h} r={mm(4)} depth={DISPLAY.deep} paint="black" floor="glass">
          <Glare w={DISPLAY.w} h={DISPLAY.h} from={0.6} />
        </Recess>
        <g transform={`translate(${mm(429)} ${mm(26)})`} fill="var(--seam)">
          {outline ? <path d={`M0 0h${mm(20)}M0 ${mm(17)}h${mm(20)}M0 ${mm(34)}h${mm(20)}`} fill="none" stroke="var(--seam)" /> : null}
          {Array.from({ length: outline ? 0 : 5 }, (_, i) => <rect key={i} y={mm(i * 8)} width={mm(20)} height={mm(4)} rx={mm(2)} />)}
        </g>
      </Plate>
    </Figure>
  );
}
