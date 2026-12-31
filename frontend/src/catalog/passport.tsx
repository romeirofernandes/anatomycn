import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "passport",
  name: "Passport",
  category: "Process",
  keywords:
    "passport stamp approved approval verify verified verification kyc identity id document sign up signup onboarding account register registration member membership club access permission visa travel compliance review accepted application profile badge certificate rubber stamp ink booklet",
  tagline: "Stamps your word across a member's page.",
  summary:
    "The stamp lifts off the desk, crosses to the open page and comes down hard: the handle drives in, the pages give, and it leaves your word and the date in ink. The page below says who it belongs to, down to a machine-readable strip made from their name. Touch the page and its corner lifts, touch the stamp and it rocks, press either and it stamps again.",
  uses: [
    "The moment an account, an application or a payment is approved",
    "An identity check or verification step",
    "Sign up and onboarding, with the new member's name on the page",
    "A membership, a club or an early access list",
    "Any product with reviews and approvals",
  ],
  files: ["@components/anatomy/passport/passport.tsx", ...KIT_FILES],
  accent: "#2f56c9",
  controls: [
    { kind: "text", prop: "name", label: "Name", value: "Robin Hale", max: 26 },
    { kind: "text", prop: "role", label: "Role", value: "Founding member", max: 28 },
    { kind: "text", prop: "stamp", label: "Stamp", value: "Approved", max: 14 },
    { kind: "text", prop: "date", label: "Date", value: "12 Oct 2026", max: 16 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 18 },
    { kind: "list", prop: "fields", label: "Captions", value: ["Name", "Role", "Issued"], max: 18, items: 3 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/passport/passport")).Passport),
} satisfies FigureEntry as FigureEntry;
