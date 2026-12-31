"use client";

import * as React from "react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { showTalk, TALKS } from "@/components/templates/dayone/timetable-view";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Fourteen people who have done it";
const TEXT = "None of them sells a course. Each one brings the numbers from their own company.";

const surname = (name: string) => name.split(" ").at(-1)!;
const INDEX = [...TALKS].sort((a, b) => surname(a.speaker).localeCompare(surname(b.speaker)));

export function Speakers() {
  return (
    <section id="speakers" aria-labelledby="dayone-speakers" className="dayone dayone-ground">
      <div className="dayone-wrap dayone-section">
        <div className="grid items-end gap-x-8 gap-y-4 @4xl:grid-cols-12">
          <h2 id="dayone-speakers" className="dayone-h2 @4xl:col-span-6">
            {HEADING}
          </h2>
          <p className="dayone-body max-w-[26em] text-(--dayone-muted) @4xl:col-span-5 @4xl:col-start-8">{TEXT}</p>
        </div>
        <ul className="mt-10 border-b border-(--dayone-line) @4xl:mt-14">
          {INDEX.map((talk, i) => (
            <Speaker key={talk.id} talk={talk} first={i === 0} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** the number they bring, who they are, and the talk behind it when the row is opened */
function Speaker({ talk, first }: { talk: (typeof TALKS)[number]; first: boolean }) {
  const [open, setOpen] = React.useState(first);
  const id = `${talk.id}-row`;
  return (
    <li className="dayone-person border-t border-(--dayone-line)" data-open={open || undefined}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="dayone-person-row">
          <span className="dayone-person-figure">
            <span className="dayone-h3 block tabular-nums">{talk.figure}</span>
            <span className="dayone-small block text-(--dayone-muted)">{talk.counts}</span>
          </span>
          <span className="dayone-title">{talk.speaker}</span>
          <span className="dayone-small text-(--dayone-muted) @max-4xl:hidden">{talk.who}</span>
          <span className="dayone-small text-(--dayone-muted) tabular-nums @max-4xl:hidden">{talk.when}</span>
          <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2} className="dayone-turn" aria-hidden />
        </button>
      </h3>
      <div id={id} className="dayone-fold" data-open={open || undefined}>
        <div>
          <div className="dayone-person-talk">
            <p className="dayone-small mb-3 text-(--dayone-muted) @4xl:hidden">{talk.who}</p>
            <p className="dayone-title">{talk.title}</p>
            <p className="dayone-body mt-1 max-w-[36em]">{talk.about}</p>
            <a href={`#${talk.id}`} onClick={() => showTalk(talk.id)} className="dayone-link dayone-small mt-2 inline-block py-1">
              {talk.when}, in the timetable
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}
