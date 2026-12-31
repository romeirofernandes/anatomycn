import { FeedButton } from "@/components/templates/longplay/feed-button";
import "@/components/templates/longplay/longplay.css";

const CREDITS = [
  { job: "Asked by", who: "Ines Okafor and Dov Marsh" },
  { job: "Recorded at", who: "Pell Street, Leeds, above a dry cleaner’s" },
  { job: "Mixed by", who: "Hanne Lisgaard" },
  { job: "Clearances by", who: "Owusu Reddick" },
  { job: "Theme", who: "Ines, four cellos, one take" },
];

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
    <footer className="longplay">
      <div className="longplay-wrap pb-8">
        <div className="longplay-grid gap-y-10 sm:grid-cols-2">
          <div className="longplay-ruled sm:col-span-2 lg:col-span-6">
            <h2 className="longplay-label">Longplay is</h2>
            <dl className="mt-3">
              {CREDITS.map((credit) => (
                <div key={credit.job} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 py-1">
                  <dt className="text-(--longplay-quiet)">{credit.job}</dt>
                  <dd>{credit.who}</dd>
                </div>
              ))}
            </dl>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="longplay-ruled lg:col-span-3">
              <h2 className="longplay-label">{column.title}</h2>
              <ul className="mt-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="inline-flex min-h-8.5 items-center text-(--longplay-quiet) transition-colors duration-150 hover:text-(--longplay-ink)">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="longplay-grid mt-12 items-end gap-y-8 lg:mt-16">
          <div className="lg:col-span-6">
            <FeedButton />
          </div>
          <div className="longplay-small text-(--longplay-quiet) lg:col-span-6">
            <p>Scratched in the run-out: “Now play the other side.”</p>
            <p>Clips are cleared with whoever owns them. © 2026 Longplay.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
