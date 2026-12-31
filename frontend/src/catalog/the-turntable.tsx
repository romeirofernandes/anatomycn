import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-turntable",
  name: "The Turntable",
  category: "Product",
  keywords:
    "music audio podcast player song playlist record vinyl album label sound radio streaming artist band dj hifi speaker studio release single track listen loading waiting media now playing",
  tagline: "The arm swings over, the needle drops, your record plays.",
  summary:
    "A direct drive deck with your record on it. The platter runs up, the arm leaves its rest, swings in and sets the needle down on the first groove, then creeps in as it plays. Your title is on the label going round and on the sleeve behind. Put a finger on the vinyl, stop the motor, switch to 45 or click the arm to drop the needle again.",
  uses: [
    "A now playing panel in an audio product",
    "A record label, artist or podcast landing page",
    "An album or single announcement",
    "A waiting state with something worth watching",
  ],
  files: ["@components/anatomy/the-turntable/the-turntable.tsx", ...KIT_FILES],
  accent: "#d9582b",
  controls: [
    { kind: "text", prop: "title", label: "Record title", value: "Slow Mornings", max: 22 },
    { kind: "text", prop: "artist", label: "Artist", value: "Juno Hale", max: 26 },
    { kind: "text", prop: "brand", label: "Name on the deck", value: "Alder Audio", max: 18 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-turntable/the-turntable")).TheTurntable),
} satisfies FigureEntry as FigureEntry;
