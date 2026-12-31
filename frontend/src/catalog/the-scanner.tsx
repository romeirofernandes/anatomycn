import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-scanner",
  name: "The Scanner",
  category: "Process",
  keywords:
    "security scan scanner xray x-ray airport baggage luggage suitcase bag parcel mailroom customs check checks inspect inspection review approve approval approved compliance audit test tests qa ci verify verification validate moderation fraud malware virus threat detection pass clear safe screening gate release deploy",
  tagline: "Your work goes in one end, gets X-rayed, and comes out cleared.",
  summary:
    "A cabinet X-ray like the ones at an airport gate. A suitcase with your words on it rides into the tunnel, its picture scrolls across the screen, and the verdict comes up as the case pushes out through the curtain. Run the pointer along the strips and they sway, hover the case and it lifts, hover the screen and it zooms in. Press the green button to scan again.",
  uses: [
    "A security or threat-detection section",
    "A code review, CI or release check",
    "An approval step, with what was approved on the case",
    "A compliance, moderation or fraud-screening product",
  ],
  files: ["@components/anatomy/the-scanner/the-scanner.tsx", ...KIT_FILES],
  accent: "#d94f22",
  controls: [
    { kind: "text", prop: "item", label: "On the case", value: "Release 2.4", max: 16 },
    { kind: "text", prop: "scanning", label: "While scanning", value: "Scanning", max: 14 },
    { kind: "text", prop: "verdict", label: "Verdict", value: "All clear", max: 14 },
    { kind: "text", prop: "brand", label: "Maker", value: "Acme", max: 12 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-scanner/the-scanner")).TheScanner),
} satisfies FigureEntry as FigureEntry;
