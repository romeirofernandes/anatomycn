import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "control-panel",
  name: "Control Panel",
  category: "Product",
  keywords:
    "feature flags flag toggle toggles switch switches settings preferences permissions access roles admin rollout rollouts release control in control options configure configuration customize modules consent privacy notifications console dashboard on off enable disable readiness",
  tagline: "Throws your switches one by one until everything is on.",
  summary:
    "A steel desk console with four toggles, each over an engraved plate with your words on it. They snap over one after another, each lamp answers its own switch, and the readout changes to your line when the last one is on. Lean on a toggle and it gives a little, press it and it really flips, or hit the big button to drop them all and start again.",
  uses: [
    "Feature flags, rollouts and release controls",
    "A settings, preferences or permissions section",
    "Showing what comes switched on from day one",
    "Any page whose point is that the customer is in control",
  ],
  files: ["@components/anatomy/control-panel/control-panel.tsx", ...KIT_FILES],
  accent: "#d8402f",
  controls: [
    { kind: "list", prop: "switches", label: "Switches", value: ["Search", "Alerts", "Backups", "Sharing"], max: 10, items: 4 },
    { kind: "text", prop: "after", label: "Readout, all on", value: "You're in control", max: 20 },
    { kind: "text", prop: "before", label: "Readout, before", value: "Switching on", max: 20 },
    { kind: "text", prop: "title", label: "Readout, top line", value: "Settings", max: 18 },
    { kind: "text", prop: "master", label: "Big button", value: "Reset", max: 7 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/control-panel/control-panel")).ControlPanel),
} satisfies FigureEntry as FigureEntry;
