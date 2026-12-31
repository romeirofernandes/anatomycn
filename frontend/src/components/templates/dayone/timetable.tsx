"use client";

import * as React from "react";
import { DAYS, type Row, type Session } from "@/components/templates/dayone/programme";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Timetable";
const TEXT =
  "Talks run 30 minutes with ten to change over. Workshops and desks run beside them, and everything on stage is recorded, so you can leave without missing it.";

const ROOMS = [
  { name: "Stage", note: "420 seats, every ticket" },
  { name: "Waiting room", note: "40 places, workshop tickets" },
  { name: "Ticket office", note: "Walk up, 20 minutes each" },
];

export function Timetable() {
  const [day, setDay] = React.useState(DAYS[0]);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onArrow = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const step = event.key === "ArrowRight" ? 1 : DAYS.length - 1;
    const next = (DAYS.indexOf(day) + step) % DAYS.length;
    setDay(DAYS[next]);
    tabs.current[next]?.focus();
  };

  return (
    <section id="timetable" aria-labelledby="dayone-timetable" className="dayone bg-(--dayone-black) text-(--dayone-white)">
      <div className="px-4 pt-20 pb-20 md:px-8 md:pt-28 md:pb-28">
        <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-8">
          <h2 id="dayone-timetable" className="dayone-display text-[21.5cqi] lg:col-span-8 lg:text-[15cqi]">
            {HEADING}
          </h2>
          <p className="max-w-[34em] text-pretty text-(--dayone-ash) lg:col-span-4">{TEXT}</p>
        </div>

        <div role="tablist" aria-label="Day" onKeyDown={onArrow} className="mt-10 grid grid-cols-2 gap-1">
          {DAYS.map((entry, i) => (
            <button
              key={entry.id}
              ref={(el) => void (tabs.current[i] = el)}
              type="button"
              role="tab"
              id={`dayone-tab-${entry.id}`}
              aria-selected={entry === day}
              aria-controls="dayone-day"
              tabIndex={entry === day ? 0 : -1}
              onClick={() => setDay(entry)}
              className="dayone-display bg-(--dayone-panel) px-4 py-4 text-left text-[min(3rem,12cqi)] whitespace-nowrap transition-colors duration-150 aria-selected:bg-(--dayone-yellow) aria-selected:text-(--dayone-black) md:px-5 md:text-8xl"
            >
              {entry.short}
            </button>
          ))}
        </div>

        <div role="tabpanel" id="dayone-day" aria-labelledby={`dayone-tab-${day.id}`}>
          {/* The roles keep it a table for screen readers once the rows become grids on a phone. */}
          <table role="table" className="dayone-table" aria-label={`${day.name}, by time and room`}>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col" className="w-[10%]">
                  <span className="sr-only">Time</span>
                </th>
                {ROOMS.map((room, i) => (
                  <th key={room.name} role="columnheader" scope="col" className={i ? "w-[24%]" : undefined}>
                    <span className="dayone-display block text-4xl">{room.name}</span>
                    <span className="mt-1 block text-base font-normal text-(--dayone-ash)">{room.note}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {day.rows.map((row) => (
                <tr key={row.time} role="row">
                  <th role="rowheader" scope="row" className="dayone-display text-4xl text-(--dayone-yellow) tabular-nums">
                    {row.time}
                  </th>
                  <Cells row={row} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Cells({ row }: { row: Row }) {
  if ("everyone" in row) {
    return (
      <td role="cell" colSpan={3} className="bg-(--dayone-yellow) text-(--dayone-black)">
        <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className="dayone-display text-4xl">{row.everyone}</span>
          <span>{row.note}</span>
        </span>
      </td>
    );
  }
  const { talk, opening, workshop, desk } = row;
  return (
    <>
      <td role="cell" colSpan={opening ? 3 : 1} className="bg-(--dayone-panel)">
        <span className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <span>
            <span className={`dayone-display block ${opening ? "text-[min(3.75rem,15cqi)] md:text-7xl" : "text-[min(2.25rem,9cqi)]"}`}>{talk.title}</span>
            <span className="mt-2 block text-(--dayone-ash)">{talk.speaker}</span>
          </span>
          {opening && <span className="max-w-[24em] text-pretty text-(--dayone-ash)">{talk.about}</span>}
        </span>
      </td>
      {workshop && <SideCell room={ROOMS[1].name} session={workshop} className="bg-(--dayone-blue) text-(--dayone-white)" />}
      {desk && <SideCell room={ROOMS[2].name} session={desk} className="bg-(--dayone-white) text-(--dayone-black)" />}
    </>
  );
}

function SideCell({ room, session, className }: { room: string; session: Session; className: string }) {
  return (
    <td role="cell" rowSpan={2} className={className}>
      <span className="block tabular-nums">
        <span className="@min-[860px]:hidden">{room}, </span>
        {session.time}
      </span>
      <span className="dayone-display mt-2 block text-[min(2.25rem,9cqi)]">{session.title}</span>
      <span className="mt-3 block text-pretty">{session.note}</span>
    </td>
  );
}
