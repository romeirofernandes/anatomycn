import { Wordmark } from "@/components/templates/frontdesk/wordmark";
import "@/components/templates/frontdesk/frontdesk.css";

type Row = { label: string; href?: string; fact: string };

/** a lobby board: where it is on the left, what you'd go there for on the right */
const BOARD: { title: string; rows: Row[] }[] = [
  {
    title: "On this page",
    rows: [
      { label: "Phone, chat and email", href: "#channels", fact: "How it answers" },
      { label: "Handovers", href: "#handover", fact: "When it fetches you" },
      { label: "Limits", href: "#limits", fact: "Five things it won’t do" },
      { label: "Pricing", href: "#pricing", fact: "60p a sorted conversation" },
      { label: "Questions", href: "#faq", fact: "Numbers, docs, recordings" },
      { label: "Set up a desk", href: "#start", fact: "First 50 free" },
    ],
  },
  {
    title: "Reach us",
    rows: [
      { label: "0113 496 0142", href: "tel:01134960142", fact: "Automated, day and night" },
      { label: "hello@frontdesk.example", href: "mailto:hello@frontdesk.example", fact: "Same minute" },
      { label: "0113 496 0143", href: "tel:01134960143", fact: "Imogen, weekdays 9 to 5" },
      { label: "3 Cloak Lane, Leeds", fact: "Ring the bell" },
    ],
  },
];
const LEGAL = "© 2026 Frontdesk Ltd";

export function Footer() {
  return (
    <footer className="frontdesk frontdesk-dark bg-(--frontdesk-oxblood-deep) text-white">
      <div className="frontdesk-wrap py-16 lg:pt-24 lg:pb-12">
        <div className="grid gap-x-8 gap-y-12 lg:grid-cols-2">
          {BOARD.map(({ title, rows }) => (
            <div key={title}>
              <h2 className="frontdesk-h3">{title}</h2>
              <ul className="mt-4 border-t border-(--frontdesk-line-dark)">
                {rows.map(({ label, href, fact }) => (
                  <li key={label} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 border-b border-(--frontdesk-line-dark) max-[22rem]:py-2">
                    {href ? (
                      <a href={href} className="flex min-h-11 items-center underline-offset-[0.28em] hover:underline hover:decoration-1">
                        {label}
                      </a>
                    ) : (
                      <span>{label}</span>
                    )}
                    <span className="frontdesk-small text-(--frontdesk-pink-soft)">{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 lg:mt-20">
          <Wordmark />
          <p className="frontdesk-small text-(--frontdesk-pink-soft)">{LEGAL}</p>
        </div>
      </div>
    </footer>
  );
}
