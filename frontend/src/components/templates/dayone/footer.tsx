import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { Logo } from "@/components/templates/dayone/logo";
import "@/components/templates/dayone/dayone.css";

const DATES = [
  { date: "16 July 2027", what: "Last day for a full refund" },
  { date: "19 August 2027", what: "Workshop list goes out" },
  { date: "16 September 2027", what: "Doors at 08:30" },
  { date: "14 September 2028", what: "The next Day One" },
];

const VENUE = ["Gleishalle 7", "Leipzig, Germany", "Open 08:30 to 18:00"];
const MAIL = [
  { label: "hello@dayone.example", note: "Answered on weekdays" },
  { label: "press@dayone.example", note: "Press and recordings" },
];
const PAGE = [
  { label: "Timetable", href: "#timetable" },
  { label: "Speakers", href: "#speakers" },
  { label: "Tickets", href: "#tickets" },
  { label: "Refunds", href: "#questions" },
];
const LEGAL = "© 2027 Day One Konferenz GmbH, Leipzig. Run by four people and an accountant.";

/* from the page above down into the night */
const DUSK = ["#fcf3e7", "#fcf3e7", "#ffcfa6", "#ff8f4a", "#b9636b", "#3a4180", "#0c1630", "#0c1630"];

export function Footer() {
  return (
    <footer className="dayone">
      <TextureGradient colors={DUSK} shape="linear" surface="grain" angle={90} className="h-56 @4xl:h-80" />
      <div data-dayone-night className="dayone-dark bg-(--dayone-night)">
        <div className="dayone-wrap pt-10 pb-10">
          <div className="grid gap-x-8 gap-y-10 @2xl:grid-cols-2 @4xl:grid-cols-12">
            <div className="@4xl:col-span-4">
              <h2 className="dayone-title">Dates to keep</h2>
              <dl className="dayone-list dayone-small">
                {DATES.map(({ date, what }) => (
                  <div key={date} className="grid grid-cols-[10rem_minmax(0,1fr)]">
                    <dt className="text-(--dayone-muted) tabular-nums">{date}</dt>
                    <dd>{what}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="@4xl:col-span-3">
              <h2 className="dayone-title">The hall</h2>
              <address className="dayone-list dayone-small not-italic">
                {VENUE.map((line) => (
                  <span key={line}>{line}</span>
                ))}
                <a href="#getting-there" className="dayone-link justify-self-start">
                  How to get there
                </a>
              </address>
            </div>
            <div className="@4xl:col-span-3">
              <h2 className="dayone-title">Write to us</h2>
              <ul className="dayone-list dayone-small">
                {MAIL.map(({ label, note }) => (
                  <li key={label}>
                    <a href={`mailto:${label}`} className="dayone-link inline-block">
                      {label}
                    </a>
                    <span className="block text-(--dayone-muted)">{note}</span>
                  </li>
                ))}
              </ul>
            </div>
            <nav aria-label="Footer" className="@4xl:col-span-2">
              <h2 className="dayone-title">On this page</h2>
              <ul className="dayone-list dayone-small">
                {PAGE.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href} className="dayone-link inline-block">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-(--dayone-line) pt-6">
            <Logo />
            <p className="dayone-small text-(--dayone-muted)">{LEGAL}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
