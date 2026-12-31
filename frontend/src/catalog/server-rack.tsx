import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

const serverRack = {
  slug: "server-rack",
  name: "Server Rack",
  category: "Proof",
  keywords:
    "uptime status page infrastructure server hosting cloud region datacenter data center reliability availability sla monitoring incident outage downtime failover redundancy devops sre backend database deploy edge network operational health 12U rackmount hardware ethernet switch drive maintenance repair service recovery",
  tagline: "A server slides out for a drive repair and comes back online.",
  summary:
    "Label up to four servers in a 12U cabinet. When a lamp turns amber, the LCD names the service under repair. The server slides out, a drive reseats and the lamp turns green. Hover over a server, drive or patch cable to move it. Click a server to replay its repair.",
  uses: [
    "An uptime or reliability section with your real services on it",
    "The top of a status page",
    "A hosting, database or infrastructure product",
    "A runbook that explains how a team handles an incident",
  ],
  files: ["@components/anatomy/server-rack/server-rack.tsx", ...KIT_FILES],
  accent: "#2f7bff",
  controls: [
    { kind: "text", prop: "status", label: "Status", value: "All systems normal", max: 22 },
    { kind: "text", prop: "fixing", label: "During a repair", value: "Fixing", max: 10 },
    { kind: "list", prop: "services", label: "Services", value: ["Website", "Payments", "Database", "Storage"], max: 12, items: 4 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/server-rack/server-rack")).ServerRack),
} satisfies FigureEntry as FigureEntry;

export default serverRack;
