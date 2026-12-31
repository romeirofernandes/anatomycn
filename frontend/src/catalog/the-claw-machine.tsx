import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-claw-machine",
  name: "The Claw Machine",
  category: "Product",
  keywords:
    "claw crane arcade machine game prize reward gift win winner pick choose choice select match matching find search discovery plan pricing hiring recruiting candidate talent jobs marketplace shop loyalty referral bonus giveaway raffle recommendation box",
  tagline: "Picks the right one out of the pile and hands it over.",
  summary:
    "The claw runs out over the boxes, drops, closes on the lid of the one with your label and carries it back to the chute. It falls through, the prize door drops open and the box slides out to be read. Hover the joystick to steer the claw, nudge the boxes to rock them, and press the button to play again.",
  uses: [
    "Helping visitors pick the right plan",
    "A hiring or matching product, where one candidate stands out",
    "A rewards, referral or giveaway section",
    "A search or recommendation feature that finds the one",
  ],
  files: ["@components/anatomy/the-claw-machine/the-claw-machine.tsx", ...KIT_FILES],
  accent: "#c8372d",
  controls: [
    { kind: "text", prop: "sign", label: "Sign", value: "Find your plan", max: 22 },
    { kind: "text", prop: "prize", label: "Winning box", value: "Pro", max: 9 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-claw-machine/the-claw-machine")).TheClawMachine),
} satisfies FigureEntry as FigureEntry;
