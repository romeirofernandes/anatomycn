"use client";

import * as React from "react";
import { motion, useReducedMotion, useTransform } from "motion/react";
import { useProgress } from "@/components/templates/motion/progress";
import "@/components/templates/longplay/longplay.css";

const HOSTS = [
  {
    asks: "Ines asks about the room.",
    name: "Ines Okafor",
    was: "Session cellist, 2006 to 2019",
    words:
      "Ines has played on about ninety records and is named on thirty. That is where the show came from: a list of people who were in the room and not on the sleeve. Ines finds the guests, usually by ringing somebody’s old bandmate.",
  },
  {
    asks: "Dov asks who paid.",
    name: "Dov Marsh",
    was: "Ran a record shop until the lease ended",
    words:
      "Dov sold second-hand records for eleven years and can tell you what most of them cost to make. Dov does the reading, edits the episodes and has never once agreed with Ines about a drum sound.",
  },
];

/** Two voices, one in each speaker: each question comes in from its own side. */
export function Hosts() {
  const heading = React.useRef<HTMLHeadingElement>(null);
  const still = useReducedMotion();
  const near = useProgress(heading, ["start end", "start 0.8"]);
  const left = useTransform(near, [0, 1], ["-14%", "0%"]);
  const right = useTransform(near, [0, 1], ["14%", "0%"]);

  return (
    <section id="hosts" aria-labelledby="longplay-hosts" data-side="b" className="longplay overflow-x-clip pt-10 lg:pt-14">
      <div className="longplay-wrap">
        <h2 ref={heading} id="longplay-hosts" className="longplay-h2 longplay-grid gap-y-1 md:grid-cols-2">
          {HOSTS.map((host, i) => (
            <motion.span key={host.name} style={still ? undefined : { x: i ? right : left }} className="lg:col-span-6">
              {host.asks}{" "}
            </motion.span>
          ))}
        </h2>
        <div className="longplay-grid mt-8 gap-y-10 md:grid-cols-2 lg:mt-10">
          {HOSTS.map((host) => (
            <article key={host.name} className="longplay-ruled lg:col-span-6">
              <h3 className="longplay-h3">{host.name}</h3>
              <p className="text-(--longplay-quiet)">{host.was}</p>
              <p className="mt-4 max-w-[58ch] text-pretty">{host.words}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
