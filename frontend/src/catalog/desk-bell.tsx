import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "desk-bell",
  name: "Desk Bell",
  category: "Product",
  keywords:
    "bell desk reception call ring ding service support help helpdesk customer care contact front desk concierge hotel booking bookings reservation appointment alert alerts notification notify response time answer reply assistance hospitality sound counter sign brass",
  tagline: "Somebody rings, and your answer comes up.",
  summary:
    "The plunger goes down, the brass dome shivers and the sound travels out in thin rings. Then a card rises out of the sign with your answer on it. Hover the bell and the plunger sinks a little, press it and it rings; hover the sign and the card lifts in its slot.",
  uses: [
    "A support section that promises how fast you answer",
    "A contact or front desk page",
    "A booking or appointment product",
    "An alerts or notifications feature",
  ],
  files: ["@components/anatomy/desk-bell/desk-bell.tsx", ...KIT_FILES],
  accent: "#1f6b52",
  controls: [
    { kind: "text", prop: "sign", label: "Sign", value: "Ring for help", max: 20 },
    { kind: "text", prop: "reply", label: "Reply", value: "Here in 2 minutes", max: 22 },
    { kind: "text", prop: "note", label: "Small line", value: "Front desk", max: 26 },
    { kind: "text", prop: "brand", label: "Name on the plate", value: "Acme", max: 16 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/desk-bell/desk-bell")).DeskBell),
} satisfies FigureEntry as FigureEntry;
