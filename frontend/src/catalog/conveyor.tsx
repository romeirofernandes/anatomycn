import { Conveyor } from "@/components/anatomy/conveyor/conveyor";
import { KIT_FILES, type FigureEntry } from "@/lib/catalog";

const conveyor = {
  slug: "conveyor",
  name: "Conveyor",
  category: "Process",
  keywords:
    "how it works process steps stages sequence workflow pipeline automation onboarding getting started guide setup timeline order fulfillment shipping logistics delivery parcels packages boxes conveyor belt assembly line factory stamp press manufacturing build deploy launch",
  tagline: "A conveyor stamps your steps onto boxes, one at a time.",
  summary:
    "A packing line, belt, rollers and all. Each plain carton rides up to the press, stops, and gets its step stamped on the lid in ink. The line rests with every step in view, then the next cartons come through. Nudge a carton, lower the head, or press Start to run it again.",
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
  ],
  Figure: Conveyor,
} satisfies FigureEntry as FigureEntry;

export default conveyor;
