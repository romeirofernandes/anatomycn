"use client";

import * as React from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Wordmark } from "@/components/templates/tenner/wordmark";
import "@/components/templates/tenner/tenner.css";

const LINKS = [
  { label: "Payouts", id: "payouts" },
  { label: "Invoices", id: "invoices" },
  { label: "Price", id: "price" },
  { label: "Compare", id: "compare" },
  { label: "Questions", id: "questions" },
];
const ORDER = { label: "Order a reader", href: "#order" };

/** Whether the hero has gone, and which section is under the middle of the screen. */
function useWhere(top: React.RefObject<HTMLElement | null>) {
  const [past, setPast] = React.useState(false);
  const [current, setCurrent] = React.useState<string | null>(null);

  React.useEffect(() => {
    const hero = document.getElementById("top") ?? top.current!;
    const leaving = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting), { rootMargin: "-96px 0px 0px" });
    leaving.observe(hero);

    const middle = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          setCurrent((now) => (entry.isIntersecting ? id : now === id ? null : now));
        }
      },
      { rootMargin: "-45% 0px -55%" },
    );
    for (const { id } of LINKS) {
      const section = document.getElementById(id);
      if (section) middle.observe(section);
    }
    return () => {
      leaving.disconnect();
      middle.disconnect();
    };
  }, [top]);

  return { past, current };
}

export function Header() {
  const top = React.useRef<HTMLElement>(null);
  const menu = React.useRef<HTMLDialogElement>(null);
  const marker = React.useRef<HTMLSpanElement>(null);
  const links = React.useRef<Record<string, HTMLAnchorElement | null>>({});
  const { past, current } = useWhere(top);

  React.useLayoutEffect(() => {
    const link = current ? links.current[current] : null;
    if (!marker.current) return;
    marker.current.style.opacity = link ? "1" : "0";
    if (link) marker.current.style.transform = `translateX(${link.offsetLeft + link.offsetWidth / 2}px)`;
  }, [current]);

  const close = () => menu.current?.close();
  const menuButton = (tone: string) => (
    <button type="button" aria-haspopup="dialog" aria-label="Menu" onClick={() => menu.current?.showModal()} className="tenner-button w-11 shrink-0 px-0! lg:hidden" data-tone={tone}>
      <HugeiconsIcon icon={Menu01Icon} size={20} strokeWidth={2} />
    </button>
  );

  return (
    <header ref={top} className="tenner tenner-top">
      <a href="#main" className="tenner-button absolute top-3 left-4 z-30 -translate-y-24 focus:translate-y-0" data-tone="butter">
        Skip to content
      </a>

      <div className="tenner-wrap flex h-18 items-center gap-2 md:h-20">
        <a href="#top" aria-label="Tenner, top of the page" className="mr-auto flex min-h-11 items-center lg:mr-2 xl:mr-4">
          <Wordmark />
        </a>
        <nav aria-label="Main" className="mr-auto hidden items-center lg:flex xl:gap-1">
          {LINKS.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="tenner-small rounded-xl px-2.5 py-2.5 xl:px-3.5 font-medium transition-colors duration-150 hover:bg-white/10">
              {link.label}
            </a>
          ))}
        </nav>
        <a href={ORDER.href} className="tenner-button max-lg:hidden" data-tone="glass">
          {ORDER.label}
        </a>
        {menuButton("glass")}
      </div>

      <div className="tenner tenner-bar" inert={!past}>
        <div className="mx-auto flex h-16 w-[min(100%-2*var(--tenner-gutter),var(--tenner-column))] items-center gap-2">
          <a href="#top" aria-label="Tenner, back to the top" className="mr-auto flex min-h-11 items-center text-(--tenner-green) lg:mr-2 xl:mr-4">
            <Wordmark />
          </a>
          <nav aria-label="Sections" className="relative mr-auto hidden h-full items-center lg:flex xl:gap-1">
            {LINKS.map((link) => (
              <a
                key={link.id}
                ref={(el) => {
                  links.current[link.id] = el;
                }}
                href={`#${link.id}`}
                aria-current={current === link.id ? "location" : undefined}
                className="tenner-small rounded-xl px-2.5 py-2.5 xl:px-3.5 font-medium text-(--tenner-quiet) transition-colors duration-150 hover:text-(--tenner-ink) aria-[current]:text-(--tenner-green)"
              >
                {link.label}
              </a>
            ))}
            <span ref={marker} aria-hidden="true" className="tenner-marker" />
          </nav>
          <a href={ORDER.href} className="tenner-button">
            {ORDER.label}
          </a>
          {menuButton("soft")}
        </div>
      </div>

      <dialog ref={menu} aria-label="Menu" className="tenner tenner-menu" onClick={(event) => event.target === menu.current && close()}>
        <div className="flex items-center justify-between pl-2">
          <span className="text-(--tenner-green)">
            <Wordmark />
          </span>
          <button type="button" aria-label="Close the menu" onClick={close} className="tenner-button w-11 shrink-0 px-0!" data-tone="soft">
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
          </button>
        </div>
        <nav aria-label="Menu" className="mt-3">
          {LINKS.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={close} className="tenner-heading flex min-h-13 items-center rounded-xl px-2 active:bg-(--tenner-soft)">
              {link.label}
            </a>
          ))}
        </nav>
        <a href={ORDER.href} onClick={close} className="tenner-button mt-4 w-full">
          {ORDER.label}
        </a>
      </dialog>
    </header>
  );
}
