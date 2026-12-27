import { RobotArm } from "@/components/anatomy/robot-arm/robot-arm";
import { KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "robot-arm",
  name: "Robot Arm",
  category: "Process",
  keywords:
    "automation automate workflow robot robotics ai agent agents assistant bot integration integrations pipeline steps process how it works onboarding task tasks pick place assemble build deploy orchestration operations ops no-code api manufacturing",
  tagline: "Picks up your words one at a time and sets them in a row.",
  summary:
    "A small six-axis arm takes three printed blocks off a stack and sets them side by side until the line reads complete. Every joint is solved for real, so it slows down, closes its grip, waits a beat and lets go the way a bench robot does. Move the pointer and the arm leans after it, brush a block and it gives a little, press anywhere on it to run the job again.",
  uses: [
    "A how it works section told in three steps",
    "The hero of an automation, workflow or AI agent product",
    "An integrations page that shows the work being done for you",
    "A short promise set down one word at a time",
  ],
  files: ["@components/anatomy/robot-arm/robot-arm.tsx", ...KIT_FILES],
  accent: "#2f6fde",
  controls: [
    { kind: "list", prop: "words", label: "Blocks", value: ["Plan", "Build", "Ship"], max: 10, items: 3 },
    { kind: "text", prop: "brand", label: "Name on the arm", value: "Acme", max: 12 },
    { kind: "text", prop: "task", label: "Label on the base", value: "Launch day", max: 26 },
  ],
  Figure: RobotArm,
} satisfies FigureEntry as FigureEntry;
