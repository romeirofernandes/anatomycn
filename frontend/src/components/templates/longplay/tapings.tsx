"use client";

import * as React from "react";
import { TicketMachine } from "@/components/anatomy/ticket-machine/ticket-machine";
import "@/components/templates/longplay/longplay.css";

type Taping = { city: string; day: string; time: string; venue: string; guest: string; issued: number; full?: boolean };

const TAPINGS: Taping[] = [
  { city: "Leeds", day: "Thu 21 Jan", time: "7.30 pm", venue: "Weir Hall", guest: "Carys Bohm, trumpet", issued: 118 },
  { city: "Bristol", day: "Thu 18 Feb", time: "7.30 pm", venue: "The Net Loft", guest: "Piet Amsel, engineer", issued: 64 },
  { city: "Glasgow", day: "Thu 18 Mar", time: "8 pm", venue: "Dyer’s Yard", guest: "Oona Strand, lead vocal", issued: 180, full: true },
  { city: "Margate", day: "Thu 22 Apr", time: "7 pm", venue: "The Winding Shed", guest: "Teodor Wick, sleeve design", issued: 27 },
];

/** how long the machine takes to print one, in ms */
const PRINTING = 3200;

const numberOf = (count: number) => `L-${String(count).padStart(3, "0")}`;

export function Tapings() {
  const [taping, setTaping] = React.useState(TAPINGS[0]);
  const [mine, setMine] = React.useState<Record<string, number>>({});
  const [printing, setPrinting] = React.useState(false);
  const machine = React.useRef<HTMLDivElement>(null);

  const printed = mine[taping.city] ?? 0;
  const number = numberOf(taping.issued + printed);
  const print = () => setPrinting(true);

  React.useEffect(() => {
    if (!printing) return;
    // pressing the machine's own button starts the next ticket now, not when its loop comes round
    machine.current?.querySelector('[data-hot="press"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const done = setTimeout(() => {
      setMine((all) => ({ ...all, [taping.city]: (all[taping.city] ?? 0) + 1 }));
      setPrinting(false);
    }, PRINTING);
    return () => clearTimeout(done);
  }, [printing, taping]);

  const choose = (next: Taping) => {
    setPrinting(false);
    setTaping(next);
  };

  return (
    <section id="tapings" aria-labelledby="longplay-tapings" className="longplay pt-20 lg:pt-36">
      <div className="longplay-wrap">
        <div className="longplay-panel longplay-grid items-center gap-y-6">
          <div className="lg:col-span-7">
            <h2 id="longplay-tapings" className="longplay-h2">
              Come and hear one being made
            </h2>
            <p className="longplay-lead mt-4 max-w-[50ch] text-(--longplay-quiet)">
              Four tapings this spring, with an audience and a proper record player. They are free, but you need a ticket.
            </p>

            <fieldset className="mt-8 border-b border-(--longplay-rule)">
              <legend className="sr-only">Pick a date</legend>
              {TAPINGS.map((one) => (
                <label
                  key={one.city}
                  className="longplay-date grid cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)_auto] items-baseline gap-x-3 border-t border-(--longplay-rule) py-3 sm:grid-cols-[1.25rem_11rem_minmax(0,1fr)_auto]"
                >
                  <input
                    type="radio"
                    name="longplay-taping"
                    checked={one === taping}
                    disabled={one.full}
                    onChange={() => choose(one)}
                    className="longplay-radio mt-1 self-start max-sm:row-span-2"
                  />
                  <span className="longplay-data max-sm:order-last max-sm:col-start-2">
                    {one.day}, {one.time}
                  </span>
                  <span>
                    <span className="longplay-label">{one.city}</span>, {one.venue}
                    <span className="longplay-small block text-(--longplay-quiet)">with {one.guest}</span>
                  </span>
                  <span className="longplay-small text-(--longplay-quiet)">{one.full ? "Full" : ""}</span>
                </label>
              ))}
            </fieldset>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="button" data-kind="primary" className="longplay-button min-w-40" aria-disabled={printing} onClick={print}>
                {printing ? "Printing" : printed ? "Print another" : "Print my ticket"}
              </button>
              <p role="status" className="longplay-small min-h-[3em] flex-1 basis-60 content-center text-pretty text-(--longplay-quiet)">
                {printed && !printing
                  ? `${number} is yours. Give the number at the door of ${taping.venue}.`
                  : `One seat at ${taping.venue}. Doors open half an hour before.`}
              </p>
            </div>
          </div>

          <div ref={machine} onClick={print} className="longplay-machine lg:col-span-5">
            <TicketMachine
              theme="dark"
              accent="#ee4c32"
              brand="Longplay"
              event={`Live in ${taping.city}`}
              date={`${taping.day}, ${taping.time}`}
              place={taping.venue}
              number={number}
              playing={printing}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
