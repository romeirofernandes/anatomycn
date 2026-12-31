import { cornersOf, viewOf } from "@/components/anatomy/figure-kit/figure-kit";
import { line, seen, type Spot } from "@/components/templates/corner/iso";

/** One paving slab of the week, and room above it for a door or a box in the air. */
export const SLAB_VIEW = viewOf([...cornersOf(0, 0, -0.8, 10, 10, 0.8), ...cornersOf(1, 1, 0, 6, 6, 8.4)], 14);
const at = (spot: Spot) => seen(spot, SLAB_VIEW);

/* the box: where it stands on a slab, and how big it is */
const BOX = { x: 3.5, y: 4.6, w: 4.2, d: 3.2, h: 2.5 };
export const BAGS = [
  { x: 0.45, y: 0.75, label: "#0b6b3a" },
  { x: 2.25, y: 0.75, label: "#cc2e1a" },
];
const BAG = { w: 1.5, d: 1.1, h: 2.2 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const during = (now: number, from: number, to: number) => ease(clamp((now - from) / (to - from)));

const on = (x: number, y: number, z: number): Spot => [BOX.x + x, BOX.y + y, z];
const face = (...spots: Spot[]) => line(spots.map(at));

/** Every shape of the box when it is `packed` so far: 0 open and empty, 1 taped shut. */
export function boxAt(packed: number): Record<string, string> {
  const { w, d, h } = BOX;
  const shapes: Record<string, string> = {};
  BAGS.forEach((bag, i) => {
    const dropped = during(packed, i * 0.16, 0.3 + i * 0.16);
    // not picked off the shelf yet
    if (!dropped) return ["top", "left", "right", "label"].forEach((side) => (shapes[`bag${i}-${side}`] = ""));
    const up = 0.12 + (1 - dropped) * 6;
    const [x, y] = [bag.x, bag.y];
    shapes[`bag${i}-top`] = face(on(x, y, up + BAG.h), on(x + BAG.w, y, up + BAG.h), on(x + BAG.w, y + BAG.d, up + BAG.h), on(x, y + BAG.d, up + BAG.h));
    shapes[`bag${i}-left`] = face(on(x, y + BAG.d, up), on(x + BAG.w, y + BAG.d, up), on(x + BAG.w, y + BAG.d, up + BAG.h), on(x, y + BAG.d, up + BAG.h));
    shapes[`bag${i}-right`] = face(on(x + BAG.w, y, up), on(x + BAG.w, y + BAG.d, up), on(x + BAG.w, y + BAG.d, up + BAG.h), on(x + BAG.w, y, up + BAG.h));
    shapes[`bag${i}-label`] = face(on(x, y + BAG.d, up + 0.5), on(x + BAG.w, y + BAG.d, up + 0.5), on(x + BAG.w, y + BAG.d, up + 1.4), on(x, y + BAG.d, up + 1.4));
  });
  // the short flaps go down first, then the long ones over them; each swings from hanging outside to lying flat
  const swing = (shut: number) => {
    const angle = (1 - shut) * Math.PI * 1.22;
    return [Math.cos(angle), Math.sin(angle)];
  };
  const [sx, sz] = swing(during(packed, 0.46, 0.68)).map((part) => part * d * 0.48);
  const [lx, lz] = swing(during(packed, 0.6, 0.86)).map((part) => part * d * 0.5);
  shapes["flap-far"] = face(on(0, 0, h), on(w, 0, h), on(w, lx, h + lz), on(0, lx, h + lz));
  shapes["flap-near"] = face(on(0, d, h), on(w, d, h), on(w, d - lx, h + lz), on(0, d - lx, h + lz));
  shapes["flap-west"] = face(on(0, 0, h), on(0, d, h), on(sx, d, h + sz), on(sx, 0, h + sz));
  shapes["flap-east"] = face(on(w, 0, h), on(w, d, h), on(w - sx, d, h + sz), on(w - sx, 0, h + sz));
  const taped = during(packed, 0.86, 1) * w;
  shapes.tape = taped > 0.05 ? face(on(0, d / 2 - 0.3, h), on(taped, d / 2 - 0.3, h), on(taped, d / 2 + 0.3, h), on(0, d / 2 + 0.3, h)) : "";
  return shapes;
}

const { w: W, d: D, h: H } = BOX;
export const SOLID = {
  floor: face(on(0, 0, 0), on(W, 0, 0), on(W, D, 0), on(0, D, 0)),
  far: face(on(0, 0, 0), on(W, 0, 0), on(W, 0, H), on(0, 0, H)),
  west: face(on(0, 0, 0), on(0, D, 0), on(0, D, H), on(0, 0, H)),
  left: face(on(0, D, 0), on(W, D, 0), on(W, D, H), on(0, D, H)),
  right: face(on(W, 0, 0), on(W, D, 0), on(W, D, H), on(W, 0, H)),
  label: face(on(0.5, D, 0.7), on(2.3, D, 0.7), on(2.3, D, 1.9), on(0.5, D, 1.9)),
  lines: [1.55, 1.2].map((z, i) => line([at(on(0.75, D, z)), at(on(i ? 1.6 : 2.05, D, z))], false)).join(""),
};
export const BOX_SHADOW = face(on(-0.3, -0.5, 0), on(W + 0.9, -0.5, 0), on(W + 0.9, D - 0.2, 0), on(-0.3, D - 0.2, 0));
