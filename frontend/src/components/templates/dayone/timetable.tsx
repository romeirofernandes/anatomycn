"use client";

import * as React from "react";
import { motion, useScroll } from "motion/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ground, hour } from "@/components/templates/dayone/daylight";
import { useGlide } from "@/components/templates/dayone/glide";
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

/** where the hour is read, as a share of the screen: the sun on the rail sits there too */
const LINE = 0.45;

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const clock = (at: number) => `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`;

/** Reads the hour off the rows as they pass the line, and marks what is on. Straight to the page: it runs while scrolling. */
function useHour(section: React.RefObject<HTMLElement | null>, body: React.RefObject<HTMLTableSectionElement | null>, day: number) {
  const { scrollY } = useScroll();
  React.useEffect(() => {
    const read = () => {
      const [area, rows] = [section.current?.getBoundingClientRect(), [...(body.current?.rows ?? [])]];
      const line = window.innerHeight * LINE;
      if (!area || !rows.length || area.top > line || area.bottom < line) return hour.set("");
      const boxes = rows.map((row) => row.getBoundingClientRect());
      let on = 0;
      boxes.forEach((box, i) => {
        if (box.top <= line) on = i;
      });
      const times = DAYS[day]!.rows.map((row) => minutes(row.time));
      const into = Math.min(1, Math.max(0, (line - boxes[on]!.top) / boxes[on]!.height));
      const at = times[on]! + into * ((times[on + 1] ?? times[on]! + 60) - times[on]!);
      hour.set(clock(Math.floor(at / 5) * 5));
      rows.forEach((row, i) => {
        row.toggleAttribute("data-on", i === on);
        // a workshop runs beside two talks
        for (const cell of row.querySelectorAll("td[rowspan]")) cell.toggleAttribute("data-on", i === on || i + 1 === on);
      });
    };
    read();
    const stop = scrollY.on("change", read);
    return () => {
      stop();
      hour.set("");
    };
  }, [scrollY, section, body, day]);
}

export function Timetable() {
  const { day: index, open } = useTimetable();
  const day = DAYS[index];
  const next = (index + 1) % DAYS.length;
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const section = React.useRef<HTMLElement>(null);
  const body = React.useRef<HTMLTableSectionElement>(null);
  useHour(section, body, index);
  const table = useGlide<HTMLDivElement>(index);

  // a link to a talk works from outside the page too
  React.useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("talk-")) return;
    showTalk(id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const onArrow = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    showDay(next);
    tabs.current[next]?.focus();
  };

  return (
    <section ref={section} id="timetable" aria-labelledby="dayone-timetable" className="dayone dayone-ground">
      <div className="dayone-wrap dayone-section dayone-hours">
        <div>
          <h2 id="dayone-timetable" className="dayone-h2">
            {HEADING}
          </h2>
          <p className="dayone-body mt-4 max-w-[36em] text-(--dayone-muted)">{TEXT}</p>
        </div>

        <motion.div className="dayone-days" style={{ backgroundColor: ground }}>
          <div
            role="tablist"
            aria-label="Day"
            onKeyDown={onArrow}
            className="relative grid h-11 grid-cols-2 rounded-[10px] bg-(--dayone-ink)/8 p-[3px] @2xl:w-88"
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
        </motion.div>

        <motion.div className="dayone-rooms" style={{ backgroundColor: ground }} aria-hidden>
          <motion.span className="dayone-h3 self-center tabular-nums">{hour}</motion.span>
          {ROOMS.map((room) => (
            <span key={room.name} className="pl-6">
              <span className="dayone-label block">{room.name}</span>
              <span className="dayone-small block text-(--dayone-muted)">{room.note}</span>
            </span>
          ))}
        </motion.div>

        <div ref={table} role="tabpanel" id="dayone-day" aria-labelledby={`dayone-tab-${day.id}`} className="relative">
          <div className="dayone-rail" aria-hidden>
            <span className="dayone-now" />
          </div>
          {/* The roles keep it a table for screen readers once the rows become grids on a phone. */}
          <table role="table" className="dayone-table" aria-label={`${day.name}, by time and room`}>
            <colgroup>
              <col className="w-32" />
              <col />
              <col className="w-[27%]" />
              <col className="w-[27%]" />
            </colgroup>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">
                  Time
                </th>
                {ROOMS.map((room) => (
                  <th key={room.name} role="columnheader" scope="col">
                    {room.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody key={day.id} ref={body} role="rowgroup" className="dayone-swap">
              {day.rows.map((row) => (
                <TimetableRow key={row.time} row={row} open={open} />
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() => {
            showDay(next);
            tabs.current[next]?.focus({ preventScroll: true });
            section.current?.scrollIntoView();
          }}
          className="dayone-button dayone-secondary mt-8 @4xl:ml-[calc(8rem+1.5rem)]"
        >
          {index ? "Back to" : "Read"} {DAYS[next]!.short}
        </button>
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
          {row.opening ? (
            <>
              <td role="cell" id={talkId(row.talk)} className="dayone-talk">
                <span className="dayone-h3 block">{row.talk.title}</span>
                <span className="dayone-small mt-0.5 block text-(--dayone-muted)">{row.talk.speaker}</span>
              </td>
              <td role="cell" colSpan={2} className="dayone-opening">
                <p className="dayone-body max-w-[34em]">{row.talk.about}</p>
                <p className="dayone-small mt-1 text-(--dayone-muted)">{OPENING}</p>
              </td>
            </>
          ) : (
            <td role="cell">
              <TalkFold talk={row.talk} open={open.includes(talkId(row.talk))} />
              {row.workshop && row.desk && <Beside workshop={row.workshop} desk={row.desk} />}
            </td>
          )}
          {row.workshop && <SideCell session={row.workshop} />}
          {row.desk && <SideCell session={row.desk} />}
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

/** on a phone, what runs in the other two rooms folds up under the talk it starts with */
function Beside({ workshop, desk }: { workshop: Session; desk: Session }) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <div className="mt-2 @4xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="dayone-small flex min-h-8 w-full cursor-pointer items-center justify-between gap-4 rounded-md text-left text-(--dayone-muted)"
      >
        <span>Beside it: a workshop and a desk</span>
        <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2} className="dayone-turn" aria-hidden />
      </button>
      <div id={id} className="dayone-fold" data-open={open || undefined}>
        <div>
          {[workshop, desk].map((session, i) => (
            <div key={session.title} className="pt-3">
              <span className="dayone-label block">{session.title}</span>
              <span className="dayone-small block text-(--dayone-muted) tabular-nums">
                {ROOMS[i + 1]!.name}, {session.time}
              </span>
              <span className="dayone-small block text-(--dayone-muted)">{session.note}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SideCell({ session }: { session: Session }) {
  return (
    <td role="cell" rowSpan={2} className="@max-4xl:hidden">
      <span className="dayone-title block">{session.title}</span>
      <span className="dayone-small mt-0.5 block text-(--dayone-muted) tabular-nums">
        {session.time}
      </span>
      <span className="dayone-small mt-2 block text-(--dayone-muted)">{session.note}</span>
    </td>
  );
}
