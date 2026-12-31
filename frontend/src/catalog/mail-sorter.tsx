import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "mail-sorter",
  name: "Mail Sorter",
  category: "Process",
  keywords:
    "mail email inbox shared inbox letter envelope post sort sorting sorter pigeonhole pigeon hole route routing rules filter filters triage segment segments automation automations workflow assign queue label labels tag tags folder delivery deliverability delivered send support ticket tickets message notification team organise organize category",
  tagline: "Letters glide in one by one, each to the hole it belongs in.",
  summary:
    "Letters come up to a birch post room sorter, lie back and slide home, each into its own hole. The coloured one goes last: its little flag swings up and a card rises out of the lid with your result on it. Hover a hole and the top letter eases out, hover a brass label and it tips; press either and the next letter goes there.",
  uses: [
    "A shared inbox or support product",
    "Routing rules, filters and automations",
    "Email delivery, segments and lists",
    "A how it works section where things end up in the right place",
  ],
  files: ["@components/anatomy/mail-sorter/mail-sorter.tsx", ...KIT_FILES],
  accent: "#2b63c6",
  controls: [
    { kind: "list", prop: "labels", label: "Labels", value: ["Inbox", "Support", "News", "Billing", "Orders", "Later"], max: 12, items: 6 },
    { kind: "text", prop: "title", label: "Card", value: "Delivered", max: 18 },
    { kind: "text", prop: "line", label: "Small line", value: "Straight to the right place", max: 32 },
    { kind: "text", prop: "name", label: "Name on the side", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/mail-sorter/mail-sorter")).MailSorter),
} satisfies FigureEntry as FigureEntry;
