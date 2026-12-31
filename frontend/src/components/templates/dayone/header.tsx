"use client";

import * as React from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/dayone/dayone.css";

const LINKS = [
  { label: "Timetable", href: "#timetable" },
  { label: "Speakers", href: "#speakers" },
  { label: "Tickets", href: "#tickets" },
  { label: "Getting there", href: "#getting-there" },
  { label: "Questions", href: "#questions" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);

  return (
    <header
      className="dayone bg-(--dayone-black) text-(--dayone-white)"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-(--dayone-white) focus:p-4 focus:text-(--dayone-black)"
      >
        Skip to content
      </a>
      <div className="flex items-stretch justify-between">
        <a href="#top" className="dayone-display flex items-stretch">
          <span className="flex w-16 items-center justify-center bg-(--dayone-white) text-4xl text-(--dayone-black) md:w-20">D1</span>
          <span className="flex items-center px-4 text-2xl whitespace-nowrap md:px-5">16–17 Sep 2027</span>
          <span className="sr-only">Day One, back to top</span>
        </a>

        <nav aria-label="Main" className="hidden items-stretch lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="dayone-display flex items-center px-4 text-2xl transition-colors duration-150 hover:text-(--dayone-yellow)"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="dayone-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="flex w-14 items-center justify-center lg:hidden"
          >
            <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={28} strokeWidth={2.5} />
          </button>
          <a
            href="#register"
            className="dayone-button min-h-16 bg-(--dayone-blue) hover:bg-(--dayone-white) hover:text-(--dayone-black) max-sm:hidden"
          >
            Register
          </a>
        </div>
      </div>

      <nav id="dayone-menu" aria-label="Menu" hidden={!open} className="px-4 pt-6 pb-8 lg:hidden">
        <ul>
          {[...LINKS, { label: "Register", href: "#register" }].map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setOpen(false)} className="dayone-display block py-2 text-5xl">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
