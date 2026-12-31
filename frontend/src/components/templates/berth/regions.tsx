"use client";

import * as React from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DeskGlobe } from "@/components/anatomy/desk-globe/desk-globe";
import { useArrived } from "@/components/templates/berth/arrived";
import { CopyCommand } from "@/components/templates/berth/copy-command";
import { Rolling } from "@/components/templates/berth/rolling";
import "@/components/templates/berth/berth.css";

/** round trips in milliseconds, from each city to every region in this same order */
const REGIONS = [
  { code: "fra", city: "Frankfurt", trips: [2, 14, 84, 202, 118, 158, 228, 272] },
  { code: "lon", city: "London", trips: [14, 2, 72, 188, 112, 168, 218, 268] },
  { code: "nyc", city: "New York", trips: [84, 72, 2, 114, 186, 218, 160, 202] },
  { code: "gru", city: "São Paulo", trips: [202, 188, 114, 2, 304, 326, 262, 312] },
  { code: "bom", city: "Mumbai", trips: [118, 112, 186, 304, 2, 58, 122, 150] },
  { code: "sin", city: "Singapore", trips: [158, 168, 218, 326, 58, 2, 70, 94] },
  { code: "tyo", city: "Tokyo", trips: [228, 218, 160, 262, 122, 70, 2, 106] },
  { code: "syd", city: "Sydney", trips: [272, 268, 202, 312, 150, 94, 106, 2] },
];
const MOST = 4;
/** closer than this, two flags would stand on top of each other */
const CLOSE = 20;
const FLAGS = 3;
/** the longest trip there is, which fills the bar */
const FAR = 326;
/** the smallest container, for a month */
const SMALLEST = 7.665;

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** The regions that get a flag. Of two that stand too close together the later one goes without. */
function flagged(picked: number[]) {
  const flags = [...picked];
  while (flags.length > 2) {
    const nearest = flags.map((at, i) => Math.min(...flags.slice(0, i).map((other) => REGIONS[at]!.trips[other]!)));
    const crowded = nearest.indexOf(Math.min(...nearest));
    if (flags.length <= FLAGS && nearest[crowded]! >= CLOSE) break;
    flags.splice(crowded, 1);
  }
  return flags;
}

export function Regions() {
  const [picked, setPicked] = React.useState([0, 2]);
  const table = React.useRef<HTMLTableElement>(null);
  const arrived = useArrived(table);
  const cities = picked.map((at) => REGIONS[at]!.city);

  const toggle = (at: number) => setPicked((now) => (now.includes(at) ? now.filter((other) => other !== at) : [...now, at]));

  return (
    <section id="regions" aria-labelledby="berth-regions-title" className="berth berth-section overflow-hidden">
      <div className="berth-wrap">
        <div className="berth-split" style={{ "--berth-left": "7fr", "--berth-right": "5fr" } as React.CSSProperties}>
          <div className="pt-16 lg:py-28">
            <h2 id="berth-regions-title" className="berth-h2">
              Run it near the people using it
            </h2>
            <p className="berth-lead mt-4 max-w-[50ch]">
              Tick up to four regions and see how far everyone else has to go. The price is the same in all eight.
            </p>

            <table ref={table} data-arrived={arrived} className="mt-10 w-full border-b border-(--berth-line) text-start">
              <caption className="sr-only">Round trip to the nearest region you picked, by city</caption>
              <thead>
                <tr className="berth-small text-(--berth-muted) *:pb-2 *:text-start *:font-normal">
                  <th scope="col">City</th>
                  <th scope="col">Served from</th>
                  <th scope="col" colSpan={2} className="text-end!">
                    Round trip
                  </th>
                </tr>
              </thead>
              <tbody>
                {REGIONS.map(({ code, city, trips }, at) => {
                  const on = picked.includes(at);
                  const nearest = picked.reduce((best, other) => (trips[other]! < trips[best]! ? other : best));
                  return (
                    <tr key={code} className="border-t border-(--berth-line)">
                      <th scope="row" className="font-normal">
                        <label className="group flex min-h-12 w-fit cursor-pointer items-center gap-3 pe-3 has-disabled:cursor-not-allowed">
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={on}
                            disabled={on ? picked.length === 1 : picked.length === MOST}
                            onChange={() => toggle(at)}
                          />
                          <span
                            aria-hidden="true"
                            className={`grid size-5 shrink-0 place-items-center rounded-[0.3125rem] border transition-colors duration-150 ${
                              on ? "border-(--berth-ink) bg-(--berth-ink) text-(--berth-white)" : "border-(--berth-edge) bg-(--berth-white) text-transparent group-has-disabled:border-(--berth-line) group-has-disabled:bg-transparent"
                            }`}
                          >
                            <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.5} />
                          </span>
                          <span className={on ? "berth-strong" : ""}>{city}</span>
                        </label>
                      </th>
                      <td className={on ? "" : "text-(--berth-muted)"}>
                        <span key={on ? "here" : nearest} className="berth-arrive">
                          {on ? "Here" : REGIONS[nearest]!.city}
                        </span>
                      </td>
                      <td aria-hidden="true" className="hidden w-[30%] sm:table-cell">
                        <span
                          className={`berth-trip ${on ? "bg-(--berth-orange)" : "bg-(--berth-edge)"}`}
                          style={{ "--berth-far": trips[nearest]! / FAR } as React.CSSProperties}
                        />
                      </td>
                      <td className="w-18 text-end whitespace-nowrap">
                        <span className="inline-flex gap-1">
                          <Rolling value={String(trips[nearest])} /> ms
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between pt-8 pb-16 lg:pt-20 lg:pb-28">
            <div className="-mx-[8%] aspect-4/3 lg:-mx-[14%]">
              <DeskGlobe
                places={flagged(picked).map((at) => REGIONS[at]!.city)}
                title={picked.length === 1 ? "Running in 1 region" : `Running in ${picked.length} regions`}
                line={`Postgres lives in ${cities[0]}`}
                accent="#f4692a"
              />
            </div>
            <div className="mt-8">
              <CopyCommand command={`berth regions set ${picked.map((at) => REGIONS[at]!.code).join(" ")}`} />
              <p aria-live="polite" className="berth-small mt-3 min-h-[3lh] text-pretty text-(--berth-muted)">
                One of the smallest containers in each comes to {dollars.format(SMALLEST * picked.length)} a month.
                {picked.length === MOST && " Four is the limit for one service, so untick one to try another."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
