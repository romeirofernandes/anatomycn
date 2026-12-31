import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-zip",
  name: "The Zip",
  category: "Launch",
  keywords:
    "launch announcement reveal unveil open unlock early access invite waitlist welcome onboarding coming soon teaser gift hidden secret what is inside new feature product drop fashion clothing bag pouch travel merch packaging unzip compress archive file zipper",
  tagline: "A canvas pouch unzips and your words come up out of it.",
  summary:
    "A brass zip on a canvas pouch. The slider runs down the chain, the teeth part behind it one after another, and a printed card stands up through the opening with your announcement on it. Hover the puller and it tugs, drag it and the zip is yours, let go and it finishes the pull by itself. A click zips it open or shut.",
  uses: [
    "An early access or invite page, with the invite in the pouch",
    "A launch teaser that opens on the name of the thing",
    "A welcome screen after somebody signs up",
    "A fashion, travel or packaging brand's landing page",
  ],
  files: ["@components/anatomy/the-zip/the-zip.tsx", ...KIT_FILES],
  accent: "#a9672f",
  controls: [
    { kind: "text", prop: "title", label: "Card title", value: "You're in", max: 18 },
    { kind: "text", prop: "note", label: "Card note", value: "Early access opens today", max: 32 },
    { kind: "text", prop: "brand", label: "Label", value: "Fieldwork", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-zip/the-zip")).TheZip),
} satisfies FigureEntry as FigureEntry;
