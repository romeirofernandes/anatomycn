import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "ticket-machine",
  name: "Ticket Machine",
  category: "Launch",
  keywords:
    "ticket event queue waitlist waiting list booking reservation raffle lottery giveaway conference meetup webinar concert show festival seat admission entry pass rsvp register registration sign up invite line turn number kiosk dispenser print stub appointment support counter early access",
  tagline: "Press the button and it prints your ticket.",
  summary:
    "The button goes down, the number moves on by one, and a card ticket feeds out from under the hood. The blade comes down, the ticket drops and slides to rest in the tray, facing the reader. Lean on the ticket and it tips toward you; press the button and the next number comes out.",
  uses: [
    "An event, conference or webinar page, with the date and the place",
    "A waitlist or early access sign up that hands out a place in line",
    "A booking or appointment confirmation",
    "A raffle, giveaway or prize draw",
  ],
  files: ["@components/anatomy/ticket-machine/ticket-machine.tsx", ...KIT_FILES],
  accent: "#f2b01e",
  controls: [
    { kind: "text", prop: "event", label: "Event", value: "Opening night", max: 28 },
    { kind: "text", prop: "date", label: "Date", value: "Fri 14 Nov, 7 pm", max: 20 },
    { kind: "text", prop: "place", label: "Place", value: "Main hall", max: 20 },
    { kind: "text", prop: "number", label: "Number", value: "A042", max: 7 },
    { kind: "text", prop: "brand", label: "Brand", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/ticket-machine/ticket-machine")).TicketMachine),
} satisfies FigureEntry as FigureEntry;
