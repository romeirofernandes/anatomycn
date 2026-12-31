import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "satellite-dish",
  name: "Satellite Dish",
  category: "Product",
  keywords:
    "satellite dish antenna webhook webhooks realtime real-time live events notifications notification alerts broadcast api apis connectivity connected signal stream streaming push messages messaging integrations sync monitoring status network iot space receive listen inbox",
  tagline: "Finds its signal, then prints what arrived.",
  summary:
    "The dish swings round, tilts, overshoots by a hair and locks on. Rings close in on the feed, a light runs down the cable and the readout on the cabin prints each message as it lands, then the line that says they are all in. Move over the dish and it looks toward you, brush the cable and it sways, open the cabin door, press the dish to scan again.",
  uses: [
    "A webhooks or events page that shows what your product sends",
    "The hero of a realtime, notifications or messaging product",
    "An API or integrations section with your own event names",
    "A status or uptime page that says everything got through",
  ],
  files: ["@components/anatomy/satellite-dish/satellite-dish.tsx", ...KIT_FILES],
  accent: "#e8582c",
  controls: [
    { kind: "list", prop: "messages", label: "Messages", value: ["payment.received", "order.shipped", "invoice.paid"], max: 24, items: 4 },
    { kind: "text", prop: "status", label: "When they are in", value: "All delivered", max: 20 },
    { kind: "text", prop: "name", label: "Name on the cabin", value: "Acme", max: 18 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/satellite-dish/satellite-dish")).SatelliteDish),
} satisfies FigureEntry as FigureEntry;
