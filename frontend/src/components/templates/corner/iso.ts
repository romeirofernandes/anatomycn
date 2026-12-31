import { cornersOf, viewOf } from "@/components/anatomy/figure-kit/figure-kit";

export type Spot = [x: number, y: number, z: number];
export type Flat = [number, number];
export type View = ReturnType<typeof viewOf>;

/** The shop front's own camera: the same extent, fitted the same way, so a street drawn with it meets the kerb. */
export const SHOP_VIEW = viewOf([...cornersOf(-0.7, -0.4, -0.7, 18.8, 10.2, 0.7), ...cornersOf(0, 0, 0, 17.4, 4.6, 12.9)], 24);

/** Where a spot in the drawing lands on screen. The figures stand 45 degrees round and 30 up. */
export function seen([x, y, z]: Spot, { origin, scale }: View): Flat {
  const k = scale * Math.sqrt(1.6);
  return [origin[0] + (x - y) * Math.SQRT1_2 * k, origin[1] + ((x + y) * Math.SQRT1_2 * 0.5 - z * (Math.sqrt(3) / 2)) * k];
}

export const line = (points: Flat[], closed = true) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}${closed ? "Z" : ""}`;

/** The outline round a set of points, always the same way round. */
export function around(points: Flat[]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (from: Flat[]) => {
    const edge: Flat[] = [];
    for (const p of from) {
      while (edge.length > 1) {
        const [a, b] = [edge[edge.length - 2], edge[edge.length - 1]];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        edge.pop();
      }
      edge.push(p);
    }
    return edge.slice(0, -1);
  };
  return line([...half(sorted), ...half(sorted.reverse())]);
}
