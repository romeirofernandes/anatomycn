"use client";

import { TICKETS, useTicket } from "@/components/templates/dayone/ticket";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Three tickets, one price each";
const TEXT = "Prices include VAT and stay the same until the seats are gone. There is no early price and no late one.";

export function Tickets() {
  const [ticket, pick] = useTicket();

  return (
    <section id="tickets" aria-labelledby="dayone-tickets" className="dayone bg-(--dayone-light-4)">
      <div className="dayone-wrap dayone-section">
        <h2 id="dayone-tickets" className="dayone-h2">
          {HEADING}
        </h2>
        <p className="dayone-body mt-4 max-w-[36em] text-(--dayone-muted)">{TEXT}</p>

        <fieldset className="mt-10 border-b border-(--dayone-line) @4xl:mt-12">
          <legend className="sr-only">Ticket</legend>
          {TICKETS.map((entry) => (
            <label
              key={entry.id}
              className="group grid cursor-pointer grid-cols-[1.375rem_minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-t border-(--dayone-line) py-6 @4xl:grid-cols-12 @4xl:items-center @4xl:gap-x-8 @4xl:py-7"
            >
              <span className="contents @4xl:col-span-4 @4xl:flex @4xl:items-center @4xl:gap-4">
                <span className="relative mt-[3px] size-[1.375rem] shrink-0 rounded-full bg-(--dayone-field) shadow-[inset_0_0_0_1px_var(--dayone-edge)] group-has-checked:shadow-[inset_0_0_0_2px_var(--dayone-ink)] @4xl:mt-0">
                  <input
                    type="radio"
                    name="dayone-ticket"
                    checked={entry.id === ticket.id}
                    onChange={() => pick(entry)}
                    className="absolute inset-0 m-0 cursor-pointer appearance-none"
                  />
                  <span className="dayone-slide pointer-events-none absolute inset-[5px] scale-0 rounded-full bg-(--dayone-sun) group-has-checked:scale-100" />
                </span>
                <span className="dayone-h3">{entry.name}</span>
              </span>
              <span className="dayone-body col-start-2 row-start-2 text-(--dayone-muted) @4xl:col-span-5 @4xl:col-start-auto @4xl:row-start-auto">
                {entry.includes}
              </span>
              <span className="dayone-small col-start-2 row-start-3 text-(--dayone-muted) tabular-nums @4xl:col-span-1 @4xl:col-start-auto @4xl:row-start-auto @4xl:text-right @4xl:whitespace-nowrap">
                {entry.places} places
              </span>
              <span className="dayone-h3 col-start-3 row-start-1 text-right tabular-nums @4xl:col-span-2 @4xl:col-start-auto @4xl:row-start-auto">
                {entry.price}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="mt-8 flex @4xl:justify-end">
          <a href="#register" className="dayone-button dayone-primary w-full @2xl:w-auto">
            Register for {ticket.price}
          </a>
        </div>
      </div>
    </section>
  );
}
