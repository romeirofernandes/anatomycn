import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "database-drums",
  name: "Database Drums",
  category: "Product",
  keywords:
    "database db sql postgres storage store data warehouse lake backup restore snapshot sync replication memory cache records rows tables schema dataset query disk archive infrastructure backend cloud hosting import migration vector knowledge base retention",
  tagline: "Opens up, takes in a new disc and counts it as saved.",
  summary:
    "Three aluminium drums make the database symbol for real. The lid twists out of its lock and lifts, a new disc slides in and spins up, then the stack comes down with a knock and the lamps run round every drum while the count climbs to your number. Point at a drum and it turns in its seat with its label; point at the lid and it lifts a little; press to open it again.",
  uses: [
    "A database, storage or data warehouse product, with your own table names",
    "Backups and sync: show that everything is saved",
    "The memory or knowledge behind an app or an assistant",
    "An import, migration or integrations section",
  ],
  files: ["@components/anatomy/database-drums/database-drums.tsx", ...KIT_FILES],
  accent: "#22b573",
  controls: [
    { kind: "list", prop: "drums", label: "Drums", value: ["Customers", "Orders", "Products"], max: 18, items: 3 },
    { kind: "text", prop: "count", label: "Screen", value: "1.2M rows", max: 16 },
    { kind: "text", prop: "status", label: "Status", value: "Backed up", max: 16 },
    { kind: "text", prop: "brand", label: "Lid", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/database-drums/database-drums")).DatabaseDrums),
} satisfies FigureEntry as FigureEntry;
