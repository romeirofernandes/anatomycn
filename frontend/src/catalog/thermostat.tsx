import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "thermostat",
  name: "Thermostat",
  category: "Product",
  keywords:
    "dial knob control usage limit quota settings budget spend cap performance speed scale scaling capacity temperature goal target threshold gauge meter percent slider adjust turn up down tune optimize efficiency energy smart home",
  tagline: "The ring turns, and the number climbs to yours.",
  summary:
    "A knurled steel ring runs down to nothing, then turns up again: the ticks fill in behind it, the number rolls, and it slows a click at a time until it sits on your value. Rest a hand on the ring and it gives a couple of clicks; press its right side to step it up, its left to step it down, or press the glass to watch it again.",
  uses: [
    "A usage limit, a quota or a spending cap people set themselves",
    "A settings or controls section, where one dial does the job",
    "A performance or efficiency number worth turning up",
    "A goal, and how far along you are",
  ],
  files: ["@components/anatomy/thermostat/thermostat.tsx", ...KIT_FILES],
  accent: "#ff7a2f",
  controls: [
    { kind: "text", prop: "value", label: "Value", value: "72", max: 7 },
    { kind: "text", prop: "unit", label: "Unit", value: "%", max: 4 },
    { kind: "text", prop: "max", label: "Top of the scale", value: "100", max: 7 },
    { kind: "text", prop: "label", label: "Label", value: "Performance", max: 18 },
    { kind: "text", prop: "status", label: "Status line", value: "Running smoothly", max: 24 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 18 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/thermostat/thermostat")).Thermostat),
} satisfies FigureEntry as FigureEntry;
