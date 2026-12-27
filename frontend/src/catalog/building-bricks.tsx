import { BuildingBricks } from "@/components/anatomy/building-bricks/building-bricks";
import { KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "building-bricks",
  name: "Building Bricks",
  category: "Product",
  keywords:
    "brick bricks blocks toy studs build builder building components component library ui kit design system modules modular api apis sdk stack tech stack no-code low-code drag and drop compose composable assemble customize custom plugins integrations features platform infrastructure auth payments email search foundation create your own mix and match",
  tagline: "Clicks your words together, one brick at a time.",
  summary:
    "Glossy studded bricks come down one by one, touch the studs and press home, and the whole stack gives a little under each. The last one is yours, in your colour. It holds until every word has been read, then comes apart from the top. Point at a brick and it pops off its studs with everything above it riding along; press it and it comes right up and clicks back; press the baseplate and it builds again.",
  uses: [
    "A features section where each part of the product is a brick",
    "The hero of an API, a component library or a design system",
    "A no-code builder, or anything sold as build it your way",
    "A page that shows what a stack or a plan is made of",
  ],
  files: ["@components/anatomy/building-bricks/building-bricks.tsx", ...KIT_FILES],
  accent: "#d63a2c",
  controls: [
    { kind: "list", prop: "bricks", label: "Bricks", value: ["Auth", "Payments", "Email", "Search"], max: 12, items: 6 },
    { kind: "text", prop: "base", label: "Line on the baseplate", value: "Build it your way", max: 32 },
  ],
  Figure: BuildingBricks,
} satisfies FigureEntry as FigureEntry;
