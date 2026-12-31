"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { CRAFTS, RECORDS, type Craft, type Record } from "@/components/templates/longplay/records";
import "@/components/templates/longplay/longplay.css";

const FILTERS: { craft: Craft | "all"; name: string }[] = [{ craft: "all", name: "Everyone" }, ...CRAFTS];

const secondsOf = (length: string) => length.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);

function totalOf(records: Record[]) {
  const minutes = Math.round(records.reduce((sum, one) => sum + secondsOf(one.length), 0) / 60);
  return `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}

export function Episodes() {
  const [craft, setCraft] = React.useState<Craft | "all">("all");
  const [linked, setLinked] = React.useState<{ id: string } | null>(null);
  const shown = RECORDS.filter((one) => craft === "all" || one.craft === craft);

  // a link to an episode has to find it, whatever the list is filtered to
  React.useEffect(() => {
    const follow = () => {
      if (!window.location.hash.startsWith("#episode-")) return;
      setCraft("all");
      setLinked({ id: window.location.hash.slice(1) });
    };
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  React.useEffect(() => {
    if (!linked) return;
    const notes = document.getElementById(linked.id);
    notes?.closest("details")?.setAttribute("open", "");
    notes?.scrollIntoView();
  }, [linked]);

  return (
    <section id="episodes" aria-labelledby="longplay-episodes" className="longplay">
      <div className="mx-auto grid max-w-[1680px] gap-x-8 gap-y-10 px-5 py-20 md:px-8 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-3">
          <div className="lg:sticky lg:top-8">
            <h2 id="longplay-episodes" className="longplay-wide text-[2.5rem] lg:text-[clamp(2rem,3vw,3.25rem)]">
              The last twelve
            </h2>
            <p className="mt-4 max-w-[44ch] text-pretty text-(--longplay-quiet)">
              There are 61, going back to August 2024. The feed has them all. Open one for its notes.
            </p>
            <div role="group" aria-label="Show episodes with" className="mt-6 flex flex-wrap gap-x-5 lg:mt-8 lg:flex-col lg:items-start">
              {FILTERS.map((one) => (
                <button
                  key={one.craft}
                  type="button"
                  aria-pressed={one.craft === craft}
                  onClick={() => setCraft(one.craft)}
                  className={`min-h-11 cursor-pointer text-start text-lg decoration-2 underline-offset-[0.3em] ${
                    one.craft === craft ? "font-bold text-(--longplay-red) underline" : "hover:underline"
                  }`}
                >
                  {one.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-9">
          <ol reversed>
            {shown.map((one) => (
              <li key={one.episode}>
                <Track record={one} />
              </li>
            ))}
          </ol>
          <p role="status" className="mt-5 flex justify-between gap-4 text-(--longplay-quiet) md:ps-14">
            <span>{shown.length} episodes</span>
            <span className="tabular-nums">{totalOf(shown)}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

function Track({ record }: { record: Record }) {
  return (
    <details className="group">
      <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-2.5 group-open:text-(--longplay-red) hover:text-(--longplay-red) md:grid-cols-[2.5rem_minmax(0,1fr)_auto] [&::-webkit-details-marker]:hidden">
        <span className="hidden tabular-nums md:block">{record.episode}</span>
        <span className="flex min-w-0 flex-col xl:flex-row xl:items-baseline xl:gap-3">
          <h3 className="longplay-wide text-xl md:text-2xl xl:text-[1.75rem]">{record.title}</h3>
          <span className="mt-1 xl:mt-0">{record.artist}</span>
          <span aria-hidden="true" className="longplay-leader hidden xl:block" />
          <span className="text-(--longplay-quiet) xl:text-inherit">
            {record.guest}, {record.job}
          </span>
        </span>
        <span className="flex items-center justify-end gap-3 md:min-w-24">
          <span className="tabular-nums">{record.length}</span>
          <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2.25} aria-hidden="true" className="shrink-0 group-open:rotate-45" />
        </span>
      </summary>
      {/* the id sits inside, so a link to it opens the episode as well */}
      <div id={`episode-${record.episode}`} className="grid scroll-mt-24 gap-x-10 gap-y-5 pt-2 pb-10 md:ps-14 xl:grid-cols-2">
        <p className="max-w-[58ch] text-pretty">
          {record.notes} The record came out in {record.year}.
        </p>
        <ul>
          {record.chapters.map((chapter) => (
            <li key={chapter.at} className="grid grid-cols-[4.25rem_1fr] py-1">
              <span className="text-(--longplay-quiet) tabular-nums">{chapter.at}</span>
              {chapter.what}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
