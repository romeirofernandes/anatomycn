import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "shop-front",
  name: "Shop Front",
  category: "Launch",
  keywords:
    "store shop storefront retail ecommerce online marketplace local business high street opening hours grand opening launch open closed awning window display boutique cafe bakery market seller merchant vendor small business sale offer new arrivals visit us location",
  tagline: "Rolls out the awning, turns on the lights and opens for the day.",
  summary:
    "An architect's model of a small shop with your name in raised letters. The awning unrolls on its arms, the window lights come up, the sign on the door turns from Closed to Open, and your offer is chalked on the board outside. Pass over the awning and its edge ripples, the door eases open, the sign swings; press any of them and the shop opens again.",
  uses: [
    "The top of an online store or marketplace",
    "A launch or opening announcement",
    "A local business page, with the offer on the board",
    "A page that invites sellers to set up shop",
  ],
  files: ["@components/anatomy/shop-front/shop-front.tsx", ...KIT_FILES],
  accent: "#2f7457",
  controls: [
    { kind: "text", prop: "name", label: "Shop name", value: "Acme Store", max: 20 },
    { kind: "text", prop: "line", label: "Window", value: "Everyday goods", max: 24 },
    { kind: "text", prop: "open", label: "Open sign", value: "Open", max: 9 },
    { kind: "text", prop: "closed", label: "Closed sign", value: "Closed", max: 9 },
    { kind: "text", prop: "board", label: "Pavement board", value: "New in this week", max: 28 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/shop-front/shop-front")).ShopFront),
} satisfies FigureEntry as FigureEntry;
