"use client";

import * as React from "react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DAYS, type Row, type Session, type Talk } from "@/components/templates/dayone/programme";
import { showDay, showTalk, talkId, toggleTalk, useTimetable } from "@/components/templates/dayone/timetable-view";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Both days, hour by hour";
const TEXT = "A talk is 30 minutes, with ten to change over. Workshops and desks run beside the stage. Open a talk to see what it’s about.";

const OPENING = "Nothing else runs during the opening talk.";

const ROOMS = [
  { name: "Stage", note: "Every ticket" },
  { name: "Waiting room", note: "Workshop tickets" },
  { name: "Ticket office", note: "Desks, 20 minutes each" },
];

export function Timetable() {
  const { day: index, open } = useTimetable();
  const day = DAYS[index];
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);

  // a link to a talk works from outside the page too
  React.useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("talk-")) return;
    showTalk(id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const onArrow = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const next = (index + 1) % DAYS.length;
    showDay(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="timetable" aria-labelledby="dayone-timetable" className="dayone bg-(--dayone-light-2)">
      <div className="dayone-wrap dayone-section">
        <h2 id="dayone-timetable" className="dayone-h2">
          {HEADING}
        </h2>
        <p className="dayone-body mt-4 max-w-[36em] text-(--dayone-muted)">{TEXT}</p>

        <div className="sticky top-0 z-2 mt-8 bg-(--dayone-light-2) py-3 @4xl:mt-10">
          <div
            role="tablist"
            aria-label="Day"
            onKeyDown={onArrow}
            className="relative grid h-11 grid-cols-2 rounded-[10px] bg-(--dayone-ink)/8 p-[3px] @2xl:w-96"
          >
            <span
              className="dayone-slide absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[7px] bg-(--dayone-ink)"
              style={{ transform: `translateX(${index * 100}%)` }}
            />
            {DAYS.map((entry, i) => (
              <button
                key={entry.id}
                ref={(el) => void (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={`dayone-tab-${entry.id}`}
                aria-selected={i === index}
                aria-controls="dayone-day"
                tabIndex={i === index ? 0 : -1}
                onClick={() => showDay(i)}
                className="dayone-label relative cursor-pointer rounded-[7px] transition-colors duration-200 aria-selected:text-white"
              >
                {entry.name}
              </button>
            ))}
          </div>
        </div>

        <div role="tabpanel" id="dayone-day" aria-labelledby={`dayone-tab-${day.id}`}>
          {/* The roles keep it a table for screen readers once the rows become grids on a phone. */}
          <table role="table" className="dayone-table" aria-label={`${day.name}, by time and room`}>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col" className="w-20">
                  <span className="sr-only">Time</span>
                </th>
                {ROOMS.map((room, i) => (
                  <th key={room.name} role="columnheader" scope="col" className={i ? "w-[27%]" : undefined}>
                    <span className="dayone-label block">{room.name}</span>
                    <span className="dayone-small block text-(--dayone-muted)">{room.note}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody key={day.id} role="rowgroup" className="dayone-swap">
              {day.rows.map((row) => (
                <TimetableRow key={row.time} row={row} open={open} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function TimetableRow({ row, open }: { row: Row; open: string[] }) {
  const quiet = "everyone" in row;
  return (
    <tr role="row">
      <th role="rowheader" scope="row" className={`dayone-small tabular-nums ${quiet ? "dayone-break text-(--dayone-muted)" : ""}`}>
        {row.time}
      </th>
      {quiet ? (
        <td role="cell" colSpan={3} className="dayone-small dayone-break text-(--dayone-muted)">
          {row.everyone}. {row.note}.
        </td>
      ) : (
        <>
          <td role="cell" >
            <TalkFold talk={row.talk} open={open.includes(talkId(row.talk))} />
          </td>
          {row.opening && (
            <td role="cell" colSpan={2} className="dayone-small text-(--dayone-muted) @max-4xl:hidden">
              {OPENING}
            </td>
          )}
          {row.workshop && <SideCell room={ROOMS[1].name} session={row.workshop} />}
          {row.desk && <SideCell room={ROOMS[2].name} session={row.desk} />}
        </>
      )}
    </tr>
  );
}

function TalkFold({ talk, open }: { talk: Talk; open: boolean }) {
  const id = talkId(talk);
  return (
    <div id={id} className="dayone-talk">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-about`}
        onClick={() => toggleTalk(id)}
        className="-my-2 flex w-full cursor-pointer items-start justify-between gap-4 rounded-md py-2 text-left"
      >
        <span>
          <span className="dayone-title block">{talk.title}</span>
          <span className="dayone-small mt-0.5 block text-(--dayone-muted)">{talk.speaker}</span>
        </span>
        <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2} className="dayone-turn mt-0.5" aria-hidden />
      </button>
      <div id={`${id}-about`} className="dayone-fold" data-open={open || undefined}>
        <div>
          <p className="dayone-body max-w-[34em] pt-4 pr-8">{talk.about}</p>
        </div>
      </div>
    </div>
  );
}

function SideCell({ room, session }: { room: string; session: Session }) {
  return (
    <td role="cell" rowSpan={2}>
      <span className="dayone-title block">{session.title}</span>
      <span className="dayone-small mt-0.5 block text-(--dayone-muted) tabular-nums">
        <span className="@4xl:hidden">{room}, </span>
        {session.time}
      </span>
      <span className="dayone-small mt-2 block text-(--dayone-muted)">{session.note}</span>
    </td>
  );
}
