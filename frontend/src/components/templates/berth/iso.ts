import { cornersOf, viewOf } from "@/components/anatomy/figure-kit/figure-kit";

export type Spot = [x: number, y: number, z: number];
export type Flat = [number, number];

/** the crane's own quay, a container on it, and how high the concrete stands over the water */
export const QUAY = { w: 16.2, d: 5.3, h: 0.7 };
export const BOX = { w: 3.9, d: 1.57, h: 1.67 };

/** The crane's own camera: the same extent, fitted the same way, so a harbour drawn with it meets the crane's quay. */
export const VIEW = viewOf(
  [...cornersOf(0, 0, 0, QUAY.w, QUAY.d, QUAY.h), ...cornersOf(0.1, 2.1, 7.76, 16, 1.1, 0.9), ...cornersOf(4.7, 2.95, 8.92, 7.1, 0, 1.06), [15.3, 2.64, 9.51]],
  22,
);

/** Where a spot in the drawing lands on screen. The figures stand 45 degrees round and 30 up. */
export function seen([x, y, z]: Spot): Flat {
  const k = VIEW.scale * Math.sqrt(1.6);
  return [VIEW.origin[0] + (x - y) * Math.SQRT1_2 * k, VIEW.origin[1] + ((x + y) * Math.SQRT1_2 * 0.5 - z * (Math.sqrt(3) / 2)) * k];
}

export const line = (spots: Spot[], closed = false) =>
  `M${spots.map((spot) => seen(spot).map((n) => n.toFixed(1)).join(" ")).join("L")}${closed ? "Z" : ""}`;
