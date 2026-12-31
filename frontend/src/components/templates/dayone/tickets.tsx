"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { TICKETS, useTicket } from "@/components/templates/dayone/ticket";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Three tickets, one price each";
const TEXT = "Prices include VAT and stay the same until the seats are gone. There is no early price and no late one.";

export function Tickets() {
  const [ticket, pick] = useTicket();

  return (
    <section id="tickets" aria-labelledby="dayone-tickets" className="dayone dayone-ground">
      <div className="dayone-wrap dayone-section">
        <h2 id="dayone-tickets" className="dayone-h2">
          {HEADING}
        </h2>
        <p className="dayone-body mt-4 max-w-[36em] text-(--dayone-muted)">{TEXT}</p>

        <fieldset className="dayone-tickets mt-10 @4xl:mt-12">
          <legend className="sr-only">Ticket</legend>
          {/* the plate under the chosen one slides across to the next */}
          <span className="dayone-plate dayone-slide" style={{ transform: `translateX(${TICKETS.indexOf(ticket) * 100}%)` }} aria-hidden />
          {TICKETS.map((entry) => (
            <label key={entry.id} className="dayone-ticket group">
              <span className="flex items-start justify-between gap-4">
                <span className="dayone-h3">{entry.name}</span>
                <span className="relative mt-[3px] size-[1.375rem] shrink-0 rounded-full bg-(--dayone-field) shadow-[inset_0_0_0_1px_var(--dayone-edge)] group-has-checked:shadow-[inset_0_0_0_2px_var(--dayone-ink)]">
                  <input
                    type="radio"
                    name="dayone-ticket"
                    checked={entry.id === ticket.id}
                    onChange={() => pick(entry)}
                    className="absolute inset-0 m-0 cursor-pointer appearance-none"
                  />
                  <span className="dayone-slide pointer-events-none absolute inset-[5px] scale-0 rounded-full bg-(--dayone-sun) group-has-checked:scale-100" />
                </span>
              </span>
              <span className="mt-1 flex items-baseline gap-3 @4xl:mt-6">
                <span className="dayone-h2 tabular-nums">{entry.price}</span>
                <span className="dayone-small text-(--dayone-muted) tabular-nums">{entry.places} places</span>
              </span>
              <span className="mt-4 grid gap-2 @4xl:mt-8">
                {entry.includes.map((line) => (
                  <span key={line} className="dayone-small flex gap-2.5">
                    <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={2} className="mt-[2px] flex-none text-(--dayone-muted)" aria-hidden />
                    {line}
                  </span>
                ))}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <p className="dayone-small text-(--dayone-muted)">We hold your seat for 48 hours before you pay.</p>
          <a href="#register" className="dayone-button dayone-primary w-full @2xl:w-auto">
            Register for {ticket.price}
          </a>
        </div>
      </div>
    </section>
  );
}
