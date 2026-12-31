import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "flap-board",
  name: "Flap Board",
  category: "Launch",
  keywords:
    "split flap solari departure departures board airport train station hero headline tagline slogan announcement launch coming soon release news message display letters words rotating text flip travel flight schedule status event countdown",
  tagline: "Flips your headline from one line to the next, letter by letter.",
  summary:
    "A station board with one split-flap module to a letter. The flaps that need to change fall over their hinges from left to right, each passing the letters before its own, and the ones already right never move. Run the pointer over it and the flaps flutter and land back where they were; press it and the next line spreads out from your finger. The case grows to fit the longest line you write.",
  uses: [
    "A hero that says two or three things in the space of one headline",
    "A launch or coming soon page",
    "A travel, events or booking product",
    "A changelog or status page with news worth putting up",
  ],
  files: ["@components/anatomy/flap-board/flap-board.tsx", ...KIT_FILES],
  accent: "#ffb01f",
  controls: [
    { kind: "text", prop: "title", label: "Header", value: "Departures", max: 18 },
    {
      kind: "list",
      prop: "messages",
      label: "Messages",
      value: ["Ship it before lunch", "Home in time for dinner"],
      max: 28,
      items: 4,
    },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/flap-board/flap-board")).FlapBoard),
} satisfies FigureEntry as FigureEntry;
