"use client";

import * as React from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Wordmark } from "@/components/templates/tenner/wordmark";
import "@/components/templates/tenner/tenner.css";

const LINKS = [
  { label: "Payouts", href: "#payouts" },
  { label: "Invoices", href: "#invoices" },
  { label: "Price", href: "#price" },
  { label: "Questions", href: "#questions" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);
  const menu = React.useId();
  const toggle = React.useRef<HTMLButtonElement>(null);

  return (
    <header
      className="tenner relative z-20 bg-(--tenner-page)"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        toggle.current?.focus();
      }}
    >
      <a
        href="#main"
        className="tenner-button absolute top-3 left-5 z-10 -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-20 w-full max-w-[84rem] items-center justify-between px-5 md:px-10">
        <a href="#top" aria-label="Tenner, top of the page" className="py-2 text-(--tenner-green)">
          <Wordmark />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-lg px-3.5 py-2.5 text-base font-medium decoration-2 underline-offset-8 hover:underline">
              {link.label}
            </a>
          ))}
          <a href="#order" className="tenner-button ml-3" data-quiet="">
            Order a reader
          </a>
        </nav>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={menu}
          onClick={() => setOpen(!open)}
          className="tenner-button gap-2 md:hidden"
          data-quiet=""
        >
          <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={20} strokeWidth={2} />
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav id={menu} hidden={!open} aria-label="Menu" className="absolute inset-x-0 top-full bg-(--tenner-page) min-h-[calc(100dvh-5rem)] px-5 pt-2 pb-8 md:hidden">
        {[...LINKS, { label: "Order a reader", href: "#order" }].map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="block py-3 text-3xl font-semibold tracking-[-0.03em]">
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
