import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "oscilloscope",
  name: "Oscilloscope",
  category: "Product",
  keywords:
    "monitoring monitor logs logging metrics analytics observability performance live data real time realtime traffic signal noise trace tracing telemetry uptime status alerts alerting apm latency speed insights dashboard chart graph line peak growth trend stats statistics debug debugging testing measure measurement sensor iot hardware electronics lab scope wave waveform oscilloscope",
  tagline: "Finds the signal in the noise, and puts a number on it.",
  summary:
    "A bench oscilloscope with a lead plugged in. The line draws itself across the screen, all noise, until a knob turns and it steadies into a clean curve. A marker drops on the peak and the reading appears beside it. Turn the knobs and the line answers, brush the lead and it sways, press the key and it sweeps again.",
  uses: [
    "A monitoring, logging or observability product",
    "An analytics page, with the one number that matters",
    "A performance section, before and after the noise is gone",
    "Any claim about live data, signals or insight",
  ],
  files: ["@components/anatomy/oscilloscope/oscilloscope.tsx", ...KIT_FILES],
  accent: "#5ee6a0",
  controls: [
    { kind: "text", prop: "title", label: "Screen title", value: "Live traffic", max: 28 },
    { kind: "pair", prop: "reading", label: "Reading", value: { label: "Peak today", value: "2,480" }, max: 18, valueMax: 9 },
    { kind: "list", prop: "channels", label: "Inputs", value: ["Web", "App"], max: 8, items: 2 },
    { kind: "text", prop: "brand", label: "Name on the case", value: "Acme", max: 12 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/oscilloscope/oscilloscope")).Oscilloscope),
} satisfies FigureEntry as FigureEntry;
