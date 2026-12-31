import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-safe",
  name: "The Safe",
  category: "Product",
  keywords:
    "security secure vault backup backups storage data residency bank money finance savings payments crypto wallet custody protect protection encryption secrets keys documents records compliance privacy trust insurance archive lock door",
  tagline: "The dial finds its mark, the bolts draw back, and the door opens on what you keep.",
  summary:
    "A fire safe with a thick door on two outside hinges. The dial turns to its mark, the handle spins, the bolts draw into the edge and the door swings out to show labelled boxes on their shelf. It stands open long enough to read them, then shuts and locks. Hover the dial or the handle and it turns, hover the open door and the bolts slide out, hover a box and it eases forward. Click the door to open or shut it.",
  uses: [
    "A security or encryption section, with what you protect on the labels",
    "A vault, backup or data-residency feature",
    "A bank, wallet or custody product",
    "A pricing page, where the plan is what the safe holds",
  ],
  files: ["@components/anatomy/the-safe/the-safe.tsx", ...KIT_FILES],
  accent: "#a83a2c",
  controls: [
    { kind: "text", prop: "brand", label: "Maker's plate", value: "Acme", max: 14 },
    { kind: "list", prop: "contents", label: "Boxes", value: ["Customer data", "Signing keys", "Backups"], max: 16, items: 4 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-safe/the-safe")).TheSafe),
} satisfies FigureEntry as FigureEntry;
