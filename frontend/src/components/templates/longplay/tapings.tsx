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
    <section id="tapings" aria-labelledby="longplay-tapings" className="longplay overflow-hidden">
      <div className="mx-auto grid max-w-[1680px] items-center gap-x-8 gap-y-8 px-5 pb-20 md:px-8 lg:grid-cols-12 lg:pb-28">
        <div className="lg:order-last lg:col-span-5 lg:col-start-8">
          <h2 id="longplay-tapings" className="longplay-wide text-[clamp(2.1rem,3.4vw,3.5rem)] text-balance">
            Come and hear one being made
          </h2>
          <p className="mt-4 max-w-[46ch] text-lg text-pretty">
            Four tapings this spring, with an audience and a proper record player. They are free, but you need a ticket.
          </p>

          <fieldset className="mt-8">
            <legend className="sr-only">Pick a date</legend>
            {TAPINGS.map((one) => (
              <div key={one.city} className="relative">
                <input
                  type="radio"
                  name="longplay-taping"
                  id={`longplay-${one.city}`}
                  checked={one === taping}
                  disabled={one.full}
                  onChange={() => choose(one)}
                  className="peer sr-only"
                />
                <label
                  htmlFor={`longplay-${one.city}`}
                  className="flex cursor-pointer items-center justify-between gap-6 py-2 peer-checked:text-(--longplay-red) peer-disabled:cursor-default peer-disabled:text-(--longplay-quiet) peer-enabled:hover:text-(--longplay-red)"
                >
                  <span className={`longplay-narrow text-[3.25rem] md:text-[4rem] ${one.full ? "line-through decoration-4" : ""}`}>{one.city}</span>
                  <span className="text-end leading-snug">
                    <span className="block font-bold">{one.full ? "Full" : `${one.day}, ${one.time}`}</span>
                    <span className="block">{one.guest}</span>
                  </span>
                </label>
              </div>
            ))}
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" className="longplay-button" aria-disabled={printing} onClick={print}>
              {printed ? "Print another" : "Print my ticket"}
            </button>
            <p role="status" className="min-h-[3em] max-w-[34ch] flex-1 basis-56 content-center text-balance">
              {printing
                ? "Printing."
                : printed
                  ? `${number} is yours. Give the number at the door of ${taping.venue}.`
                  : `One seat at ${taping.venue}. Doors open half an hour before.`}
            </p>
          </div>
        </div>

        <div ref={machine} onClick={print} className="longplay-swap -mx-5 [--longplay-from:12px] lg:col-span-7 lg:-ml-24">
          <TicketMachine
            key={taping.city}
            theme="dark"
            accent="#ff4320"
            brand="Longplay"
            event={`Live in ${taping.city}`}
            date={`${taping.day}, ${taping.time}`}
            place={taping.venue}
            number={number}
            playing={printing}
          />
        </div>
      </div>
    </section>
  );
}
