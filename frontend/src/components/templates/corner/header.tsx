"use client";

import * as React from "react";
import { ShoppingBasket03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CornerBasket } from "@/components/templates/corner/basket";
import { statusAt, useShopTime } from "@/components/templates/corner/clock";
import { Roll } from "@/components/templates/corner/stepper";
import { useBasket } from "@/components/templates/corner/use-basket";
import "@/components/templates/corner/corner.css";

const NAME = "Corner";
const LINKS = [
  { label: "Coffee", id: "coffees" },
  { label: "Build a box", id: "box" },
  { label: "Delivery", id: "delivery" },
  { label: "Visit", id: "visit" },
  { label: "Questions", id: "questions" },
];

/** The links, with a line under the section being read. */
function SectionLinks() {
  const [current, setCurrent] = React.useState("");
  const list = React.useRef<HTMLUListElement>(null);
  const mark = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    // a section is being read while it crosses a line just above the middle of the screen
    const watch = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => setCurrent((now) => (isIntersecting ? target.id : now === target.id ? "" : now))),
      { rootMargin: "-40% 0px -59% 0px" },
    );
    LINKS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) watch.observe(section);
    });
    return () => watch.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    const move = () => {
      const link = list.current?.querySelector<HTMLElement>("[aria-current]");
      if (!mark.current) return;
      mark.current.style.opacity = link ? "1" : "0";
      if (link) mark.current.style.transform = `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth / 100})`;
    };
    move();
    const fit = new ResizeObserver(move);
    if (list.current) fit.observe(list.current);
    return () => fit.disconnect();
  }, [current]);

  return (
    <nav aria-label="Main" className="corner-wrap overflow-x-auto [scrollbar-width:none]">
      <ul ref={list} className="relative flex w-max min-w-full justify-between gap-3 sm:min-w-0 sm:gap-8">
        {LINKS.map(({ label, id }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={current === id ? "location" : undefined} className="corner-small block py-2.5 whitespace-nowrap" data-strong="">
              {label}
            </a>
          </li>
        ))}
        <span ref={mark} aria-hidden="true" className="corner-header-mark" style={{ opacity: 0 }} />
      </ul>
    </nav>
  );
}

export function CornerHeader() {
  const { count, setOpen } = useBasket();
  const { open, until, day } = statusAt(useShopTime());
  const header = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      if (header.current) header.current.dataset.tucked = String(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header ref={header} className="corner corner-header">
        <div className="relative z-10 bg-(--corner-white)">
          <a href="#corner-main" className="corner-button sr-only focus:not-sr-only focus:absolute! focus:top-2 focus:left-4 focus:z-10">
            Skip to the shop
          </a>
          <div className="corner-wrap flex h-16 items-center gap-x-3 sm:gap-x-6">
            <a href="#top" className="corner-name py-2">
              {NAME}
            </a>
            <a href="#visit" className="corner-small py-2 whitespace-nowrap text-(--corner-muted)">
              {open ? `Open until ${until}` : `Opens ${until}`}
              {open || day === "today" ? null : <span className="max-[22rem]:hidden"> {day}</span>}
            </a>
            <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`Basket, ${count} in it`} className="corner-button corner-press ml-auto min-h-11! px-3! sm:px-4!">
              <HugeiconsIcon icon={ShoppingBasket03Icon} size={20} strokeWidth={1.9} aria-hidden="true" />
              <span className="max-sm:hidden">Basket</span>
              <span className="min-w-[1.2ch]">
                <Roll>{count}</Roll>
              </span>
            </button>
          </div>
        </div>
        <div className="corner-header-links">
          <SectionLinks />
        </div>
      </header>
      <CornerBasket />
    </>
  );
}
