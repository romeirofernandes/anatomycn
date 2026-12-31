"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Cover } from "@/components/templates/longplay/covers";
import { closeNotes, filterBy, readNotes, useDeck, type Filter } from "@/components/templates/longplay/deck";
import { Marker } from "@/components/templates/longplay/marker";
import { CRAFTS, labelOf, RECORDS, type Record } from "@/components/templates/longplay/records";
import "@/components/templates/longplay/longplay.css";

const FILTERS: { craft: Filter; name: string }[] = [{ craft: "all", name: "Everyone" }, ...CRAFTS];

const within = (filter: Filter) => RECORDS.filter((one) => filter === "all" || one.craft === filter);

const secondsOf = (length: string) => length.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

function totalOf(records: Record[]) {
  const minutes = Math.round(records.reduce((sum, one) => sum + secondsOf(one.length), 0) / 60);
  return `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}

export function Episodes() {
  const filter = useDeck((deck) => deck.filter);
  const shown = within(filter);

  // an address ending in #episode-59 opens that one, on arrival and on the back button
  React.useEffect(() => {
    const follow = () => {
      const { hash } = window.location;
      if (!hash.startsWith("#episode-")) return;
      readNotes(Number(hash.slice("#episode-".length)));
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    };
    follow();
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, []);

  return (
    <section id="episodes" aria-labelledby="longplay-episodes" className="longplay isolate pt-20 lg:pt-32">
      <div className="longplay-wrap">
        <div className="longplay-grid items-baseline gap-y-4">
          <h2 id="longplay-episodes" className="longplay-h2 lg:col-span-4">
            The last twelve
          </h2>
          <p className="longplay-lead max-w-[56ch] text-(--longplay-quiet) lg:col-span-8">
            There are 61, going back to August 2024, and the feed has them all. Open one for its notes and chapters.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 lg:mt-12">
          <div role="group" aria-label="Show episodes with" className="relative flex flex-wrap gap-x-6 gap-y-1">
            {FILTERS.map((one) => (
              <button
                key={one.craft}
                type="button"
                aria-pressed={one.craft === filter}
                onClick={() => filterBy(one.craft)}
                className="min-h-11 cursor-pointer text-(--longplay-quiet) transition-colors duration-150 hover:text-(--longplay-ink) aria-pressed:text-(--longplay-ink)"
              >
                {one.name} <span className="longplay-data">{within(one.craft).length}</span>
              </button>
            ))}
            <Marker on={filter} />
          </div>
          <p role="status" className="longplay-small longplay-data text-(--longplay-quiet)">
            {totalOf(shown)} of listening
          </p>
        </div>

        <ol reversed className="mt-3 border-b border-(--longplay-rule) lg:mt-4">
          <AnimatePresence initial={false}>
            {shown.map((one) => (
              <Track key={one.episode} record={one} />
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </section>
  );
}

function Track({ record }: { record: Record }) {
  const { episode } = record;
  const open = useDeck((deck) => deck.open.includes(episode));
  const playing = useDeck((deck) => deck.record === record);
  const still = useReducedMotion();

  return (
    // a row a filter drops closes up, one it brings back opens, and the rest glide
    <motion.li
      id={`episode-${episode}`}
      className="longplay-track border-t border-(--longplay-rule)"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={still ? { duration: 0 } : { duration: 0.34, ease: [0.23, 1, 0.32, 1], opacity: { duration: 0.2 } }}
    >
      <div className="longplay-row">
        <span className="longplay-swap longplay-data text-(--longplay-quiet) lg:col-span-1">
          <span data-off={playing}>{episode}</span>
          <span data-off={!playing} className="self-center">
            <span className="longplay-disc" style={labelOf(record)} />
            <span className="sr-only">Episode {episode}, on the deck</span>
          </span>
        </span>
        <div className="contents max-lg:block max-lg:relative max-lg:min-h-14 max-lg:ps-17">
          <h3 className="longplay-h3 longplay-named lg:col-span-4">
            <Cover record={record} className="longplay-thumb" />
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`longplay-notes-${episode}`}
              onClick={() => (open ? closeNotes(episode) : readNotes(episode))}
              className="cursor-pointer text-start"
            >
              {record.title}
            </button>
          </h3>
          <p className="lg:col-span-3">{record.artist}</p>
          <p className="longplay-small text-(--longplay-quiet) lg:col-span-3 lg:max-xl:pe-4">
            {record.guest}, {record.job}
          </p>
        </div>
        <p className="longplay-data max-lg:col-start-2 max-lg:ps-17 max-lg:text-(--longplay-quiet) lg:col-start-12 lg:justify-self-end lg:pe-7">{record.length}</p>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={18}
          strokeWidth={1.75}
          aria-hidden="true"
          data-open={open}
          className="longplay-chevron self-center justify-self-end text-(--longplay-quiet) max-lg:row-start-1 max-lg:col-start-3 max-lg:self-start max-lg:mt-1 lg:absolute lg:end-0 lg:top-1/2 lg:-mt-2.25"
        />
      </div>

      <div id={`longplay-notes-${episode}`} className="longplay-notes" data-open={open} inert={!open}>
        <div>
          <div className="longplay-grid gap-y-5 pt-1 pb-8 max-lg:ps-10 lg:pt-2 lg:pb-10">
            <p className="longplay-small text-(--longplay-quiet) max-lg:order-last lg:col-span-3 lg:col-start-2">
              Released in {record.year}
              <br />
              <a href={`https://longplay.example/${episode}.mp3`} download className="longplay-link inline-flex min-h-8 items-center">
                Download the MP3
              </a>
            </p>
            <p className="max-w-[60ch] lg:col-span-4">{record.notes}</p>
            <ol className="lg:col-span-4" aria-label="Chapters">
              {record.chapters.map((chapter) => (
                <li key={chapter.at} className="grid grid-cols-[4.5rem_minmax(0,1fr)] pb-2">
                  <span className="longplay-data text-(--longplay-quiet)">{chapter.at}</span>
                  {chapter.what}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
