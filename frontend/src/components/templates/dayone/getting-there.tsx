"use client";

import * as React from "react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlatformTrain } from "@/components/anatomy/platform-train/platform-train";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Come by train";
const DIRECTIONS = "East exit, then twelve minutes on foot along the old goods line. The hall has a yellow door.";

/** `sign` is what the platform sign shows for the journey, up to 20 characters */
const CITIES = [
  { name: "Berlin", time: "1 h 15", sign: "About 1 h 15 min", advice: "Leave by 06:50 on Thursday and you are here for coffee at 08:30." },
  { name: "Dresden", time: "1 h 10", sign: "About 1 h 10 min", advice: "Leave by 06:55 on Thursday and you are here for coffee at 08:30." },
  { name: "Frankfurt", time: "3 h", sign: "About 3 hours", advice: "Come on Wednesday evening, or leave by 05:00 and sleep on the way." },
  { name: "Munich", time: "3 h 15", sign: "About 3 h 15 min", advice: "Come on Wednesday evening. The first talk is at 09:30." },
  { name: "Prague", time: "3 h 30", sign: "Change in Dresden", advice: "Change in Dresden, and come on Wednesday evening." },
  { name: "Airport", time: "15 min", sign: "About 15 minutes", advice: "The airport has its own station. Land by 07:15 to make coffee at 08:30." },
];

export function GettingThere() {
  const [city, setCity] = React.useState(CITIES[0]);

  return (
    <section id="getting-there" aria-labelledby="dayone-getting-there" className="dayone overflow-hidden bg-(--dayone-white) text-(--dayone-black)">
      <div className="px-4 pt-20 md:px-8 md:pt-28">
        <h2 id="dayone-getting-there" className="dayone-display text-7xl md:text-8xl lg:text-9xl">
          {HEADING}
        </h2>

        <div className="mt-8 grid items-center gap-x-8 lg:grid-cols-12">
          <div className="mx-auto w-full max-w-[860px] lg:col-span-7 lg:-ml-10 lg:w-[calc(100%+2.5rem)]">
            <PlatformTrain
              theme="light"
              accent="#0b3fc4"
              brand="Day One"
              heading={`From ${city.name}`}
              destination="Leipzig"
              status={city.sign}
              arrived="Walk 12 minutes"
              station="Gleishalle 7"
            />
          </div>

          <div className="lg:col-span-5">
            <fieldset>
              <legend className="font-bold">Where are you coming from?</legend>
              <div className="mt-3">
                {CITIES.map((entry) => (
                  <label
                    key={entry.name}
                    className="dayone-display flex cursor-pointer items-baseline justify-between px-3 py-2 text-4xl transition-colors duration-150 has-checked:bg-(--dayone-yellow) md:text-5xl"
                  >
                    <input
                      type="radio"
                      name="dayone-city"
                      className="sr-only"
                      checked={entry === city}
                      onChange={() => setCity(entry)}
                    />
                    <span>{entry.name}</span>
                    <span className="tabular-nums">{entry.time}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p role="status" className="mt-5 min-h-[3em] max-w-[34em] text-pretty">
              {city.advice}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 flex items-center gap-6 bg-(--dayone-black) px-4 py-8 text-(--dayone-yellow) md:gap-10 md:px-8">
        <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2.5} className="size-16 shrink-0 md:size-28" aria-hidden />
        <p className="dayone-display max-w-[20em] text-3xl text-(--dayone-white) md:text-4xl lg:text-6xl">{DIRECTIONS}</p>
      </div>
    </section>
  );
}
