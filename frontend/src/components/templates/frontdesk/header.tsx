"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { ButtonLink } from "@/components/templates/frontdesk/button";
import { Wordmark } from "@/components/templates/frontdesk/wordmark";
import "@/components/templates/frontdesk/frontdesk.css";

const LINKS = [
  { label: "How it answers", id: "channels" },
  { label: "Handovers", id: "handover" },
  { label: "Limits", id: "limits" },
  { label: "Pricing", id: "pricing" },
  { label: "Questions", id: "faq" },
];
const START = { label: "Set up a desk", href: "#start" };

/** where the links stop fitting in the bar */
const WIDE = "(min-width: 56rem)";

export function Header() {
  const header = React.useRef<HTMLElement>(null);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const current = useCurrent();
  const menu = React.useId();

  useAway(header);
  useMenu(open, setOpen, header, toggle);

  return (
    <header ref={header} className="frontdesk pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center px-3 pt-3 min-[56rem]:pt-4">
      <div data-open={open || undefined} className="frontdesk-bar pointer-events-auto w-full min-[56rem]:w-auto">
        <div className="flex h-14 items-center justify-between gap-2 pr-1.5 pl-4 min-[56rem]:gap-6">
          <a href="#top" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-(--frontdesk-radius) text-(--frontdesk-oxblood)">
            <Wordmark />
            <span className="sr-only">, back to the top</span>
          </a>

          <nav aria-label="Main" className="hidden min-[56rem]:block">
            <Links current={current} />
          </nav>

          <div className="flex items-center gap-1">
            <ButtonLink href={START.href} onClick={() => setOpen(false)} className="max-sm:px-4 max-[22rem]:hidden">
              {START.label}
            </ButtonLink>
            <button
              ref={toggle}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls={menu}
              onClick={() => setOpen(!open)}
              className="frontdesk-press grid size-11 place-items-center rounded-(--frontdesk-radius) text-(--frontdesk-oxblood) min-[56rem]:hidden"
            >
              <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={22} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <nav id={menu} aria-label="Menu" className="frontdesk-menu min-[56rem]:hidden">
          <ul className="min-h-0 overflow-hidden px-1.5">
            {LINKS.map((link) => (
              <li key={link.id} className="last:pb-2">
                <a
                  href={`#${link.id}`}
                  aria-current={current === link.id ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  className="frontdesk-h3 flex min-h-12 items-center rounded-(--frontdesk-radius) px-2.5 -outline-offset-2! aria-[current]:text-(--frontdesk-oxblood) aria-[current]:underline aria-[current]:decoration-1 aria-[current]:underline-offset-[0.3em]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function Links({ current }: { current: string }) {
  const list = React.useRef<HTMLUListElement>(null);
  const marker = React.useRef<HTMLLIElement>(null);

  React.useLayoutEffect(() => {
    const link = list.current!.querySelector<HTMLElement>(`[href="#${current || LINKS[0]!.id}"]`)!;
    // past the last section it fades out where it is
    if (current || !marker.current!.style.transform) {
      marker.current!.style.transform = `translateX(${link.offsetLeft + link.offsetWidth / 2 - 8}px)`;
    }
  }, [current]);

  return (
    <ul ref={list} className="frontdesk-label relative flex">
      {LINKS.map((link) => (
        <li key={link.id}>
          <a
            href={`#${link.id}`}
            aria-current={current === link.id ? "location" : undefined}
            className="flex min-h-11 items-center rounded-(--frontdesk-radius) px-3 whitespace-nowrap text-(--frontdesk-ink-soft) transition-colors duration-150 hover:text-(--frontdesk-oxblood) aria-[current]:text-(--frontdesk-oxblood)"
          >
            {link.label}
          </a>
        </li>
      ))}
      <li
        ref={marker}
        aria-hidden="true"
        className={`frontdesk-marker absolute bottom-1 left-0 h-0.5 w-4 rounded-full bg-(--frontdesk-oxblood) ${current ? "" : "opacity-0"}`}
      />
    </ul>
  );
}

/** the section across the middle of the screen */
function useCurrent() {
  const [current, setCurrent] = React.useState("");
  React.useEffect(() => {
    const seen = new Set<string>();
    const watch = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => (isIntersecting ? seen.add(target.id) : seen.delete(target.id)));
        setCurrent([...seen][0] ?? "");
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    LINKS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) watch.observe(section);
    });
    return () => watch.disconnect();
  }, []);
  return current;
}

/** out of the way while reading down, back on the way up */
function useAway(header: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - last) < 8) return;
      header.current?.toggleAttribute("data-away", now > last && now > 160);
      last = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [header]);
}

/** an open menu holds the page still, keeps focus with it, and closes on Escape or a press outside */
function useMenu(open: boolean, setOpen: (open: boolean) => void, header: React.RefObject<HTMLElement | null>, toggle: React.RefObject<HTMLButtonElement | null>) {
  React.useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const rest = [...(header.current?.parentElement?.children ?? [])].filter((el) => el !== header.current);
    const wide = window.matchMedia(WIDE);
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      toggle.current?.focus();
    };
    const onPress = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    root.style.overflow = "hidden";
    rest.forEach((el) => el.setAttribute("inert", ""));
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    wide.addEventListener("change", close);
    return () => {
      root.style.overflow = "";
      rest.forEach((el) => el.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
      wide.removeEventListener("change", close);
    };
  }, [open, setOpen, header, toggle]);
}
