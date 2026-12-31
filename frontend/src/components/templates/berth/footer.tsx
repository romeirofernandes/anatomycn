import type * as React from "react";
import { TheLighthouse } from "@/components/anatomy/the-lighthouse/the-lighthouse";
import { Logo } from "@/components/templates/berth/logo";
import "@/components/templates/berth/berth.css";

const INCIDENTS = [
  { date: "9 December", length: "14 minutes", what: "Singapore dropped one request in twelve after a router failed. Traffic went to Mumbai." },
  { date: "21 October", length: "52 minutes", what: "Builds queued everywhere. Running services were not touched." },
  { date: "3 August", length: "6 minutes", what: "New deploys in New York were refused while we replaced a certificate." },
];

const LINKS = [
  { href: "#deploy", label: "Install the CLI" },
  { href: "#regions", label: "Regions" },
  { href: "#pricing", label: "Pricing" },
  { href: "#postgres", label: "Postgres" },
  { href: "#questions", label: "Questions and limits" },
];

export function Footer() {
  return (
    <footer
      className="berth overflow-hidden"
      style={{ background: "var(--berth-ink)", color: "var(--berth-white)", "--berth-focus": "var(--berth-orange)" } as React.CSSProperties}
    >
      <section id="status" aria-labelledby="berth-status-title" className="berth-wrap grid grid-cols-1 items-center gap-x-10 pt-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:pt-24">
        <div className="relative z-1">
          <h2 id="berth-status-title" className="berth-title">
            All eight regions are up
          </h2>
          <h3 className="mt-10 text-xl font-bold">The last three times they weren’t</h3>
          <ul className="mt-5 grid gap-5">
            {INCIDENTS.map(({ date, length, what }) => (
              <li key={date} className="grid gap-x-6 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <p className="font-bold">
                  {date}
                  <span className="ms-3 font-normal text-(--berth-on-ink) sm:ms-0 sm:block">{length}</span>
                </p>
                <p className="max-w-[48ch] text-pretty text-(--berth-on-ink)">{what}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="-mx-[14%] mt-8 sm:mx-0 lg:-mt-10 lg:-mr-[20%] lg:-ml-[18%]">
          <TheLighthouse title="All regions up" note="Watched all night" theme="dark" accent="#f4692a" />
        </div>
      </section>

      <div className="berth-wrap mt-12 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 pb-10">
        <div>
          <Logo />
          <p className="mt-4 text-(--berth-on-ink)">
            An engineer answers at{" "}
            <a href="mailto:help@berth.example" className="font-semibold text-(--berth-white) underline underline-offset-4">
              help@berth.example
            </a>
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <a href={href} className="flex min-h-11 items-center font-semibold decoration-2 underline-offset-4 hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
