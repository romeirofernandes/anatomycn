import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "lanyard-badge",
  name: "Lanyard Badge",
  category: "Product",
  keywords:
    "badge lanyard id card pass sign in signin login log in signup register account user profile identity auth authentication sso role roles permission permissions access control admin member team seat invite staff employee api key keys token secret credentials event conference attendee ticket speaker onboarding welcome membership",
  tagline: "A badge drops onto its hook, swings, and turns to a new role.",
  summary:
    "The lanyard goes over the dowel and the badge swings under it like the weight it is, slower each time. Once it hangs still it turns on its swivel and comes round with a new role, and the key on the next hook rattles in answer. Push the badge and it swings away from you; press it and it turns over; brush the key and it jingles.",
  uses: [
    "A sign in, single sign-on or user accounts section",
    "Roles and permissions, showing somebody move from one to the next",
    "API keys and access tokens on a developer page",
    "An event, conference or team onboarding page",
  ],
  files: ["@components/anatomy/lanyard-badge/lanyard-badge.tsx", ...KIT_FILES],
  accent: "#2f5fd0",
  controls: [
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 18 },
    { kind: "text", prop: "name", label: "Name", value: "Robin Hale", max: 20 },
    { kind: "text", prop: "role", label: "First role", value: "Member", max: 18 },
    { kind: "text", prop: "nextRole", label: "New role", value: "Admin", max: 18 },
    { kind: "text", prop: "code", label: "Badge number", value: "AC 4096 18", max: 14 },
    { kind: "text", prop: "tag", label: "Key tag", value: "API key", max: 12 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/lanyard-badge/lanyard-badge")).LanyardBadge),
} satisfies FigureEntry as FigureEntry;
