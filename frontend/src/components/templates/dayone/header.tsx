"use client";

import * as React from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logo } from "@/components/templates/dayone/logo";
import "@/components/templates/dayone/dayone.css";

const DATES = "16–17 Sep 2027";
const PLACE = "Gleishalle 7, Leipzig";
const BUY = { label: "Get a ticket", href: "#tickets" };

/** `covers` are the ids of the sections a link stands for, `light` the surface they have */
const LINKS = [
  { label: "Timetable", href: "#timetable", covers: ["timetable"], light: "var(--dayone-light-2)" },
  { label: "Speakers", href: "#speakers", covers: ["speakers"], light: "var(--dayone-light-3)" },
  { label: "Tickets", href: "#tickets", covers: ["tickets", "register"], light: "var(--dayone-light-4)" },
  { label: "Getting there", href: "#getting-there", covers: ["getting-there"], light: "var(--dayone-light-6)" },
  { label: "Questions", href: "#questions", covers: ["questions"], light: "var(--dayone-light-7)" },
];

const lightAt = (current: number) => ({ background: LINKS[current]?.light ?? "var(--dayone-light-1)" });

/** the link for the last section to have reached the middle of the screen, or -1 before the first */
function useCurrent() {
  const [current, setCurrent] = React.useState(-1);
  React.useEffect(() => {
    const sections = LINKS.flatMap((link, i) => link.covers.map((id) => ({ i, el: document.getElementById(id) })));
    const settle = () => {
      const reached = sections.filter(({ el }) => el && el.getBoundingClientRect().top < window.innerHeight * 0.45);
      setCurrent(reached.at(-1)?.i ?? -1);
    };
    // everything above the middle counts as in view, so a jump past a section is noticed too
    const watch = new IntersectionObserver(settle, { rootMargin: "99999px 0px -55% 0px" });
    for (const { el } of sections) if (el) watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return current;
}

export function Header() {
  const current = useCurrent();
  return (
    <header>
      <a
        href="#main"
        className="dayone sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-40 focus:w-44 focus:rounded-[10px] focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <Rail current={current} />
      <Bar current={current} />
    </header>
  );
}

function Rail({ current }: { current: number }) {
  return (
    <div
      className="dayone dayone-rail flex-col overflow-y-auto border-r border-(--dayone-line) px-6 pt-8 pb-6 transition-colors duration-500"
      style={lightAt(current)}
    >
      <a href="#top" className="-m-1 self-start rounded-md p-1">
        <Logo />
        <span className="sr-only">, back to top</span>
      </a>
      <p className="dayone-small mt-4 text-(--dayone-muted)">
        <span className="dayone-label block text-(--dayone-ink)">{DATES}</span>
        {PLACE}
      </p>

      <nav aria-label="Main" className="relative my-10 pl-5">
        <span className="absolute inset-y-5 left-[5px] w-px bg-(--dayone-line)" />
        <span
          className={`dayone-slide absolute top-[14px] left-0 size-[11px] rounded-full bg-(--dayone-sun) ${current < 0 ? "scale-0" : ""}`}
          style={{ transform: `translateY(${Math.max(current, 0) * 40}px)` }}
        />
        <ul>
          {LINKS.map((link, i) => (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={i === current ? "true" : undefined}
                className="dayone-label flex h-10 items-center rounded-md pl-1 text-(--dayone-muted) transition-colors duration-150 hover:text-(--dayone-ink) aria-[current]:text-(--dayone-ink)"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a href={BUY.href} className="dayone-button dayone-primary mt-auto">
        {BUY.label}
      </a>
    </div>
  );
}

function Bar({ current }: { current: number }) {
  const [open, setOpen] = React.useState(false);
  const bar = React.useRef<HTMLDivElement>(null);
  const toggle = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    bar.current?.querySelector<HTMLElement>("nav a")?.focus();
    return () => {
      root.style.overflow = "";
    };
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return;
    if (event.key === "Escape") {
      setOpen(false);
      toggle.current?.focus();
    }
    if (event.key !== "Tab") return;
    const stops = [...bar.current!.querySelectorAll<HTMLElement>("a, button")];
    const [first, last] = [stops[0], stops.at(-1)!];
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  return (
    <div ref={bar} data-open={open || undefined} onKeyDown={onKeyDown} className="dayone dayone-bar">
      <div className="dayone-shade fixed inset-x-0 bottom-0 h-dvh bg-(--dayone-night)/50" onClick={() => setOpen(false)} />
      <nav
        id="dayone-menu"
        aria-label="Menu"
        className="dayone-sheet absolute inset-x-0 bottom-full rounded-t-[20px] pt-4 pb-2"
        style={lightAt(current)}
      >
        <ul className="dayone-wrap">
          {LINKS.map((link, i) => (
            <li key={link.href} className="border-b border-(--dayone-line) last:border-0">
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={i === current ? "true" : undefined}
                className="dayone-h3 flex h-14 items-center justify-between"
              >
                {link.label}
                {i === current && <span className="size-[11px] rounded-full bg-(--dayone-sun)" />}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="relative border-t border-(--dayone-line) pb-[env(safe-area-inset-bottom)] transition-colors duration-500" style={lightAt(current)}>
        <div className="dayone-wrap flex h-[4.25rem] items-center gap-2">
          <a href="#top" onClick={() => setOpen(false)} className="dayone-label mr-auto whitespace-nowrap">
            <span className="block">16–17 Sep</span>
            <span className="block font-normal text-(--dayone-muted)">Leipzig</span>
            <span className="sr-only">, back to top</span>
          </a>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="dayone-menu"
            onClick={() => setOpen(!open)}
            className="dayone-button dayone-secondary px-3.5"
          >
            <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={18} strokeWidth={2} className="max-[359px]:hidden" aria-hidden />
            Menu
          </button>
          <a href={BUY.href} onClick={() => setOpen(false)} className="dayone-button dayone-primary">
            {BUY.label}
          </a>
        </div>
      </div>
    </div>
  );
}
