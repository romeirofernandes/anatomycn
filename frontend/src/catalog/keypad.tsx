import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "keypad",
  name: "Keypad",
  category: "Product",
  keywords:
    "features feature shortcuts shortcut keyboard hotkeys macro macropad keys buttons actions commands tools workflow automation productivity product tour walkthrough steps call to action cta launch ship creator desk one tap",
  tagline: "Presses your features one key at a time and ends on the one that matters.",
  summary:
    "A desk macro pad with your words moulded into the keys. They go down one after another, the display names each one, and the round ends on the key in your colour. Hover a key and it dips on its switch; press it and the display shows its word. Press the knob and it starts again.",
  uses: [
    "A features section, with one key for each thing the product does",
    "A shortcuts, macros or automation page",
    "The steps of a product tour, in order",
    "A closing section where the last key is the call to action",
  ],
  files: ["@components/anatomy/keypad/keypad.tsx", ...KIT_FILES],
  accent: "#f2602b",
  controls: [
    { kind: "list", prop: "keys", label: "Keys", value: ["Plan", "Write", "Design", "Review", "Share", "Ship"], max: 9, items: 6 },
    { kind: "text", prop: "resting", label: "Display at rest", value: "What's next?", max: 18 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 18 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/keypad/keypad")).Keypad),
} satisfies FigureEntry as FigureEntry;
