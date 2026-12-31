import type * as React from "react";
import type { Record } from "@/components/templates/longplay/records";

/* Twelve sleeves off one drawing board: six inks, never more than four on a sleeve, one face, and one idea taken from
   the record. Every sleeve is drawn on a 240 square. */
const INK = "#141110";
const BONE = "#ece5da";
const ORANGE = "#ee4c32";
const MUSTARD = "#dba13a";
const PETROL = "#17464d";
const SKY = "#a9c2c4";

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

type Drawing = { ground: string; ink: string; /** where the title's first line sits */ at?: [number, number]; lines?: string[]; art: React.ReactNode };

/** how loud the band is, left to right, and the forty seconds when it isn't */
const LOUD = [30, 62, 44, 88, 70, 96, 52, 82, 38, 60];

const DRAWINGS: { [episode: number]: Drawing } = {
  // the last bus from outside, one passenger
  61: {
    ground: ORANGE,
    ink: INK,
    art: (
      <>
        {range(6).map((i) => (
          <rect key={i} x={-22 + i * 48} y={92} width={40} height={92} rx={5} fill={i === 3 ? BONE : INK} />
        ))}
        <circle cx={142} cy={142} r={11} fill={INK} />
        <path d="M122 184v-6a20 20 0 0 1 40 0v6Z" fill={INK} />
        <path d="M0 200h240v8H0Z" fill={INK} />
      </>
    ),
  },
  // nine songs, entered line by line until they make a heap
  60: {
    ground: BONE,
    ink: INK,
    art: range(9).map((i) => <rect key={i} x={120 - 12 * (i + 1)} y={82 + i * 16} width={24 * (i + 1)} height={10} fill={i === 5 ? MUSTARD : PETROL} />),
  },
  // a hook on a rail
  59: {
    ground: SKY,
    ink: INK,
    at: [14, 192],
    lines: ["Cold", "Store"],
    art: (
      <>
        <path d="M0 42h240v14H0Z" fill={BONE} />
        <path d="M198 62A30 30 0 1 0 168 92A50 50 0 1 1 118 142" fill="none" stroke={INK} strokeWidth={20} />
      </>
    ),
  },
  // eleven voices, dealt by one hand
  58: {
    ground: MUSTARD,
    ink: INK,
    art: (
      <>
        {range(11).map((i) => (
          <rect key={i} x={14 + i * 15.4} y={136 - i * 6.4} width={58} height={88} rx={4} fill={i % 2 ? INK : BONE} stroke={MUSTARD} strokeWidth={2} />
        ))}
        <circle cx={197} cy={116} r={13} fill={ORANGE} />
      </>
    ),
  },
  // a funnel in the rain
  57: {
    ground: PETROL,
    ink: BONE,
    art: (
      <>
        {range(16).map((i) => (
          <path key={i} d={`M${i * 21} 66L${i * 21 - 62} 240`} stroke={SKY} strokeWidth={2} strokeDasharray="30 16" strokeDashoffset={(i * 19) % 46} />
        ))}
        <path d="M84 240L106 88H200L222 240Z" fill={ORANGE} />
        <path d="M106 88H200L203.8 114H102.2Z" fill={INK} />
        <path d="M99.9 130H206.1L208.7 148H97.3Z" fill={BONE} />
      </>
    ),
  },
  // five weeks, with the Sundays left out
  56: {
    ground: MUSTARD,
    ink: INK,
    art: range(30).map((i) => <circle key={i} cx={27 + (i % 6) * 31} cy={82 + Math.floor(i / 6) * 33} r={12.5} fill={INK} />),
  },
  // panes, and one that caught the sun
  55: {
    ground: BONE,
    ink: PETROL,
    art: range(8).map((i) => {
      const roof = (x: number) => 72 + Math.abs(x - 120) * 0.42;
      const [x, end] = [17 + i * 26, 41 + i * 26];
      return (
        <g key={i}>
          <path d={`M${x} ${roof(x)}L${end} ${roof(end)}V122H${x}Z`} fill={i % 3 === 1 ? SKY : PETROL} />
          {range(3).map((row) => (
            <rect key={row} x={x} y={125 + row * 34} width={24} height={31} fill={i === 5 && row === 1 ? ORANGE : (i * 2 + row * 3) % 5 < 2 ? SKY : PETROL} />
          ))}
        </g>
      );
    }),
  },
  // four rings and four knobs, one of them on
  54: {
    ground: ORANGE,
    ink: INK,
    art: range(4).map((i) => (
      <g key={i} fill="none" stroke={i === 2 ? BONE : INK} strokeWidth={5}>
        {[37.5, 28, 18.5, 9].map((r) => (
          <circle key={r} cx={54 + (i % 2) * 87} cy={101 + Math.floor(i / 2) * 87} r={r} />
        ))}
        <circle cx={214} cy={71 + i * 48.7} r={7} strokeWidth={0} fill={i === 2 ? BONE : INK} />
      </g>
    )),
  },
  // the horse that wasn't hired
  53: {
    ground: BONE,
    ink: INK,
    art: (
      <>
        <path d="M0 136H240V240H0Z" fill={MUSTARD} />
        {range(17).map((i) => (
          <path key={i} d={`M172 136L${-320 + i * 58} 240h19Z`} fill={INK} />
        ))}
        <path d="M0 9L3 6.4L16 6L20.4-1L22.4-3L27 3L25.4 5L22 4L19.8 10L19.6 21H17.8L17 12.4L6.4 12.6L5.2 21H3.4L3 12L1 16L0 15Z" fill={INK} transform="translate(46 109) scale(1.32)" />
      </>
    ),
  },
  // the keyboard as a corridor, with room 14 lit
  52: {
    ground: INK,
    ink: BONE,
    art: (
      <>
        {range(7).map((i) => (
          <rect key={i} x={i * 34.4} y={74} width={32} height={166} fill={i === 4 ? ORANGE : BONE} />
        ))}
        {[1, 2, 4, 5, 6].map((i) => (
          <rect key={i} x={i * 34.4 - 12} y={74} width={22} height={98} fill={INK} />
        ))}
        <Set x={153.6} y={226} size={13} fill={INK} anchor="middle">
          14
        </Set>
      </>
    ),
  },
  // one sheet, six folds
  51: {
    ground: PETROL,
    ink: BONE,
    art: (
      <>
        <path d="M120 78L70 160H120Z" fill={BONE} />
        <path d="M120 78L170 160H120Z" fill={SKY} />
        <path d="M22 134L120 160L70 206Z" fill={MUSTARD} />
        <path d="M218 134L120 160L170 206Z" fill={ORANGE} />
        <path d="M120 160L170 206H70Z" fill={BONE} />
        <path d="M0 216H240M0 226H240" stroke={SKY} strokeWidth={3} />
      </>
    ),
  },
  // the forty seconds, to scale
  50: {
    ground: BONE,
    ink: INK,
    at: [14, 204],
    art: (
      <>
        {range(10).map((i) => (
          <rect key={i} x={i * 7} y={92 - LOUD[i] / 2} width={4} height={LOUD[i]} fill={INK} />
        ))}
        {range(10).map((i) => (
          <rect key={i} x={173 + i * 7} y={92 - LOUD[9 - i] / 2} width={4} height={LOUD[9 - i]} fill={INK} />
        ))}
        <circle cx={120} cy={92} r={4.5} fill={ORANGE} />
      </>
    ),
  },
};

function Set({ x, y, size, weight = 680, stretch = 114, fill, anchor, children }: {
  x: number;
  y: number;
  size: number;
  weight?: number;
  stretch?: number;
  fill: string;
  anchor?: "middle";
  children: React.ReactNode;
}) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} style={{ fontWeight: weight, fontStretch: `${stretch}%`, letterSpacing: "-0.02em" }}>
      {children}
    </text>
  );
}

/** The front of a record's sleeve. It fills the width it is given. */
export function Cover({ record, className }: { record: Record; className?: string }) {
  const { ground, ink, at = [14, 31], lines = [record.title], art } = DRAWINGS[record.episode];
  const [x, y] = at;
  return (
    <svg viewBox="0 0 240 240" aria-hidden="true" className={`longplay-cover ${className ?? ""}`}>
      <rect width={240} height={240} fill={ground} />
      {art}
      {lines.map((line, i) => (
        <Set key={line} x={x} y={y + i * 19} size={20} fill={ink}>
          {line}
        </Set>
      ))}
      <Set x={x} y={y + 16 + (lines.length - 1) * 19} size={11.5} weight={480} stretch={104} fill={ink}>
        {record.artist}
      </Set>
    </svg>
  );
}

/** The record itself, square on. */
export function Disc({ label, words, className }: { label: string; words?: string; className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className={className}>
      <circle r={100} fill="#1b1a1b" />
      <g fill="none" stroke="#3b3835" strokeWidth={0.7}>
        {[94, 88, 82, 76, 70, 64, 58, 52, 46, 40].map((r) => (
          <circle key={r} r={r} />
        ))}
      </g>
      <path d="M0 0L84-54A100 100 0 0 0 60-80ZM0 0L-84 54A100 100 0 0 0-60 80Z" fill="#fff" opacity={0.07} />
      <circle r={33} fill={label} />
      {words ? (
        <text y={-13} textAnchor="middle" fill={INK} fontSize={7} style={{ fontWeight: 680 }}>
          {words}
        </text>
      ) : (
        <path d="M-15-15H15M-9-9H9" stroke={INK} strokeWidth={3} />
      )}
      <circle r={3} fill={INK} />
    </svg>
  );
}
