import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "scoreboard",
  name: "Scoreboard",
  category: "Proof",
  keywords:
    "score stats statistics live numbers big number metric metrics comparison compare versus vs us them before after benchmark competitor alternative results result win winner winning leaderboard ranking competition contest challenge match game sport sports team teams tournament hackathon poll vote points countdown timer clock led digital digits",
  tagline: "The clock runs out, your number pulls ahead, the horn goes.",
  summary:
    "The last seconds run down while one side's number climbs in quick steps, a segment at a time. At zero the horn sounds, the beacon flashes, the arrow lights toward the winner and the result comes up along the bottom. Then every lamp is tested and the next match begins. Rest on a side and it scores one more; the horn trembles under your hand, and a press plays it again.",
  uses: [
    "A comparison section: you against the alternative, or before against after",
    "One big number that means more with another beside it",
    "Results of a competition, a hackathon or a vote",
    "A live stats or leaderboard page",
  ],
  files: ["@components/anatomy/scoreboard/scoreboard.tsx", ...KIT_FILES],
  accent: "#ff4a35",
  controls: [
    { kind: "text", prop: "title", label: "Title", value: "Head to head", max: 26 },
    { kind: "pair", prop: "first", label: "Left side", value: { label: "Acme", value: "98" }, max: 14, valueMax: 6 },
    { kind: "pair", prop: "second", label: "Right side", value: { label: "Others", value: "86" }, max: 14, valueMax: 6 },
    { kind: "text", prop: "result", label: "Result", value: "Acme wins", max: 30 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/scoreboard/scoreboard")).Scoreboard),
} satisfies FigureEntry as FigureEntry;
