"use client";

import * as React from "react";
import { motion, useScroll } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { readNotes, useDeck } from "@/components/templates/longplay/deck";
import { DeckButtons } from "@/components/templates/longplay/deck-buttons";
import { Marker } from "@/components/templates/longplay/marker";
import { labelOf } from "@/components/templates/longplay/records";
import "@/components/templates/longplay/longplay.css";

const LINKS = [
  { label: "Episodes", id: "episodes" },
  { label: "Hosts", id: "hosts" },
  { label: "Tapings", id: "tapings" },
  { label: "Membership", id: "membership" },
];

/** Comes up when the hero, with its own buttons, has gone and leaves before the footer arrives, so it is never over either. */
function useBetweenHeaderAndFooter() {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const root = document.documentElement;
    const seen = new Set<Element>();
    const watch = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && target !== root) seen.add(target);
        else seen.delete(target);
      }
      setShown(!seen.size);
    });
    // the root is there so a page with neither still gets an answer
    [root, ...document.querySelectorAll("header.longplay, .longplay-counter, footer.longplay")].forEach((end) => watch.observe(end));
    return () => watch.disconnect();
  }, []);
  return shown;
}

/** The section across the upper middle of the screen. */
function useSection() {
  const [current, setCurrent] = React.useState("");
  React.useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) setCurrent(target.id);
          else setCurrent((was) => (was === target.id ? "" : was));
        }
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    LINKS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) watch.observe(section);
    });
    return () => watch.disconnect();
  }, []);
  return current;
}

export function Dock() {
  const record = useDeck((deck) => deck.record);
  const shown = useBetweenHeaderAndFooter();
  const current = useSection();
  const { scrollYProgress: played } = useScroll();
  const menu = React.useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  return (
    <div className="longplay longplay-dock" data-shown={shown} inert={!shown}>
      {/* how much of the page has been played */}
      <motion.span aria-hidden="true" className="longplay-played" style={{ scaleX: played }} />
      <div className="longplay-wrap flex h-16 items-center gap-x-4 lg:grid lg:grid-cols-12 lg:gap-x-(--longplay-gap)">
        <a
          key={record.episode}
          href={`#episode-${record.episode}`}
          onClick={() => readNotes(record.episode)}
          className="longplay-new flex min-h-11 min-w-0 flex-1 items-center gap-3 lg:col-span-4"
        >
          <span aria-hidden="true" className="longplay-disc" style={labelOf(record)} />
          <span className="min-w-0">
            <span className="sr-only">On the deck: </span>
            <span className="longplay-label block truncate">{record.title}</span>
            <span className="longplay-small block truncate text-(--longplay-quiet)">{record.artist}</span>
          </span>
        </a>
        <DeckButtons className="lg:col-span-3 lg:-ms-3" />
        <nav aria-label="Sections" className="relative hidden justify-end gap-x-7 lg:col-span-5 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              aria-current={link.id === current}
              className="longplay-small flex min-h-11 items-center text-(--longplay-quiet) transition-colors duration-150 hover:text-(--longplay-ink) aria-[current=true]:text-(--longplay-ink)"
            >
              {link.label}
            </a>
          ))}
          <Marker on={current} />
        </nav>
        <button type="button" aria-label="Sections" aria-haspopup="dialog" onClick={() => menu.current?.showModal()} className="longplay-icon-button longplay-menu-button -me-3 -ms-4">
          <HugeiconsIcon icon={Menu01Icon} size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <dialog
        ref={menu}
        aria-label="Sections"
        className="longplay-menu text-(--longplay-ink)"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <nav className="flex-1">
            {LINKS.map((link) => (
              <a key={link.id} href={`#${link.id}`} aria-current={link.id === current} onClick={close} className="longplay-h3 flex min-h-12 items-center aria-[current=true]:text-(--longplay-red)">
                {link.label}
              </a>
            ))}
          </nav>
          <button type="button" aria-label="Close" onClick={close} className="longplay-icon-button -me-3">
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </div>
  );
}
