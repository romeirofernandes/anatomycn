import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "the-safe-dial",
  name: "The Safe Dial",
  category: "Product",
  keywords:
    "login log in sign signin auth authentication password passcode pin passkey code otp 2fa mfa verification security secure secrets vault encryption encrypted lock unlock combination access early access waitlist invite gated private protection privacy",
  tagline: "Turns right, left, right to your numbers, then the bolt draws back.",
  summary:
    "A combination lock on a block cut from a safe door. The dial swings right, left and right, settling on each of your three numbers, then the bolt slides home into the steel and the flag in the window changes to your word. The knob gives a little under your hand; press it and it locks and dials again.",
  uses: [
    "A sign-in, passcode or passkey section",
    "A security page, where the lock is the point",
    "An early access or invite-only launch",
    "An encryption, vault or secrets product",
  ],
  files: ["@components/anatomy/the-safe-dial/the-safe-dial.tsx", ...KIT_FILES],
  accent: "#1f8a5b",
  controls: [
    { kind: "text", prop: "combination", label: "Combination", value: "32-68-14", max: 8 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
    { kind: "text", prop: "locked", label: "While locked", value: "Locked", max: 12 },
    { kind: "text", prop: "unlocked", label: "Once open", value: "Unlocked", max: 12 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/the-safe-dial/the-safe-dial")).TheSafeDial),
} satisfies FigureEntry as FigureEntry;
