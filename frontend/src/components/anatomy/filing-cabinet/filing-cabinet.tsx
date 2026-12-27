"use client";

import * as React from "react";
import {
  Block,
  cornersOf,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  type Parts,
  place,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  useView,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Plane, type Point3, type Projection } from "@/components/anatomy/iso-kit";

export type FilingCabinetProps = FigureBaseProps & {
  /** the cards on the drawers, top first; a third one makes it a three drawer cabinet */
  drawers?: string[];
  /** up to four folder tabs, front to back; the last is the folder that comes up */
  tabs?: string[];
  /** the sheet on the front of that folder, set over two lines when that makes it bigger */
  title?: string;
  /** the small line under it */
  line?: string;
};

/*
  A two drawer foolscap cabinet of the Bisley BS2E kind: 470 x 622 x 711 mm of
  powder-coated steel. The three drawer one is the same with 305 mm more of it.
  The folders are foolscap, 350 x 240 mm. One unit is 100 mm.
*/
const W = 4.7;
const D = 6.05;
const PLINTH = 0.34;
const RAIL = 0.56;
const PITCH = 3.08;
const FIRST = 0.42;
const BODY: Paint = "grey";

const FRONT = { x: 0.12, w: 4.46, h: 3, d: 0.17 };
const TRAY = { x: 0.36, w: 3.98, low: 0.3, high: 2.42, long: 5.6 };
const PULL = { x: 1.5, w: 1.7, z: 1.02 };
const CARD = { x: 0.98, w: 2.74, h: 0.72, y: 0.62 };

/* the folders hang across the drawer; `s` is how far behind the drawer's front */
const LEAF = { x: 0.56, w: 3.56, foot: 0.47, h: 2.06 };
const LEADERS = [1.5, 1.91, 2.32];
const FOUND = 2.82;
const BEHIND = [3.3, 3.7, 4.1, 4.5, 4.9];
const TAB = { w: 1.7, h: 0.4 };
const TAB_X = [0.12, 0.92, 1.72];

const FILE = { x: 0.6, w: 3.48, h: 2.2, foot: 0.5 };
const SHEET = { x: 0.14, y: 0.13, w: 3.2, h: 1.96 };
const PAD = 0.24;
const RISE = 2.3;
const LEAN = 0.23;

const heightOf = (count: number) => FIRST + PITCH * count - (PITCH - FRONT.h) + RAIL;
/** the foot of a drawer's front, the top drawer being 0 */
const footOf = (count: number, i: number) => FIRST + PITCH * (count - 1 - i);
/* the lower ones come out less: they start nearer the ground, and the edge of the picture */
const travelOf = (i: number) => (i === 0 ? 4.3 : 3.45);

const viewFor = (count: number) =>
  viewOf(
    [
      ...cornersOf(0, 0, 0, W, D, heightOf(count)),
      ...Array.from({ length: count }, (_, i) => cornersOf(FRONT.x, D, footOf(count, i), FRONT.w, travelOf(i) + FRONT.d, FRONT.h)).flat(),
    ],
    12,
  );
/* only a lower drawer reaches the foot of the picture, so the rest sits a little lower than the middle of all that */
const lowered = (view: Projection): Projection => ({ ...view, origin: [view.origin[0], view.origin[1] + 9] });
const VIEWS = { 2: lowered(viewFor(2)), 3: lowered(viewFor(3)) };

/* card the colour manila paper is; its ink stays the kit's */
const MANILA = {
  "--top": "#f6e6bd",
  "--left": "#ecd6a2",
  "--right": "#c9ad72",
  "--rim": "#fff5d9",
  "--seam": "#8a7142",
} as React.CSSProperties;

const quad = (view: Projection, ...points: Point3[]) => pathOf(points.map((point) => iso(point, view)), true);

/** what a sheet standing on its foot does when its top is brought toward the reader */
const lean = (by: number, foot: number) => `matrix(1 0 ${by} ${1 - 0.8165 * by} ${-by * foot} ${0.8165 * by * foot})`;

/* ————————————————————————————— folders ————————————————————————————— */

/** a leaf of card with a tab cut in its top edge, its own top left corner at 0 0 */
const leafPath = (w: number, h: number, tab?: number, tabW = TAB.w, r = 0.06) => {
  const top = tab === undefined ? "" : `H${tab}L${tab + 0.09} ${-TAB.h + 0.08}Q${tab + 0.11} ${-TAB.h} ${tab + 0.2} ${-TAB.h}H${tab + tabW - 0.2}Q${tab + tabW - 0.11} ${-TAB.h} ${tab + tabW - 0.09} ${-TAB.h + 0.08}L${tab + tabW} 0`;
  return `M0 ${r}Q0 0 ${r} 0${top}H${w - r}Q${w} 0 ${w} ${r}V${h}H0Z`;
};

/** the paper label stuck on a tab */
function TabLabel({ x, children }: { x: number; children: string }) {
  return (
    <g data-paint="paper">
      <rect data-shade="" x={x + 0.17} y={-TAB.h + 0.06} width={TAB.w - 0.34} height={TAB.h - 0.09} rx={0.03} fill="var(--left)" />
      <Words x={x + 0.22} y={-TAB.h / 2 + 0.015} width={TAB.w - 0.44} size={0.28} weight={640} stretch={102} align="middle">
        {children}
      </Words>
    </g>
  );
}

function Hanging({ tab, label, shade, thin }: { tab?: number; label?: string; shade: string; thin?: boolean }) {
  const outline = useOutline();
  const d = leafPath(LEAF.w, LEAF.h, tab);
  return (
    <g data-paint="paper" style={MANILA}>
      {/* the steel ends that rest on the rails */}
      <g data-paint="steel" data-shade="">
        <rect x={-0.17} y={0.03} width={LEAF.w + 0.34} height={0.07} rx={0.03} fill="var(--right)" />
      </g>
      <path data-shade="" d={d} transform="translate(0.035 -0.03)" fill="var(--right)" />
      <path d={d} fill="var(--left)" />
      <path data-shade="" d={d} fill={`url(#${shade})`} />
      {thin && outline ? null : <path data-shade="" d={d} fill="none" stroke="var(--rim)" strokeWidth={0.025} opacity={0.8} />}
      {/* the score the card is folded along */}
      <path data-shade="" d={`M0.08 0.16H${LEAF.w - 0.08}`} stroke="var(--seam)" strokeWidth={0.02} opacity={0.35} />
      {tab !== undefined && label !== undefined ? <TabLabel x={tab}>{label}</TabLabel> : null}
    </g>
  );
}

/* rough widths in ems: enough to choose where a line breaks; <Words> measures the rest */
const widthOf = (text: string) =>
  [...text].reduce((sum, letter) => sum + (/[ilj.,'!|:;]/.test(letter) ? 0.3 : /[MWmw@%]/.test(letter) ? 0.9 : /[A-Z0-9&]/.test(letter) ? 0.7 : letter === " " ? 0.26 : 0.6), 0);

const BIG = 0.5;
const ROOM = SHEET.w - PAD * 2;
/* the title keeps clear of the clip */
const HEADING = ROOM - 0.34;
/** One line or two, whichever lets the words be bigger. */
function setLines(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const options = words.map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")].filter(Boolean));
  const sized = options.map((lines) => ({ lines, fits: HEADING / Math.max(...lines.map(widthOf)) }));
  const best = sized.reduce((most, one) => (one.fits > most.fits ? one : most), sized[0] ?? { lines: [], fits: BIG });
  return { lines: best.lines, size: Math.min(BIG, best.fits) };
}

/** The one that was asked for: a coloured folder with its first sheet clipped to the front. */
const Found = React.memo(function Found({ tab, title, line }: { tab: string; title: string; line: string }) {
  const outline = useOutline();
  const { lines, size } = setLines(title);
  const step = size * 1.02;
  const first = PAD + size * 0.42 + (lines.length < 2 ? 0.16 : 0);
  const d = leafPath(FILE.w, FILE.h, TAB_X[0]);
  return (
    <g data-paint="accent">
      <path data-shade="" d={d} transform="translate(0.05 -0.041)" fill="var(--right)" />
      <path d={d} fill="var(--left)" />
      <path data-shade="" d={d} fill="none" stroke="var(--rim)" strokeWidth={0.025} opacity={0.6} />
      <TabLabel x={TAB_X[0]!}>{tab}</TabLabel>
      <g transform={`translate(${SHEET.x} ${SHEET.y})`} data-paint="paper">
        <rect data-shade="" x={0.03} y={0.05} width={SHEET.w} height={SHEET.h} fill="#000000" opacity={0.2} />
        <rect data-shade="" x={0.035} y={-0.03} width={SHEET.w} height={SHEET.h} fill="var(--right)" />
        <rect width={SHEET.w} height={SHEET.h} fill="var(--left)" />
        {lines.map((words, i) => (
          <Words key={i} x={PAD} y={first + i * step} width={HEADING} size={size} weight={740} stretch={104} exact>
            {words}
          </Words>
        ))}
        <Words x={PAD} y={SHEET.h - PAD - 0.1} width={ROOM} size={0.29} weight={540} stretch={102} tone={outline ? "ink" : "soft"}>
          {line}
        </Words>
      </g>
      {/* a wire clip over the top edge */}
      <g transform={`translate(${SHEET.x + SHEET.w - 0.4} ${SHEET.y - 0.1})`} fill="none" strokeLinecap="round">
        <path data-shade="" d={CLIP} transform="translate(0.025 0.03)" stroke="#000000" strokeWidth={0.05} opacity={0.22} />
        <path data-paint="steel" d={CLIP} fill="none" stroke="var(--right)" strokeWidth={0.05} />
      </g>
    </g>
  );
});
const CLIP = "M0.06 0.18V0.5A0.07 0.07 0 0 0 0.2 0.5V0.1A0.1 0.1 0 0 0 0 0.1V0.54A0.13 0.13 0 0 0 0.26 0.54V0.18";

/* ————————————————————————————— the front of a drawer ————————————————————————————— */

const Front = React.memo(function Front({ z, label }: { z: number; label: string }) {
  const outline = useOutline();
  const face = D + FRONT.d;
  const id = React.useId();
  return (
    <>
      <Block x={FRONT.x} y={D} z={z} w={FRONT.w} d={FRONT.d} h={FRONT.h} r={0.05} bevel={0.05} paint={BODY} />
      <OnFace face="left" at={[0, face, z + FRONT.h]} data-paint={BODY} style={{ pointerEvents: "none" }}>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity={0.3} />
          <stop offset="1" stopColor="#000000" stopOpacity={0} />
        </linearGradient>
        {/* the card in its steel holder */}
        <g transform={`translate(${CARD.x} ${CARD.y})`}>
          <rect data-shade="" x={-0.04} y={0} width={CARD.w + 0.1} height={CARD.h + 0.08} rx={0.08} fill="#000000" opacity={0.2} />
          <g data-paint="steel">
            <rect width={CARD.w} height={CARD.h} rx={0.06} fill="var(--left)" />
            <path data-shade="" d={`M0.05 0.02H${CARD.w - 0.05}`} stroke="var(--rim)" strokeWidth={0.04} />
            <path data-shade="" d={`M0.05 ${CARD.h - 0.02}H${CARD.w - 0.05}`} stroke="var(--right)" strokeWidth={0.04} />
          </g>
          <g data-paint="paper">
            <rect data-shade="" x={0.08} y={0.08} width={CARD.w - 0.16} height={CARD.h - 0.16} fill="var(--left)" stroke="#4c5057" strokeWidth={0.025} />
            <path data-shade="" d={`M0.08 0.115H${CARD.w - 0.08}`} stroke="#000000" strokeWidth={0.06} opacity={0.14} />
            <Words x={0.24} y={CARD.h / 2 + 0.01} width={CARD.w - 0.48} size={0.43} weight={660} stretch={104} align="middle">
              {label}
            </Words>
          </g>
        </g>
        {/* what the pull shades */}
        <rect data-shade="" x={PULL.x - 0.16} y={FRONT.h - PULL.z + 0.1} width={PULL.w} height={0.42} rx={0.1} fill={`url(#${id})`} />
      </OnFace>
      {/* a bar on two posts */}
      {[PULL.x + 0.14, PULL.x + PULL.w - 0.28].map((x) => (
        <Block key={x} x={x} y={face} z={z + PULL.z} w={0.14} d={0.24} h={0.14} r={0.02} bevel={0.02} paint="steel" />
      ))}
      <Block x={PULL.x} y={face + 0.2} z={z + PULL.z - 0.02} w={PULL.w} d={0.16} h={0.18} r={0.06} bevel={outline ? 0 : 0.06} paint="steel" />
    </>
  );
});

/* ————————————————————————————— a drawer ————————————————————————————— */

type Pose = { out: number; ease: number; leans: number[]; behind: number; rise: number; tip: number; shade: number };
type DrawerHandle = { set: (pose: Pose) => void };

type DrawerProps = {
  ref: React.Ref<DrawerHandle>;
  i: number;
  count: number;
  label: string;
  /** only the drawer that opens has anything in it */
  full: boolean;
  tabs: string[];
  title: string;
  line: string;
  parts: Parts;
  act: () => void;
};

function Drawer({ ref, i, count, label, full, tabs, title, line, parts, act }: DrawerProps) {
  const view = useView();
  const outline = useOutline();
  const id = React.useId();
  const z = footOf(count, i);
  const root = React.useRef<SVGGElement>(null);

  const shapes = React.useMemo(() => {
    const far = D + 6;
    const [x0, x1, top] = [FRONT.x, FRONT.x + FRONT.w, z + FRONT.h];
    // the opening, and all that is in front of it: a folder still in the cabinet shows only through the opening
    const open = quad(view, [x0, D, z], [x0, D, top], [x1, D, top], [x1, D, z]);
    const ahead = quad(view, [x0, far, z], [x0, far, top], [x0, D, top], [x1, D, top], [x1, D, z], [x1, far, z]);
    const [a, b] = [TRAY.x + 0.07, TRAY.x + TRAY.w - 0.07];
    const rim = z + TRAY.high;
    return {
      clip: open + ahead,
      well: quad(view, [a, D, rim], [b, D, rim], [b, D - TRAY.long, rim], [a, D - TRAY.long, rim]),
      farEdge: pathOf([iso([a, D, rim], view), iso([a, D - TRAY.long, rim], view)]),
      farRim: quad(view, [TRAY.x, D, rim], [a, D, rim], [a, D - TRAY.long, rim], [TRAY.x, D - TRAY.long, rim]),
      nearRim: quad(view, [b, D, rim], [b + 0.07, D, rim], [b + 0.07, D - TRAY.long, rim], [b, D - TRAY.long, rim]),
      inner: quad(view, [a, D, rim], [a, D - TRAY.long, rim], [a, D - TRAY.long, rim - 0.7], [a, D, rim - 0.7]),
      hit: quad(view, [FRONT.x, D + 0.17, z], [FRONT.x, D + 0.17, top], [FRONT.x, D, top], [FRONT.x + FRONT.w, D, top], [FRONT.x + FRONT.w, D, z], [FRONT.x + FRONT.w, D + 0.17, z]),
    };
  }, [view, z]);

  React.useImperativeHandle(ref, () => ({
    set(pose) {
      const all = (name: string) => root.current?.querySelectorAll<SVGGElement>(`[data-part="${name}"]`) ?? [];
      const off = Math.max(0, pose.out + pose.ease);
      all("move").forEach((el) => place(el, view, [0, off, 0]));
      all("base").forEach((el) => place(el, view, [0, pose.out, 0]));
      all("ease").forEach((el) => place(el, view, [0, off - pose.out, 0]));
      all("half").forEach((el) => place(el, view, [0, off * 0.52, 0]));
      all("inside").forEach((el) => {
        el.style.display = off > 0.004 ? "" : "none";
      });
      // they are drawn farthest first
      all("lead").forEach((el, n) => el.setAttribute("transform", lean(pose.leans[LEADERS.length - 1 - n] ?? 0, LEAF.h)));
      all("behind").forEach((el) => el.setAttribute("transform", lean(pose.behind, LEAF.h)));
      all("file").forEach((el) => place(el, view, [0, 0, pose.rise]));
      all("tip").forEach((el) => el.setAttribute("transform", lean(pose.tip, FILE.h)));
      // once it is in front of the cabinet nothing is left to hide it
      all("found").forEach((el) => {
        if (off > FOUND + 0.1) el.removeAttribute("clip-path");
        else el.setAttribute("clip-path", `url(#${id}clip)`);
      });
      all("shade").forEach((el) => {
        el.style.opacity = String(pose.shade);
      });
    },
  }));

  const touch = {
    ...parts.hover(`drawer${i}`, FEEL.heavy),
    // a push first, the way a latch lets go
    onPointerDown: () => parts.to(`drawer${i}`, 0.15, FEEL.solid),
    onPointerUp: () => parts.to(`drawer${i}`, 1, FEEL.heavy),
    onClick: act,
    style: { cursor: "pointer" },
  };
  const names = tabs.slice(0, 4);
  const found = names.at(-1) ?? "";
  const leaders = names.slice(0, -1);
  const top = z + LEAF.foot + LEAF.h;
  const clip = `url(#${id}clip)`;
  // farthest first
  const behind = outline ? BEHIND.filter((_, n) => n % 2 === 1) : BEHIND;

  return (
    <g ref={root}>
      <defs>
        <clipPath id={`${id}clip`}>
          <path d={shapes.clip} />
        </clipPath>
        <clipPath id={`${id}well`}>
          <path d={shapes.well} />
        </clipPath>
        <linearGradient id={`${id}card`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.12" stopColor="#5a4416" stopOpacity={0} />
          <stop offset="0.6" stopColor="#5a4416" stopOpacity={0.5} />
        </linearGradient>
        <linearGradient id={`${id}under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity={0.42} />
          <stop offset="0.75" stopColor="#000000" stopOpacity={0} />
        </linearGradient>
      </defs>

      <g data-part="inside" {...touch}>
        <g clipPath={clip}>
          <g data-part="move" data-paint={BODY}>
            {outline ? <path d={shapes.farEdge} fill="none" stroke="var(--seam)" /> : <path d={shapes.well} fill="#17181a" />}
            <g clipPath={`url(#${id}well)`}>
              <path data-shade="" d={shapes.inner} fill="var(--right)" opacity={0.75} />
            </g>
            <path data-shade="" d={shapes.farRim} fill="var(--top)" />
          </g>
        </g>
      </g>
      {full ? (
        <>
          <g data-part="inside" clipPath={clip}>
            <g data-part="move">
              {[...behind].reverse().map((s, n) => (
                <OnFace key={s} face="left" at={[LEAF.x, D - s, top]}>
                  <g data-part="behind">
                    <Hanging tab={TAB_X[(n + 1) % 3]} shade={`${id}card`} thin />
                  </g>
                </OnFace>
              ))}
              <OnFace face="left" at={[LEAF.x, D - FOUND - 0.05, top]}>
                <Hanging shade={`${id}card`} />
              </OnFace>
            </g>
          </g>
          <g data-part="inside">
            <g data-part="found">
              <g data-part="move">
                <g data-part="file" {...parts.hover("file", FEEL.loose)} onClick={act} style={{ cursor: "pointer" }}>
                  <OnFace face="left" at={[FILE.x, D - FOUND, z + FILE.foot + FILE.h]}>
                    {/* stays put, so the folder never leaves the pointer */}
                    <rect y={-TAB.h} width={FILE.w} height={FILE.h + TAB.h} fill="transparent" />
                    <g data-part="tip">
                      <Found tab={found} title={title} line={line} />
                    </g>
                  </OnFace>
                </g>
              </g>
            </g>
          </g>
          <g data-part="inside" clipPath={clip}>
            <g data-part="move">
              {/* the near side of the pocket it stands in */}
              <OnFace face="left" at={[LEAF.x, D - FOUND + 0.06, top - 0.14]}>
                <Hanging shade={`${id}card`} />
              </OnFace>
              {LEADERS.map((_, n) => {
                const from = LEADERS.length - 1 - n;
                return (
                  <OnFace key={from} face="left" at={[LEAF.x, D - LEADERS[from]!, top]}>
                    <g {...parts.hover(`tab${from}`, FEEL.loose)} onClick={act} style={{ cursor: "pointer" }}>
                      <g data-part="lead">
                        <Hanging tab={TAB_X[from]} label={leaders[from]} shade={`${id}card`} />
                      </g>
                    </g>
                  </OnFace>
                );
              })}
            </g>
          </g>
        </>
      ) : null}

      <g data-part="inside" {...touch}>
        <g clipPath={clip}>
          <g data-part="move" data-paint={BODY}>
            <path data-shade="" d={shapes.nearRim} fill="var(--top)" />
            <OnFace face="right" at={[TRAY.x + TRAY.w, D, z + TRAY.high]}>
              <rect width={TRAY.long} height={TRAY.high - TRAY.low} fill="var(--right)" />
              <path data-shade="" d={`M0 0.02H${TRAY.long}`} stroke="var(--rim)" strokeWidth={0.03} opacity={0.6} />
              {/* the part of the runner that is fixed to the drawer */}
              <g data-paint="steel">
                <rect x={0.12} y={0.98} width={TRAY.long} height={0.24} fill="var(--right)" />
                <path data-shade="" d={`M0.12 1H${TRAY.long}`} stroke="var(--rim)" strokeWidth={0.035} opacity={0.8} />
              </g>
            </OnFace>
          </g>
          {/* and the part that follows at half the speed */}
          <g data-part="half" data-paint="steel">
            <OnFace face="right" at={[TRAY.x + TRAY.w + 0.07, D - 0.1, z + TRAY.high - 0.86]}>
              <rect width={TRAY.long} height={0.46} fill="var(--left)" />
              <path data-shade="" d={`M0 0.02H${TRAY.long}M0 0.4H${TRAY.long}`} stroke="var(--rim)" strokeWidth={0.04} />
              <path data-shade="" d={`M0 0.45H${TRAY.long}M0 0.1H${TRAY.long}`} stroke="var(--seam)" strokeWidth={0.03} opacity={0.6} />
              {[0.3, 1.1, 1.9].map((x) => (
                <rect key={x} data-shade="" x={x} y={0.19} width={0.3} height={0.12} rx={0.06} fill="var(--seam)" />
              ))}
            </OnFace>
          </g>
        </g>
      </g>

      <g data-part="base" {...touch}>
        <path d={shapes.hit} fill="transparent" />
        <g data-part="ease">
          <Front z={z} label={label} />
          <OnFace face="left" at={[FRONT.x, D + FRONT.d, z + FRONT.h]} style={{ pointerEvents: "none" }}>
            <rect data-part="shade" data-shade="" width={FRONT.w} height={FRONT.h} fill={`url(#${id}under)`} />
          </OnFace>
        </g>
      </g>
    </g>
  );
}

/* ————————————————————————————— the lock ————————————————————————————— */

const LOCK = { x: 4.12, r: 0.15 };
const KEY = "M0 -0.045H0.2V-0.1Q0.22 -0.2 0.38 -0.2A0.2 0.2 0 0 1 0.38 0.2Q0.22 0.2 0.2 0.1V0.045H0Z";

/** the key's own plane: out of the lock, and across it, turned by `turn` degrees */
function keyMatrix(view: Projection, z: number, turn: number) {
  const at: Point3 = [LOCK.x, D, z];
  const [s, c] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
  const [o, u, v] = [iso(at, view), iso([at[0], at[1] + 1, at[2]], view), iso([at[0] + s, at[1], at[2] - c], view)];
  return `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], ...o].map((value) => value.toFixed(3)).join(" ")})`;
}

/* ————————————————————————————— the round ————————————————————————————— */

const OPEN = 0.3;
const FLICK = [OPEN + 0.86, OPEN + 1.04, OPEN + 1.18];
const LIFT = OPEN + 1.36;
const READ = LIFT + 0.85;
const DROP = READ + 3.5;
const PUSH = DROP + 0.36;
const SHUT = PUSH + 0.72;
const DURATION = SHUT + 0.5;

/** pulled hard, then left to run out on its rollers */
const coast = (t: number) => 1 - (1 - t) ** 3 * (1 + 3 * t);
/** pushed, and still moving when it meets the cabinet */
const shove = (t: number) => t * t * (1.9 - 0.9 * t);

export function FilingCabinet({
  drawers = ["Documents", "Archive"],
  tabs = ["Contracts", "Invoices", "Projects", "Reports"],
  title = "Annual report",
  line = "Found in seconds",
  accent = "#2f74c0",
  playing = true,
  outline = false,
  ...rest
}: FilingCabinetProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const handles = React.useRef<(DrawerHandle | null)[]>([]);
  const key = React.useRef<SVGGElement>(null);
  const ground = React.useRef<SVGGElement>(null);
  const clock = React.useRef(0);
  const waiting = React.useRef<number | null>(null);
  const [chosen, setChosen] = React.useState(0);
  const parts = useParts();

  const count = drawers.length > 2 ? 3 : 2;
  const active = Math.min(chosen, count - 1);
  const view = VIEWS[count];
  const height = heightOf(count);
  const lockZ = height - RAIL / 2;

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: READ + 0.5,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      // only one drawer opens at a time: the open one is put away before the next comes out
      if (waiting.current !== null && ((now >= READ && now < DROP) || now >= SHUT)) queueMicrotask(next);

      const open = during(now, OPEN, 1.15, coast) - during(now, PUSH, SHUT - PUSH, shove);
      const bounce = now > SHUT && now < SHUT + 0.26 ? 0.075 * Math.sin(((now - SHUT) / 0.26) * Math.PI) : 0;
      // the folders carry on a little when the drawer slows down
      const after = Math.max(0, now - OPEN - 0.62);
      const swing = 0.05 * Math.exp(-4.5 * after) * Math.sin(10 * after) * Math.min(1, open * 2);
      const back = now - DROP;
      const rise = during(now, LIFT, 0.85, ease.settle) - during(now, DROP, 0.42, (t) => t * t);

      for (let i = 0; i < count; i++) {
        const mine = i === active;
        const touched = parts.at(`drawer${i}`);
        handles.current[i]?.set({
          out: mine ? open * travelOf(i) + bounce : 0,
          ease: touched * (mine ? mix(0.34, -0.16, Math.min(1, open * 3)) : mix(0.34, 0.07, Math.min(1, open * 3))),
          leans: LEADERS.map((_, n) => {
            const forward = during(now, FLICK[n]!, 0.46, ease.out) - during(back, 0.12 + (2 - n) * 0.07, 0.34, ease.inOut);
            // a folder takes the ones in front of it along, so no tab goes under another
            const nudged = LEADERS.reduce((sum, _, m) => (m >= n ? sum + parts.at(`tab${m}`) : sum), 0);
            return forward * LEAN + swing + Math.min(1.2, nudged) * 0.055 * open;
          }),
          behind: swing,
          rise: rise * RISE + parts.at("file") * 0.12 * rise,
          tip: parts.at("file") * 0.06 * rise + swing * (1 - rise),
          shade: i === active + 1 ? open : 0,
        });
      }
      key.current?.setAttribute("transform", keyMatrix(view, lockZ, parts.at("key") * 52));
      if (ground.current) ground.current.style.opacity = String(Math.max(0, open) * (active === count - 1 ? 0.9 : 0.55));
    },
  });

  function next() {
    const to = waiting.current;
    if (to === null) return;
    if (clock.current >= READ && clock.current < DROP) return jump(DROP);
    waiting.current = null;
    setChosen(to);
    jump(OPEN);
  }
  const pull = (i: number) => {
    if (!playing) {
      setChosen(i);
      return jump(READ + 0.5);
    }
    const now = clock.current;
    // already on its way out
    if (i === active && now >= OPEN && now < READ) return;
    waiting.current = i;
    if (now < OPEN || now >= SHUT || (now >= READ && now < DROP)) next();
  };

  const spoken = [title, line].filter(Boolean).join(", ");
  const names = tabs.slice(0, 4).filter(Boolean).join(", ");
  const order = [...Array.from({ length: count }, (_, i) => count - 1 - i).filter((i) => i !== active), active];

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={view}
      frame={frame}
      label={`A filing cabinet, its drawers marked ${drawers.slice(0, 3).filter(Boolean).join(", ")}. One rolls out, folders ${names} flick forward and one comes up: ${spoken}`}
    >
      <Shadow x={0.1} y={0.1} w={W - 0.2} d={D - 0.2} r={0.2} />
      <g ref={ground}>
        <path className="figure-shadow" d={quad(view, [0.5, D - 0.6, 0], [W - 0.5, D - 0.6, 0], [W - 0.5, D + travelOf(active) - 0.4, 0], [0.5, D + travelOf(active) - 0.4, 0])} />
      </g>
      <Case count={count} height={height} />

      {order.map((i) => (
        <Drawer
          key={i}
          ref={(el) => {
            handles.current[i] = el;
          }}
          i={i}
          count={count}
          label={drawers[i] ?? ""}
          full={i === active}
          tabs={tabs}
          title={title}
          line={line}
          parts={parts}
          act={() => pull(i)}
        />
      ))}

      <g {...parts.hover("key", FEEL.loose)}>
        <OnFace face="left" at={[LOCK.x, D, lockZ]}>
          <circle cx={-0.2} cy={0.12} r={0.34} fill="transparent" />
        </OnFace>
        <g ref={key} data-paint="steel" transform={keyMatrix(view, lockZ, 0)}>
          <path data-shade="" d={KEY} transform="translate(-0.02 0.03)" fill="var(--seam)" />
          <path d={KEY} fill="var(--left)" />
          <circle cx={0.44} r={0.06} fill="var(--right)" />
        </g>
      </g>
    </Figure>
  );
}

/** The carcass: folded sheet on a set-back plinth, with an opening for each drawer. */
const Case = React.memo(function Case({ count, height }: { count: number; height: number }) {
  const outline = useOutline();
  // in lines the gap round a drawer is one line with the drawer's own edge
  const gap = outline ? 0 : 0.02;
  const openings = Array.from({ length: count }, (_, i): Plane => [FRONT.x - gap, height - (footOf(count, i) + FRONT.h) - gap]);
  return (
    <>
      <Block x={0.16} y={0.16} w={W - 0.32} d={D - 0.4} r={0.04} h={PLINTH} bevel={0} paint="black" />
      <Block x={0} y={0} w={W} d={D} r={0.05} z={PLINTH} h={height - PLINTH} bevel={0.05} paint={BODY} />
      <OnFace face="left" at={[0, D, height]} data-paint={BODY}>
        {openings.map(([x, y]) => (
          <rect key={y} x={x} y={y} width={FRONT.w + gap * 2} height={FRONT.h + gap * 2} fill="#141517" />
        ))}
        <g transform={`translate(${LOCK.x} ${RAIL / 2})`} data-paint="steel">
          <circle data-shade="" r={LOCK.r * 1.2} fill="var(--seam)" opacity={0.6} />
          <circle r={LOCK.r} fill="var(--left)" />
        </g>
      </OnFace>
      {/* where the side is folded round to the front and the back */}
      <OnFace face="right" at={[W, D, height]} data-paint={BODY}>
        <path d={`M0.3 0.06V${height - PLINTH}M${D - 0.3} 0.06V${height - PLINTH}`} fill="none" stroke="var(--seam)" strokeWidth={0.03} opacity={outline ? 1 : 0.6} />
        <path data-shade="" d={`M0.335 0.06V${height - PLINTH}M${D - 0.265} 0.06V${height - PLINTH}`} fill="none" stroke="var(--rim)" strokeWidth={0.03} opacity={0.35} />
      </OnFace>
    </>
  );
});
