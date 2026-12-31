import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "phone",
  name: "Phone",
  category: "Product",
  keywords:
    "phone mobile app ios android smartphone iphone device screen lock screen notification notifications push alert alerts message reminder sale sales order orders payment ecommerce shop store revenue update inbox buzz ring stand desk",
  tagline: "Your app's notifications landing on a phone, one by one.",
  summary:
    "A phone asleep on a metal desk stand. The first notification wakes the screen, the next slides in from the side and the older ones step down to make room, and the phone gives a short buzz on its stand each time one lands. Reach for it and it tips toward you, a notification lifts off the glass under the pointer, and the side button puts the screen to sleep and starts again.",
  uses: [
    "The hero of a mobile app, with its own notifications on the lock screen",
    "A shop or payments product, one sale after another",
    "An alerts or monitoring feature: what you hear about, and when",
    "A reminders, booking or messaging section",
  ],
  files: ["@components/anatomy/phone/phone.tsx", ...KIT_FILES],
  accent: "#f0642f",
  controls: [
    { kind: "text", prop: "app", label: "App name", value: "Acme", max: 14 },
    {
      kind: "pairs",
      prop: "notifications",
      label: "Notifications, newest first",
      value: [
        { label: "New order", value: "$48.00 from Maya" },
        { label: "New review", value: "5 stars from Sam" },
        { label: "Paid out", value: "$1,240 on Friday" },
      ],
      max: 14,
      valueMax: 22,
      items: 3,
    },
    { kind: "text", prop: "time", label: "Clock", value: "9:41", max: 5 },
    { kind: "text", prop: "date", label: "Date", value: "Tuesday, June 9", max: 22 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/phone/phone")).Phone),
} satisfies FigureEntry as FigureEntry;
