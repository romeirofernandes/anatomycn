"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { ButtonLink } from "@/components/templates/frontdesk/button";
import "@/components/templates/frontdesk/frontdesk.css";

const LINKS = [
  { label: "Phone", href: "#phone" },
  { label: "Chat and email", href: "#chat" },
  { label: "Handovers", href: "#handover" },
  { label: "Pricing", href: "#pricing" },
  { label: "Questions", href: "#faq" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);
  const menu = React.useId();

  return (
    <header className="frontdesk relative z-20 bg-(--frontdesk-pink) text-(--frontdesk-oxblood)">
      <a href="#top" className="sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-5 focus:z-10 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <div className="frontdesk-wrap flex min-h-20 items-center justify-between gap-6">
        <a href="#top" className="flex min-h-11 items-center gap-2.5 text-2xl font-extrabold tracking-[-0.03em]">
          <BellMark />
          Frontdesk
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-8 text-base font-semibold">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="flex min-h-11 items-center underline-offset-[0.4em] hover:underline hover:decoration-2">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href="#start" className="max-[22.5rem]:hidden max-sm:min-h-11 max-sm:px-4 max-sm:text-base">
            Set up a desk
          </ButtonLink>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={menu}
            onClick={() => setOpen(!open)}
            className="frontdesk-press -mr-2 grid size-11 place-items-center rounded-xl lg:hidden"
          >
            <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={26} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <nav id={menu} aria-label="Menu" hidden={!open} className="absolute inset-x-0 top-full bg-(--frontdesk-pink) pb-8 lg:hidden">
        <ul className="frontdesk-wrap text-3xl font-bold tracking-[-0.02em]">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function BellMark() {
  return (
    <svg viewBox="0 0 28 24" className="h-6 w-7" aria-hidden="true" fill="currentColor">
      <rect x="11.5" y="1" width="5" height="3.5" rx="1.5" />
      <path d="M3 17a11 11 0 0 1 22 0Z" />
      <rect x="0.5" y="19" width="27" height="4" rx="1.5" />
    </svg>
  );
}
