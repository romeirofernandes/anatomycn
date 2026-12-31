import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/dayone/dayone.css";

const VENUE = "Gleishalle 7";
const COLUMNS = [
  { title: "The hall", lines: ["Gleishalle 7", "Leipzig, Germany", "Doors 08:30 on both days"], links: [{ label: "Directions", href: "#getting-there" }] },
  {
    title: "Write to us",
    lines: ["We answer on weekdays, usually the same day."],
    links: [
      { label: "hello@dayone.example", href: "mailto:hello@dayone.example" },
      { label: "press@dayone.example", href: "mailto:press@dayone.example" },
    ],
  },
  {
    title: "On this page",
    lines: [],
    links: [
      { label: "Timetable", href: "#timetable" },
      { label: "Speakers", href: "#speakers" },
      { label: "Tickets", href: "#tickets" },
      { label: "Refunds", href: "#questions" },
    ],
  },
];
const SMALL = "Day One is run by four people and an accountant. © 2027 Day One Konferenz GmbH";

export function Footer() {
  return (
    <footer className="dayone bg-(--dayone-black) text-(--dayone-white)">
      <div className="flex items-center justify-between gap-3 bg-(--dayone-blue) px-4 py-6 md:px-8 md:py-8">
        <p className="dayone-display text-[16cqi] whitespace-nowrap">{VENUE}</p>
        <HugeiconsIcon icon={ArrowLeft02Icon} strokeWidth={2.5} className="size-[11cqi] shrink-0" aria-hidden />
      </div>
      <div className="grid gap-10 px-4 py-14 md:grid-cols-3 md:px-8">
        {COLUMNS.map(({ title, lines, links }) => (
          <div key={title}>
            <h2 className="dayone-display text-3xl text-(--dayone-yellow)">{title}</h2>
            <div className="mt-4 text-(--dayone-ash)">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <ul className="mt-2">
              {links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="inline-block py-1.5 underline underline-offset-4 hover:text-(--dayone-yellow)">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="px-4 pb-10 text-(--dayone-ash) md:px-8">{SMALL}</p>
    </footer>
  );
}
