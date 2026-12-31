import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

const conveyor = {
  slug: "conveyor",
  name: "Conveyor",
  category: "Process",
  keywords:
    "how it works process steps stages sequence workflow pipeline automation onboarding getting started guide setup timeline order fulfillment shipping logistics delivery parcels packages boxes conveyor belt assembly line factory stamp press manufacturing build deploy launch warehouse dispatch distribution packaging sorting production CI CD",
  tagline: "A conveyor stamps your steps onto boxes, one at a time.",
  summary:
    "The belt stops under a pneumatic press. A rubber stamp inks one step on each carton, just below the tape. The finished boxes stay in order for a moment. Hover over a box to lift it or the press to lower it. Press the button to run the line again.",
  uses: [
    "A how-it-works section with up to four steps",
    "An onboarding guide from account setup to first launch",
    "An order tracker that shows the journey from checkout to delivery",
    "A developer tool that explains its build and deployment process",
  ],
  files: ["@components/anatomy/conveyor/conveyor.tsx", ...KIT_FILES],
  accent: "#1f8f5f",
  controls: [
    { kind: "list", prop: "steps", label: "Steps", value: ["Connect", "Build", "Ship"], max: 10, items: 4 },
    { kind: "text", prop: "startLabel", label: "Start button", value: "Start", max: 7 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/conveyor/conveyor")).Conveyor),
} satisfies FigureEntry as FigureEntry;

export default conveyor;
