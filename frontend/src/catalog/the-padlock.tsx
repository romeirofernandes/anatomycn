import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-padlock",
  name: "The Padlock",
  category: "Product",
  keywords:
    "security secure encryption encrypted lock locked unlock key gated paywall premium upgrade privacy private password login sign in signin auth authentication sso protect protected safe access permissions compliance trust plan brass",
  tagline: "The key turns, the shackle springs up and swings open, then it clicks shut.",
  summary:
    "A solid brass padlock with your name cut into the front. The key makes a quarter turn, the shackle jumps clear of its hole and swings round on its long leg, waits, and comes back down with a click. Rest on the shackle and it rattles, touch the key and it starts to turn, press either one and the lock opens or shuts.",
  uses: [
    "A security or encryption section",
    "A login, sign-up or single sign-on page",
    "A privacy promise, with your own name on the lock",
    "A feature that opens up on a paid plan",
  ],
  files: ["@components/anatomy/the-padlock/the-padlock.tsx", ...KIT_FILES],
  accent: "#2459b8",
  controls: [
    { kind: "text", prop: "brand", label: "Name", value: "Acme", max: 14 },
    { kind: "text", prop: "grade", label: "Small line", value: "Solid brass 50", max: 24 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-padlock/the-padlock")).ThePadlock),
} satisfies FigureEntry as FigureEntry;
