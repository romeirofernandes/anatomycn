import { FeedButton } from "@/components/templates/longplay/feed-button";
import "@/components/templates/longplay/longplay.css";

const COLUMNS = [
  {
    title: "The show",
    links: [
      { label: "Episodes", href: "#episodes" },
      { label: "Hosts", href: "#hosts" },
      { label: "Tapings", href: "#tapings" },
      { label: "Membership", href: "#membership" },
    ],
  },
  {
    title: "Write to us",
    links: [
      { label: "I worked on a record", href: "mailto:guests@longplay.example" },
      { label: "You got something wrong", href: "mailto:corrections@longplay.example" },
      { label: "Anything else", href: "mailto:hello@longplay.example" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="longplay overflow-hidden">
      <div className="mx-auto max-w-[1680px] px-5 pt-16 pb-6 md:px-8 lg:pt-20">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-6">
            <FeedButton />
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="lg:col-span-3">
              <h2 className="font-bold">{column.title}</h2>
              <ul className="mt-1">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="inline-flex min-h-10 items-center text-(--longplay-quiet) decoration-2 underline-offset-[0.35em] hover:text-(--longplay-text) hover:underline">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p aria-hidden="true" className="longplay-wide mt-14 -ml-[0.04em] text-[16.2vw] md:text-[16.6vw] lg:text-[min(17.2vw,18.25rem)] whitespace-nowrap text-(--longplay-red) lg:mt-20">
          Longplay
        </p>
        <p className="mt-6 text-[0.9375rem] text-(--longplay-quiet)">
          Made at Pell Street, Leeds. Clips are cleared with whoever owns them. © 2026 Longplay.
        </p>
      </div>
    </footer>
  );
}
