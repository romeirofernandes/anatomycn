"use client";

import { TicketMachine } from "@/components/anatomy/ticket-machine/ticket-machine";
import { TICKETS, useTicket } from "@/components/templates/dayone/ticket";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Pick one, it prints";
const TEXT = "Prices include VAT and stay the same until the seats are gone. There is no early price and no late one.";
const PRINTED = { brand: "Day One", date: "16–17 Sep 2027", place: "Gleishalle 7" };

export function Tickets() {
  const [ticket, pick] = useTicket();

  return (
    <section id="tickets" aria-labelledby="dayone-tickets" className="dayone overflow-hidden bg-(--dayone-yellow) text-(--dayone-black)">
      <div className="grid gap-x-8 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="dayone-tickets" className="dayone-display text-7xl md:text-9xl">
            {HEADING}
          </h2>
          <div className="-mx-[10%] mt-2 lg:-mr-[14%] lg:-ml-[16%]">
            <TicketMachine
              theme="light"
              accent="#0b3fc4"
              brand={PRINTED.brand}
              event={ticket.printed}
              date={PRINTED.date}
              place={PRINTED.place}
              number={ticket.number}
            />
          </div>
        </div>

        <div className="relative mt-6 lg:col-span-6 lg:mt-2">
          <p className="max-w-[34em] text-pretty">{TEXT}</p>
          <fieldset className="mt-6">
            <legend className="sr-only">Ticket</legend>
            <div className="grid gap-1">
              {TICKETS.map((entry) => (
                <label
                  key={entry.id}
                  className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-3 bg-(--dayone-white) p-5 transition-colors duration-150 has-checked:bg-(--dayone-black) has-checked:text-(--dayone-white) md:p-6"
                >
                  <input
                    type="radio"
                    name="dayone-ticket"
                    className="sr-only"
                    checked={entry.id === ticket.id}
                    onChange={() => pick(entry)}
                  />
                  <span className="dayone-display text-4xl md:text-5xl">{entry.name}</span>
                  <span className="dayone-display text-6xl tabular-nums md:text-8xl">{entry.price}</span>
                  <span className="max-w-[30em] text-pretty max-md:col-span-2">{entry.includes}</span>
                  <span className="tabular-nums md:self-end md:text-right">{entry.places} places</span>
                </label>
              ))}
            </div>
          </fieldset>
          <a
            href="#register"
            className="dayone-button mt-6 w-full bg-(--dayone-blue) text-(--dayone-white) hover:bg-(--dayone-black)"
          >
            Register for {ticket.price}
          </a>
        </div>
      </div>
    </section>
  );
}
