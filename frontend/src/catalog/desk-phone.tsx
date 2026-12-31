import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "desk-phone",
  name: "Desk Phone",
  category: "Product",
  keywords:
    "phone call calls calling telephone sms text message otp verification verify code two factor 2fa login sign in contact contact us support help desk sales talk to sales booking appointment reservation number hotline voice ring handset landline front desk reception",
  tagline: "Rings, lifts its handset, and types your code in key by key.",
  summary:
    "The handset trembles in its cradle and the lamp blinks. Then it lifts, the coiled cord stretching after it, and the keys go down one at a time while each digit lands on the display. Your result comes up and the handset drops back onto its hooks. Touch any key to see its digit, brush the cord to make it bounce, or press the handset to ring it again.",
  uses: [
    "Phone verification, one-time codes and sign-in by text",
    "A contact or talk-to-sales section with your real number on it",
    "Bookings and appointments taken by phone",
    "A calling, messaging or front desk product",
  ],
  files: ["@components/anatomy/desk-phone/desk-phone.tsx", ...KIT_FILES],
  accent: "#ffb020",
  controls: [
    { kind: "text", prop: "line", label: "Display line", value: "Your code", max: 18 },
    { kind: "text", prop: "code", label: "Code or number", value: "482 913", max: 14 },
    { kind: "text", prop: "result", label: "Result line", value: "Verified", max: 18 },
    { kind: "text", prop: "brand", label: "Name on the phone", value: "Acme", max: 14 },
    { kind: "text", prop: "label", label: "Paper label", value: "Front desk", max: 18 },
    { kind: "text", prop: "note", label: "Under the label", value: "Extension 204", max: 24 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/desk-phone/desk-phone")).DeskPhone),
} satisfies FigureEntry as FigureEntry;
