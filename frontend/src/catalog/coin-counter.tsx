import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "coin-counter",
  name: "Coin Counter",
  category: "Proof",
  keywords: "coins coin sorter money cash savings save cashback payout payouts yield interest revenue earnings income budget budgeting rewards loyalty points donations fundraising tips finance fintech bank banking wallet invest investing treasury pots split allocation total count up counter pricing roi",
  tagline: "Coins roll out of the hopper, fill the tubes and add up to your total.",
  summary:
    "Press start and the tubes empty. Coins slide out from under the hopper, roll along the rail and tip into the tube they belong to, and the display counts up as each one lands. The last coin goes to the tube with your colour on it, and your total holds. Point at a tube and its stack hops; point at the hopper and the coins stir.",
  uses: [
    "A savings or cashback page showing what customers have kept",
    "A payouts, revenue or yield section with one big number",
    "A budgeting product that splits money into named pots",
    "A rewards or donations page with a running total",
  ],
  files: ["@components/anatomy/coin-counter/coin-counter.tsx", ...KIT_FILES],
  accent: "#1f7a55",
  controls: [
    { kind: "text", prop: "total", label: "Total", value: "$12,480", max: 12 },
    { kind: "text", prop: "line", label: "Line under it", value: "Saved this year", max: 24 },
    { kind: "list", prop: "tubes", label: "Tubes", value: ["Home", "Travel", "Savings"], max: 10, items: 4 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/coin-counter/coin-counter")).CoinCounter),
} satisfies FigureEntry as FigureEntry;
