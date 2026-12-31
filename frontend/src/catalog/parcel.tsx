import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "parcel",
  name: "Parcel",
  category: "Product",
  keywords:
    "package box carton cardboard shipping shipment ship delivery deliver order orders ecommerce shop store checkout confirmation tracking track courier post mail label barcode tape unboxing unbox open thank you card fulfilment fulfillment logistics warehouse dispatch returns gift product launch release",
  tagline: "The tape peels, the flaps swing open and your card comes up.",
  summary:
    "A taped carton with a courier label on its end. The paper tape peels back into a curl, the two flaps swing over and a card rises out of the tissue with your message on it. Then the card sinks, the flaps shut and the tape goes back down. Hover the box and its flaps loosen, hover the label and its corner lifts, hover the card and it rises; press anything to open it again.",
  uses: [
    "An order confirmation or thank-you page",
    "A delivery or tracking section",
    "A shop that wants to show what arrives at the door",
    "A product launch or release that has just shipped",
  ],
  files: ["@components/anatomy/parcel/parcel.tsx", ...KIT_FILES],
  accent: "#1f6f54",
  controls: [
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
    { kind: "text", prop: "message", label: "Card", value: "Thanks for your order", max: 28 },
    { kind: "text", prop: "status", label: "Status", value: "Delivered", max: 18 },
    { kind: "text", prop: "to", label: "To", value: "Robin Hale", max: 16 },
    { kind: "text", prop: "tracking", label: "Tracking number", value: "AC 4096 1822 07", max: 20 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/parcel/parcel")).Parcel),
} satisfies FigureEntry as FigureEntry;
