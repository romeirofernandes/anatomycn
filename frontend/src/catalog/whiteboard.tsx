import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "whiteboard",
  name: "Whiteboard",
  category: "Process",
  keywords:
    "white board kanban sticky notes post-it postit roadmap planning plan sprint agile scrum backlog task tasks todo to do list project management team teamwork collaboration workshop brainstorm ideas workflow progress status milestones board columns cards marker how it works steps",
  tagline: "Sticky notes peel off, cross the board and get ticked off.",
  summary:
    "A note lifts by its bottom edge, comes away, crosses to the next column and flutters flat. A second one lands in the last column, and the marker ticks it off. Hover a note and its edge lifts; press one that moves and the board plays again. The pens, the eraser, the knob and the castors all answer too.",
  uses: [
    "A roadmap or what's next section",
    "A project management or planning product",
    "A how we work page for a studio or freelancer",
    "A team or collaboration feature",
  ],
  files: ["@components/anatomy/whiteboard/whiteboard.tsx", ...KIT_FILES],
  accent: "#ff9d8a",
  controls: [
    { kind: "text", prop: "title", label: "Title", value: "Roadmap", max: 24 },
    { kind: "list", prop: "columns", label: "Columns", value: ["To do", "Doing", "Done"], max: 12, items: 3 },
    { kind: "list", prop: "notes", label: "Notes, furthest along first", value: ["Plan", "Design", "Build", "Launch"], max: 16, items: 5 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/whiteboard/whiteboard")).Whiteboard),
} satisfies FigureEntry as FigureEntry;
