import { shadowsAt, type Caster } from "@/components/templates/corner/day";
import { seen, SHOP_VIEW, type Spot } from "@/components/templates/corner/iso";

/*
  The corner of Fennel Street and Dock Road, drawn with the shop front's own camera and
  blocks. The shop's paving slab is the corner itself: its front edge is one kerb and its
  right edge the other. One unit is 250 mm, as it is in the shop.
*/
export const KERB = 9.8;
export const SIDE = 18.1;
export const FAR = KERB + 13.4;
export const ACROSS = SIDE + 13.4;
export const ROAD = -0.7;

export const at = (spot: Spot) => seen(spot, SHOP_VIEW);
export const UNIT = at([1, 0, 0])[0] - at([0, 0, 0])[0];

export const TREES = [
  { x: -8.4, y: 0.6, tall: 5.4, r: 2.5 },
  { x: ACROSS + 6.4, y: -26.5, tall: 7.4, r: 3 },
  { x: ACROSS + 13.2, y: -10.4, tall: 7.8, r: 3.2 },
  { x: -18, y: FAR + 4, tall: 8.4, r: 3.3 },
];
export const LAMPS = [
  { x: -15.4, y: 8.7, tall: 12 },
  { x: ACROSS + 1.3, y: -15.5, tall: 11 },
];
export const ZEBRA = { x: -9.6, w: 5.6 };
export const BEACONS = [
  { x: ZEBRA.x + ZEBRA.w + 1, y: KERB - 1 },
  { x: ZEBRA.x - 1, y: FAR + 1 },
];
export const LEFT_HOUSE = { x: -55, y: -1.6, w: 23.4, d: 5.6, h: 9.4 };
export const RIGHT_HOUSE = { x: 10.4, y: -48, w: 6.8, d: 29, h: 8.8 };
export const PILLAR = { x: ACROSS + 1.9, y: -5.6 };

const CASTERS: Caster[] = [
  { x: 0, y: 0, w: 17.4, d: 4, to: 12.9 },
  { ...LEFT_HOUSE, to: LEFT_HOUSE.h },
  { ...RIGHT_HOUSE, to: RIGHT_HOUSE.h },
  { x: -31.6, y: 3.2, w: 30.6, d: 0.6, to: 2.7 },
  { x: PILLAR.x, y: PILLAR.y, r: 0.75, from: 0, to: 4.4 },
  ...TREES.flatMap(({ x, y, tall, r }): Caster[] => [
    { x, y, r: 0.22, from: 0, to: tall },
    { x, y, r, from: tall - r * 0.7, to: tall + r * 0.7 },
  ]),
  ...LAMPS.map(({ x, y, tall }) => ({ x, y, r: 0.14, from: 0, to: tall })),
  ...BEACONS.map(({ x, y }) => ({ x, y, r: 0.16, from: 0, to: 6.4 })),
];
export const streetShadows = (hour: number) => shadowsAt(hour, CASTERS);
