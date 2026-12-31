import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "odometer",
  name: "Odometer",
  category: "Proof",
  keywords: "stats statistics social proof metric milestone tally mechanical counter number count up digits growth traction users customers teams members downloads sales revenue orders signups percentage impact total",
  tagline: "A mechanical counter rolls up to your latest milestone.",
  summary:
    "The reset knob winds every wheel back, the key goes down, and the count runs up to your number. Each wheel waits until the one on its right passes nine, then turns with it, as the real mechanism does. Press the key and it adds one more; click the knob and it counts up again.",
  uses: [
    "A social proof section showing how many teams use your product",
    "A fundraising page tracking donations toward a goal",
    "A launch page celebrating a download milestone",
    "An annual report showing the number of orders shipped",
  ],
  files: ["@components/anatomy/odometer/odometer.tsx", ...KIT_FILES],
  accent: "#c93a28",
  controls: [
    { kind: "text", prop: "value", label: "Final count", value: "12,480", max: 9 },
    { kind: "text", prop: "from", label: "Starting count", value: "11,962", max: 9 },
    { kind: "text", prop: "label", label: "Label", value: "Teams on board", max: 22 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/odometer/odometer")).Odometer),
} satisfies FigureEntry as FigureEntry;
