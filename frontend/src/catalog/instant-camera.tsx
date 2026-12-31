import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "instant-camera",
  name: "Instant Camera",
  category: "Proof",
  keywords:
    "testimonial testimonials review reviews quote customer client feedback social proof love wall of love rating case study recommendation photo picture polaroid snapshot film print memory team member people community event wedding party meetup conference photography studio portrait about",
  tagline: "Prints what a customer said, with their name on the border.",
  summary:
    "The shutter dips, the flash goes once, and the motor pushes a print out through the rubber lip. It drops in front of the camera and develops from grey into a customer's own words, with their name on the white border underneath. Turn the lens ring, pick the print up a little, or press the shutter for another.",
  uses: [
    "A testimonial, one short quote at a time",
    "A review or a line of feedback beside a sign-up form",
    "A team page, with a line from each person",
    "A community or event page: what people said on the day",
  ],
  files: ["@components/anatomy/instant-camera/instant-camera.tsx", ...KIT_FILES],
  accent: "#d93a2b",
  controls: [
    { kind: "text", prop: "quote", label: "Quote", value: "Set up in a day. Loved ever since.", max: 64 },
    { kind: "text", prop: "name", label: "Name", value: "Robin Hale", max: 24 },
    { kind: "text", prop: "role", label: "Role", value: "Studio owner", max: 32 },
    { kind: "text", prop: "brand", label: "Camera brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/instant-camera/instant-camera")).InstantCamera),
} satisfies FigureEntry as FigureEntry;
