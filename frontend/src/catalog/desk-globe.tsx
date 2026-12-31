import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "desk-globe",
  name: "Desk Globe",
  category: "Proof",
  keywords:
    "globe world map earth global international worldwide countries regions reach edge network cdn latency locations offices customers around the world remote team distributed shipping delivery logistics travel expansion markets languages localization time zones pins flags continents",
  tagline: "Spins, settles, and pins the places you work in.",
  summary:
    "Someone gives the globe a shove. It turns twice, slows on its bearing and stops, then pins push in one by one and a thin line runs over the surface from each to the next. Cities, countries and regions it knows are pinned where they really are, and the globe comes to rest facing them; any other word gets a spot of its own. Point at the globe and it turns a little under your hand; point at a flag and its pin eases out; press anywhere on it to spin it again.",
  uses: [
    "A global reach section: the countries, regions or cities you serve",
    "An edge network or a list of data centre regions",
    "A remote team, with the places people work from",
    "International shipping, travel or a launch in new markets",
  ],
  files: ["@components/anatomy/desk-globe/desk-globe.tsx", ...KIT_FILES],
  accent: "#d23b2f",
  controls: [
    { kind: "list", prop: "places", label: "Flags", value: ["São Paulo", "New York", "London", "Nairobi"], max: 14, items: 4 },
    { kind: "text", prop: "title", label: "Plate", value: "Shipping worldwide", max: 26 },
    { kind: "text", prop: "line", label: "Small line", value: "64 countries, 3 day delivery", max: 34 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/desk-globe/desk-globe")).DeskGlobe),
} satisfies FigureEntry as FigureEntry;
