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
  "desk-globe",
  "shop-front",
  "phone",
  "flap-board",
  "platform-train",
  "parcel",
  "chat-machine",
  "building-bricks",
  "microphone",
  "card-terminal",
  "scoreboard",
  "card-stack",
  "desk-calendar",
  "headset",
  "robot-arm",
  "coin-counter",
  "instant-camera",
  "the-scanner",
  "game-console",
  "vending-machine",
  "switchboard",
  "control-panel",
  "whiteboard",
  "mailbox",
  "satellite-dish",
  "keypad",
  "lanyard-badge",
  "thermostat",
  "container-crane",
  "the-lighthouse",
  "passport",
  "database-drums",
  "odometer",
  "desk-phone",
  "the-claw-machine",
  "filing-cabinet",
  "oscilloscope",
  "the-turntable",
  "conveyor",
  "mail-sorter",
  "bookshelf",
  "the-safe",
  "turnstile",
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
