"use client";

import * as React from "react";
import { CopyCommand } from "@/components/templates/berth/copy-command";
import { Logo } from "@/components/templates/berth/logo";
import { Rolling } from "@/components/templates/berth/rolling";
import "@/components/templates/berth/berth.css";

const INSTALL = "curl -sL berth.example/install | sh";
/** the usual answer time of each region, in milliseconds */
const REGIONS = [
  ["Frankfurt", 11],
  ["London", 12],
  ["New York", 14],
  ["São Paulo", 19],
  ["Mumbai", 17],
  ["Singapore", 15],
  ["Tokyo", 12],
  ["Sydney", 16],
] as const;
const EVERY = 15;

const DAYS = 90;
const INCIDENTS = [
  { ago: 71, date: "21 October", length: "52 minutes", what: "Builds queued everywhere. Running services were not touched." },
  { ago: 22, date: "9 December", length: "14 minutes", what: "Singapore dropped one request in twelve after a router failed. Traffic went to Mumbai." },
];

const GROUPS = [
  {
    title: "Product",
    links: [
      { href: "#deploy", label: "Deploy" },
      { href: "#postgres", label: "Postgres" },
      { href: "#regions", label: "Regions" },
      { href: "#pricing", label: "Pricing" },
    ],
  },
  {
    title: "Before you start",
    links: [
      { href: "#install", label: "Install the CLI" },
      { href: "#questions", label: "Limits and questions" },
      { href: "#status", label: "Status" },
    ],
  },
  {
    title: "Write to an engineer",
    links: [
      { href: "mailto:help@berth.example", label: "help@berth.example" },
      { href: "mailto:billing@berth.example", label: "billing@berth.example" },
      { href: "mailto:security@berth.example", label: "security@berth.example" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="berth berth-section">
      <section id="status" aria-labelledby="berth-status-title" className="berth-wrap py-16 lg:py-24">
        <Checks />
        <History />
      </section>

      <div className="border-t border-(--berth-line)">
        <div className="berth-wrap grid gap-x-6 gap-y-12 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-5">
            <a href="#top" aria-label="Berth, top of page" className="inline-flex">
              <Logo />
            </a>
            <div className="mt-6 max-w-[25rem]">
              <CopyCommand command={INSTALL} />
            </div>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-7">
            {GROUPS.map(({ title, links }) => (
              <div key={title} className="last:col-span-2 sm:last:col-span-1">
                <h3 className="berth-small berth-strong">{title}</h3>
                <ul className="mt-2">
                  {links.map(({ href, label }) => (
                    <li key={label}>
                      <a href={href} className="berth-small inline-flex min-h-9 items-center text-(--berth-muted) decoration-(--berth-edge) underline-offset-4 transition-colors duration-150 hover:text-(--berth-ink) hover:underline">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      <div className="border-t border-(--berth-line)">
        <p className="berth-wrap berth-small flex flex-wrap justify-between gap-x-6 gap-y-1 py-6 text-(--berth-muted)">
          <span>Berth Hosting GmbH, Frankfurt am Main</span>
          <span>Prices in US dollars, before tax</span>
        </p>
      </div>
    </footer>
  );
}

/** every region and how fast it answered, asked again every fifteen seconds */
function Checks() {
  const [seconds, setSeconds] = React.useState(3);
  React.useEffect(() => {
    const timer = setInterval(() => setSeconds((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const round = Math.floor(seconds / EVERY);
  const since = seconds % EVERY;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="berth-status-title" className="berth-h2">
          All eight regions are up
        </h2>
        <p className="berth-small text-(--berth-muted) tabular-nums">{since ? `Checked ${since} ${since === 1 ? "second" : "seconds"} ago` : "Checked just now"}</p>
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-x-6 border-b border-(--berth-line) sm:grid-cols-4 lg:border-t lg:grid-cols-8">
        {REGIONS.map(([city, usual], i) => (
          <div key={city} className="py-3 max-lg:flex max-lg:justify-between max-lg:border-t max-lg:border-(--berth-line)">
            <dt className="berth-small text-(--berth-muted)">{city}</dt>
            <dd className="berth-small flex gap-1">
              <Rolling value={String(usual + ((round * 5 + i * 3) % 4))} /> ms
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function History() {
  return (
    <div className="mt-12 grid gap-x-6 gap-y-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div aria-hidden="true" className="flex h-10 gap-0.5 sm:gap-1">
          {Array.from({ length: DAYS }, (_, day) => {
            const bad = INCIDENTS.some(({ ago }) => ago === DAYS - 1 - day);
            return <span key={day} className={`flex-1 rounded-[1px] ${bad ? "bg-(--berth-orange)" : "bg-(--berth-line)"}`} />;
          })}
        </div>
        <p className="berth-small mt-2 flex justify-between text-(--berth-muted)">
          <span>90 days ago</span>
          <span>Today</span>
        </p>
      </div>
      <ul className="grid gap-5 lg:col-span-5">
        {INCIDENTS.map(({ date, length, what }) => (
          <li key={date} className="berth-small">
            <p className="berth-strong">
              {date}, {length}
            </p>
            <p className="mt-0.5 max-w-[52ch] text-pretty text-(--berth-muted)">{what}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
