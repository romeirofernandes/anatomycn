"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  place,
  Recess,
  Screw,
  Shadow,
  Tube,
  useParts,
  useTimeline,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, translateAlong, type Point3 } from "@/components/anatomy/iso-kit";

export type TheClawMachineProps = FigureBaseProps & {
  /** printed on the light box in the roof */
  sign?: string;
  /** printed on the box the claw goes for */
  prize?: string;
};

/*
  A small street crane, the kind that stands by a shop door: 600 wide, 420 deep
  and 750 tall, with a control box in front. One unit is 60 mm, so the prizes are
  130 x 115 x 108 mm boxes and the button is the usual 60 mm one in its collar.
*/
const W = 10;
const D = 7;
const FLOOR = 3.8;
const ROOF = 10.6;
const POST = 0.4;
const SILL = 0.2;
const HEAD = { over: 0.14, h: 1.95 };
const SIGN = { x: 0.62, y: 0.32, h: 1.32 };

const BOX = { w: 2.2, d: 1.9, h: 1.8, lid: 0.5 };

/* middles, on the plan */
const TARGET = { x: 5.25, y: 4.8 };
const HOME = { x: 2, y: 5.1 };

const CHUTE = { x: 0.7, y: 3.95, w: 2.6, d: 2.3, wall: 1.2 };
const MOUTH = { x: 0.6, w: 2.8, z: 0.75, h: 2.5 };
/* the door laps the mouth, hangs on its bottom edge and lies flat when it is open */
const DOOR = { lap: 0.13, h: 2.62, thick: 0.13 };
const WON: Point3 = [HOME.x - BOX.w / 2, D - 0.27, MOUTH.z];
/* how far back the box lands before it slides out */
const SLIDE = 1.85;

const DECK = { x: 4.85, w: 4.75, d: 2, h: 2.35 };
const DECK_TOP = 0.3 + DECK.h;
const STICK = { x: 6.2, y: D + 1.02, h: 1.3 };
const BUTTON = { x: 8.3, y: D + 1.02 };

/* the claw, measured when it is shut on the box */
const GAP = 0.34;
const HUB = FLOOR + BOX.h + GAP;
const LIFT = 1.75;
/* what it hangs from, up inside the roof */
const PIVOT = ROOF + 0.4;

const VIEW = viewOf(
  [
    ...cornersOf(-HEAD.over, -HEAD.over, ROOF, W + HEAD.over * 2, D + HEAD.over * 2, HEAD.h),
    ...cornersOf(0, 0, 0, W, D, ROOF),
    ...cornersOf(DECK.x, D, 0, DECK.w, DECK.d, 1),
    ...cornersOf(MOUTH.x, D, MOUTH.z, 1, DOOR.h, 0),
  ],
  22,
);
const at = (...point: Point3) => iso(point, VIEW);
const shape = (...points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)), true);
const trace = (...points: Point3[]) => pathOf(points.map((one) => iso(one, VIEW)));

/* ——— the story, in seconds ——— */
const T = { take: 0, stock: 0.3, shutDoor: 0.35, out: 0.8, press: 2, drop: 2.13, shut: 2.85, lift: 3.2, carry: 4.05, open: 5.42, fall: 5.5 };
const GO = 1.05;
const CARRY = 1.15;
const WINCH = 0.68;
const GRAVITY = 21;
const DEEP = LIFT + FLOOR - MOUTH.z;
const LAND = T.fall + Math.sqrt((2 * DEEP) / GRAVITY);
const OPEN = LAND + 0.1;
const OUT = OPEN + 0.42;
const STILL = 7.3;
const DURATION = 10;

/** The door drops under its own weight, knocks once on its stop and lies still. 0 shut, 1 flat. */
const doorAt = (now: number) => {
  if (now < OPEN) return 1 - during(now, T.shutDoor, 0.5);
  const t = now - OPEN;
  if (t < 0.34) return (t / 0.34) ** 2;
  return t < 0.54 ? 1 - 0.05 * Math.sin(((t - 0.34) / 0.2) * Math.PI) : 1;
};

/** What hangs lags as the trolley pulls away, runs ahead as it brakes, then dies down. */
const sway = (now: number, start: number, length: number, size: number) => {
  const t = now - start;
  if (t <= 0) return 0;
  if (t < length) return size * Math.sin((t / length) * Math.PI * 2);
  const rest = t - length;
  return size * Math.exp(-3.4 * rest) * Math.sin((rest / length) * Math.PI * 2);
};

/*
  The claw's four fingers, one to each side of the box. The two far ones reach over
  the lid and then go down behind it, so each finger is drawn in two halves.
*/
const FINGERS = [
  { px: 0, py: -1, half: BOX.d / 2 },
  { px: -1, py: 0, half: BOX.w / 2 },
  { px: 0, py: 1, half: BOX.d / 2 },
  { px: 1, py: 0, half: BOX.w / 2 },
];
const PIN = { r: 0.5, z: 0.2 };
const TIP = -(GAP + BOX.lid + 0.02);
const finger = (which: number, open: number) => {
  const { px, py, half } = FINGERS[which]!;
  const turn = open * 0.36;
  const on = (r: number, z: number) => {
    const [a, b] = [r - PIN.r, z - PIN.z];
    const out = PIN.r + a * Math.cos(turn) - b * Math.sin(turn);
    const [x, y] = at(TARGET.x + px * out, TARGET.y + py * out, HUB + PIN.z + a * Math.sin(turn) + b * Math.cos(turn));
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  const elbow = on(half + 0.3, 0.02);
  // over the lid, down past its edge, and in under it
  const over = `M${on(PIN.r, PIN.z)}L${on(half - 0.12, 0.27)}Q${on(half + 0.22, 0.27)} ${elbow}`;
  const under = `L${on(half + 0.36, -0.42)}Q${on(half + 0.38, TIP + 0.22)} ${on(half + 0.1, TIP)}`;
  return {
    over,
    down: `M${elbow}${under}`,
    whole: over + under,
    pad: `M${on(half + 0.24, TIP + 0.13)}L${on(half + 0.08, TIP)}`,
    pin: `M${on(PIN.r, PIN.z)}h0.01`,
  };
};

/* ——— clips ——— */
const [HOLE_A, HOLE_B, HOLE_C] = [
  at(CHUTE.x, CHUTE.y + CHUTE.d, FLOOR),
  at(CHUTE.x + CHUTE.w, CHUTE.y + CHUTE.d, FLOOR),
  at(CHUTE.x + CHUTE.w, CHUTE.y, FLOOR),
];
const ABOVE_HOLE = pathOf([HOLE_A, HOLE_B, HOLE_C, [HOLE_C[0], -50], [HOLE_A[0], -50]], true);
/* the mouth, and everything straight out in front of it */
const OUT_OF_MOUTH = (() => {
  const [l, r, b, t] = [MOUTH.x, MOUTH.x + MOUTH.w, MOUTH.z, MOUTH.z + MOUTH.h];
  const far = D + 4;
  return shape([l, D, t], [r, D, t], [r, D, b], [r, far, b], [l, far, b], [l, far, t]);
})();

/** A sharp-edged box: folded card, or a length of extrusion. */
function Slab({ x, y, z, w, d, h, paint, rim = true }: { x: number; y: number; z: number; w: number; d: number; h: number; paint: Paint; rim?: boolean }) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <g data-paint={paint} strokeWidth={0.5} strokeLinejoin="round">
      <path d={shape([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])} fill="var(--left)" stroke="var(--left)" />
      <path d={shape([X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z])} fill="var(--right)" stroke="var(--right)" />
      <path d={shape([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill="var(--top)" stroke="var(--top)" />
      {rim ? <path className="figure-rim" d={trace([x, Y, Z], [X, Y, Z], [X, y, Z])} /> : null}
    </g>
  );
}

/** A gift box: a tray and the lid pushed down over it. */
const GiftBox = React.memo(function GiftBox({ x, y, z, w = BOX.w, d = BOX.d, h = BOX.h, paint, label }: { x: number; y: number; z: number; w?: number; d?: number; h?: number; paint: Paint; label?: string }) {
  const { lid } = BOX;
  const o = 0.05;
  const under = z + h - lid;
  return (
    <>
      <Slab x={x + o} y={y + o} z={z} w={w - o * 2} d={d - o * 2} h={h - lid} paint={paint} rim={false} />
      <g data-paint={paint}>
        {/* the lid's shade on the tray, and the line it stands on */}
        <path d={shape([x + o, y + d - o, under], [x + w - o, y + d - o, under], [x + w - o, y + d - o, under - 0.13], [x + o, y + d - o, under - 0.13])} data-shade="" fill="var(--seam)" opacity={0.32} />
        <path d={shape([x + w - o, y + d - o, under], [x + w - o, y + o, under], [x + w - o, y + o, under - 0.13], [x + w - o, y + d - o, under - 0.13])} data-shade="" fill="var(--seam)" opacity={0.36} />
        <path className="figure-seat" d={trace([x + o, y + d - o, z], [x + w - o, y + d - o, z], [x + w - o, y + o, z])} />
      </g>
      <Slab x={x} y={y} z={under} w={w} d={d} h={lid} paint={paint} />
      {label ? (
        <OnFace face="left" at={[x, y + d - o, z + h]} data-paint={paint}>
          <Words x={0.18} y={lid + (h - lid) * 0.6} width={w - 0.36} size={0.88} weight={760} stretch={104} align="middle">
            {label}
          </Words>
        </OnFace>
      ) : null}
    </>
  );
});

type Stocked = { x: number; y: number; z: number; w?: number; d?: number; h?: number; paint: Paint };
const SECOND = FLOOR + BOX.h;
/* far to near. The last two stand on the near side of the box the claw takes */
const STOCK: Stocked[] = [
  { x: 0.65, y: 0.4, z: FLOOR, w: 1.8, d: 1.4, paint: "cardboard" },
  { x: 2.7, y: 0.4, z: FLOOR, w: 2, d: 1.4, paint: "cardboard" },
  { x: 4.95, y: 0.4, z: FLOOR, w: 2, d: 1.4, paint: "white" },
  { x: 7.2, y: 0.4, z: FLOOR, w: 2, d: 1.4, paint: "cardboard" },
  { x: 3.7, y: 0.45, z: SECOND, w: 1.9, d: 1.3, h: 1.5, paint: "white" },
  { x: 6.3, y: 0.45, z: SECOND, w: 1.9, d: 1.3, h: 1.5, paint: "cardboard" },
  { x: 1, y: 1.98, z: FLOOR, w: 1.8, d: 1.4, h: 1.6, paint: "white" },
  { x: 3.3, y: 1.98, z: FLOOR, w: 1.9, d: 1.4, paint: "cardboard" },
  { x: 5.5, y: 1.98, z: FLOOR, w: 1.8, d: 1.4, h: 1.6, paint: "cardboard" },
  { x: 7.65, y: 1.98, z: FLOOR, w: 1.8, d: 1.4, paint: "white" },
  { x: 7.6, y: 3.85, z: FLOOR, w: 1.7, d: 1.3, h: 1.35, paint: "cardboard" },
  { x: 8.2, y: 5.4, z: FLOOR, w: 1.3, d: 1.1, h: 1, paint: "white" },
];
const SHADED = STOCK.filter((one) => one.z === FLOOR)
  .map(({ x, y, w = BOX.w, d = BOX.d }) => shape([x, y, FLOOR], [x + w + 0.22, y, FLOOR], [x + w + 0.22, y + d + 0.16, FLOOR], [x, y + d + 0.16, FLOOR]))
  .join("");

/** Clear sheet in a face's plane, with the light of one window lying across it. */
function Glass({ face, corner, w, h, tint, id }: { face: "left" | "right"; corner: Point3; w: number; h: number; tint: number; id: string }) {
  const band = (from: number, wide: number) => `M${from} 0h${wide}L${from + wide - h * 0.62} ${h}h${-wide}Z`;
  return (
    <OnFace face={face} at={corner} data-shade="" style={{ pointerEvents: "none" }}>
      <clipPath id={`${id}${face}`}>
        <rect width={w} height={h} />
      </clipPath>
      <rect width={w} height={h} fill="#a9bdc9" opacity={tint} />
      <g clipPath={`url(#${id}${face})`} fill={`url(#${id}glare)`}>
        <path d={band(w * 0.52, w * 0.17)} />
        <path d={band(w * 0.73, w * 0.045)} />
      </g>
    </OnFace>
  );
}

export function TheClawMachine({ sign = "Find your plan", prize = "Pro", accent = "#c8372d", playing = true, outline = false, ...rest }: TheClawMachineProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const boxes = React.useRef<(SVGGElement | null)[]>([]);
  const behind = React.useRef<SVGGElement>(null);
  const held = React.useRef<SVGGElement>(null);
  const wobble = React.useRef<SVGGElement>(null);
  const claw = React.useRef<SVGGElement>(null);
  const cable = React.useRef<SVGGElement>(null);
  const fingers = React.useRef<(SVGGElement | null)[]>([]);
  const falling = React.useRef<SVGGElement>(null);
  const won = React.useRef<SVGGElement>(null);
  const doorOut = React.useRef<SVGGElement>(null);
  const doorIn = React.useRef<SVGGElement>(null);
  const stick = React.useRef<SVGGElement>(null);
  const button = React.useRef<SVGGElement>(null);
  const footprint = React.useRef<SVGPathElement>(null);
  const id = React.useId();
  const parts = useParts();

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      const out = during(now, T.out, GO);
      const back = during(now, T.carry, CARRY);
      const away = out - back;
      const down = during(now, T.drop, WINCH) - during(now, T.lift, WINCH + 0.1);
      // the stick only steers a claw that is up and has nothing to aim at
      const free = (1 - during(now, T.press - 0.25, 0.2) + during(now, LAND, 0.4)) * parts.at("stick");
      const x = mix(HOME.x, TARGET.x, away) + free * 0.9 * (1 - away);
      const y = mix(HOME.y, TARGET.y, away) - free * 0.45;
      const [dx, dy, dz] = [x - TARGET.x, y - TARGET.y, LIFT * (1 - down)];
      const swing = sway(now, T.out, GO, 3) * (1 - during(now, T.press, 0.3)) - sway(now, T.carry, CARRY, 5) + parts.at("knock") * 3 - free * 2;
      const [cx, cy] = at(TARGET.x, TARGET.y, PIVOT - dz);
      const hung = `${translateAlong(VIEW, [dx, dy, dz])} rotate(${swing.toFixed(3)} ${cx.toFixed(2)} ${cy.toFixed(2)})`;

      behind.current?.setAttribute("transform", hung);
      claw.current?.setAttribute("transform", hung);
      cable.current?.setAttribute("transform", `translate(0 ${cy.toFixed(2)})`);

      const open =
        0.45 + 0.55 * during(now, T.drop, 0.4, ease.out) - during(now, T.shut, 0.26) + during(now, T.open, 0.16, ease.out) - 0.55 * during(now, T.open + 0.6, 0.5);
      const shapes = FINGERS.map((_, i) => finger(i, open));
      fingers.current.forEach((one, i) => {
        one?.querySelectorAll<SVGPathElement>("path").forEach((path) => path.setAttribute("d", shapes[i % 4]![path.dataset.is as "over"]));
      });

      // the box: on the pile, in the claw, falling, or won
      const dropped = now > T.fall ? (GRAVITY * (now - T.fall) ** 2) / 2 : 0;
      const inside = now >= T.stock && dropped < LIFT - CHUTE.wall;
      const stocked = during(now, T.stock, 0.36, ease.out);
      if (held.current) {
        held.current.style.display = inside ? "" : "none";
        fade(held.current, stocked, outline);
        const carried = now > T.shut && now <= T.fall;
        if (carried) held.current.setAttribute("transform", hung);
        else place(held.current, VIEW, now > T.fall ? [HOME.x - TARGET.x, HOME.y - TARGET.y, LIFT - dropped] : [0, 0, 0.45 * (1 - stocked)]);
      }
      if (footprint.current) footprint.current.style.opacity = String(now < T.stock || now > T.fall ? 0 : 0.3 * stocked * Math.max(0, 1 - dz / 1.2));
      if (falling.current) {
        falling.current.style.display = now > T.fall && !inside && now < LAND ? "" : "none";
        place(falling.current, VIEW, [0, 0, LIFT - dropped]);
      }

      // it lands behind the door, the door drops, and it slides out onto it
      const slid = now < 1 ? 1 : during(now, OUT, 0.45, ease.out);
      const taken = now < 1 ? during(now, T.take, 0.32, ease.in) : 0;
      if (won.current) {
        won.current.style.display = now < T.take + 0.32 || dropped > LIFT ? "" : "none";
        fade(won.current, 1 - taken, outline);
        place(won.current, VIEW, [0, SLIDE * (slid - 1) + taken * 0.9, Math.max(0, now > T.fall ? DEEP - dropped : 0) + parts.at("won") * 0.2 * slid + taken * 0.3]);
      }
      const swung = doorAt(now);
      const angle = (Math.PI / 2) * (swung + Math.max(0, parts.at("door")) * 0.16 * (1 - swung));
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      // past the reader's own angle the inside of the door shows, and the box is in front of it
      const inward = angle > Math.PI / 4;
      const [x0, x1] = [MOUTH.x - DOOR.lap, MOUTH.x + MOUTH.w + DOOR.lap];
      const on = (px: number, up: number, thick: number) => at(px, D + up * sin + thick * cos, MOUTH.z + up * cos - thick * sin);
      [doorOut.current, doorIn.current].forEach((one, i) => {
        if (!one) return;
        const shown = (i === 1) === inward;
        one.style.display = shown ? "" : "none";
        if (!shown) return;
        const thick = i ? 0 : DOOR.thick;
        const [[ox, oy], [rx, ry], [ux, uy]] = [on(x0, DOOR.h, thick), on(x0 + 1, DOOR.h, thick), on(x0, DOOR.h - 1, thick)];
        const [side, edge, face] = one.children;
        side?.setAttribute("d", pathOf([on(x1, 0, 0), on(x1, DOOR.h, 0), on(x1, DOOR.h, DOOR.thick), on(x1, 0, DOOR.thick)], true));
        edge?.setAttribute("d", pathOf([on(x0, DOOR.h, 0), on(x1, DOOR.h, 0), on(x1, DOOR.h, DOOR.thick), on(x0, DOOR.h, DOOR.thick)], true));
        face?.setAttribute("transform", `matrix(${[rx - ox, ry - oy, ux - ox, uy - oy, ox, oy].map((v) => v.toFixed(3)).join(" ")})`);
      });

      // the hand on the controls is ahead of the machine
      const push = during(now, T.out - 0.1, 0.16, ease.out) - during(now, T.out + GO * 0.72, 0.2, ease.out);
      const pull = during(now, T.carry - 0.1, 0.16, ease.out) - during(now, T.carry + CARRY * 0.72, 0.2, ease.out);
      const [px, py] = at(STICK.x, STICK.y, DECK_TOP + 0.1);
      stick.current?.setAttribute("transform", `rotate(${(Math.max(push, parts.at("stick")) * 17 - pull * 17).toFixed(3)} ${px.toFixed(2)} ${py.toFixed(2)})`);
      const press = Math.max(parts.at("go"), during(now, T.press, 0.09, ease.out) - during(now, T.press + 0.2, 0.2, ease.out));
      place(button.current, VIEW, [0, 0, -0.17 * press]);

      STOCK.forEach((one, i) => {
        const [bx, by] = at(one.x + (one.w ?? BOX.w) / 2, one.y + (one.d ?? BOX.d) / 2, one.z);
        boxes.current[i]?.setAttribute("transform", `rotate(${(parts.at(`box${i}`) * 4).toFixed(3)} ${bx.toFixed(2)} ${by.toFixed(2)})`);
      });
      const [wx, wy] = at(TARGET.x, TARGET.y, FLOOR);
      wobble.current?.setAttribute("transform", `rotate(${(parts.at("prize") * 4).toFixed(3)} ${wx.toFixed(2)} ${wy.toFixed(2)})`);
    },
  });
  const again = () => jump(0);
  // nudged, it rocks and comes to rest under the pointer
  const nudge = (name: string) => ({ "data-hot": "hover", onPointerEnter: () => parts.kick(name, 11, FEEL.loose) });

  const stock = (from: number, to: number) =>
    STOCK.slice(from, to).map((one, i) => (
      <g key={from + i} ref={(el) => void (boxes.current[from + i] = el)} {...nudge(`box${from + i}`)}>
        <GiftBox {...one} />
      </g>
    ));

  /* polished steel rod: dark edge, body, and the light along it */
  const rod = (is: string) => outline ? (
    <>
      <path data-is={is} data-tube="edge" fill="none" style={{ strokeWidth: 8 }} />
      <path data-is={is} data-tube="core" fill="none" style={{ strokeWidth: 5.8 }} />
    </>
  ) : (
    <>
      <path data-is={is} stroke="var(--seam)" strokeWidth={8} />
      <path data-is={is} stroke="var(--right)" strokeWidth={6.6} />
      <path data-is={is} stroke="var(--left)" strokeWidth={4.4} transform="translate(-0.7 -0.5)" />
      <path data-is={is} stroke="var(--rim)" strokeWidth={1.4} transform="translate(-1.5 -1)" />
    </>
  );
  const half = (which: number, lower: boolean) => (
    <g key={which + (lower ? 4 : 0)} ref={(el) => void (fingers.current[which + (lower ? 4 : 0)] = el)} data-paint="steel" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* in lines a finger is one length where it can be, so no joint shows at the elbow */}
      {outline ? (lower === which < 2 ? rod("whole") : lower ? null : rod("over")) : rod(lower ? "down" : "over")}
      {outline ? (
        [8.6, 6.4].map((wide, i) => (
          <path key={wide} data-is={lower ? "pad" : "pin"} data-tube={i ? "core" : "edge"} style={{ strokeWidth: wide, strokeLinecap: "round" }} />
        ))
      ) : lower ? (
        <path data-is="pad" stroke="#1f1f21" strokeWidth={8.6} />
      ) : (
        <>
          <path data-is="pin" stroke="var(--seam)" strokeWidth={9.4} />
          <path data-is="pin" stroke="var(--left)" strokeWidth={7} />
          <path data-is="pin" stroke="var(--seam)" strokeWidth={2.2} />
        </>
      )}
    </g>
  );
  /* its side, its free edge, then the face: `draw` writes all three */
  const door = (ref: React.Ref<SVGGElement>, inner: boolean) => (
    <g ref={ref} data-paint="white" style={{ pointerEvents: "none" }}>
      <path fill="var(--right)" />
      <path fill="var(--top)" />
      <g>
        <rect width={doorW} height={DOOR.h} rx={0.05} fill={inner ? "var(--top)" : "var(--left)"} stroke="var(--seam)" strokeWidth={0.03} />
        <rect x={0.32} y={0.62} width={doorW - 0.64} height={DOOR.h - 0.94} rx={0.08} fill="#23262b" fillOpacity={outline ? 1 : inner ? 0.62 : 0.66} stroke="var(--seam)" strokeWidth={0.04} />
        <path d={`M${doorW * 0.62} 0.66h0.5L${doorW * 0.62 - 0.5} ${DOOR.h - 0.36}h-0.5Z`} data-shade="" fill="#ffffff" opacity={0.12} />
        {inner ? null : (
          <>
            <rect x={doorW / 2 - 0.5} y={0.2} width={1} height={0.22} rx={0.11} fill="var(--seam)" />
            <rect data-shade="" x={doorW / 2 - 0.44} y={0.31} width={0.88} height={0.1} rx={0.05} fill="var(--right)" />
          </>
        )}
      </g>
    </g>
  );

  const tall = ROOF - FLOOR;
  const doorW = MOUTH.w + DOOR.lap * 2;
  const signW = W + HEAD.over * 2 - SIGN.x * 2;
  const [mx, my] = [TARGET.x, TARGET.y];

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A claw machine${sign ? ` with the sign ${sign}` : ""}, winning a box${prize ? ` marked ${prize}` : ""}`}>
      <defs>
        <clipPath id={`${id}hole`}>
          <path d={ABOVE_HOLE} />
        </clipPath>
        <clipPath id={`${id}mouth`}>
          <path d={OUT_OF_MOUTH} />
        </clipPath>
        <linearGradient id={`${id}glare`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.2} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.03} />
        </linearGradient>
        <linearGradient id={`${id}back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6c7078" />
          <stop offset="1" stopColor="#3d4046" />
        </linearGradient>
        <radialGradient id={`${id}lit`} cx="0.5" cy="0.5" r="0.62">
          <stop offset="0" stopColor="#fffefa" />
          <stop offset="1" stopColor="#f3ebd9" />
        </radialGradient>
      </defs>

      <Shadow x={0.1} y={0.1} w={W - 0.2} d={D - 0.2} r={0.3} />
      <Shadow x={DECK.x + 0.1} y={D - 1} w={DECK.w - 0.2} d={DECK.d + 0.9} r={0.3} />
      <Cylinder x={0.8} y={D - 0.7} radius={0.45} h={0.4} bevel={0} paint="rubber" />
      <Cylinder x={W - 0.7} y={0.8} radius={0.45} h={0.4} bevel={0} paint="rubber" />

      {/* the cabinet: its top is the floor the prizes stand on */}
      <Block x={0} y={0} w={W} d={D} r={0.05} z={0.3} h={FLOOR - 0.3} bevel={0.05} />
      <OnFace face="right" at={[W, D, FLOOR]} data-paint="white">
        <rect x={0.75} y={0.45} width={3.3} height={2.2} rx={0.1} fill="none" stroke="var(--seam)" strokeWidth={0.045} />
        <path data-shade="" d="M0.85 2.67H3.95" stroke="var(--rim)" strokeWidth={0.03} opacity={0.5} />
        {/* the lock on the cash door */}
        <g transform="translate(3.62 1.55)" data-paint="steel">
          <circle data-shade="" r={0.2} fill="var(--seam)" />
          <circle r={0.165} fill="var(--left)" />
          <path d="M0 -0.08V0.08" stroke="var(--seam)" strokeWidth={0.06} strokeLinecap="round" />
        </g>
        {Array.from({ length: outline ? 4 : 5 }, (_, i) => (
          <Recess key={i} face="right" x={4.75 + i * (outline ? 0.48 : 0.36)} y={0.65} w={outline ? 0.2 : 0.17} h={1.2} r={0.085} depth={0.06} floor="black" />
        ))}
      </OnFace>

      {/* inside, far to near */}
      <g style={{ pointerEvents: "none" }}>
        <path d={shape([0.2, 0.2, FLOOR], [W, 0.2, FLOOR], [W, 0.2, ROOF], [0.2, 0.2, ROOF])} fill={`url(#${id}back)`} />
        <path d={shape([0.2, 0.2, FLOOR], [0.2, D, FLOOR], [0.2, D, ROOF], [0.2, 0.2, ROOF])} fill={`url(#${id}back)`} />
        <path data-shade="" d={shape([0.2, 0.2, FLOOR], [0.2, D, FLOOR], [0.2, D, ROOF], [0.2, 0.2, ROOF])} fill="#000000" opacity={0.16} />
        <path d={shape([0.2, 0.2, FLOOR], [W, 0.2, FLOOR], [W, D, FLOOR], [0.2, D, FLOOR])} data-paint="grey" fill="var(--right)" />
        <path data-shade="" d={SHADED} fill="#000000" opacity={0.2} />
      </g>

      {/* the chute: a hole in the floor behind two clear walls */}
      <OnFace face="top" at={[CHUTE.x, CHUTE.y, FLOOR]}>
        <Recess face="top" w={CHUTE.w} h={CHUTE.d} r={0.06} depth={1.4} paint="grey" floor="black" />
      </OnFace>
      <g style={{ pointerEvents: "none" }}>
        {stock(0, 4)}
        {stock(4, 10)}
        <path
          d={shape([POST, CHUTE.y - 0.12, FLOOR], [CHUTE.x + CHUTE.w + 0.1, CHUTE.y - 0.12, FLOOR], [CHUTE.x + CHUTE.w + 0.1, CHUTE.y - 0.12, FLOOR + CHUTE.wall], [POST, CHUTE.y - 0.12, FLOOR + CHUTE.wall])}
          fill="#b9cad4"
          fillOpacity={outline ? 1 : 0.24}
          stroke="#ffffff"
          strokeOpacity={outline ? 1 : 0.75}
        />
      </g>
      <g clipPath={`url(#${id}hole)`}>
        <g ref={falling} style={{ display: "none" }}>
          <GiftBox x={HOME.x - BOX.w / 2} y={HOME.y - BOX.d / 2} z={FLOOR} paint="accent" label={prize} />
        </g>
      </g>
      <path
        d={shape([CHUTE.x + CHUTE.w + 0.1, CHUTE.y - 0.12, FLOOR], [CHUTE.x + CHUTE.w + 0.1, D - POST, FLOOR], [CHUTE.x + CHUTE.w + 0.1, D - POST, FLOOR + CHUTE.wall], [CHUTE.x + CHUTE.w + 0.1, CHUTE.y - 0.12, FLOOR + CHUTE.wall])}
        fill="#8fa4b0"
        fillOpacity={outline ? 1 : 0.26}
        stroke="#ffffff"
        strokeOpacity={outline ? 1 : 0.75}
        style={{ pointerEvents: "none" }}
      />
      <path ref={footprint} data-shade="" d={shape([mx - 1.1, my - 0.9, FLOOR], [mx + 1.1, my - 0.9, FLOOR], [mx + 1.1, my + 1.05, FLOOR], [mx - 1.1, my + 1.05, FLOOR])} fill="#000000" style={{ pointerEvents: "none" }} />
      <g ref={behind} style={{ pointerEvents: "none" }}>
        {half(0, true)}
        {half(1, true)}
      </g>
      <g ref={held} {...nudge("prize")}>
        <g ref={wobble}>
          <GiftBox x={mx - BOX.w / 2} y={my - BOX.d / 2} z={FLOOR} paint="accent" label={prize} />
        </g>
      </g>
      <g ref={claw} {...nudge("knock")}>
        {half(0, false)}
        {half(1, false)}
        <Cylinder x={mx} y={my} radius={0.56} z={HUB} h={0.4} bevel={0} paint="steel" />
        {half(2, false)}
        {half(2, true)}
        {half(3, false)}
        {half(3, true)}
        {/* the coil that shuts it */}
        <Cylinder x={mx} y={my} radius={0.4} z={HUB + 0.4} h={0.62} bevel={0} paint="charcoal" />
        {/* hung from the trolley, so it is cut where it meets the coil */}
        <g clipPath={`url(#${id}cable)`}>
          <g ref={cable} data-paint="steel">
            {outline ? (
              <Tube d={`M${at(mx, my, 0)[0]} 0v200`} width={4.6} />
            ) : (
              <>
                <path d={`M${at(mx, my, 0)[0]} 0v200`} stroke="var(--seam)" strokeWidth={3.6} />
                <path d={`M${at(mx, my, 0)[0] - 0.4} 0v200`} stroke="var(--left)" strokeWidth={1.5} />
              </>
            )}
          </g>
        </g>
        <clipPath id={`${id}cable`}>
          <rect x={0} y={-400} width={640} height={at(mx, my, HUB + 1.02)[1] + 400} />
        </clipPath>
      </g>
      {stock(10, 12)}

      {/* the glass, then the frame that holds it */}
      <g style={{ pointerEvents: "none" }}>
        <Glass id={id} face="left" corner={[POST, D - 0.1, ROOF]} w={W - POST * 2} h={tall} tint={0.05} />
        <Glass id={id} face="right" corner={[W - 0.1, D - POST, ROOF]} w={D - POST * 2} h={tall} tint={0.09} />
        <Slab x={0} y={D - POST} z={FLOOR} w={W} d={POST} h={SILL} paint="white" />
        <Slab x={W - POST} y={0} z={FLOOR} w={POST} d={D} h={SILL} paint="white" />
        <Slab x={0} y={D - POST} z={FLOOR + SILL} w={POST} d={POST} h={tall - SILL} paint="white" rim={false} />
        <Slab x={W - POST} y={0} z={FLOOR + SILL} w={POST} d={POST} h={tall - SILL} paint="white" rim={false} />
        <Slab x={W - POST} y={D - POST} z={FLOOR + SILL} w={POST} d={POST} h={tall - SILL} paint="white" rim={false} />
        {/* the roof's shade on everything just under it */}
        <path data-shade="" d={shape([0, D, ROOF], [W, D, ROOF], [W, D, ROOF - 0.3], [0, D, ROOF - 0.3])} fill="#000000" opacity={0.2} />
        <path data-shade="" d={shape([W, D, ROOF], [W, 0, ROOF], [W, 0, ROOF - 0.3], [W, D, ROOF - 0.3])} fill="#000000" opacity={0.2} />
      </g>

      {/* the roof is one closed box, with the sign lit from inside it */}
      <Block x={-HEAD.over} y={-HEAD.over} w={W + HEAD.over * 2} d={D + HEAD.over * 2} r={0.24} z={ROOF} h={HEAD.h} bevel={0.12} />
      {/* the lid over the motors: a pressed panel, its vents, a screw in each corner */}
      <OnFace face="top" at={[0, 0, ROOF + HEAD.h]} data-paint="white">
        <rect x={0.95} y={0.95} width={W - 1.9} height={D - 1.9} rx={0.22} fill="none" data-shade="" stroke="var(--rim)" strokeWidth={0.05} transform="translate(0.05 0.05)" />
        <rect x={0.95} y={0.95} width={W - 1.9} height={D - 1.9} rx={0.22} fill="none" stroke="var(--seam)" strokeWidth={0.05} opacity={outline ? 1 : 0.75} />
        {[1.45, W - 1.45].flatMap((x, i) => [1.45, D - 1.45].map((y, j) => <Screw key={`${i}${j}`} x={x} y={y} r={0.14} turn={18 + i * 40 + j * 25} />))}
        {Array.from({ length: outline ? 5 : 8 }, (_, i) => (
          <Recess key={i} face="top" x={W / 2 - 1.5 + i * (outline ? 0.7 : 0.4)} y={2.35} w={0.2} h={D - 4.7} r={0.1} depth={0.07} floor="black" />
        ))}
      </OnFace>
      <OnFace face="left" at={[-HEAD.over, D + HEAD.over, ROOF + HEAD.h]} data-paint="paper">
        <rect data-shade="" x={SIGN.x - 0.1} y={SIGN.y - 0.1} width={signW + 0.2} height={SIGN.h + 0.2} rx={0.2} fill="#4c5057" />
        <rect x={SIGN.x} y={SIGN.y} width={signW} height={SIGN.h} rx={0.12} fill={`url(#${id}lit)`} />
        <Words x={SIGN.x + 0.6} y={SIGN.y + SIGN.h / 2} width={signW - 1.2} size={1.06} weight={780} stretch={106} align="middle">
          {sign}
        </Words>
      </OnFace>
      <OnFace face="right" at={[W + HEAD.over, D + HEAD.over, ROOF + HEAD.h]} data-paint="white">
        {Array.from({ length: outline ? 4 : 5 }, (_, i) => (
          <Recess key={i} face="right" x={4.7 + i * (outline ? 0.48 : 0.36)} y={0.5} w={outline ? 0.2 : 0.17} h={0.95} r={0.085} depth={0.06} floor="black" />
        ))}
        <Screw x={0.6} y={0.98} r={0.12} turn={24} />
      </OnFace>

      {/* the prize door */}
      <OnFace face="left" at={[0, D, FLOOR]} data-paint="white" {...parts.hover("door", FEEL.solid)}>
        <Recess face="left" x={MOUTH.x} y={FLOOR - MOUTH.z - MOUTH.h} w={MOUTH.w} h={MOUTH.h} r={0.04} depth={1.3} floor="black" />
      </OnFace>
      {door(doorIn, true)}
      <g clipPath={`url(#${id}mouth)`}>
        <g ref={won} {...parts.hover("won", FEEL.solid)}>
          <GiftBox x={WON[0]} y={WON[1]} z={WON[2]} paint="accent" label={prize} />
        </g>
      </g>
      {door(doorOut, false)}

      {/* the controls */}
      <Cylinder x={DECK.x + 0.75} y={D + DECK.d - 0.75} radius={0.45} h={0.4} bevel={0} paint="rubber" />
      <Cylinder x={DECK.x + DECK.w - 0.75} y={D + DECK.d - 0.75} radius={0.45} h={0.4} bevel={0} paint="rubber" />
      <Block x={DECK.x} y={D} w={DECK.w} d={DECK.d} r={0.16} z={0.3} h={DECK.h} bevel={0.08} />
      <OnFace face="left" at={[DECK.x, D + DECK.d, DECK_TOP]} data-paint="steel">
        <rect x={2.5} y={0.46} width={1.75} height={1.2} rx={0.1} fill="var(--left)" stroke="var(--seam)" strokeWidth={0.04} />
        <Recess face="left" x={2.87} y={0.68} w={0.13} h={0.76} r={0.05} depth={0.1} paint="steel" floor="black" />
        <Recess face="left" x={3.35} y={0.74} w={0.6} h={0.64} r={0.07} depth={0.14} paint="steel" floor="black" />
      </OnFace>
      <Cylinder x={STICK.x} y={STICK.y} radius={0.62} z={DECK_TOP} h={0.08} bevel={0} paint="black" />
      <g ref={stick} data-paint="steel" style={{ pointerEvents: "none" }}>
        {outline ? (
          <Tube d={trace([STICK.x, STICK.y, DECK_TOP + 0.1], [STICK.x, STICK.y, DECK_TOP + STICK.h])} width={6.4} />
        ) : (
          <>
            <path d={trace([STICK.x, STICK.y, DECK_TOP + 0.1], [STICK.x, STICK.y, DECK_TOP + STICK.h])} stroke="var(--seam)" strokeWidth={6.4} strokeLinecap="round" />
            <path d={trace([STICK.x, STICK.y, DECK_TOP + 0.1], [STICK.x, STICK.y, DECK_TOP + STICK.h])} stroke="var(--left)" strokeWidth={4.6} strokeLinecap="round" />
          </>
        )}
        <circle cx={at(STICK.x, STICK.y, 0)[0]} cy={at(0, STICK.y + STICK.x, DECK_TOP + STICK.h)[1]} r={12} fill={`url(#${id}ball)`} />
        <radialGradient id={`${id}ball`} cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#85878e" />
          <stop offset="0.28" stopColor="#3b3c41" />
          <stop offset="1" stopColor="#0e0f11" />
        </radialGradient>
      </g>
      <circle cx={at(STICK.x, STICK.y, 0)[0] + 4} cy={at(0, STICK.y + STICK.x, DECK_TOP + STICK.h * 0.7)[1]} r={25} fill="transparent" {...parts.hover("stick", FEEL.heavy)} />
      <Cylinder x={BUTTON.x} y={BUTTON.y} radius={0.84} z={DECK_TOP} h={0.14} bevel={0} paint="steel" />
      <g {...parts.press("go", again)}>
        <g ref={button}>
          <Cylinder x={BUTTON.x} y={BUTTON.y} radius={0.64} z={DECK_TOP + 0.14} h={0.26} bevel={0.09} paint="black" />
        </g>
      </g>
    </Figure>
  );
}
