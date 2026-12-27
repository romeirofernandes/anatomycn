import type { FigureEntry } from "@/lib/catalog";

export * from "@/lib/catalog";

/* every figure describes itself in src/catalog */
const DRAWN = Object.values(
  import.meta.glob<FigureEntry>("./catalog/*.tsx", { eager: true, import: "default" }),
);

/* the order the library opens in: the ones that say the most, first */
const LEAD = [
  "laptop",
  "receipt-printer",
  "phone",
  "flap-board",
  "chat-machine",
  "card-terminal",
  "desk-calendar",
  "instant-camera",
  "the-scanner",
  "switchboard",
  "mailbox",
  "keypad",
  "the-lighthouse",
  "odometer",
  "the-claw-machine",
  "the-turntable",
  "conveyor",
  "the-safe",
  "the-zip",
  "the-escalator",
  "server-rack",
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
