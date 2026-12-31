"use client";

import { showTalk, TALKS } from "@/components/templates/dayone/timetable-view";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Fourteen people who have done it";
const TEXT = "None of them sells a course. Each one brings the numbers from their own company.";

const surname = (name: string) => name.split(" ").at(-1)!;
const INDEX = [...TALKS].sort((a, b) => surname(a.speaker).localeCompare(surname(b.speaker)));

export function Speakers() {
  return (
    <section id="speakers" aria-labelledby="dayone-speakers" className="dayone bg-(--dayone-light-3)">
      <div className="dayone-wrap dayone-section grid gap-x-8 gap-y-10 @4xl:grid-cols-12">
        <div className="@4xl:col-span-4">
          <h2 id="dayone-speakers" className="dayone-h2">
            {HEADING}
          </h2>
          <p className="dayone-body mt-4 max-w-[22em] text-(--dayone-muted)">{TEXT}</p>
        </div>
        <ul className="grid gap-x-8 @2xl:grid-flow-col @2xl:grid-cols-2 @2xl:grid-rows-7 @4xl:col-span-8">
          {INDEX.map((talk) => (
            <li key={talk.id} className="border-t border-(--dayone-line) pt-3.5 pb-5">
              <h3 className="dayone-h3">{talk.speaker}</h3>
              <p className="dayone-small text-(--dayone-muted)">{talk.who}</p>
              <p className="dayone-small mt-2">
                <a href={`#${talk.id}`} onClick={() => showTalk(talk.id)} className="dayone-link">
                  {talk.title}
                </a>
                <span className="text-(--dayone-muted) tabular-nums">, {talk.when}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
