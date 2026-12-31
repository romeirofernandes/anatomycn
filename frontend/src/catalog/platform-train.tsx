import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "platform-train",
  name: "Platform Train",
  category: "Launch",
  keywords:
    "train metro subway railway station platform departure arrival schedule on time deploy deployment release ship shipping production staging pipeline milestone launch version changelog travel trip transit transport booking tickets commute sign board notes",
  tagline: "Pulls in on time, opens its doors, and goes again.",
  summary:
    "A model metro car comes out of the tunnel, brakes the whole length of the platform and opens its doors on a warm floor as the sign turns over to boarding. Then it shuts them and backs away for the next run. Hold a hand to the doors and they give, brush the sign and it swings, press the train and it goes round again.",
  uses: [
    "A deploy or release product, with the environment as the next stop",
    "A changelog or release notes page where every version leaves on schedule",
    "A launch page counting the last stops before the big day",
    "A travel, transit or booking product",
  ],
  files: ["@components/anatomy/platform-train/platform-train.tsx", ...KIT_FILES],
  accent: "#2460d8",
  controls: [
    { kind: "text", prop: "destination", label: "Destination", value: "Production", max: 16 },
    { kind: "text", prop: "heading", label: "Sign heading", value: "Next stop", max: 20 },
    { kind: "text", prop: "status", label: "While it is away", value: "On time", max: 20 },
    { kind: "text", prop: "arrived", label: "When it is in", value: "Now boarding", max: 20 },
    { kind: "text", prop: "station", label: "Station name", value: "Launch day", max: 28 },
    { kind: "text", prop: "brand", label: "On the train", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/platform-train/platform-train")).PlatformTrain),
} satisfies FigureEntry as FigureEntry;
