"use client";

import * as React from "react";
import {
  cornersOf,
  Cylinder,
  during,
  ease,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Parts,
  Recess,
  Shadow,
  Tube,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { insetPlan, iso, pathOf, ringOf, sideSeam, type Flat, type Plan, type Plane, type Point3 } from "@/components/anatomy/iso-kit";

export type DeskPhoneProps = FigureBaseProps & {
  /** what the display says while a code goes in */
  line?: string;
  /** a code or a phone number, up to 14 characters; letters press the key they are on */
  code?: string;
  /** what the display says once the code is in */
  result?: string;
  /** moulded in the body */
  brand?: string;
  /** the paper label beside the keys, and the smaller line under it */
  label?: string;
  note?: string;
};

/*
  A push-button desk telephone of the kind every office had in the 1980s:
  210 x 200 mm, 65 mm high at the cradle, with a 225 mm handset and 22 x 14 mm
  keys. One unit is 14 mm.
*/
const BODY: Plan = { x: 0, y: 0, w: 15, d: 14.2, r: 1.5 };
const FOOT = 0.22;
const REAR = 3.35;
const LOW = 1.4;
const KNEE = 5.75;
const TILT = Math.atan2(REAR - LOW, BODY.d - KNEE);

const CRADLE: Plan = { x: 3.95, y: 0.75, w: 7.1, d: 4.75, r: 0.8 };
const SADDLE = 4.8;
const LIP = 6.12;
const HORN = 0.5;
const NEAR_LIP = 4.45;
const MIDDLE = CRADLE.x + CRADLE.w / 2;

const HAND = { from: -0.55, to: 15.55, y: 3.1, top: 7.6, arch: 0.5, thick: 2.32, low: 3.95 };
const FLOAT = 1.85;
const HOOK = { x: 1.1, r: 0.5, up: 6.48 };

const KEY = { w: 1.6, d: 1.04, r: 0.24, h: 0.34, across: 2.02, down: 1.41 };
const PAD = { x: 1.2, y: 2.62 };
const SHOW = { x: 1.2, y: 0.5, w: 12.6, h: 1.6 };
const SIDE = { x: 8.3, w: 5.5 };

const VIEW = viewOf(
  [
    ...cornersOf(BODY.x + 0.4, BODY.y + 0.4, 0, BODY.w - 0.8, BODY.d - 0.8, 1),
    [HAND.from + 0.5, HAND.y, HAND.top + FLOAT],
    [HAND.to, HAND.y - 1, HAND.top + FLOAT - 0.4],
    [18.2, 4.6, 0],
    [18.2, 7, 0],
  ],
  25,
);
const at = (point: Point3) => iso(point, VIEW);
/** pixels to a unit straight up; round things are this size whichever way they lie */
const UNIT = Math.hypot(...(at([1, -1, 0]).map((v, i) => v - at([0, 0, 0])[i]!) as Flat)) / Math.SQRT2;

/* ————— the plastic: deep red, glossy, the same in both themes ————— */

type Rgb = readonly [number, number, number];
const RED: Record<"top" | "left" | "right" | "under" | "shine", Rgb> = {
  top: [205, 52, 42],
  left: [172, 36, 31],
  right: [122, 22, 22],
  under: [70, 11, 13],
  shine: [255, 206, 192],
};
const css = (tone: Rgb) => `rgb(${tone.join(" ")})`;
const PLASTIC = {
  "--top": css(RED.top),
  "--left": css(RED.left),
  "--right": css(RED.right),
  "--rim": "#ee8a7c",
  "--seam": "#3c080a",
  "--print": "#fff1ea",
} as React.CSSProperties;

const unit = ([x, y, z]: Point3): Point3 => {
  const size = Math.hypot(x, y, z) || 1;
  return [x / size, y / size, z / size];
};
const HALF = unit([0.16, 0.56, 0.8]);
const mixed = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => mix(v, b[i]!, t)) as unknown as Rgb;

/** what a bit of the skin looks like, from the way it faces; stepped, so neighbours can share a path */
function toneOf([x, y, z]: Point3, gloss: number) {
  const [up, left, right] = [Math.max(0, z) ** 2, Math.max(0, y) ** 2, Math.max(0, x) ** 2];
  const dark = Math.max(0, -z) ** 2 + Math.max(0, -y) ** 2 * 0.5 + Math.max(0, -x) ** 2 * 0.2;
  const wall = mixed(RED.right, RED.left, left / (left + right || 1));
  const lit = mixed(wall, RED.top, up / (up + left + right || 1));
  const base = mixed(lit, RED.under, dark / (up + left + right + dark));
  const shine = Math.max(0, x * HALF[0] + y * HALF[1] + z * HALF[2]) ** 46 * gloss;
  return css(mixed(base, RED.shine, shine).map((v) => Math.round(v / 3) * 3) as unknown as Rgb);
}

/* ————— moulded shapes: a skin of small tiles, one path to a tone ————— */

type Tile = [Point3, Point3, Point3, Point3];
const facing = ([a, b, c, d]: Tile): Point3 => {
  const [p, q] = [[c[0] - a[0], c[1] - a[1], c[2] - a[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]]] as [Point3, Point3];
  return unit([p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]);
};
const seen = ([x, y, z]: Point3) => x * 0.612 + y * 0.612 + z * 0.5 > 0.004;

type Skin = { tones: { tone: string; d: string }[]; all: string; edge: string };
/** The outside of a patch of tiles: the sides only one tile has, joined up. */
function edgeOf(tiles: string[][]) {
  const sides = new Map<string, [string, string]>();
  for (const tile of tiles)
    tile.forEach((a, i) => {
      const b = tile[(i + 1) % tile.length]!;
      if (a !== b && !sides.delete(`${b},${a}`)) sides.set(`${a},${b}`, [a, b]);
    });
  const next = new Map([...sides.values()]);
  const loops: { d: string; area: number }[] = [];
  while (next.size) {
    let a = next.keys().next().value!;
    const loop: string[] = [];
    while (next.has(a)) {
      loop.push(a);
      const b = next.get(a)!;
      next.delete(a);
      a = b;
    }
    const points = loop.map((p) => p.split(" ").map(Number) as Flat);
    loops.push({ d: `M${loop.join("L")}Z`, area: points.reduce((sum, [x, y], i) => sum + x * points[(i + 1) % points.length]![1] - y * points[(i + 1) % points.length]![0], 0) });
  }
  // the rest are holes, which something else fills
  const most = loops.reduce((a, b) => (Math.abs(b.area) > Math.abs(a.area) ? b : a));
  return loops.filter((one) => one.area * most.area > 0).map((one) => one.d).join("");
}
function skinOf(tiles: Tile[], gloss = 0.4, clipped = true): Skin {
  const byTone = new Map<string, string>();
  let all = "";
  const flat: string[][] = [];
  for (const tile of tiles) {
    const way = facing(tile);
    if (!seen(way)) continue;
    const spots = tile.map((p) => at(p).map((v) => +v.toFixed(1)).join(" "));
    flat.push(spots);
    const d = `M${spots.join("L")}Z`;
    const tone = toneOf(way, gloss);
    byTone.set(tone, (byTone.get(tone) ?? "") + d);
    all += d;
  }
  return { tones: [...byTone].map(([tone, d]) => ({ tone, d })), all, edge: clipped ? edgeOf(flat) : "" };
}

/** In lines, the outside edge of the whole skin and nothing else. */
const Moulded = React.memo(function Moulded({ skin }: { skin: Skin }) {
  const id = React.useId();
  if (useOutline())
    return (
      <>
        <path d={skin.all} fill="var(--left)" data-tube="edge" style={{ strokeWidth: 2.3 }} />
        <path d={skin.all} fill="var(--left)" data-tube="core" style={{ strokeWidth: 0.4 }} />
      </>
    );
  const tiles = skin.tones.map(({ tone, d }) => <path key={tone} d={d} fill={tone} stroke={tone} strokeWidth={skin.edge ? 0.8 : 0.5} strokeLinejoin="round" />);
  if (!skin.edge) return tiles;
  return (
    <>
      <clipPath id={id}>
        <path d={skin.edge} />
      </clipPath>
      {/* clipped as one, or every tile would soften the same edge again and leave it ragged */}
      <g clipPath={`url(#${id})`}>{tiles}</g>
    </>
  );
});

/** A rounded plan pushed up to a height that changes over it, its edge rolled over. */
function reliefOf(plan: Plan, from: number, height: (x: number, y: number) => number, roll: number, columns: number[], rows: number[], grain = 0.5): Tile[] {
  const fine = (ring: Plane[]) =>
    ring.flatMap((a, i): Plane[] => {
      const b = ring[(i + 1) % ring.length]!;
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / grain));
      return Array.from({ length: steps }, (_, k) => [mix(a[0], b[0], k / steps), mix(a[1], b[1], k / steps)]);
    });
  const outer = fine(ringOf(plan, 14));
  const middle: Plane = [plan.x + plan.w / 2, plan.y + plan.d / 2];
  // a point follows its own corner in, so every ring has the same points
  const inward = ([x, y]: Plane, by: number): Plane => {
    const [cx, cy] = [plan.w / 2 - plan.r, plan.d / 2 - plan.r];
    const [px, py] = [x - middle[0], y - middle[1]];
    const [ex, ey] = [Math.max(0, Math.abs(px) - cx), Math.max(0, Math.abs(py) - cy)];
    const size = Math.hypot(ex, ey) || 1;
    return [x - Math.sign(px) * (ex / size) * by, y - Math.sign(py) * (ey / size) * by];
  };
  const levels = Array.from({ length: 9 }, (_, i) => (i / 8) * (Math.PI / 2)).map((angle) =>
    outer.map((p): Point3 => {
      const [x, y] = inward(p, roll * (1 - Math.cos(angle)));
      return [x, y, height(x, y) - roll * (1 - Math.sin(angle))];
    }),
  );
  const floor = outer.map(([x, y]): Point3 => [x, y, from]);
  const tiles = [floor, ...levels].slice(0, -1).flatMap((low, k) => {
    const high = levels[k]!;
    return low.map((a, i): Tile => {
      const j = (i + 1) % low.length;
      return [a, low[j]!, high[j]!, high[i]!];
    });
  });
  const lid = insetPlan(plan, roll);
  const edge = (y: number) => {
    const over = Math.max(0, Math.abs(y - middle[1]) - (lid.d / 2 - lid.r));
    return lid.w / 2 - lid.r + Math.sqrt(Math.max(0, lid.r ** 2 - over ** 2));
  };
  const corner = Array.from({ length: 6 }, (_, i) => lid.r * (1 - Math.cos((i / 5) * (Math.PI / 2))));
  const lines = [...corner.map((v) => lid.y + v), ...rows, ...corner.map((v) => lid.y + lid.d - v)].sort((a, b) => a - b);
  const on = (x: number, y: number): Point3 => {
    const reach = edge(y);
    const px = Math.min(middle[0] + reach, Math.max(middle[0] - reach, x));
    return [px, y, height(px, y)];
  };
  const across = [lid.x, ...columns, lid.x + lid.w];
  lines.slice(1).forEach((y1, i) => {
    const y0 = lines[i]!;
    if (y1 - y0 < 1e-4) return;
    across.slice(1).forEach((x1, k) => tiles.push([on(across[k]!, y0), on(x1, y0), on(x1, y1), on(across[k]!, y1)]));
  });
  return tiles;
}

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const spread = (from: number, to: number, count: number) => Array.from({ length: count + 1 }, (_, i) => mix(from, to, i / count));

/* flat behind, then one long slope down to the reader, with a soft knee between */
const SOFT = 0.45;
const deck = (_: number, y: number) => {
  const by = y - KNEE;
  if (Math.abs(by) < SOFT) return REAR - (Math.tan(TILT) * (by + SOFT) ** 2) / (4 * SOFT);
  return by < 0 ? REAR : REAR - by * Math.tan(TILT);
};
const BODY_ROLL = 0.42;
const BODY_SKIN = skinOf(reliefOf(BODY, FOOT, deck, BODY_ROLL, [], spread(KNEE - SOFT, KNEE + SOFT, 8)), 0.22);

/* the cradle: a saddle between two lips, the near one with a horn at either end */
const cradle = (x: number, y: number) => {
  // the far lip is lower, and hidden while the handset is down
  const ridge = y < HAND.y ? LIP - 0.5 : LIP + HORN * smooth(1.75, 2.75, Math.abs(x - MIDDLE));
  const wall = Math.max(1 - smooth(1.55, 1.95, y), smooth(NEAR_LIP - 0.15, NEAR_LIP + 0.25, y));
  return mix(SADDLE, ridge, wall);
};
const [CRADLE_BACK, CRADLE_FRONT] = (() => {
  const all = reliefOf(CRADLE, REAR - 0.4, cradle, 0.3, spread(MIDDLE - 2.85, MIDDLE + 2.85, 42), [...spread(1.5, 2, 8), ...spread(NEAR_LIP - 0.15, NEAR_LIP + 0.25, 8)], 0.14);
  const near = (tile: Tile) => tile.reduce((sum, p) => sum + p[1], 0) / 4 > NEAR_LIP - 0.15;
  return [skinOf(all.filter((tile) => !near(tile)), 0.3, false), skinOf(all.filter(near), 0.3, false)];
})();

/* ————— the handset: a rounded section swept from one end to the other ————— */

const POWER = 2.9;
const HAND_MIDDLE = (HAND.from + HAND.to) / 2;
const HALF_LONG = (HAND.to - HAND.from) / 2;
const sectionAt = (x: number) => {
  const out = Math.abs(x - HAND_MIDDLE);
  const cup = smooth(HALF_LONG - 4.95, HALF_LONG - 3.9, out);
  const end = (reach: number, power: number) => {
    const t = Math.min(1, Math.max(0, (out - HALF_LONG + reach) / reach));
    return (1 - t ** power) ** (1 / power);
  };
  const top = HAND.top - HAND.arch * (out / HALF_LONG) ** 2;
  const low = mix(top - HAND.thick, HAND.low, cup);
  const wide = mix(1.22, 1.98, smooth(HALF_LONG - 5.4, HALF_LONG - 3, out));
  return { z: (top + low) / 2, h: ((top - low) / 2) * end(0.7, 2.4), w: wide * end(1.9, 2.3) };
};
const HAND_AROUND = 60;
const HAND_SKIN = (() => {
  const bend = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / POWER);
  const close = Array.from({ length: 18 }, (_, i) => 1.9 * (1 - Math.sin(((i + 1) / 18) * (Math.PI / 2))));
  const half = [...spread(0, HALF_LONG - 5.5, 6), ...spread(HALF_LONG - 5.35, HALF_LONG - 1.9, 22), ...close.map((v) => HALF_LONG - v)];
  const stations = [...half.slice(1).map((v) => HAND_MIDDLE - v).reverse(), ...half.map((v) => HAND_MIDDLE + v)];
  const rings = stations.map((x) => {
    const { z, h, w } = sectionAt(x);
    return Array.from({ length: HAND_AROUND }, (_, i): Point3 => {
      const angle = (i / HAND_AROUND) * Math.PI * 2;
      return [x, HAND.y + w * bend(Math.cos(angle)), z + h * bend(Math.sin(angle))];
    });
  });
  const under: Tile[] = [];
  const over: Tile[] = [];
  rings.slice(1).forEach((next, s) => {
    const ring = rings[s]!;
    ring.forEach((a, i) => {
      const j = (i + 1) % HAND_AROUND;
      (i >= HAND_AROUND / 2 ? under : over).push([ring[j]!, next[j]!, next[i]!, a]);
    });
  });
  return { under: skinOf(under, 0), over: skinOf(over, 0.1), all: skinOf([...under, ...over]) };
})();
/* the long light on its shoulder, as wide as the skin faces it there */
const HAND_SHINE = (() => {
  const point = (x: number, angle: number): Point3 => {
    const { z, h, w } = sectionAt(x);
    const bend = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / POWER);
    return [x, HAND.y + w * bend(Math.cos(angle)), z + h * bend(Math.sin(angle))];
  };
  const [upper, lower]: [Flat[], Flat[]] = [[], []];
  for (const x of spread(HAND.from + 0.5, HAND.to - 0.5, 120)) {
    const lit = spread(0.15, 1.45, 90).filter((angle) => {
      const way = facing([point(x, angle), point(x + 0.02, angle), point(x + 0.02, angle + 0.02), point(x, angle + 0.02)].reverse() as Tile);
      return way[0] * HALF[0] + way[1] * HALF[1] + way[2] * HALF[2] > 0.976;
    });
    if (lit.length < 2) continue;
    lower.push(at(point(x, lit[0]!)));
    upper.push(at(point(x, lit.at(-1)!)));
  }
  const calm = (line: Flat[]) =>
    line.map((_, i): Flat => {
      const around = line.slice(Math.max(0, i - 7), i + 8);
      return [0, 1].map((d) => around.reduce((sum, p) => sum + p[d]!, 0) / around.length) as Flat;
    });
  return pathOf([...calm(upper), ...calm(lower).reverse()], true);
})();
/** a level line round the near side of a cup, where its cap screws on */
const capLine = (side: 1 | -1, level: number) => {
  const ring: Plane[] = [];
  const reach = (x: number) => {
    const { z, h, w } = sectionAt(x);
    return Math.abs(level - z) >= h ? 0 : w * (1 - (Math.abs(level - z) / h) ** POWER) ** (1 / POWER);
  };
  for (const out of spread(HALF_LONG - 3.85, HALF_LONG - 0.001, 90)) {
    const x = HAND_MIDDLE + side * out;
    if (reach(x) > 0) ring.push([x, HAND.y + reach(x)]);
  }
  const all = [...ring, ...[...ring].reverse().map(([x, y]): Plane => [x, HAND.y * 2 - y])];
  // stop where the skin turns away
  const near = all.slice(1, -1).filter((_, i) => {
    const [a, b] = [all[i]!, all[i + 2]!];
    return ((b[0] - a[0]) - (b[1] - a[1])) * side > 0;
  });
  // its ends would run along the outside edge
  return pathOf(near.slice(5, -5).map(([x, y]) => at([x, y, level])));
};
const CAPS = [capLine(-1, 4.8), capLine(1, 4.8)];

/* in lines, the edge where a top turns down into the walls the reader sees */
const brow = (plan: Plan, height: (x: number, y: number) => number, from = -1) => {
  const line = ringOf(insetPlan(plan, 0.1), 14)
      .flatMap((a, i, ring): Plane[] => {
        const b = ring[(i + 1) % ring.length]!;
        if (b[1] - a[1] - (b[0] - a[0]) < 1e-9) return [];
        return spread(0, 1, 60).map((t): Plane => [mix(a[0], b[0], t), mix(a[1], b[1], t)]);
      })
      .filter(([, y]) => y > from)
      .sort((a, b) => a[0] - a[1] - (b[0] - b[1]))
      .map(([x, y]) => at([x, y, height(x, y) - 0.08]));
  // close to its ends it would run along the outside edge
  const [low, high] = [line[0]![0], line.at(-1)![0]];
  return pathOf(line.filter(([x]) => x > low + 2.5 && x < high - (from < 0 ? 2.5 : 0)));
};
const BROWS = { body: brow(BODY, deck), base: brow(BODY, () => 0.7), cradle: brow(CRADLE, cradle, NEAR_LIP + 0.2) };

/** turns the handset in its own upright plane about a point under its middle, and lifts it */
function carry(degrees: number, rise: number) {
  const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
  const pivot: Point3 = [HAND_MIDDLE, HAND.y, 6];
  const o = at(pivot);
  const u = at([pivot[0] + 1, pivot[1], pivot[2]]).map((v, i) => v - o[i]!) as Flat;
  const v = at([pivot[0], pivot[1], pivot[2] + 1]).map((value, i) => value - o[i]!) as Flat;
  const [u2, v2]: [Flat, Flat] = [
    [u[0] * cos + v[0] * sin, u[1] * cos + v[1] * sin],
    [v[0] * cos - u[0] * sin, v[1] * cos - u[1] * sin],
  ];
  const det = u[0] * v[1] - u[1] * v[0];
  const m = [
    (u2[0] * v[1] - v2[0] * u[1]) / det,
    (v2[0] * u[0] - u2[0] * v[0]) / det,
    (u2[1] * v[1] - v2[1] * u[1]) / det,
    (v2[1] * u[0] - u2[1] * v[0]) / det,
  ] as const;
  const move = (p: Flat): Flat => {
    const [dx, dy] = [p[0] - o[0], p[1] - o[1]];
    return [o[0] + m[0] * dx + m[1] * dy + v[0] * rise, o[1] + m[2] * dx + m[3] * dy + v[1] * rise];
  };
  const [e, f] = move([0, 0]);
  return { move, matrix: `matrix(${[m[0], m[2], m[1], m[3]].map((n) => n.toFixed(5)).join(" ")} ${e.toFixed(2)} ${f.toFixed(2)})` };
}

const roundOf = (points: Flat[]) => {
  const all = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (from: Flat[]) => {
    const line: Flat[] = [];
    for (const p of from) {
      while (line.length > 1) {
        const [a, b] = [line.at(-2)!, line.at(-1)!];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        line.pop();
      }
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return [...half(all), ...half(all.reverse())];
};
/* the shape the pointer finds the handset by */
const HAND_HIT = pathOf(
  roundOf(
    spread(HAND.from + 0.2, HAND.to - 0.2, 8).flatMap((x) => {
      const { z, h, w } = sectionAt(x);
      return [-1, 1].flatMap((i) => [-1, 1].map((j) => at([x, HAND.y + i * w * 0.9, z + j * h * 0.9])));
    }),
  ),
  true,
);

/* ————— the cord: one wound strand, its turns shared out along a line that hangs ————— */

const CORD = { radius: 0.3 * UNIT, strand: 0.29 * UNIT, turns: 46 };
const PLAIN = { radius: 0.28 * UNIT, strand: 0.4 * UNIT, turns: 30 };
const EXIT: Point3 = [HAND.to - 0.12, HAND.y + 0.35, 4.75];
const HANG: Point3[] = [
  [16.7, 3.7, 3.7],
  [17.75, 4.4, 1.7],
  [18, 6, 0.48],
  [17.6, 8.2, 0.42],
  [16.85, 9.45, 0.44],
  [15.9, 10.05, 0.8],
];
const GROUND: Point3[] = [[17.3, 4, 0], [17.9, 5, 0], [18, 6.2, 0], [17.6, 8.2, 0], [16.85, 9.45, 0], [15.6, 10.1, 0]];

/** a smooth line through some points */
const through = (points: Flat[], steps = 14): Flat[] =>
  points.slice(1).flatMap((b, i) => {
    const a = points[i]!;
    const [p, n] = [points[i - 1] ?? a, points[i + 2] ?? b];
    return Array.from({ length: steps }, (_, k): Flat => {
      const t = (k + (i === 0 ? 0 : 1)) / (i === 0 ? steps - 1 : steps);
      const on = (d: 0 | 1) =>
        0.5 * (2 * a[d] + (b[d] - p[d]) * t + (2 * p[d] - 5 * a[d] + 4 * b[d] - n[d]) * t * t + (3 * a[d] - p[d] - 3 * b[d] + n[d]) * t ** 3);
      return [on(0), on(1)];
    });
  });

/** where the cord hangs: `rise` is how high the handset is, `sway` how far it is swinging */
const cordLine = (start: Flat, rise: number, sway: number) =>
  through([
    start,
    ...HANG.map(([x, y, z], i): Flat => {
      const pull = [0.72, 0.4, 0.1, 0, 0, 0][i]! * rise;
      const swing = [0.35, 0.75, 0.6, 0.3, 0.12, 0][i]! * sway;
      const p = at([x - pull * 0.12, y, z + pull + Math.max(0, swing) * 0.7]);
      return [p[0] + swing * 0.5 * UNIT, p[1]];
    }),
  ]);

function wind(line: Flat[], { radius, turns }: { radius: number; turns: number }) {
  const far = [0];
  line.slice(1).forEach((p, i) => far.push(far[i]! + Math.hypot(p[0] - line[i]![0], p[1] - line[i]![1])));
  const long = far.at(-1)!;
  const step = long / turns;
  let k = 0;
  let [back, front, light, shade] = ["", "", "", ""];
  const n = (v: number) => v.toFixed(1);
  for (let i = 0; i < turns; i++) {
    const want = (i + 0.5) * step;
    while (k < far.length - 2 && far[k + 1]! < want) k++;
    const [a, b] = [line[k]!, line[k + 1]!];
    const span = far[k + 1]! - far[k]! || 1;
    const t = (want - far[k]!) / span;
    const [ux, uy] = [(b[0] - a[0]) / span, (b[1] - a[1]) / span];
    const [ox, oy] = [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    // along the cord, and across it
    const on = (u: number, v: number) => `${n(ox + ux * u - uy * v)} ${n(oy + uy * u + ux * v)}`;
    const lean = Math.min(step * 0.3, radius * 0.7);
    back += `M${on(lean, radius)}L${on(step - lean, -radius)}`;
    front += `M${on(-lean, -radius)}Q${on(radius * 0.42, 0)} ${on(lean, radius)}`;
    // the light falls from the upper left, whichever way the cord is running
    const up = (uy * 0.45 - ux * 0.9) * radius * 0.62;
    const slope = lean / radius;
    light += `M${on(slope * (up - radius * 0.3) + 0.7, up - radius * 0.3)}L${on(slope * (up + radius * 0.3) + 0.7, up + radius * 0.3)}`;
    shade += `M${on(slope * (-up * 1.45 - radius * 0.2) + 0.5, -up * 1.45 - radius * 0.2)}L${on(slope * (-up * 1.45 + radius * 0.2) + 0.5, -up * 1.45 + radius * 0.2)}`;
  }
  return { back, front, light, shade };
}

/* ————— the slope the keys are on: x runs along +x, y down it ————— */

const SLOPE = (() => {
  const [ox, oy] = at([0, KNEE, REAR]);
  const [ux, uy] = at([1, KNEE, REAR]);
  const [vx, vy] = at([0, KNEE + Math.cos(TILT), REAR - Math.sin(TILT)]);
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map((v) => v.toFixed(4)).join(" ")})`;
})();
/** where one unit straight out of the slope lands, in its own axes */
const OUT: Flat = (() => {
  const [across, up] = [Math.sqrt(0.375), 0.5];
  const toward = across * Math.sin(TILT) + up * Math.cos(TILT);
  return [-across / toward, -(across * Math.cos(TILT) - up * Math.sin(TILT)) / toward];
})();
const line = (points: Flat[]) => `M${points.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`;
const shift = (points: Plane[], by: number): Flat[] => points.map(([x, y]) => [x + OUT[0] * by, y + OUT[1] * by]);

const KEY_PLAN: Plan = { x: 0, y: 0, w: KEY.w, d: KEY.d, r: KEY.r };
const KEY_EDGE = 0.1;
const KEY_RING = ringOf(KEY_PLAN, 6);
const KEY_WALLS = line(roundOf([...shift(KEY_RING, -0.4), ...shift(KEY_RING, KEY.h - KEY_EDGE)]));
const KEY_BANDS = [0.25, 0.5, 0.75, 1].map((part) => {
  const angle = (part * Math.PI) / 2;
  const ring = ringOf(insetPlan(KEY_PLAN, KEY_EDGE * (1 - Math.cos(angle))), 6);
  return { part, d: line(shift(ring, KEY.h - KEY_EDGE + KEY_EDGE * Math.sin(angle))) };
});
/* in lines, the top is the walls' own upper edge */
const KEY_FACE = line(shift(KEY_RING, KEY.h - KEY_EDGE));
/* a key going down disappears into its well, not over the edge of it */
const KEY_CLIP = (() => {
  const well = ringOf({ x: -0.05, y: -0.05, w: KEY.w + 0.1, d: KEY.d + 0.1, r: KEY.r + 0.05 }, 6);
  return line(roundOf([...well, ...shift(well, 0.8)]));
})();
/* in lines, the foot of the key where it goes into its well */
const KEY_FOOT = (() => {
  const on = ([x, y]: Plane) => y * OUT[0] - x * OUT[1];
  const all = KEY_RING.map(on);
  const [from, to] = [all.indexOf(Math.max(...all)), all.indexOf(Math.min(...all))];
  const walk = (a: number, b: number) => Array.from({ length: ((b - a + all.length) % all.length) + 1 }, (_, i) => KEY_RING[(a + i) % all.length]!);
  const low = (ring: Plane[]) => Math.max(...ring.map(([x, y]) => x + y));
  const [one, two] = [walk(from, to), walk(to, from)];
  return low(one) > low(two) ? one : two;
})();
const KEY_FOOT_LINE = line(KEY_FOOT).slice(0, -1);
const KEY_FOOT_CLIP = line([...KEY_FOOT, ...shift([KEY_FOOT.at(-1)!, KEY_FOOT[0]!], 1.2)]);
/* the walls change tone along the line that runs straight down the near corner */
const KEY_TONES = (() => {
  const size = Math.hypot(...OUT);
  const g: Flat = [-OUT[1] / size, OUT[0] / size];
  const on = (x: number, y: number) => x * g[0] + y * g[1];
  const [a, b, c, d] = [on(0, KEY.d), on(KEY.w - KEY.r, KEY.d), on(KEY.w, KEY.d - KEY.r), on(KEY.w, 0)];
  return { x1: a * g[0], y1: a * g[1], x2: d * g[0], y2: d * g[1], b: (b - a) / (d - a), c: (c - a) / (d - a) };
})();

const KEYS: { mark: string; under?: string; icon?: string }[] = [
  { mark: "1" },
  { mark: "2", under: "ABC" },
  { mark: "3", under: "DEF" },
  { mark: "4", under: "GHI" },
  { mark: "5", under: "JKL" },
  { mark: "6", under: "MNO" },
  { mark: "7", under: "PQRS" },
  { mark: "8", under: "TUV" },
  { mark: "9", under: "WXYZ" },
  { mark: "*", icon: "M0 -0.23V0.23M-0.2 -0.115L0.2 0.115M0.2 -0.115L-0.2 0.115" },
  { mark: "0", under: "OPER" },
  { mark: "#", icon: "M-0.08 -0.23L-0.13 0.23M0.13 -0.23L0.08 0.23M-0.23 -0.08H0.24M-0.24 0.08H0.23" },
];
const keyFor = (char: string) => KEYS.findIndex((key) => key.mark === char || (/[a-z]/i.test(char) && key.mark !== "0" && key.under?.includes(char.toUpperCase())));

function Key({ i, parts, cap }: { i: number; parts: Parts; cap: (el: SVGGElement | null) => void }) {
  const id = React.useId();
  const outline = useOutline();
  const key = KEYS[i]!;
  // the letters are too small to read in lines
  const under = outline ? undefined : key.under;
  const tones = (name: string, lift: number) => (
    <linearGradient id={`${id}${name}`} gradientUnits="userSpaceOnUse" x1={KEY_TONES.x1} y1={KEY_TONES.y1} x2={KEY_TONES.x2} y2={KEY_TONES.y2}>
      <stop offset={KEY_TONES.b} style={{ stopColor: `color-mix(in oklab, var(--top) ${lift}%, var(--left))` }} />
      <stop offset={KEY_TONES.c} style={{ stopColor: `color-mix(in oklab, var(--top) ${lift}%, var(--right))` }} />
    </linearGradient>
  );
  return (
    <g transform={`translate(${PAD.x + (i % 3) * KEY.across} ${PAD.y + Math.floor(i / 3) * KEY.down})`}>
      <rect x={-0.06} y={-0.06} width={KEY.w + 0.12} height={KEY.d + 0.12} rx={KEY.r + 0.06} fill="var(--seam)" data-shade="" />
      <clipPath id={`${id}c`}>
        <path d={outline ? KEY_FOOT_CLIP : KEY_CLIP} />
      </clipPath>
      <g clipPath={`url(#${id}c)`} {...parts.press(key.mark)}>
        <path d={KEY_CLIP} fill="transparent" />
        <g ref={cap} data-paint="beige">
          {tones("w", 0)}
          <path d={KEY_WALLS} fill={`url(#${id}w)`} />
          {KEY_BANDS.map(({ part, d }) => (
            <React.Fragment key={part}>
              {part < 1 ? tones(`b${part}`, part * 100) : null}
              <path d={outline && part === 1 ? KEY_FACE : d} fill={part < 1 ? `url(#${id}b${part})` : "var(--top)"} data-shade={part < 1 ? "" : undefined} />
            </React.Fragment>
          ))}
          <g transform={`translate(${OUT[0] * KEY.h} ${OUT[1] * KEY.h})`}>
            {key.icon ? (
              <path d={key.icon} transform={`translate(${KEY.w / 2} ${KEY.d / 2})`} fill="none" stroke="var(--print)" strokeWidth={0.085} strokeLinecap="round" />
            ) : (
              <Words x={under ? 0.24 : 0} y={KEY.d / 2} width={under ? 0.55 : KEY.w} align={under ? "start" : "middle"} size={0.76} weight={660} stretch={104}>
                {key.mark}
              </Words>
            )}
            {under ? (
              <Words x={0.76} y={KEY.d / 2 + 0.02} width={0.62} align="end" size={0.27} weight={620} tone="soft">
                {under}
              </Words>
            ) : null}
          </g>
        </g>
      </g>
      {outline ? <path d={KEY_FOOT_LINE} fill="none" style={{ pointerEvents: "none" }} /> : null}
    </g>
  );
}

/* ————— the call ————— */

const RING = 0.4;
const LIFT = 1.72;
const TYPE = LIFT + 0.95;
const HOLD = 3.5;
/* nobody types to a metronome */
const RHYTHM = [0, 0.05, -0.03, 0.09, -0.02, 0.04, 0.07, -0.04, 0.02, 0.06, -0.03, 0.03, 0.05, 0];

/** two short bursts, then a breath: 0 to 1 */
const ringing = (now: number) => {
  const burst = (start: number) => during(now, start, 0.05, ease.linear) - during(now, start + 0.4, 0.1, ease.linear);
  return burst(RING) + burst(RING + 0.6);
};
/** a knock that dies away */
const knock = (now: number, start: number, rate: number, fade: number) => (now < start ? 0 : Math.exp(-(now - start) * fade) * Math.sin((now - start) * rate));

export function DeskPhone({
  line: asks = "Your code",
  code = "482 913",
  result = "Verified",
  brand = "Acme",
  label = "Front desk",
  note = "Extension 204",
  accent = "#ffb020",
  playing = true,
  outline = false,
  ...rest
}: DeskPhoneProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const hand = React.useRef<SVGGElement>(null);
  const grip = React.useRef<SVGPathElement>(null);
  const casts = React.useRef<SVGGElement>(null);
  const hooks = React.useRef<(SVGGElement | null)[]>([]);
  const caps = React.useRef<(SVGGElement | null)[]>([]);
  const cells = React.useRef<(SVGGElement | null)[]>([]);
  const blanks = React.useRef<(SVGPathElement | null)[]>([]);
  const probes = React.useRef<(SVGGElement | null)[]>([]);
  const typed = React.useRef<SVGGElement>(null);
  const before = React.useRef<SVGGElement>(null);
  const after = React.useRef<SVGGElement>(null);
  const lamp = React.useRef<SVGGElement>(null);
  const strands = React.useRef<Record<string, SVGPathElement | null>>({});
  const hung = React.useRef("");
  const id = React.useId();
  const parts = useParts();

  const chars = [...code].slice(0, 14);
  const pressed = chars.filter((char) => keyFor(char) >= 0).length;
  const beat = Math.min(0.29, 2.6 / Math.max(1, pressed));
  let count = 0;
  const strokes = chars.map((char) => {
    const key = keyFor(char);
    // a space or a dash comes with the key before it
    const when = TYPE + Math.max(0, key < 0 ? count - 1 : count) * beat + RHYTHM[count % RHYTHM.length]! * beat * 2;
    if (key >= 0) count++;
    return { char, key, when };
  });
  const done = TYPE + pressed * beat + 0.3;
  const down = done + 0.55;
  const landed = down + 0.52;
  const duration = landed + HOLD;
  const rewind = RING - 0.12;

  const jump = useTimeline({
    frame,
    duration,
    still: landed + 0.7,
    playing,
    parts,
    draw: (now) => {
      // it goes up quickly and comes down as a weight does, with one small hop
      const fall = Math.min(1, Math.max(0, (now - down) / 0.52));
      const away = during(now, LIFT, 0.75, ease.out) * (1 - fall * fall);
      const hop = now > landed ? Math.max(0, Math.sin(Math.min(1, (now - landed) / 0.17) * Math.PI)) * 0.09 : 0;
      const answer = parts.at("hand") * (1 - during(now, LIFT, 0.2) + during(now, landed, 0.3));
      const ring = ringing(now);
      const rise = away * FLOAT + hop + answer * 0.42 + ring * 0.05 * (1 + Math.sin(now * 95));
      const lean = away * -1.6 * (1 - fall) - answer * 1.1 + ring * 0.75 * Math.sin(now * 82);
      const { move, matrix } = carry(lean, rise);
      hand.current?.setAttribute("transform", matrix);
      grip.current?.setAttribute("transform", matrix);
      if (casts.current) casts.current.style.opacity = String(1 - 0.62 * Math.min(1, rise / FLOAT));

      // the hooks follow the handset up as far as their springs let them
      const stop = HOOK.up - (HAND.top - HAND.thick);
      hooks.current.forEach((el) => el?.setAttribute("transform", `translate(0 ${((stop - Math.min(stop, Math.max(0, rise))) * (at([0, 0, 0])[1] - at([0, 0, 1])[1])).toFixed(2)})`));

      const sway = parts.at("cord") + knock(now, landed, 13, 4.2) * 0.3 + knock(now, LIFT + 0.1, 10, 3.4) * 0.22 + ring * 0.05 * Math.sin(now * 60);
      const start = move(at(EXIT));
      const pose = `${outline} ${start[0].toFixed(1)} ${start[1].toFixed(1)} ${sway.toFixed(3)}`;
      // wound again only when it has moved
      if (pose !== hung.current || !strands.current.front?.getAttribute("d")) {
        hung.current = pose;
        const { back, front, light, shade } = wind(cordLine(start, rise, sway), outline ? PLAIN : CORD);
        const set = (name: string, d: string) => strands.current[name]?.setAttribute("d", d);
        for (const name of ["back", "backCore"]) set(name, back);
        for (const name of ["edge", "front", "frontCore"]) set(name, front);
        set("light", light);
        set("shade", shade);
      }

      // off between bursts, on again when it is answered
      const dim = during(now, rewind, 0.1) - during(now, LIFT, 0.2);
      if (lamp.current) lamp.current.style.opacity = String(1 - dim * (1 - Math.min(1, ring * 1.4)));

      KEYS.forEach((key, i) => {
        const own = strokes.reduce((most, stroke) => (stroke.key === i ? Math.max(most, during(now, stroke.when - 0.07, 0.07, ease.out) - during(now, stroke.when + 0.05, 0.14, ease.out)) : most), 0);
        const by = -0.24 * Math.max(parts.at(key.mark), own);
        caps.current[i]?.setAttribute("transform", `translate(${OUT[0] * by} ${OUT[1] * by})`);
      });

      const wiped = during(now, rewind, 0.18, ease.out);
      strokes.forEach(({ when }, i) => {
        const on = now < rewind + 0.18 ? 1 - wiped : during(now, when, 0.09, ease.out);
        if (cells.current[i]) cells.current[i]!.style.opacity = String(on);
        if (blanks.current[i]) blanks.current[i]!.style.opacity = String(1 - on);
      });
      const told = now < done + 0.05 ? (now < done ? 1 - wiped : 0) : during(now, done + 0.05, 0.36, ease.out);
      // one goes before the other comes
      const asked = now < done ? during(now, rewind + 0.16, 0.2, ease.out) : 1 - during(now, done - 0.001, 0.05, ease.linear);
      if (before.current) before.current.style.opacity = String(asked);
      if (after.current) {
        after.current.style.opacity = String(told);
        after.current.setAttribute("transform", `translate(0 ${now < done ? 0 : (1 - told) * 0.5})`);
      }

      // a key under the pointer shows itself where the code was
      const own = KEYS.map((key) => Math.min(1, Math.max(0, parts.at(key.mark) / 0.35)));
      const most = Math.max(...own);
      probes.current.forEach((el, i) => {
        if (el) el.style.opacity = String(own[i] === most ? most : 0);
      });
      if (typed.current) typed.current.style.opacity = String(1 - most);
    },
  });
  const again = () => jump(rewind);
  const plastic = outline ? undefined : PLASTIC;

  const wide = Math.min(0.66, 6.4 / Math.max(1, chars.length));
  const digits = Math.min(1.02, wide / 0.64);
  const inner = SHOW.w - 0.9;
  const words = inner - chars.length * wide - 0.5;
  const strand = (name: string) => (el: SVGPathElement | null) => {
    strands.current[name] = el;
  };
  const [plugA, plugB] = [at([15, 10.1, 0.98]), at([15.95, 10.02, 0.84])];

  return (
    <Figure
      {...rest}
      outline={outline}
      accent={accent}
      view={VIEW}
      frame={frame}
      label={`A desk telephone ringing. Its display reads ${[asks, code, result].filter(Boolean).join(", ")}. The label reads ${[label, note].filter(Boolean).join(", ")}${brand ? `, and the body ${brand}` : ""}`}
    >
      <Shadow {...BODY} />
      <path data-shade="" d={pathOf(through(GROUND.map(at)))} fill="none" stroke="var(--shadow)" strokeWidth={0.8 * UNIT} strokeLinecap="round" transform="translate(-2 3)" style={{ opacity: "calc(var(--shadow-strength) * 1.3)", filter: "blur(4px)" }} />
      <Cylinder x={1.3} y={BODY.d - 1.3} radius={0.62} z={0} h={0.4} bevel={0.04} paint="rubber" />
      <Cylinder x={BODY.w - 1.3} y={1.3} radius={0.62} z={0} h={0.4} bevel={0.04} paint="rubber" />
      <Cylinder x={BODY.w - 1.3} y={BODY.d - 1.3} radius={0.62} z={0} h={0.4} bevel={0.04} paint="rubber" />

      <g data-paint="accent" style={plastic}>
        <Moulded skin={BODY_SKIN} />
        {outline ? <path d={BROWS.body} fill="none" /> : null}
        {/* where the base plate meets the shell */}
        <path className="figure-seam" d={outline ? BROWS.base : sideSeam(BODY, 0.62, VIEW, 9)} />
        <path className="figure-seam" data-lip="" d={sideSeam(BODY, 0.62, VIEW, 9)} transform="translate(0 1.1)" />
      </g>

      <clipPath id={`${id}b`}>
        <path d={BODY_SKIN.edge} />
      </clipPath>
      <linearGradient id={`${id}s`} x1="0" y1="0.1" x2="0.8" y2="1">
        <stop offset="0" stopColor="#ffd9cc" stopOpacity={0.15} />
        <stop offset="0.5" stopColor="#ffd9cc" stopOpacity={0.03} />
        <stop offset="1" stopColor="#2a0002" stopOpacity={0.12} />
      </linearGradient>
      <path data-shade="" d={BODY_SKIN.edge} fill={`url(#${id}s)`} />
      <g ref={casts} data-shade="" clipPath={`url(#${id}b)`}>
        <ellipse {...castAt(1.9, REAR)} className="figure-cast" />
        <ellipse {...castAt(13.1, REAR)} className="figure-cast" />
      </g>

      <g data-paint="accent" style={plastic}>
        <Moulded skin={CRADLE_BACK} />
        {[-1, 1].map((side, i) => (
          <g
            key={side}
            ref={(el) => {
              hooks.current[i] = el;
            }}
          >
            <Cylinder x={MIDDLE + side * HOOK.x} y={HAND.y} radius={HOOK.r} z={SADDLE - 0.6} h={HOOK.up - SADDLE + 0.6} bevel={0.12} paint="beige" />
          </g>
        ))}
        <linearGradient id={`${id}h`}>
          <stop offset="0" stopColor="#ffb3a4" stopOpacity={0} />
          <stop offset="0.12" stopColor="#ffb3a4" stopOpacity={0.78} />
          <stop offset="0.8" stopColor="#ffb3a4" stopOpacity={0.78} />
          <stop offset="1" stopColor="#ffb3a4" stopOpacity={0} />
        </linearGradient>
        <g ref={hand}>
          <Moulded skin={outline ? HAND_SKIN.all : HAND_SKIN.under} />
          {outline ? null : <Moulded skin={HAND_SKIN.over} />}
          <path data-shade="" d={HAND_SHINE} fill={`url(#${id}h)`} style={{ filter: "blur(1.5px)" }} />
          {CAPS.map((d) => (
            <path key={d} className="figure-seam" d={d} />
          ))}
        </g>
        <Moulded skin={CRADLE_FRONT} />
        {outline ? <path d={BROWS.cradle} fill="none" /> : null}
      </g>

      {/* the slope: a display over the keys, and a label under its window */}
      <g transform={SLOPE} data-paint="accent" style={plastic}>
        <Recess face="top" x={SHOW.x} y={SHOW.y} w={SHOW.w} h={SHOW.h} r={0.22} depth={0.13} floor="glass" paint="black">
          <g transform="translate(-0.08 -0.08)">
            <g ref={before}>
              <Words x={0.45} y={SHOW.h / 2} width={words} size={0.92} weight={560} stretch={104} finish="glow">
                {asks}
              </Words>
            </g>
            <g ref={after}>
              <Words x={0.45} y={SHOW.h / 2} width={words} size={0.92} weight={640} stretch={104} finish="glow">
                {result}
              </Words>
            </g>
            <g ref={typed} transform={`translate(${0.45 + inner - chars.length * wide} ${SHOW.h / 2})`}>
              {chars.map((char, i) => (
                <React.Fragment key={i}>
                  <g
                    ref={(el) => {
                      cells.current[i] = el;
                    }}
                  >
                    <Words x={i * wide} width={wide * 1.05} size={digits} weight={600} stretch={100} align="middle" exact finish="glow">
                      {char}
                    </Words>
                  </g>
                  {keyFor(char) >= 0 ? (
                    <path
                      ref={(el) => {
                        blanks.current[i] = el;
                      }}
                      d={`M${(i + 0.32) * wide} ${digits * 0.36}h${wide * 0.42}`}
                      stroke="var(--print)"
                      strokeWidth={0.07}
                      strokeOpacity={0.45}
                      fill="none"
                    />
                  ) : null}
                </React.Fragment>
              ))}
            </g>
            {KEYS.map((key, i) => (
              <g
                key={key.mark}
                ref={(el) => {
                  probes.current[i] = el;
                }}
                style={{ opacity: 0 }}
              >
                <Words x={inner - 0.75} y={SHOW.h / 2 + (key.mark === "*" ? 0.2 : 0)} width={1.2} size={1.02} weight={600} align="end" exact finish="glow">
                  {key.mark}
                </Words>
              </g>
            ))}
          </g>
        </Recess>

        <Recess face="top" x={SIDE.x} y={PAD.y - 0.06} w={SIDE.w} h={KEY.down + KEY.d + 0.12} r={0.2} depth={0.08} floor="paper" paint="black">
          <Words x={0.36} y={0.92} width={SIDE.w - 0.9} size={0.92} weight={680} stretch={106}>
            {label}
          </Words>
          <path d={`M0.36 1.5H${SIDE.w - 0.54}`} stroke="var(--print)" strokeWidth={0.03} opacity={0.35} data-shade="" />
          <Words x={0.36} y={1.94} width={SIDE.w - 0.9} size={0.6} weight={520} stretch={102} tone={outline ? "ink" : "soft"}>
            {note}
          </Words>
        </Recess>

        {/* the call lamp */}
        <g transform={`translate(${SIDE.x + SIDE.w - 1.3} ${PAD.y + KEY.down * 3 + KEY.d / 2 - 0.27})`}>
          <rect x={-0.07} y={-0.07} width={1.44} height={0.68} rx={0.34} fill="var(--seam)" data-shade="" />
          <g data-paint="accent" style={{ "--off": "color-mix(in oklab, var(--accent) 38%, #2a0a08)" } as React.CSSProperties}>
            <rect width={1.3} height={0.54} rx={0.27} fill="var(--off)" />
            <g ref={lamp}>
              <radialGradient id={`${id}l`}>
                <stop offset="0.35" style={{ stopColor: "var(--accent)", stopOpacity: 0.5 }} />
                <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
              </radialGradient>
              <ellipse data-shade="" cx={0.65} cy={0.27} rx={1.5} ry={1.05} fill={`url(#${id}l)`} />
              <rect width={1.3} height={0.54} rx={0.27} fill="var(--accent)" />
            </g>
            <path data-shade="" d="M0.28 0.15H0.98" stroke="#ffffff" strokeWidth={0.09} strokeLinecap="round" opacity={0.6} />
          </g>
        </g>
        <Words x={SIDE.x} y={PAD.y + KEY.down * 3 + KEY.d / 2} width={SIDE.w - 2.2} size={0.86} weight={760} stretch={112}>
          {brand}
        </Words>

        {KEYS.map((key, i) => (
          <Key
            key={key.mark}
            i={i}
            parts={parts}
            cap={(el) => {
              caps.current[i] = el;
            }}
          />
        ))}
      </g>

      {/* the socket, then the cord and the plug in it */}
      <OnFace face="right" at={[BODY.w, 10.75, 1.4]} data-paint="accent" style={plastic}>
        <Recess face="right" w={1.3} h={0.72} r={0.12} depth={0.12} paint="black" floor="black" />
      </OnFace>
      <g style={{ pointerEvents: "none" }}>
        {outline ? (
          <>
            <Tube d={pathOf([plugA, plugB])} width={0.62 * UNIT} />
            <g>
              <path ref={strand("back")} data-tube="edge" fill="none" style={{ strokeWidth: PLAIN.strand, strokeLinecap: "round" }} />
              <path ref={strand("backCore")} data-tube="core" fill="none" style={{ strokeWidth: PLAIN.strand - 2.3, strokeLinecap: "round" }} />
            </g>
            <path ref={strand("edge")} data-tube="edge" fill="none" style={{ strokeWidth: PLAIN.strand, strokeLinecap: "round" }} />
            <path ref={strand("frontCore")} data-tube="core" fill="none" style={{ strokeWidth: PLAIN.strand - 2.3, strokeLinecap: "round" }} />
          </>
        ) : (
          <g fill="none" strokeLinecap="round">
            <path d={pathOf([plugA, plugB])} stroke="#2a0709" strokeWidth={0.7 * UNIT} strokeLinecap="butt" />
            <path d={pathOf([plugA, plugB])} stroke="#8a1b1a" strokeWidth={0.58 * UNIT} strokeLinecap="butt" />
            <path ref={strand("back")} stroke="#5a1012" strokeWidth={CORD.strand} />
            <path ref={strand("edge")} stroke="#5a1012" strokeWidth={CORD.strand + 1.3} />
            <path ref={strand("front")} stroke="#b92b24" strokeWidth={CORD.strand} />
            <path ref={strand("shade")} stroke="#8a1b1a" strokeWidth={CORD.strand * 0.8} />
            <path ref={strand("light")} stroke="#e9796a" strokeWidth={CORD.strand * 0.36} />
          </g>
        )}
      </g>

      {/* the handset leaves from here, so the pointer is caught by a still shape in its place, and by one that goes with it */}
      <g {...parts.hover("hand", FEEL.solid)} onClick={again} style={{ cursor: "pointer" }}>
        <path d={HAND_HIT} fill="transparent" />
        <path ref={grip} d={HAND_HIT} fill="transparent" />
      </g>
      <path
        data-hot="hover"
        d={pathOf(cordLine(at(EXIT), 0, 0).slice(6))}
        fill="none"
        stroke="transparent"
        strokeWidth={1.5 * UNIT}
        strokeLinecap="round"
        onPointerEnter={() => parts.kick("cord", 11, [230, 5.5])}
      />
    </Figure>
  );
}

/** the soft dark under one end of the handset */
function castAt(x: number, z: number) {
  const [cx, cy] = at([x, HAND.y + 0.3, z]);
  return { cx, cy, rx: 2.3 * UNIT, ry: 1.2 * UNIT };
}
