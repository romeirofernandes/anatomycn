"use client";

import * as React from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logo } from "@/components/templates/berth/logo";
import "@/components/templates/berth/berth.css";

const LINKS = [
  { id: "deploy", label: "Deploy" },
  { id: "postgres", label: "Postgres" },
  { id: "regions", label: "Regions" },
  { id: "pricing", label: "Pricing" },
  { id: "questions", label: "Questions" },
  { id: "status", label: "Status" },
];
const INSTALL = { href: "#install", label: "Install the CLI" };

/** the section under the middle of the screen, or nothing while the hero is */
function useCurrent() {
  const [current, setCurrent] = React.useState("");
  React.useEffect(() => {
    const seen = new Set<string>();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) seen[isIntersecting ? "add" : "delete"](target.id);
        setCurrent(LINKS.filter(({ id }) => seen.has(id)).pop()?.id ?? "");
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const { id } of LINKS) {
      const section = document.getElementById(id);
      if (section) watch.observe(section);
    }
    return () => watch.disconnect();
  }, []);
  return current;
}

export function Header() {
  const [scrolled, setScrolled] = React.useState(false);
  const current = useCurrent();
  const top = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const marker = React.useRef<HTMLSpanElement>(null);
  const sheet = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setScrolled(!entry!.isIntersecting));
    watch.observe(top.current!);
    return () => watch.disconnect();
  }, []);

  React.useEffect(() => {
    const ul = list.current!;
    const slide = () => {
      const link = ul.querySelector<HTMLElement>("[aria-current]");
      const el = marker.current;
      if (!el) return;
      el.style.opacity = link ? "1" : "0";
      if (link) el.style.transform = `translateX(${link.offsetLeft + link.offsetWidth / 2 - el.offsetWidth / 2}px)`;
    };
    // the links change width once the font is in
    const resize = new ResizeObserver(slide);
    resize.observe(ul);
    return () => resize.disconnect();
  }, [current]);

  // a phone turned on its side can outgrow the sheet while it is open
  React.useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => sheet.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const close = () => sheet.current?.close();

  return (
    <>
      <div ref={top} aria-hidden="true" className="pointer-events-none absolute top-0 h-2 w-px" />
      <header className="berth berth-header" data-scrolled={scrolled}>
        <a href="#content" className="berth-button sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-2.5 focus:z-10 focus:px-4 focus:py-2.5">
          Skip to content
        </a>
        <div className="berth-wrap flex h-full items-center justify-between">
          <a href="#top" aria-label="Berth, top of page" className="flex min-h-11 items-center">
            <Logo />
          </a>

          <nav aria-label="Main" className="hidden h-full items-center gap-6 lg:flex">
            <ul ref={list} className="relative flex h-full">
              {LINKS.map(({ id, label }) => (
                <li key={id} className="h-full">
                  <a
                    href={`#${id}`}
                    aria-current={current === id ? "location" : undefined}
                    className="berth-small flex h-full items-center px-3.5 text-(--berth-muted) transition-colors duration-150 hover:text-(--berth-ink) aria-[current]:text-(--berth-ink)"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <span ref={marker} aria-hidden="true" className="berth-marker start-0 -bottom-0.5 opacity-0" />
            </ul>
            <a href={INSTALL.href} className="berth-button berth-small min-h-10 px-4">
              {INSTALL.label}
            </a>
          </nav>

          <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()} className="berth-button berth-button-icon berth-button-quiet lg:hidden">
            <HugeiconsIcon icon={Menu01Icon} size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <dialog ref={sheet} aria-label="Menu" className="berth berth-sheet">
          <div className="berth-wrap flex min-h-full flex-col pb-6">
            <div className="flex h-16 shrink-0 items-center justify-between">
              <Logo />
              <button type="button" aria-label="Close menu" onClick={close} className="berth-button berth-button-icon berth-button-quiet">
                <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Main, phone" className="mt-6">
              <ul className="border-t border-(--berth-line)">
                {LINKS.map(({ id, label }) => (
                  <li key={id} className="border-b border-(--berth-line)">
                    <a href={`#${id}`} onClick={close} aria-current={current === id ? "location" : undefined} className="berth-h3 flex min-h-14 items-center justify-between">
                      {label}
                      {current === id && <span aria-hidden="true" className="h-1.5 w-4 rounded-[1px] bg-(--berth-orange)" />}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <a href={INSTALL.href} onClick={close} className="berth-button mt-auto w-full">
              {INSTALL.label}
            </a>
          </div>
        </dialog>
      </header>
    </>
  );
}
