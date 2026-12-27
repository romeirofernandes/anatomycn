import { ServerRack } from "@/components/anatomy/server-rack/server-rack";
import { KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "server-rack",
  name: "Server Rack",
  category: "Proof",
  keywords:
    "uptime status page infrastructure server hosting cloud region datacenter data center reliability availability sla monitoring incident outage downtime failover redundancy devops sre backend database deploy edge network operational health",
  tagline: "One service drops out, gets fixed and slides back in.",
  summary:
    "A 12U cabinet with a unit for each of your services and a small display that says how things are. One lamp stutters and goes amber, that unit runs out on its rails, a drive is swapped, and it goes home with its lamp green. Units ease out under the pointer, drives lift from their bays, and clicking a unit runs the repair on it.",
  uses: [
    "An uptime or reliability section with your real services on it",
    "The top of a status page",
    "A hosting, database or infrastructure product",
    "Showing that failures get repaired without anyone noticing",
  ],
  files: ["@components/anatomy/server-rack/server-rack.tsx", ...KIT_FILES],
  accent: "#2f7bff",
  controls: [
    { kind: "text", prop: "status", label: "Status", value: "All systems normal", max: 22 },
    { kind: "text", prop: "fixing", label: "During a repair", value: "Fixing", max: 10 },
    { kind: "list", prop: "services", label: "Services", value: ["Website", "Payments", "Database", "Storage"], max: 14, items: 4 },
  ],
  Figure: ServerRack,
} satisfies FigureEntry as FigureEntry;
