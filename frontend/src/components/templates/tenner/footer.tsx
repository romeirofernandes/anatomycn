"use client";

import * as React from "react";
import { Wordmark } from "@/components/templates/tenner/wordmark";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Stuck? Ring us.";
const PHONE = { shown: "0117 496 0147", href: "tel:+441174960147" };
const HOURS = "Somebody in our Bristol office picks up, 7am to 7pm, Monday to Saturday.";
const GROUPS = [
  {
    name: "Tenner",
    links: [
      { label: "Payouts", href: "#payouts" },
      { label: "Invoices", href: "#invoices" },
      { label: "Price", href: "#price" },
    ],
  },
  {
    name: "Before you order",
    links: [
      { label: "Compare", href: "#compare" },
      { label: "Questions", href: "#questions" },
      { label: "What’s in the box", href: "#order" },
    ],
  },
  {
    name: "Write to us",
    links: [
      { label: "hello@tenner.example", href: "mailto:hello@tenner.example" },
      { label: "press@tenner.example", href: "mailto:press@tenner.example" },
    ],
  },
];
const LEGAL = ["Tenner Payments Ltd, 31 Cooper’s Yard, Bristol", "Your money is held in a separate account until it reaches you."];

const LONDON = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "numeric", hourCycle: "h23" });

/** Whether the phones are staffed right now, wherever the reader is. */
function isOpen() {
  const parts = Object.fromEntries(LONDON.formatToParts().map((part) => [part.type, part.value]));
  return parts.weekday !== "Sun" && Number(parts.hour) >= 7 && Number(parts.hour) < 19;
}
const never = () => () => {};

export function Footer() {
  const open = React.useSyncExternalStore(never, isOpen, () => null);

  return (
    <footer className="tenner tenner-dark pb-8">
      <div className="tenner-wrap">
        <div className="grid gap-x-16 gap-y-12 border-t border-(--tenner-line) pt-12 md:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 className="tenner-heading">{TITLE}</h2>
            <a href={PHONE.href} className="tenner-title mt-2 block w-fit whitespace-nowrap text-(--tenner-butter)">
              {PHONE.shown}
            </a>
            <p className="mt-3 max-w-[24rem] text-pretty text-(--tenner-on-green)">{HOURS}</p>
            <p className="tenner-small mt-3 flex min-h-6 items-center gap-2 font-medium">
              {open === null ? null : (
                <>
                  <span aria-hidden="true" className={`size-2 rounded-full ${open ? "bg-(--tenner-butter)" : "bg-(--tenner-on-green)"}`} />
                  {open ? "Open now" : "Closed now, back at 7am"}
                </>
              )}
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
            {GROUPS.map((group) => (
              <div key={group.name} className="last:max-md:col-span-2">
                <h3 className="tenner-small font-medium">{group.name}</h3>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="tenner-small inline-block py-1.5 text-(--tenner-on-green) decoration-1 underline-offset-4 hover:text-white hover:underline">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-t border-(--tenner-line) pt-6">
          <a href="#top" aria-label="Tenner, back to the top" className="flex min-h-11 items-center text-white">
            <Wordmark />
          </a>
          <p className="tenner-small text-(--tenner-on-green)">
            {LEGAL.map((line) => (
              <span key={line} className="block lg:text-right">
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
