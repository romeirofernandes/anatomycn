import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "desk-calendar",
  name: "Desk Calendar",
  category: "Launch",
  keywords:
    "calendar date day event schedule scheduling booking book call meeting appointment demo webinar conference launch release deadline due countdown save the date planner agenda reminder waitlist coming soon availability time page flip paper rings",
  tagline: "Flips through its pages and stops on your date.",
  summary:
    "The pages come back over the rings in one sweep, then turn a day at a time: three quick ones and a slow last one that uncovers your date and what is happening on it. The paper bends the way paper does and the rings run through its holes. Touch the page and its corner lifts; press it and it turns to the date again.",
  uses: [
    "A launch or release date, on a coming soon page",
    "Booking a call, a demo or an appointment",
    "An event, webinar or conference announcement",
    "A deadline for an offer, an application or an early price",
    "Any product that schedules things",
  ],
  files: ["@components/anatomy/desk-calendar/desk-calendar.tsx", ...KIT_FILES],
  accent: "#d6362b",
  controls: [
    { kind: "text", prop: "month", label: "Month", value: "October", max: 12 },
    { kind: "text", prop: "day", label: "Day", value: "14", max: 3 },
    { kind: "text", prop: "weekday", label: "Weekday", value: "Thursday", max: 14 },
    { kind: "text", prop: "event", label: "Event", value: "Launch day", max: 22 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/desk-calendar/desk-calendar")).DeskCalendar),
} satisfies FigureEntry as FigureEntry;
