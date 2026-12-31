import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

const escalator = {
  slug: "the-escalator",
  name: "The Escalator",
  category: "Process",
  keywords:
    "progress steps growth roadmap milestones plan stages journey onboarding getting started how it works next level upgrade levels tiers scale pipeline build deploy ship launch release startup idea beta stairs climb up momentum automation boxes parcels moving mall store",
  tagline: "An escalator carries your milestones up, a step at a time.",
  summary:
    "Glass sides, a rubber handrail and grooved steps that rise out of one comb, climb, level off and slide under the next. Your milestones ride up on cartons, stop where you can read all three, then make way for the next load. Bump a carton and it rocks, put a hand on the rail and the drive inches forward, press the button and it runs again.",
  uses: [
    "A roadmap or milestones section with up to three stages",
    "A how-it-works section where each step leads up to the next",
    "An onboarding page that shows where the climb ends",
    "An upgrade page, with the next plan on the sign at the top",
  ],
  files: ["@components/anatomy/the-escalator/the-escalator.tsx", ...KIT_FILES],
  accent: "#cf3a2e",
  controls: [
    { kind: "list", prop: "steps", label: "Cartons, lowest first", value: ["Idea", "Beta", "Launch"], max: 10, items: 3 },
    { kind: "text", prop: "sign", label: "Sign", value: "Level 2", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-escalator/the-escalator")).TheEscalator),
} satisfies FigureEntry as FigureEntry;

export default escalator;
