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
    <section id="tapings" aria-labelledby="longplay-tapings" data-side="b" className="longplay pt-20 lg:pt-36">
      <div className="longplay-wrap">
        <h2 id="longplay-tapings" className="longplay-h2">
          Come and hear one being made
        </h2>
        <p className="longplay-lead mt-3 max-w-[60ch] text-(--longplay-quiet)">
          Four tapings this spring, with an audience and a proper record player. They are free, but you need a ticket.
        </p>

        {/* the machine in the middle, two dates on either side of it */}
        <div className="longplay-dates mt-8 lg:mt-4">
          <div role="radiogroup" aria-label="Pick a date" className="contents">
            {TAPINGS.map((one) => (
              <label key={one.city} className="longplay-date">
                <input
                  type="radio"
                  name="longplay-taping"
                  checked={one === taping}
                  disabled={one.full}
                  onChange={() => choose(one)}
                  className="longplay-radio"
                />
                <span>
                  <span className="longplay-h3 block">{one.city}</span>
                  <span className="longplay-data block">
                    {one.day}, {one.time}
                  </span>
                  <span className="longplay-small mt-1 block text-(--longplay-quiet)">
                    {one.venue}, with {one.guest}
                    {one.full ? ". Full" : ""}
                  </span>
                </span>
              </label>
            ))}
          </div>

          <div className="longplay-press">
            <div ref={machine} onClick={print} className="longplay-machine">
              <TicketMachine
                theme="light"
                accent="#ee4c32"
                brand="Longplay"
                event={`Live in ${taping.city}`}
                date={`${taping.day}, ${taping.time}`}
                place={taping.venue}
                number={number}
                playing={printing}
              />
            </div>
            <button type="button" data-kind="primary" className="longplay-button longplay-print" aria-disabled={printing} onClick={print}>
              <span className="longplay-swap">
                <span data-off={printing || Boolean(printed)}>Print my ticket</span>
                <span data-off={!printing}>Printing</span>
                <span data-off={printing || !printed}>Print another</span>
              </span>
            </button>
            <p role="status" className="longplay-small mt-3 min-h-[3em] text-balance text-(--longplay-quiet)">
              <span key={`${taping.city}${printing}${printed}`} className="longplay-new block">
                {printed && !printing
                  ? `${number} is yours. Give the number at the door of ${taping.venue}.`
                  : `One seat at ${taping.venue}. Doors open half an hour before.`}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
