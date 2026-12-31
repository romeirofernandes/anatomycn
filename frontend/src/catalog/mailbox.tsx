import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "mailbox",
  name: "Mailbox",
  category: "Launch",
  keywords:
    "mail email newsletter subscribe signup sign up inbox letter envelope post postbox letterbox contact message invite invitation waitlist waiting list early access welcome onboarding notification delivery send announcement stamp flag",
  tagline: "The flag goes up, the door drops and your letter slides out.",
  summary:
    "The red flag swings up, the door falls open on its hinge and an envelope slides out until every word on it can be read. Then it goes back in, the door shuts and the flag drops. Hover the flag and it wobbles, hover the letter and it lifts, ease the door with the pointer; press any of them to send for another letter.",
  uses: [
    "A newsletter signup",
    "An invite or waiting list page",
    "A contact section",
    "An email or messaging product",
  ],
  files: ["@components/anatomy/mailbox/mailbox.tsx", ...KIT_FILES],
  accent: "#d1332a",
  controls: [
    { kind: "text", prop: "name", label: "Name on the box", value: "Acme", max: 18 },
    { kind: "text", prop: "message", label: "Envelope", value: "You have mail", max: 28 },
    { kind: "text", prop: "note", label: "Small line", value: "Open when ready", max: 22 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/mailbox/mailbox")).Mailbox),
} satisfies FigureEntry as FigureEntry;
