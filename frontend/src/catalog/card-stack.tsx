import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "card-stack",
  name: "Card Stack",
  category: "Pricing",
  keywords:
    "pricing plans tiers cards wallet membership member loyalty rewards points credit debit payment pass gift subscription bank fintech finance club perks compare packages metal chip contactless",
  tagline: "Three metal cards in a stand, each taking its turn at the front.",
  summary:
    "The front card lifts out of its stand, tips back over the others and drops in behind them while the next one steps forward, until every plan has had its turn and the first is back in front. Point at a card and it rises out of the row; press one and it comes to the front.",
  uses: [
    "A pricing section with up to three plans",
    "A membership, rewards or loyalty page",
    "A wallet, card or payments product",
    "A gift card or pass for a shop, club or studio",
  ],
  files: ["@components/anatomy/card-stack/card-stack.tsx", ...KIT_FILES],
  accent: "#d9482f",
  controls: [
    {
      kind: "pairs",
      prop: "cards",
      label: "Cards",
      value: [
        { label: "Starter", value: "$9 a month" },
        { label: "Team", value: "$29 a month" },
        { label: "Studio", value: "$79 a month" },
      ],
      max: 14,
      valueMax: 14,
      items: 3,
    },
    { kind: "text", prop: "holder", label: "Name on the cards", value: "Alex Morgan", max: 22 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/card-stack/card-stack")).CardStack),
} satisfies FigureEntry as FigureEntry;
