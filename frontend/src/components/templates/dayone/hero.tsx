import type * as React from "react";
import { FlapBoard } from "@/components/anatomy/flap-board/flap-board";
import "@/components/templates/dayone/dayone.css";

const NAME = "Day One";
const LINE = "Two days for people about to start a company";
const TEXT =
  "Fourteen talks on one stage, with the invoices, the emails and the mistakes. Workshops next door. A lawyer and a tax adviser at open desks.";

/** up to 28 characters each, wrapped over three rows of the board */
const BOARD = ["Leipzig 16 to 17 September", "Thu 09:30 Quit slowly", "Thu 19:00 Dinner for 40", "Fri 15:20 Go and file it"];

const FACTS = [
  { term: "When", fact: "16–17 September 2027" },
  { term: "Where", fact: "Gleishalle 7, Leipzig" },
  { term: "How many", fact: "420 seats, one stage" },
  { term: "How much", fact: "From €290" },
];

const after = (ms: number) => ({ "--dayone-delay": `${ms}ms` }) as React.CSSProperties;

export function Hero() {
  return (
    <section id="top" aria-labelledby="dayone-name" className="dayone overflow-hidden bg-(--dayone-yellow) text-(--dayone-black)">
      <div className="dayone-enter px-4 pt-5 md:px-8 md:pt-8">
        <h1 id="dayone-name" className="dayone-display dayone-name">
          {NAME}
        </h1>
      </div>

      <div className="grid px-4 md:px-8 lg:grid-cols-12 lg:gap-x-8">
        <div className="dayone-enter pt-8 lg:col-span-5 lg:pt-10 lg:pb-14" style={after(80)}>
          <p className="dayone-display max-w-[11em] text-5xl xl:text-7xl 2xl:text-8xl">{LINE}</p>
          <p className="mt-5 max-w-[34em] text-pretty">{TEXT}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#tickets"
              className="dayone-button bg-(--dayone-black) text-(--dayone-white) hover:bg-(--dayone-blue)"
            >
              Choose a ticket
            </a>
            <a
              href="#timetable"
              className="dayone-button bg-(--dayone-white) hover:bg-(--dayone-blue) hover:text-(--dayone-white)"
            >
              Read the timetable
            </a>
          </div>
        </div>
        <div className="dayone-enter relative z-1 -mx-[12%] mt-1 -mb-6 lg:col-span-7 lg:-mx-[8%] lg:-mt-20 lg:-mb-16" style={after(160)}>
          <FlapBoard theme="light" title="Gleishalle 7" messages={BOARD} accent="#ffd400" />
        </div>
      </div>

      <dl className="grid gap-x-8 gap-y-6 bg-(--dayone-black) px-4 py-8 text-(--dayone-white) sm:grid-cols-2 md:px-8 lg:py-10 xl:flex xl:justify-between">
        {FACTS.map(({ term, fact }) => (
          <div key={term}>
            <dt className="text-(--dayone-ash)">{term}</dt>
            <dd className="dayone-display mt-1 text-4xl text-(--dayone-yellow)">{fact}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
