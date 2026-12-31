import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "receipt-printer",
  name: "Receipt Printer",
  category: "Pricing",
  keywords: "pricing price cost invoice billing payment bill order ecommerce shop store discount plan subscription refund expense accounting",
  tagline: "Prints your line items one at a time, then the total.",
  summary:
    "A low, quiet counter printer and one well-set receipt. The paper comes out a line at a time and curls away a little as it grows. The total lands last and holds long enough to read, then the sheet is torn off. Point at the paper and it leans toward you; press the feed key and it prints again.",
  uses: [
    "A pricing section that shows exactly what the bill looks like",
    "A checkout or order confirmation page",
    "A savings comparison, with the discount as its own line",
    "An invoicing, billing or expenses product",
  ],
  files: ["@components/anatomy/receipt-printer/receipt-printer.tsx", ...KIT_FILES],
  accent: "#1f8f5f",
  controls: [
    { kind: "text", prop: "title", label: "Shop name", value: "Acme", max: 18 },
    {
      kind: "pairs",
      prop: "items",
      label: "Lines",
      value: [
        { label: "Pro plan", value: "$29" },
        { label: "Extra seat", value: "$12" },
        { label: "Launch offer", value: "-$10" },
      ],
      max: 18,
      valueMax: 8,
      items: 4,
    },
    { kind: "pair", prop: "total", label: "Total", value: { label: "Total", value: "$31" }, max: 12, valueMax: 9 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/receipt-printer/receipt-printer")).ReceiptPrinter),
} satisfies FigureEntry as FigureEntry;
