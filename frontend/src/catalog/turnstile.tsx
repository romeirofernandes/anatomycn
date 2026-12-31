import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "turnstile",
  name: "Turnstile",
  category: "Product",
  keywords:
    "turnstile tripod gate barrier entry entrance access control security bot protection captcha fraud abuse spam rate limit limits throttle firewall authentication authorization auth login sign in permission permissions role roles member members membership subscribers paywall gym club lobby office visitor guest pass badge card reader verify verified identity allow deny refuse block private invite only people crowd",
  tagline: "Lets the right card through and stops the wrong one.",
  summary:
    "The wrong card taps the reader: a red cross, your refusal, and the arms only knock against their lock. The right one taps, the display turns green with your welcome, and the arms swing a third of a turn and drop into place. Lean on an arm and it gives a few degrees; press it, or the card, and somebody goes through again.",
  uses: [
    "Bot protection, fraud checks or rate limits, shown as something everybody knows",
    "A membership, club or subscribers-only page",
    "Sign in, roles and permissions in a product tour",
    "Visitor passes and access control for a building or an event",
  ],
  files: ["@components/anatomy/turnstile/turnstile.tsx", ...KIT_FILES],
  accent: "#2f6fde",
  controls: [
    { kind: "text", prop: "allow", label: "Let in", value: "Welcome", max: 18 },
    { kind: "text", prop: "refuse", label: "Turned away", value: "Members only", max: 18 },
    { kind: "text", prop: "waiting", label: "Waiting", value: "Tap your card", max: 18 },
    { kind: "text", prop: "card", label: "Card that gets in", value: "Member", max: 12 },
    { kind: "text", prop: "otherCard", label: "Card that does not", value: "Guest", max: 12 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/turnstile/turnstile")).Turnstile),
} satisfies FigureEntry as FigureEntry;
