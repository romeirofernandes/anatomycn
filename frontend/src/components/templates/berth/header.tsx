"use client";

import * as React from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logo } from "@/components/templates/berth/logo";
import "@/components/templates/berth/berth.css";

const LINKS = [
  { href: "#deploy", label: "Deploy" },
  { href: "#releases", label: "Releases" },
  { href: "#regions", label: "Regions" },
  { href: "#pricing", label: "Pricing" },
  { href: "#postgres", label: "Postgres" },
  { href: "#status", label: "Status" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);
  const toggle = React.useRef<HTMLButtonElement>(null);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <header className="berth" style={{ background: "var(--berth-orange)" }} onKeyDown={onKeyDown}>
      <a href="#content" className="sr-only bg-(--berth-ink) px-4 py-3 font-bold text-(--berth-white) focus:not-sr-only focus:absolute focus:z-10">
        Skip to content
      </a>
      <div className="berth-wrap flex flex-wrap items-center justify-between gap-x-8 py-4">
        <a href="#top" aria-label="Berth, top of page" className="flex min-h-11 items-center">
          <Logo />
        </a>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="berth-menu"
          onClick={() => setOpen(!open)}
          className="berth-press flex min-h-11 items-center gap-2 bg-(--berth-ink) px-4 font-bold text-(--berth-white) lg:hidden"
        >
          <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={20} strokeWidth={2.25} aria-hidden="true" />
          Menu
        </button>

        <nav id="berth-menu" aria-label="Main" className={`${open ? "block" : "hidden"} w-full pt-4 lg:block lg:w-auto lg:pt-0`}>
          <ul className="grid grid-cols-2 gap-x-7 font-semibold lg:flex lg:items-center">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center text-2xl font-extrabold tracking-tight decoration-2 underline-offset-4 hover:underline lg:text-[1.0625rem] lg:font-semibold lg:tracking-normal"
                >
                  {label}
                </a>
              </li>
            ))}
            <li className="col-span-2 mt-4 lg:mt-0">
              <a
                href="#deploy"
                onClick={() => setOpen(false)}
                className="berth-press flex min-h-11 items-center justify-center bg-(--berth-ink) px-5 font-bold text-(--berth-white) hover:bg-(--berth-ink-raised)"
              >
                Install the CLI
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
