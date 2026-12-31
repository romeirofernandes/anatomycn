import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "bookshelf",
  name: "Bookshelf",
  category: "Product",
  keywords:
    "book books shelf library reading read docs documentation guide guides handbook manual course courses lesson learn learning education academy school blog articles resources knowledge base help center wiki ebook publisher author tutorial playbook onboarding getting started spine cover",
  tagline: "Pulls one book off the shelf and shows its cover.",
  summary:
    "One book tips out by the top of its spine, slides clear of the row and stands in front with its cover to you, while its neighbours lean into the gap it left. Then it goes back and they straighten up. Point at any spine and the book tips toward you; press it and that is the one that comes out. Point at the cover and it starts to open.",
  uses: [
    "Documentation, a handbook or a help center",
    "A course, an academy or a set of lessons",
    "A free guide or ebook people can download",
    "A blog, a library or a resources page",
    "An author's or a publisher's list",
  ],
  files: ["@components/anatomy/bookshelf/bookshelf.tsx", ...KIT_FILES],
  accent: "#c4552f",
  controls: [
    { kind: "text", prop: "title", label: "Book that comes out", value: "Getting started", max: 24 },
    { kind: "text", prop: "line", label: "Line on its cover", value: "A short guide to your first week", max: 40 },
    { kind: "text", prop: "brand", label: "Author or brand", value: "Acme", max: 18 },
    {
      kind: "list",
      prop: "books",
      label: "Other spines",
      value: ["Basics", "How it works", "Guides", "Templates", "Stories", "Answers"],
      max: 18,
      items: 6,
    },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/bookshelf/bookshelf")).Bookshelf),
} satisfies FigureEntry as FigureEntry;
