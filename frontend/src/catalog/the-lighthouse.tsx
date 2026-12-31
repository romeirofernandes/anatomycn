import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-lighthouse",
  name: "The Lighthouse",
  category: "Proof",
  keywords:
    "uptime status alerts oncall incident reliability sla hosting infrastructure server guide guidance support help navigation observability always on beacon beam light safety trust",
  tagline: "A steady beam, with your promise on the brass plate.",
  summary:
    "An architect's model of a light station, on a base with your words engraved in brass. The lens turns once every ten seconds and throws two beams, which widen as they go, pass behind the tower and come round the front. Hover the tower and the door opens on a lit stair; press the button on the base, or the lantern itself, and the light sweeps round again.",
  uses: [
    "An uptime or status page, with the number on the plate",
    "A support or help section that should feel like somebody is there",
    "A monitoring, on-call or hosting product",
    "A guide, an onboarding page or anything that shows the way",
  ],
  files: ["@components/anatomy/the-lighthouse/the-lighthouse.tsx", ...KIT_FILES],
  accent: "#b8321f",
  controls: [
    { kind: "text", prop: "title", label: "Front plate", value: "Always on", max: 18 },
    { kind: "text", prop: "note", label: "Side plate", value: "99.99% uptime", max: 18 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-lighthouse/the-lighthouse")).TheLighthouse),
} satisfies FigureEntry as FigureEntry;
