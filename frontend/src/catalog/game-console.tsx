import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "game-console",
  name: "Game Console",
  category: "Product",
  keywords:
    "extensions extension add-ons addons add-on plugins plugin modules module templates template apps app store marketplace games game gaming retro cartridge controller gamepad 90s swap switch plug in install modular features integrations expand customise customize toolkit tools library",
  tagline: "Swaps in one cartridge after another, and the console says it is ready.",
  summary:
    "A cartridge lifts out of the row, crosses over and pushes down past the dust flap until it clicks. The lamp comes on, the display names what you just plugged in, then it pops up and the next one takes its turn. Press any cartridge to plug in that one.",
  uses: [
    "A page for your extensions, plugins or add-ons",
    "A template or app gallery",
    "Showing that people only switch on the features they need",
    "A launch post for a game, or for something modular",
  ],
  files: ["@components/anatomy/game-console/game-console.tsx", ...KIT_FILES],
  accent: "#d8402f",
  controls: [
    { kind: "list", prop: "names", label: "Cartridges", value: ["Calendar", "Payments", "Search"], max: 14, items: 3 },
    { kind: "text", prop: "line", label: "Display, after the name", value: "ready", max: 12 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/game-console/game-console")).GameConsole),
} satisfies FigureEntry as FigureEntry;
