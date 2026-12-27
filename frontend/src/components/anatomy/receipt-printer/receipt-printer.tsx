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
  Lamp,
  mix,
  OnFace,
  place,
  Recess,
  Screw,
  Seam,
  Shadow,
  useParts,
  useTimeline,
  viewOf,
  Words,
  fade,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, sideSeam } from "@/components/anatomy/iso-kit";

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

/* a counter printer: 145 mm wide, taking an 80 mm roll. One unit is about 14 mm */
const W = 10;
const D = 8.4;
const H = 4.4;
const LID = 2.6;
const SLOT_Y = 5;
const PAPER = { x: 1.7, w: 6.6 };
const MARGIN = 0.55;
const HEAD = 1.75;
const ROW = 0.92;
const FOOT = 3.1;
const TALLEST = HEAD + ROW * 4 + FOOT;

const VIEW = viewOf([...cornersOf(0, 0, -0.3, W, D, H + 0.3), ...cornersOf(PAPER.x, SLOT_Y, H, PAPER.w, 0, TALLEST + 0.5)], 24);

/* the paper only exists above the slot */
const [SLOT_FROM, SLOT_TO] = [iso([-20, SLOT_Y, H], VIEW), iso([40, SLOT_Y, H], VIEW)];
const ABOVE = pathOf([SLOT_FROM, SLOT_TO, [SLOT_TO[0], -900], [SLOT_FROM[0], -900]], true);

/* small even teeth: the edge the steel leaves on the paper, and the steel itself */
const TEETH = 26;
const teeth = (width: number, depth: number) => {
  const step = width / TEETH;
  return Array.from({ length: TEETH }, (_, i) => `L${(i + 0.5) * step} 0L${(i + 1) * step} ${depth}`).join("");
};
const sheet = (height: number) => `M0 0.16${teeth(PAPER.w, 0.16)}V${height}H0Z`;

/* a code nobody will scan, but with the rhythm of one that works */
const BARS = [3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 1, 1, 3, 1, 2, 3];
const code = (width: number, height: number) => {
  const unit = width / BARS.reduce((sum, bar) => sum + bar, 0);
  let x = 0;
  return BARS.map((bar, i) => {
    const from = x;
    x += bar * unit;
    return i % 2 ? "" : `M${from} 0h${bar * unit}v${height}h${-bar * unit}Z`;
  }).join("");
};

/** the same code in lines: one to a bar, a heavier one where the bar is wide */
const codeLines = (width: number, height: number, wide: boolean) => {
  const unit = width / BARS.reduce((sum, bar) => sum + bar, 0);
  let x = 0;
  return BARS.map((bar, i) => {
    const from = x;
    x += bar * unit;
    return i % 2 || bar > 1 !== wide ? "" : `M${from + (bar * unit) / 2} 0v${height}`;
  }).join("");
};

/* the way a sheet leaves the reader's side of its slot: top forward, foot held */
const lean = (by: number, foot: number) => `matrix(1 0 ${by} ${1 - 0.8165 * by} ${-by * foot} ${0.8165 * by * foot})`;

const FEED = 0.3;
const BEAT = 0.5;
const START = 0.55;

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
  const bend = React.useRef<SVGGElement>(null);
  const shade = React.useRef<SVGPathElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const button = React.useRef<SVGGElement>(null);
  const clip = React.useId();
  const curl = React.useId();
  const parts = useParts();

  const rows = items.slice(0, 4);
  const height = HEAD + rows.length * ROW + FOOT;
  // it prints the way a till does: the head, a line at a time, then the total
  const feeds = [HEAD, ...rows.map(() => ROW), FOOT];
  const printed = START + feeds.length * BEAT;
  const torn = printed + 3.4;
  const duration = torn + 0.8;

  const jump = useTimeline({
    frame,
    duration,
    still: printed + 0.6,
    playing,
    parts,
    draw: (now) => {
      const out = feeds.reduce((sum, feed, i) => sum + feed * during(now, START + i * BEAT, FEED, ease.out), 0);
      const tear = during(now, torn, 0.4, ease.in);
      place(paper.current, VIEW, [0, tear * 0.6, out - height + tear * 1.2]);
      fade(paper.current, 1 - tear, outline);
      // a long sheet can lean further than one that has only just started
      const by = 0.02 + parts.at("paper") * 0.1 * Math.min(1, out / 5) + tear * 0.08;
      bend.current?.setAttribute("transform", lean(by, out));
      if (shade.current) shade.current.style.opacity = String(0.55 + parts.at("paper") * 0.45);
      if (lamp.current) {
        const busy = now > 0.25 && now < printed;
        lamp.current.style.opacity = String(busy ? mix(0.35, 1, Math.abs(Math.cos((now - START) * (Math.PI / BEAT)))) : 1);
      }
      const press = Math.max(parts.at("feed"), during(now, 0.12, 0.1, ease.out) - during(now, 0.32, 0.22, ease.out));
      place(button.current, VIEW, [0, 0, -0.17 * press]);
    },
  });
  const again = () => jump(0.3);

  const spoken = [title, ...rows.map((row) => `${row.label} ${row.value}`), `${total.label} ${total.value}`].join(", ");
  const inner = PAPER.w - MARGIN * 2;
  const foot = height - FOOT;

  return (
    <Figure {...rest} outline={outline} accent={accent} view={VIEW} frame={frame} label={`A receipt printing: ${spoken}`}>
      <defs>
        <clipPath id={clip}>
          <path d={ABOVE} />
        </clipPath>
        {/* roll memory: a sheet off a roll is never quite flat */}
        <linearGradient id={curl} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a463c" stopOpacity={0.13} />
          <stop offset="0.16" stopColor="#4a463c" stopOpacity={0.02} />
          <stop offset="0.72" stopColor="#4a463c" stopOpacity={0} />
          <stop offset="1" stopColor="#4a463c" stopOpacity={0.24} />
        </linearGradient>
      </defs>

      <Shadow x={0} y={0} w={W} d={D} r={1.1} />
      {/* four rubber feet; the two in front are the ones you see */}
      <Cylinder x={0.95} y={D - 0.95} radius={0.6} z={-0.3} h={0.5} bevel={0.05} paint="rubber" />
      <Cylinder x={W - 0.95} y={0.95} radius={0.6} z={-0.3} h={0.5} bevel={0.05} paint="rubber" />
      <Cylinder x={W - 0.95} y={D - 0.95} radius={0.6} z={-0.3} h={0.5} bevel={0.05} paint="rubber" />

      <Block x={0} y={0} w={W} d={D} r={1.1} h={H} bevel={0.34} />
      {outline ? <path d={sideSeam({ x: 0, y: 0, w: W, d: D, r: 1.1 }, LID, VIEW)} fill="none" /> : <Seam x={0} y={0} w={W} d={D} r={1.1} z={LID} />}

      {/* the end: a grille over the power board, the switch, two screws */}
      <OnFace face="right" at={[W, D, H]} data-paint="white">
        {Array.from({ length: 7 }, (_, i) => (
          <Recess key={i} face="right" x={1.5 + i * 0.42} y={2.36} w={0.22} h={1.2} r={0.11} depth={0.07} floor="black" />
        ))}
        <Recess face="right" x={5.5} y={2.42} w={1.36} h={0.86} r={0.12} depth={0.14} floor="black">
          <rect x={0.06} y={0.06} width={0.62} height={0.74} rx={0.06} fill="var(--top)" data-shade="" />
          <rect x={0.68} y={0.06} width={0.62} height={0.74} rx={0.06} fill="var(--right)" data-shade="" />
          {outline ? <path d="M0.68 0V0.86" fill="none" /> : null}
          <path d="M0.37 0.26V0.6" stroke="var(--print)" strokeWidth={0.07} strokeLinecap="round" />
          <circle cx={0.99} cy={0.43} r={0.15} fill="none" stroke="var(--print)" strokeWidth={0.06} opacity={outline ? 1 : 0.7} />
        </Recess>
        <Screw x={1.3} y={1.24} r={0.16} turn={24} />
        <Screw x={D - 1.3} y={1.24} r={0.16} turn={63} />
      </OnFace>

      {/* the front: a finger pull under the lid */}
      <OnFace face="left" at={[0, D, H]} data-paint="white">
        <Recess face="left" x={3.6} y={H - LID - 0.02} w={2.8} h={0.46} r={0.2} depth={0.3} floor="charcoal" />
        <Words x={5} y={3.36} width={3.9} size={0.78} weight={760} stretch={112} align="end" finish={outline ? "print" : "emboss"}>
          {title}
        </Words>
      </OnFace>

      {/* the slot, then the paper that stands in it, then the steel that cuts it */}
      <OnFace face="top" at={[PAPER.x - 0.45, SLOT_Y - 0.5, H]}>
        <Recess face="top" w={PAPER.w + 0.9} h={0.86} r={0.14} depth={outline ? 0 : 0.3} floor="black" />
      </OnFace>
      <g clipPath={`url(#${clip})`}>
        <g ref={paper} {...parts.hover("paper", FEEL.loose)} onClick={again} style={{ cursor: "pointer" }}>
          <OnFace face="left" at={[PAPER.x, SLOT_Y, H + height]} data-paint="paper">
            <g ref={bend}>
              <path className="figure-edge" d={sheet(height)} fill="var(--left)" />
              <Words x={MARGIN} y={1.02} width={inner} size={1.02} weight={720} stretch={110} align="middle">
                {title}
              </Words>
              {rows.map((row, i) => (
                <React.Fragment key={i}>
                  <Words x={MARGIN} y={HEAD + ROW * (i + 0.5)} width={inner * 0.68} size={0.62} weight={500}>
                    {row.label}
                  </Words>
                  <Words x={MARGIN + inner * 0.71} y={HEAD + ROW * (i + 0.5)} width={inner * 0.29} size={0.62} weight={560} align="end">
                    {row.value}
                  </Words>
                  <path
                    d={`M${MARGIN} ${HEAD + ROW * (i + 1)}h${inner}`}
                    stroke="var(--print)"
                    strokeWidth={0.025}
                    opacity={i === rows.length - 1 ? 0 : 0.22}
                    data-shade=""
                  />
                </React.Fragment>
              ))}
              <path
                d={outline ? Array.from({ length: 16 }, (_, i) => `M${MARGIN + (i * inner) / 15.6} ${foot + 0.2}h${inner / 26}`).join("") : `M${MARGIN} ${foot + 0.2}H${PAPER.w - MARGIN}`}
                stroke="var(--print)"
                strokeWidth={0.05}
                strokeDasharray={outline ? undefined : "0.16 0.11"}
                opacity={outline ? 1 : 0.7}
              />
              <Words x={MARGIN} y={foot + 0.86} width={inner * 0.5} size={0.8} weight={740}>
                {total.label}
              </Words>
              <Words x={MARGIN + inner * 0.52} y={foot + 0.86} width={inner * 0.48} size={0.8} weight={740} align="end">
                {total.value}
              </Words>
              {outline
                ? [false, true].map((wide) => (
                    <path
                      key={String(wide)}
                      d={codeLines(inner, 0.86, wide)}
                      transform={`translate(${MARGIN} ${foot + 1.52})`}
                      fill="none"
                      style={{ "--line-width": wide ? 2.4 : 1.1, strokeLinecap: "butt" } as React.CSSProperties}
                    />
                  ))
                : null}
              <path data-shade="" d={code(inner, 0.86)} transform={`translate(${MARGIN} ${foot + 1.52})`} fill="var(--print)" opacity={0.92} />
              <path ref={shade} data-shade="" d={sheet(height)} fill={`url(#${curl})`} style={{ pointerEvents: "none" }} />
            </g>
          </OnFace>
        </g>
      </g>
      <OnFace face="top" at={[PAPER.x - 0.2, SLOT_Y + 0.02, H]} data-paint="steel">
        <path d={outline ? `M0.2 0H${PAPER.w + 0.2}` : `M0 0.12${teeth(PAPER.w + 0.4, 0.12)}V0.36H0Z`} fill="var(--top)" />
        <path data-shade="" d={`M0 0.36H${PAPER.w + 0.4}`} stroke="var(--seam)" strokeWidth={0.05} />
      </OnFace>

      {/* the front of the lid, clear of the paper */}
      <OnFace face="top" at={[0, 0, H]} data-paint="white">
        <Lamp x={1.5} y={6.75} r={0.13} ref={lamp} />
        <Words x={1.85} y={6.75} width={2} size={0.48} weight={620} stretch={106} finish={outline ? "print" : "engrave"}>
          Ready
        </Words>
        <circle cx={8.1} cy={6.75} r={0.84} fill="var(--seam)" opacity={0.75} data-shade="" />
        <Words x={outline ? 4.72 : 4.9} y={6.75} width={2} size={0.48} weight={620} stretch={106} align="end" finish={outline ? "print" : "engrave"}>
          Feed
        </Words>
      </OnFace>
      <g ref={button} {...parts.press("feed", again)}>
        <Cylinder x={8.1} y={6.75} radius={0.72} z={H - 0.05} h={0.34} bevel={0.1} paint="accent" />
      </g>
    </Figure>
  );
}
