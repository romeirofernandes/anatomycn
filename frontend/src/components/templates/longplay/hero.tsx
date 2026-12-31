"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { TheTurntable } from "@/components/anatomy/the-turntable/the-turntable";
import { FeedButton } from "@/components/templates/longplay/feed-button";
import { RECORDS } from "@/components/templates/longplay/records";
import "@/components/templates/longplay/longplay.css";

const LATEST = RECORDS.slice(0, 4);

export function Hero() {
  const [record, setRecord] = React.useState(LATEST[0]);
  const [spinning, setSpinning] = React.useState(true);

  const putOn = (next: (typeof LATEST)[number]) => {
    setRecord(next);
    setSpinning(true);
  };

  return (
    <section id="top" aria-labelledby="longplay-hero" className="longplay overflow-hidden">
      <div className="mx-auto max-w-[1680px] px-5 pt-8 pb-12 md:px-8 md:pt-8 lg:pb-14">
        <h1 id="longplay-hero" className="longplay-wide longplay-rise text-[clamp(2.4rem,11.4vw,5rem)] text-balance md:text-[clamp(4rem,7.15vw,7.6rem)]">
          One record, told by someone who made it
        </h1>

        <div className="mt-7 grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          <div className="longplay-rise relative lg:col-span-5 lg:col-start-1 lg:row-start-1" style={{ "--longplay-turn": 1 } as React.CSSProperties}>
            <p className="max-w-[46ch] text-lg text-pretty md:text-xl md:leading-normal">
              Longplay is a podcast. Every other Friday, Ines Okafor and Dov Marsh sit down with a drummer, a tape operator or
              whoever took the photograph, and go through one record they worked on.
            </p>
            <div className="mt-6">
              <FeedButton />
            </div>
          </div>

          <div className="longplay-rise -mx-5 lg:pointer-events-none lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:-mt-20 lg:-mr-24 lg:-mb-8 lg:ml-0 lg:[&_svg]:pointer-events-auto" style={{ "--longplay-turn": 2 } as React.CSSProperties}>
            <div key={record.episode} className="longplay-swap">
              <TheTurntable theme="dark" title={record.title} artist={record.artist} brand="Longplay" accent={record.label} playing={spinning} />
            </div>
          </div>

          <div className="longplay-rise relative lg:col-span-5 lg:col-start-1 lg:row-start-2" style={{ "--longplay-turn": 3 } as React.CSSProperties}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-bold">Put one on</h2>
              <button type="button" onClick={() => setSpinning(!spinning)} className="flex min-h-11 cursor-pointer items-center gap-2">
                <HugeiconsIcon icon={spinning ? PauseIcon : PlayIcon} size={18} strokeWidth={2} aria-hidden="true" />
                {spinning ? "Stop the deck" : "Start the deck"}
              </button>
            </div>
            <ul>
              {LATEST.map((one) => {
                const on = one === record;
                return (
                  <li key={one.episode}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => putOn(one)}
                      className={`flex min-h-12 w-full cursor-pointer items-center gap-3 text-start ${on ? "text-(--longplay-red)" : "hover:text-(--longplay-red)"}`}
                    >
                      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full" style={{ background: one.label }}>
                        <span className="size-1.5 rounded-full bg-(--longplay-ink)" />
                      </span>
                      <span className="longplay-wide text-lg md:text-xl">{one.title}</span>
                      <span aria-hidden="true" className="longplay-leader" />
                      <span className="tabular-nums">{one.length}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p aria-live="polite" className="mt-3 text-pretty text-(--longplay-quiet)">
              Episode {record.episode}: {record.guest}, {record.job}, on the {record.year} record by {record.artist}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
