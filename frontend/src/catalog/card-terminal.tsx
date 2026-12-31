import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "card-terminal",
  name: "Card Terminal",
  category: "Pricing",
  keywords:
    "payment payments pay paid checkout card credit debit tap contactless nfc pos point of sale till register terminal reader stripe bank fintech wallet money transaction purchase order ecommerce shop store retail subscription billing success confirmation approved keypad pin chip emv merchant counter cashier",
  tagline: "A card taps the reader, and your price is approved.",
  summary:
    "The green key goes down and the screen asks for the price. The card comes up off the counter, crosses to the reader and touches; four small lamps count the read, the screen turns to approved, and the card goes back where it lay. Every key on the pad dips under the pointer, the card lifts to meet it, and either the card or the green key takes the payment again.",
  uses: [
    "A pricing or checkout section, with your own price on the screen",
    "An order confirmation or thank you page",
    "A payments, point of sale or card product",
    "A launch page for tap to pay",
  ],
  files: ["@components/anatomy/card-terminal/card-terminal.tsx", ...KIT_FILES],
  accent: "#2350c9",
  controls: [
    { kind: "text", prop: "amount", label: "Amount", value: "$29.00", max: 10 },
    { kind: "text", prop: "shop", label: "Shop", value: "Harbor Coffee", max: 20 },
    { kind: "text", prop: "before", label: "Before the tap", value: "Tap to pay", max: 14 },
    { kind: "text", prop: "after", label: "After the tap", value: "Approved", max: 14 },
    { kind: "text", prop: "brand", label: "Name of the card", value: "Acme", max: 16 },
    { kind: "text", prop: "number", label: "Card number", value: "5412 7500 1234 5678", max: 19 },
    { kind: "text", prop: "holder", label: "Name on the card", value: "Alex Morgan", max: 22 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/card-terminal/card-terminal")).CardTerminal),
} satisfies FigureEntry as FigureEntry;
