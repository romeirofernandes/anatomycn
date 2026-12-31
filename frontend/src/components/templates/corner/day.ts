import { around, seen, SHOP_VIEW, type Flat, type Spot } from "@/components/templates/corner/iso";

/** The hours the street can be seen at. */
export const DAWN = 7;
export const DUSK = 21;

/** Past this the sky is dark and the words on it turn white. */
export const NIGHTFALL = 19.4;

type Rgb = [number, number, number];
type Light = { at: number; /** the sky as it is seen, overhead and low down */ high: string; low: string; /** what the light does to everything under it */ tint: string; glow: number };

/*
  The sky jumps the greys no ink can be read on: it is still pale at a quarter past
  seven and already deep at half past, and the words change colour in between.
*/
const LIGHTS: Light[] = [
  { at: 7, high: "#dcebf4", low: "#fde0c8", tint: "#ffeedd", glow: 0.12 },
  { at: 9, high: "#d6ecf8", low: "#eef7fb", tint: "#ffffff", glow: 0 },
  { at: 13, high: "#cde8f7", low: "#e6f4fb", tint: "#ffffff", glow: 0 },
  { at: 16, high: "#d3e8f3", low: "#f6eee0", tint: "#fff8ea", glow: 0 },
  { at: 18, high: "#f2d8c4", low: "#fbc797", tint: "#ffe2c6", glow: 0.22 },
  { at: 19.25, high: "#e3b4b2", low: "#f6ac82", tint: "#ecc0bd", glow: 0.55 },
  { at: 19.5, high: "#3a4775", low: "#6b5985", tint: "#8587b8", glow: 0.85 },
  { at: 20.25, high: "#1d2b50", low: "#35406f", tint: "#6a78b0", glow: 1 },
  { at: 21, high: "#14203f", low: "#24335c", tint: "#5767a2", glow: 1 },
];

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
const css = (colour: Rgb) => `rgb(${colour.map((part) => Math.round(Math.min(1, Math.max(0, part)) * 255)).join(" ")})`;
const mix = (from: number, to: number, by: number) => from + (to - from) * by;
const blend = (from: string, to: string, by: number) => rgb(from).map((part, i) => mix(part, rgb(to)[i], by)) as Rgb;

/** Everything the light changes at an hour, as custom properties for the street. */
export function lightAt(hour: number) {
  const time = Math.min(DUSK, Math.max(DAWN, hour));
  const next = Math.max(1, LIGHTS.findIndex(({ at }) => at >= time));
  const [a, b] = [LIGHTS[next - 1], LIGHTS[next]];
  const by = (time - a.at) / (b.at - a.at);
  const tint = blend(a.tint, b.tint, by);
  // the tint is laid over the sky as well, so the sky is painted that much brighter
  const under = (from: string, to: string) => css(blend(from, to, by).map((part, i) => part / tint[i]) as Rgb);
  const across = (time - DAWN) / (19.6 - DAWN);
  const moon = Math.max(0, (time - 19.4) / (DUSK - 19.4));
  return {
    "--corner-high": under(a.high, b.high),
    "--corner-low": under(a.low, b.low),
    "--corner-tint": css(tint),
    "--corner-glow": mix(a.glow, b.glow, by).toFixed(3),
    "--corner-dark": Math.min(1, moon * 3).toFixed(3),
    "--corner-sun-x": across.toFixed(4),
    "--corner-sun-y": (1 - Math.sin(Math.PI * Math.min(1, across))).toFixed(4),
    "--corner-sun-low": Math.min(1, Math.max(0, (time - 15) / 4)).toFixed(3),
    "--corner-moon": moon.toFixed(3),
    "--corner-shade": (0.17 * Math.min(1, Math.max(0, (19.6 - time) / 1.6)) * Math.min(1, 0.55 + (time - DAWN) / 3)).toFixed(3),
  };
}

/** Things that stand in the sun: a box by its plan, or a round one on a stem. */
export type Caster = { x: number; y: number; w: number; d: number; from?: number; to: number } | { x: number; y: number; r: number; from: number; to: number };

const ringOf = (caster: Caster): Flat[] =>
  "r" in caster
    ? Array.from({ length: 14 }, (_, i) => [caster.x + Math.cos((i / 7) * Math.PI) * caster.r, caster.y + Math.sin((i / 7) * Math.PI) * caster.r])
    : [
        [caster.x, caster.y],
        [caster.x + caster.w, caster.y],
        [caster.x + caster.w, caster.y + caster.d],
        [caster.x, caster.y + caster.d],
      ];

/** One path for all the shadows on the ground at an hour. They swing from one side of the street to the other. */
export function shadowsAt(hour: number, casters: Caster[]) {
  const part = Math.min(1, Math.max(-1, (hour - 13) / 6.4));
  const [dx, dy] = [-part * 1.45, -0.34 - 0.1 * (1 - Math.abs(part))];
  return casters
    .map((caster) => {
      const ring = ringOf(caster);
      return around([caster.from ?? 0, caster.to].flatMap((z) => ring.map(([x, y]) => seen([x + dx * z, y + dy * z, 0] satisfies Spot, SHOP_VIEW))));
    })
    .join("");
}
