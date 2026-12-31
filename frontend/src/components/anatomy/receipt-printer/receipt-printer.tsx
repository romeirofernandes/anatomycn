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
  Lamp,
  mix,
  OnFace,
  place,
  Recess,
  Seam,
  Shadow,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, sideSeam, type Flat, type Point3, type Projection } from "@/components/anatomy/iso-kit";

export type ReceiptPrinterProps = FigureBaseProps & {
  title?: string;
  /** up to four lines */
  items?: { label: string; value: string }[];
  total?: { label: string; value: string };
};

const ITEMS = [
  { label: "Pro plan", value: "$29" },
  { label: "Extra seat", value: "$12" },
  { label: "Launch offer", value: "-$10" },
];
const TOTAL = { label: "Total", value: "$31" };

/* a low counter printer, 100 mm wide, on an 80 mm roll. One unit is about 10.5 mm */
const BODY = { x: 0, y: 0, w: 9.6, d: 6, r: 1.3 };
const LIFT = 0.16;
const H = 2.35;
const SEAM = 0.72;
const SLOT_Y = 2.45;
const PAPER = { x: 1, w: 7.6 };
const KEY = { x: 8.2, y: 4.4, r: 0.4 };
const PAINT = "charcoal";

/* the receipt, measured down from its torn edge */
const MARGIN = 0.66;
const INNER = PAPER.w - MARGIN * 2;
const HEAD = 2.6;
const ROW = 1.1;
const FOOT = 2.8;
const SIZES: Record<string, number> = { line: 0.74, total: 0.88 };
const heightOf = (rows: number) => HEAD + rows * ROW + FOOT;

/** how much a sheet off a roll turns away, in radians to the unit */
const CURL = 0.05;

/** a point on the sheet, `s` along it from the slot */
const along = (s: number, curl: number): Point3 => {
  const turn = s * curl;
  if (s <= 0 || Math.abs(turn) < 1e-4) return [0, 0, s];
  return [0, -(1 - Math.cos(turn)) / curl, Math.sin(turn) / curl];
};

const onSheet = (x: number, s: number, curl: number, view: Projection) => {
  const [, y, z] = along(s, curl);
  return iso([PAPER.x + x, SLOT_Y + y, H + z], view);
};

/** The plane of the sheet at one height, for the line of type that sits there. */
const planeAt = (s: number, curl: number, view: Projection) => {
  const turn = Math.max(0, s) * curl;
  const [ox, oy] = iso([0, 0, 0], view);
  const [ax, ay] = iso([1, 0, 0], view);
  const [bx, by] = iso([0, Math.sin(turn), -Math.cos(turn)], view);
  const [x, y] = onSheet(0, s, curl, view);
  return `matrix(${[ax - ox, ay - oy, bx - ox, by - oy, x, y].map((v) => v.toFixed(3)).join(" ")})`;
};

/* fine even teeth: what the cutter leaves, top and bottom */
const TEETH = 42;
const BITE = 0.075;
const STEPS = 14;
const sheetOf = (out: number, height: number, curl: number, view: Projection, tail = 0.3) => {
  const edge = (s: number) =>
    Array.from({ length: TEETH * 2 + 1 }, (_, i): Flat => onSheet((i * PAPER.w) / (TEETH * 2), s - (i % 2 ? 0 : BITE), curl, view));
  const side = (x: number) => Array.from({ length: STEPS - 1 }, (_, i): Flat => onSheet(x, out - ((i + 1) / STEPS) * height, curl, view));
  return pathOf([...edge(out), ...side(PAPER.w), ...edge(out - height - tail).reverse(), ...side(0).reverse()], true);
};

/* the camera is set to the length of the receipt, so a short one is not lost in the frame */
const VIEWS = [0, 1, 2, 3, 4].map((rows) =>
  viewOf(
    [...cornersOf(0, 0, 0, BODY.w, BODY.d, H), ...[0, PAPER.w].map((x): Point3 => {
      const [, y, z] = along(heightOf(rows), CURL);
      return [PAPER.x + x, SLOT_Y + y, H + z];
    })],
    22,
  ),
);

/**
 * Sets the lines of the bill. They share one size: when a long one has to give
 * way they all do, a little smaller first, then narrower, then smaller again. A label may use
 * whatever room its price leaves. The total is a set of its own.
 */
function useSetting(words: string) {
  const group = React.useRef<SVGGElement>(null);
  React.useLayoutEffect(() => {
    const fit = () => {
      for (const [name, most] of Object.entries(SIZES)) {
        const lines = [...(group.current?.querySelectorAll(`[data-set="${name}"]`) ?? [])].map((line) => [...line.querySelectorAll("text")]);
        const all = lines.flat();
        const sizeAt = (stretch: number) => {
          for (const el of all) {
            el.style.fontSize = "100px";
            el.style.fontStretch = `${stretch}%`;
          }
          const longest = Math.max(0, ...lines.map((line) => line.reduce((sum, el) => sum + el.getComputedTextLength() / 100, 0)));
          return longest ? Math.min(most, (INNER - 0.8) / longest) : most;
        };
        let size = 0;
        for (const stretch of [100, 90, 80]) {
          size = sizeAt(stretch);
          if (size > most * 0.86) break;
        }
        for (const el of all) el.style.fontSize = `${size}px`;
      }
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [words]);
  return group;
}

/** One line of the bill: what it is on the left, what it costs on the right. */
function Line({ set, label, value, weight }: { set: string; label: string; value: string; weight: number }) {
  const type = { dy: "0.35em", style: { fontSize: SIZES[set], fontWeight: weight } };
  return (
    <g data-set={set}>
      <text x={MARGIN} {...type}>
        {label}
      </text>
      <text x={PAPER.w - MARGIN} textAnchor="end" {...type}>
        {value}
      </text>
    </g>
  );
}

const FEED = 0.44;
const BEAT = 0.62;
const START = 0.5;

export function ReceiptPrinter({
  title = "Acme",
  items = ITEMS,
  total = TOTAL,
  accent = "#1f8f5f",
  playing = true,
  outline = false,
  ...rest
}: ReceiptPrinterProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const paper = React.useRef<SVGGElement>(null);
  const sheet = React.useRef<SVGPathElement>(null);
  const shade = React.useRef<SVGPathElement>(null);
  const hit = React.useRef<SVGPathElement>(null);
  const cast = React.useRef<SVGGElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const button = React.useRef<SVGGElement>(null);
  const id = React.useId();
  const parts = useParts();

  const rows = items.slice(0, 4);
  const type = useSetting(JSON.stringify([rows, total]));
  const view = VIEWS[rows.length]!;
  const height = heightOf(rows.length);
  // the name, a line at a time, then the total
  const feeds = [HEAD, ...rows.map(() => ROW), FOOT];
  const printed = START + (feeds.length - 1) * BEAT + FEED;
  const torn = printed + 3.9;
  const duration = torn + 0.75;

  const jump = useTimeline({
    frame,
    duration,
    still: printed + 0.7,
    playing,
    parts,
    draw: (now) => {
      let out = 0;
      let sway = 0;
      feeds.forEach((feed, i) => {
        const at = START + i * BEAT;
        out += feed * during(now, at, FEED, ease.inOut);
        // the push stops and the sheet carries on a hair
        const after = now - at - FEED * 0.6;
        if (after > 0) sway += Math.exp(-5.5 * after) * Math.sin(11 * after);
      });
      const pull = during(now, torn, 0.26, ease.inOut);
      const lift = during(now, torn + 0.12, 0.5, ease.in);
      const curl = CURL + sway * 0.005 - parts.at("paper") * 0.04 - pull * 0.022;
      // until it is cut, the paper runs on down into the printer
      const d = sheetOf(out, height, curl, view, lift > 0 ? 0 : 0.3);
      sheet.current?.setAttribute("d", d);
      shade.current?.setAttribute("d", d);
      hit.current?.setAttribute("d", sheetOf(out, height, CURL, view));
      type.current?.querySelectorAll<SVGGElement>("[data-at]").forEach((line) => {
        line.setAttribute("transform", planeAt(out - Number(line.dataset.at), curl, view));
      });
      place(paper.current, view, [0, 0, lift * 3]);
      fade(paper.current, 1 - during(now, torn + 0.54, 0.16, ease.linear), outline);
      if (cast.current) cast.current.style.opacity = String(Math.min(1, out / 3) * (1 - lift));
      if (lamp.current) {
        const busy = during(now, START - 0.2, 0.2) - during(now, printed, 0.3);
        lamp.current.style.opacity = String(mix(1, 0.62 + 0.38 * Math.cos((now - START) * ((Math.PI * 2) / BEAT)), busy));
      }
      const press = Math.max(parts.at("feed"), during(now, 0.14, 0.1, ease.out) - during(now, 0.34, 0.22, ease.out));
      place(button.current, view, [0, 0, -0.08 * press]);
    },
  });
  const again = () => jump(0.32);

  const spoken = [title, ...rows.map((row) => `${row.label} ${row.value}`), `${total.label} ${total.value}`].join(", ");
  const foot = height - FOOT;

  // the paper only exists above the slot
  const [from, to] = [iso([-20, SLOT_Y, H], view), iso([40, SLOT_Y, H], view)];
  const above = pathOf([from, to, [to[0], -900], [from[0], -900]], true);
  // light runs up the sheet, square to its lines of type
  const [sx, sy] = onSheet(0, 0, CURL, view);
  const [tx, ty] = onSheet(0, height, CURL, view);
  const rise = (tx - sx) * 0.4472 - (ty - sy) * 0.8944;
  const flat = sheetOf(height, height, CURL, view);
  const onLid = (...points: [number, number][]) => pathOf(points.map(([x, y]) => iso([x, y, H], view)), true);
  const line = (at: number) => ({ "data-at": at, transform: planeAt(height - at, CURL, view) });

  return (
    <Figure {...rest} outline={outline} accent={accent} view={view} frame={frame} label={`A receipt printing: ${spoken}`}>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={above} />
        </clipPath>
        <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1={sx} y1={sy} x2={sx + rise * 0.4472} y2={sy - rise * 0.8944}>
          <stop offset="0" stopColor="#3f3a30" stopOpacity={0.3} />
          <stop offset="0.07" stopColor="#3f3a30" stopOpacity={0.15} />
          <stop offset="0.3" stopColor="#3f3a30" stopOpacity={0.06} />
          <stop offset="0.7" stopColor="#3f3a30" stopOpacity={0.01} />
          <stop offset="1" stopColor="#3f3a30" stopOpacity={0} />
        </linearGradient>
      </defs>

      <Shadow {...BODY} />
      {/* it stands on a base set in from the edge, so the body floats a little */}
      <Block x={0.4} y={0.4} w={BODY.w - 0.8} d={BODY.d - 0.8} r={1} h={LIFT + 0.1} bevel={0} paint="rubber" />
      <Block {...BODY} z={LIFT} h={H - LIFT} bevel={0.3} paint={PAINT} />
      {outline ? <path d={sideSeam(BODY, SEAM, view)} fill="none" /> : <Seam {...BODY} z={SEAM} paint={PAINT} />}

      <g ref={cast}>
        <path className="figure-cast" d={onLid([PAPER.x + 0.3, SLOT_Y], [PAPER.x + PAPER.w, SLOT_Y], [PAPER.x + PAPER.w + 0.62, SLOT_Y - 1.7], [PAPER.x + 0.9, SLOT_Y - 1.7])} />
      </g>
      <OnFace face="top" at={[PAPER.x - 0.25, SLOT_Y - 0.2, H]}>
        <Recess face="top" w={PAPER.w + 0.5} h={0.44} r={0.2} depth={outline ? 0 : 0.2} paint={PAINT} floor="black" />
      </OnFace>

      <g clipPath={`url(#${id}c)`}>
        <g ref={paper} data-paint="paper">
          <path ref={sheet} className="figure-edge" d={flat} fill="var(--left)" />
          <path ref={shade} data-shade="" d={flat} fill={`url(#${id}s)`} />
          <g ref={type}>
            <g {...line(1.45)}>
              <Words x={MARGIN} width={INNER} size={1.02} weight={720} stretch={106} exact>
                {title}
              </Words>
            </g>
            {rows.map((row, i) => (
              <g key={i} {...line(HEAD + ROW * (i + 0.5))}>
                <Line set="line" {...row} weight={500} />
              </g>
            ))}
            <g {...line(foot + 0.35)}>
              <path d={`M${MARGIN} 0h${INNER}`} fill="none" stroke="var(--print)" strokeWidth={0.04} opacity={outline ? 1 : 0.5} />
            </g>
            <g {...line(foot + 1.3)}>
              <Line set="total" {...total} weight={700} />
            </g>
          </g>
        </g>
        {/* the sheet moves under the pointer; this stays */}
        <path ref={hit} d={flat} fill="transparent" {...parts.hover("paper", FEEL.loose)} />
      </g>

      <OnFace face="top" at={[0, 0, H]} data-paint={PAINT}>
        <Lamp x={KEY.x - 0.95} y={KEY.y} r={0.09} ref={lamp} />
        <circle cx={KEY.x} cy={KEY.y} r={KEY.r + 0.07} fill="var(--seam)" data-shade="" />
      </OnFace>
      <g ref={button} {...parts.press("feed", again)}>
        <Cylinder x={KEY.x} y={KEY.y} radius={KEY.r} z={H} h={0.06} bevel={0.04} paint="accent" />
      </g>
    </Figure>
  );
}
