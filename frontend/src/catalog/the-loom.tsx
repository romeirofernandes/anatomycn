import { TheLoom } from "@/components/anatomy/the-loom/the-loom";
import { KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-loom",
  name: "The Loom",
  category: "Process",
  keywords:
    "integrations integration connect apps sources data pipeline etl sync api nocode builder collaboration team content fabric merge weave weaving woven textile cloth thread yarn linen craft handmade artisan maker wood shuttle",
  tagline: "Weaves your word into linen, a few threads at a time.",
  summary:
    "A beech table loom with your word in the cloth. The shafts swap, the shuttle crosses the open shed, the beater packs the thread home, and the word comes out from under the reed and rolls away over the front beam. Run the pointer across the warp and the threads twang; press the shuttle or the beater and it weaves the next one.",
  uses: [
    "An integrations or data section, many threads into one cloth",
    "A builder or workflow product, where something is made a row at a time",
    "A team or collaboration page that wants to feel warm",
    "A shop, studio or brand that makes things by hand",
  ],
  files: ["@components/anatomy/the-loom/the-loom.tsx", ...KIT_FILES],
  accent: "#2f4c86",
  controls: [
    { kind: "text", prop: "word", label: "Woven word", value: "Together", max: 10 },
    { kind: "text", prop: "maker", label: "Brass plate", value: "Acme", max: 14 },
  ],
  Figure: TheLoom,
} satisfies FigureEntry as FigureEntry;
