import { FilingCabinet } from "@/components/anatomy/filing-cabinet/filing-cabinet";
import { KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "filing-cabinet",
  name: "Filing Cabinet",
  category: "Product",
  keywords:
    "documents document files file folder folders search find storage store records archive knowledge base wiki docs help center library drive organise organize paperwork contracts invoices legal hr office admin retrieval index database cabinet drawer",
  tagline: "A drawer rolls out and the right folder comes up.",
  summary:
    "The drawer runs out on its rollers, the folders in front are flicked forward one after another, and the one you were looking for rises with its first sheet clipped on. It holds there to be read, drops back, and the drawer shuts. Hover a drawer and it eases out on its rail; press it and that one opens. The folders, the key and the raised file answer the pointer too.",
  uses: [
    "A document storage or search product",
    "A knowledge base or help centre",
    "A records, contracts or paperwork section",
    "An archive or resources page",
  ],
  files: ["@components/anatomy/filing-cabinet/filing-cabinet.tsx", ...KIT_FILES],
  accent: "#2f74c0",
  controls: [
    { kind: "text", prop: "title", label: "Found document", value: "Annual report", max: 28 },
    { kind: "text", prop: "line", label: "Small line", value: "Found in seconds", max: 28 },
    { kind: "list", prop: "tabs", label: "Folder tabs, the last is found", value: ["Contracts", "Invoices", "Projects", "Reports"], max: 14, items: 4 },
    { kind: "list", prop: "drawers", label: "Drawers", value: ["Documents", "Archive"], max: 16, items: 3 },
  ],
  Figure: FilingCabinet,
} satisfies FigureEntry as FigureEntry;
