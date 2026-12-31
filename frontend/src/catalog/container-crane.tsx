import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "container-crane",
  name: "Container Crane",
  category: "Process",
  keywords:
    "hosting host infrastructure infra cloud server servers container containers docker kubernetes deploy deploys deployment devops release ship shipping logistics freight cargo port harbour dock warehouse import export trade supply chain migration migrate move data backup services microservices stack platform region regions gantry crane",
  tagline: "Lifts the last container across and sets it on the stack.",
  summary:
    "A yard crane comes down on a container, locks on, carries it over the stack and lowers it exactly into its place. The load swings a little when the trolley stops, the lamp goes green and the board says it is done. Nudge the load and it sways on its ropes, touch a container and its near end lifts, press the cab to run the job again.",
  uses: [
    "The hero of a hosting, cloud or deployment product",
    "A migration page that shows everything moved across safely",
    "A shipping, freight or import and export service",
    "The parts of a stack or a plan, with the newest one landing last",
  ],
  files: ["@components/anatomy/container-crane/container-crane.tsx", ...KIT_FILES],
  accent: "#d9582b",
  controls: [
    { kind: "list", prop: "words", label: "Containers", value: ["Web", "API", "Workers", "Database"], max: 12, items: 4 },
    { kind: "text", prop: "busy", label: "Board, working", value: "Deploying", max: 24 },
    { kind: "text", prop: "done", label: "Board, done", value: "Live in 12 regions", max: 24 },
    { kind: "text", prop: "brand", label: "Name on the beam", value: "Acme", max: 14 },
    { kind: "text", prop: "dock", label: "Name on the quay", value: "Production", max: 26 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/container-crane/container-crane")).ContainerCrane),
} satisfies FigureEntry as FigureEntry;
