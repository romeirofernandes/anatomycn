"use client";

import * as React from "react";
import { motion, useReducedMotion, useTransform } from "motion/react";
import { FeedButton } from "@/components/templates/longplay/feed-button";
import { useProgress } from "@/components/templates/motion/progress";
import "@/components/templates/longplay/longplay.css";

const CREDITS = [
  { job: "Asked by", who: "Ines Okafor and Dov Marsh" },
  { job: "Recorded at", who: "Pell Street, Leeds, above a dry cleaner’s" },
  { job: "Mixed by", who: "Hanne Lisgaard" },
  { job: "Clearances by", who: "Owusu Reddick" },
  { job: "Theme", who: "Ines, four cellos, one take" },
];

const COLUMNS = [
  {
    title: "The show",
    links: [
      { label: "Episodes", href: "#episodes" },
      { label: "Hosts", href: "#hosts" },
      { label: "Tapings", href: "#tapings" },
      { label: "Membership", href: "#membership" },
    ],
  },
  {
    title: "Write to us",
    links: [
      { label: "I worked on a record", href: "mailto:guests@longplay.example" },
      { label: "You got something wrong", href: "mailto:corrections@longplay.example" },
      { label: "Anything else", href: "mailto:hello@longplay.example" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="longplay overflow-hidden pt-16 lg:pt-24">
      <div className="longplay-wrap">
        <div className="longplay-grid gap-y-10 sm:grid-cols-2">
          <div className="longplay-ruled sm:col-span-2 lg:col-span-6">
            <h2 className="longplay-label">Longplay is</h2>
            <dl className="mt-3">
              {CREDITS.map((credit) => (
                <div key={credit.job} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 py-1">
                  <dt className="text-(--longplay-quiet)">{credit.job}</dt>
                  <dd>{credit.who}</dd>
                </div>
              ))}
            </dl>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="longplay-ruled lg:col-span-3">
              <h2 className="longplay-label">{column.title}</h2>
              <ul className="mt-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="inline-flex min-h-8.5 items-center text-(--longplay-quiet) transition-colors duration-150 hover:text-(--longplay-ink)">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="longplay-grid mt-12 items-end gap-y-8 lg:mt-16">
          <div className="lg:col-span-6">
            <FeedButton />
          </div>
          <div className="longplay-small text-(--longplay-quiet) lg:col-span-6">
            <p>Clips are cleared with whoever owns them.</p>
            <p>© 2026 Longplay.</p>
          </div>
        </div>
      </div>
      <RunOut />
    </footer>
  );
}

/** The end of the side: the last grooves, and what somebody scratched between them. It turns as the page runs out. */
function RunOut() {
  const box = React.useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const end = useProgress(box, ["start end", "end end"]);
  const rotate = useTransform(end, [0, 1], [-26, 0]);
  return (
    <div ref={box} className="longplay-runout">
      <p className="sr-only">Scratched in the run-out: “Now play the other side.”</p>
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r={99.6} className="longplay-runout-disc" />
        {[96.5, 95.5, 94.5, 93.2, 91.4, 89, 78, 75].map((r) => (
          <circle key={r} r={r} />
        ))}
      </svg>
      <motion.svg viewBox="-100 -100 200 200" aria-hidden="true" style={still ? undefined : { rotate }}>
        <defs>
          <path id="longplay-runout" d="M-82 0A82 82 0 0 1 82 0" />
        </defs>
        <text>
          <textPath href="#longplay-runout" startOffset="50%" textAnchor="middle">
            Now play the other side
          </textPath>
        </text>
      </motion.svg>
    </div>
  );
}
