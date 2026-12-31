import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "switchboard",
  name: "Switchboard",
  category: "Product",
  keywords:
    "integrations integration connect connected connections apps app plugins plugin add-ons extensions marketplace api sync syncing webhook data sources tools stack hub central platform ecosystem partners automation zapier slack notion stripe github linear figma cable plug socket jack patch bay audio hardware network",
  tagline: "Plugs your customers' apps into your product, one by one.",
  summary:
    "A steel patch bay with your name on it and a channel for each app your customers already use. The plugs go home one at a time, each lamp lights as its plug seats, and the ring round the key comes on when the last one is in. Brush a cable and it sways, press a plug and it comes out and goes back, or press the key to patch the whole board again.",
  uses: [
    "An integrations section, with the apps you support by name",
    "The top of an app marketplace or a partners page",
    "Showing that one product brings a scattered set of tools together",
    "An API, automation or data sync product",
  ],
  files: ["@components/anatomy/switchboard/switchboard.tsx", ...KIT_FILES],
  accent: "#2fc777",
  controls: [
    { kind: "text", prop: "hub", label: "Your product", value: "Acme", max: 9 },
    { kind: "list", prop: "apps", label: "Apps", value: ["Slack", "Notion", "Stripe", "GitHub", "Linear", "Figma"], max: 10, items: 6 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/switchboard/switchboard")).Switchboard),
} satisfies FigureEntry as FigureEntry;
