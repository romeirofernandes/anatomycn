import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "vending-machine",
  name: "Vending Machine",
  category: "Pricing",
  keywords:
    "vending machine snack drinks can box pricing plans tiers price list compare choose pick select option menu catalog catalogue products shop store ecommerce retail buy purchase order checkout features templates marketplace library add-ons bundle self-serve self service instant delivery keypad code dispense",
  tagline: "Key in a code and your pick drops into the tray.",
  summary:
    "A letter and a number go down on the keypad and light up on the display. That coil turns, the box rides to the edge, tips and falls behind the glass, then shoves through the flap and stands in the tray with its name showing. Nudge the boxes, push the flap, or press any product or key to buy that one instead.",
  uses: [
    "A pricing section where every plan sits on a shelf",
    "A shop or product range, with one item picked out",
    "A feature or template library people help themselves to",
    "Anything self-serve: choose it, get it, no waiting",
  ],
  files: ["@components/anatomy/vending-machine/vending-machine.tsx", ...KIT_FILES],
  accent: "#d4502a",
  controls: [
    { kind: "text", prop: "brand", label: "Sign", value: "Pick your plan", max: 22 },
    {
      kind: "pairs",
      prop: "items",
      label: "Products",
      value: [
        { label: "Free", value: "$0" },
        { label: "Basic", value: "$9" },
        { label: "Plus", value: "$19" },
        { label: "Pro", value: "$29" },
        { label: "Team", value: "$49" },
        { label: "Studio", value: "$79" },
      ],
      max: 10,
      valueMax: 7,
      items: 6,
    },
    { kind: "text", prop: "chosen", label: "Bought product", value: "Pro", max: 10 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/vending-machine/vending-machine")).VendingMachine),
} satisfies FigureEntry as FigureEntry;
