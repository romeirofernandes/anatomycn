"use client";

import * as React from "react";
import { CopyCommand } from "@/components/templates/berth/copy-command";
import "@/components/templates/berth/berth.css";

const DAY = 24 * 60;
/** backups go back this far, in minutes */
const KEPT = 7 * DAY;

/** what happened, in minutes ago */
const EVENTS = [
  { ago: 6 * DAY + 3 * 60, name: "27ac9e1 live" },
  { ago: 4 * DAY + 90, name: "5be09d4 live" },
  { ago: 2 * DAY + 4 * 60 + 12, name: "Orders migration" },
  { ago: 7 * 60, name: "8f3c21a live" },
];
const FIRST = EVENTS[2]!.ago + 1;

const FACTS = [
  { title: "A standby one flag away", text: "Add a replica in any region. It costs what the primary costs, and takes over if the primary’s region goes down." },
  { title: "Connections are pooled", text: "500 clients on the smallest size. Open as many as you like from the app and Postgres never notices." },
  { title: "It is ordinary Postgres", text: "Versions 16 and 17, with psql access and pg_dump whenever you want to leave. There is no superuser role." },
];

const parts = (ago: number) => [Math.floor(ago / DAY), Math.floor((ago % DAY) / 60), ago % 60] as const;
const said = (ago: number) => {
  const [days, hours, minutes] = parts(ago);
  const words = [
    [days, "day"],
    [hours, "hour"],
    [minutes, "minute"],
  ] as const;
  return words.filter(([n]) => n).map(([n, unit]) => `${n} ${unit}${n === 1 ? "" : "s"}`).join(", ") || "Now";
};
const flag = (ago: number) => {
  const [days, hours, minutes] = parts(ago);
  return [days && `${days}d`, hours && `${hours}h`, `${minutes}m`].filter(Boolean).join("");
};

export function Postgres() {
  const [ago, setAgo] = React.useState(FIRST);

  return (
    <section id="postgres" aria-labelledby="berth-postgres-title" className="berth berth-section">
      <div className="berth-wrap py-16 lg:py-28">
        <div className="grid items-end gap-x-6 gap-y-4 lg:grid-cols-12">
          <h2 id="berth-postgres-title" className="berth-h2 lg:col-span-7">
            Put the database back to the minute before
          </h2>
          <p className="berth-lead lg:col-span-5 lg:col-start-8">
            We keep seven days of changes. A restore opens as a new database, so you can look before you switch.
          </p>
        </div>

        <div className="mt-12 lg:mt-16">
          <div className="grid items-end gap-x-6 gap-y-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <label htmlFor="berth-restore" className="text-(--berth-muted)">
                Restore to
              </label>
              <p aria-hidden="true" className="berth-h3 tabular-nums">
                {said(ago)}
                {ago > 0 && " ago"}
              </p>
            </div>
            <div className="lg:col-span-5">
              <CopyCommand command={`berth postgres restore ${flag(ago)}`} />
            </div>
          </div>
          <div className="mt-8">
            <Timeline ago={ago} onChange={setAgo} />
          </div>
        </div>

        <dl className="mt-14 grid gap-x-6 border-t border-(--berth-line) md:grid-cols-3 lg:mt-20">
          {FACTS.map(({ title, text }) => (
            <div key={title} className="pt-6 max-md:not-first:mt-6 max-md:not-first:border-t max-md:not-first:border-(--berth-line)">
              <dt className="berth-strong">{title}</dt>
              <dd className="mt-1 max-w-[42ch] text-pretty text-(--berth-muted)">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Seven days on a line. The marks are things you might want to undo, and picking one goes to a minute before it. */
function Timeline({ ago, onChange }: { ago: number; onChange: (ago: number) => void }) {
  // the thumb stops half its own width from either end, so everything else on the line does too
  const at = (minutes: number) => ({ insetInlineStart: `calc(0.875rem + (100% - 1.75rem) * ${1 - minutes / KEPT})` });

  return (
    <div className="relative">
      <ul className="relative hidden h-12 lg:block">
        {EVENTS.map(({ ago: when, name }) => {
          const on = ago === when + 1;
          const last = when < DAY;
          return (
            <li key={name} style={at(when)} className={`absolute bottom-0 flex ${last ? "-translate-x-full justify-end border-e" : "border-s"} border-(--berth-edge)`}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Go to a minute before: ${name}`}
                onClick={() => onChange(when + 1)}
                className="berth-small mb-2 cursor-pointer px-2.5 py-1 whitespace-nowrap text-(--berth-muted) transition-colors duration-150 hover:text-(--berth-ink) aria-pressed:text-(--berth-ink)"
              >
                {name}
              </button>
            </li>
          );
        })}
      </ul>
      <input
        id="berth-restore"
        type="range"
        min={-KEPT}
        max={0}
        step={1}
        value={-ago}
        aria-valuetext={ago ? `${said(ago)} ago` : "Now"}
        onChange={(event) => onChange(-Number(event.target.value))}
        className="berth-range"
      />
      <div aria-hidden="true" className="berth-small flex justify-between text-(--berth-muted)">
        <span>7 days ago</span>
        <span>Now</span>
      </div>
    </div>
  );
}
