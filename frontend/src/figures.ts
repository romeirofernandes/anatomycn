import type { FigureEntry } from "@/lib/catalog";

export * from "@/lib/catalog";

/* every figure describes itself in src/catalog */
const DRAWN = Object.values(
  import.meta.glob<FigureEntry>("./catalog/*.tsx", { eager: true, import: "default" }),
);

/* the order the library opens in: the ones that say the most, first */
const LEAD = [
  "laptop",
  "trophy",
  "receipt-printer",
  "shop-front",
  "phone",
  "flap-board",
  "parcel",
  "chat-machine",
  "microphone",
  "card-terminal",
  "card-stack",
  "desk-calendar",
  "robot-arm",
  "instant-camera",
  "the-scanner",
  "vending-machine",
  "switchboard",
  "whiteboard",
  "mailbox",
  "keypad",
  "thermostat",
  "the-lighthouse",
  "passport",
  "odometer",
  "the-claw-machine",
  "filing-cabinet",
  "the-turntable",
  "conveyor",
  "bookshelf",
  "the-safe",
  "the-zip",
  "desk-bell",
  "the-escalator",
  "server-rack",
  "ticket-machine",
  "the-loom",
  "the-safe-dial",
  "the-padlock",
];
const rank = (entry: FigureEntry) => (LEAD.indexOf(entry.slug) + LEAD.length + 1) % (LEAD.length + 1);

export const FIGURES: FigureEntry[] = DRAWN.sort((a, b) => rank(a) - rank(b));

export function figureAt(pathname: string): FigureEntry | undefined {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  return FIGURES.find((entry) => entry.slug === slug);
}
