import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "trophy",
  name: "Trophy",
  category: "Proof",
  keywords:
    "trophy award cup winner win prize champion first place milestone achievement customer story success leaderboard ranking launch product of the day best of year celebration confetti badge recognition review rating gold congratulations",
  tagline: "Engraves your win on the plate, one letter at a time.",
  summary:
    "A small light cuts your words into the brass plate a letter at a time. Then a glint crosses the cup, the ribbon stirs and a few pieces of foil come down round the base. Point at the cup and it rocks on its foot; press it for another polish, or press the plate to have it engraved again.",
  uses: [
    "An award, a launch ranking or a review badge worth showing off",
    "A milestone: a user count, a funding round, an anniversary",
    "A customer win or a case study, with their name on the plate",
    "The top of a leaderboard, or a congratulations screen",
  ],
  files: ["@components/anatomy/trophy/trophy.tsx", ...KIT_FILES],
  accent: "#c4232f",
  controls: [
    { kind: "text", prop: "title", label: "Plate", value: "Best new product", max: 24 },
    { kind: "text", prop: "line", label: "Second line", value: "Voted by 2,400 teams", max: 30 },
    { kind: "text", prop: "number", label: "On the cup", value: "1", max: 4 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/trophy/trophy")).Trophy),
} satisfies FigureEntry as FigureEntry;
