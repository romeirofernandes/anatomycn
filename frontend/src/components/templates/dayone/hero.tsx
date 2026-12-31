"use client";

import * as React from "react";
import { motion, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { FlapBoard } from "@/components/anatomy/flap-board/flap-board";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { Logo } from "@/components/templates/dayone/logo";
import { useProgress } from "@/components/templates/motion/progress";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Two days for people about to start a company";
const TEXT =
  "16 and 17 September 2027 in Leipzig. Fourteen talks by people who have done it, with the invoices, the emails and the mistakes.";

/** up to 28 characters each, wrapped over three rows of the board */
const BOARD = { title: "Thursday", messages: ["08:30 Doors open", "09:30 Quit slowly", "12:00 Year one costs", "19:00 Dinner for 40"] };

const FACTS = [
  { term: "One stage", fact: "420 seats, and every talk recorded" },
  { term: "Open desks", fact: "A lawyer, a tax adviser and a notary" },
  { term: "From €290", fact: "VAT and lunch on both days included" },
];

/* from the sun outwards */
const DAWN = ["#ffc48f", "#ffb27a", "#f3b8a6", "#8f93c4", "#2f4a8c", "#0c1630", "#0c1630", "#0c1630"];

/** how far through the hero the board is sent on to its next line */
const TURNS = [0.12, 0.38];

export function Hero() {
  const section = React.useRef<HTMLElement>(null);
  const board = React.useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const progress = useProgress(section, ["start start", "end start"]);

  // the whole sky is one tall picture that is drawn up past its frame, and the sun with it
  const sky = useTransform(progress, [0, 0.42], ["0%", still ? "0%" : "-20%"]);
  const spread = useTransform(progress, [0, 0.42], [1, still ? 1 : 1.35]);
  const sun = useTransform(progress, [0, 0.42], ["0%", still ? "0%" : "-125%"]);
  const day = useTransform(progress, [0.05, 0.42], [0, still ? 0 : 0.8]);
  const shadow = useTransform(progress, [0, 0.42], [1, still ? 1 : 0.42]);

  useMotionValueEvent(progress, "change", (now) => {
    const before = progress.getPrevious() ?? 0;
    // pressing a flap is how the board is told to turn
    if (!still && TURNS.some((at) => before < at && now >= at)) {
      board.current?.querySelector("[data-hot=press]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
  });

  return (
    <section ref={section} id="top" aria-labelledby="dayone-name" className="dayone dayone-hero dayone-ground">
      <div className="dayone-scene">
        <div data-dayone-night className="dayone-sky">
          <motion.div className="dayone-dawn" style={{ y: sky, scale: spread }}>
            <TextureGradient colors={DAWN} shape="radial" surface="grain" origin={[0.76, 0.625]} spread={0.56} className="h-full" style={{ background: "#0c1630" }} />
          </motion.div>
          <motion.div className="dayone-morning" style={{ opacity: day }} />
          <motion.div className="dayone-sun" style={{ y: sun }} />
          <div className="dayone-wrap dayone-dark dayone-sky-name">
            <Logo />
          </div>
        </div>

        <div className="dayone-stand">
          <div ref={board} className="dayone-board">
            <motion.div className="dayone-long-shadow" style={{ scaleX: shadow }} />
            <FlapBoard theme="light" title={BOARD.title} messages={BOARD.messages} accent="#ff8437" />
          </div>
        </div>

        <div className="dayone-wrap relative">
          <div className="grid gap-x-8 gap-y-5 @4xl:grid-cols-12">
            <h1 id="dayone-name" className="dayone-h1 @4xl:col-span-8">
              {HEADING}
            </h1>
            <div className="@4xl:col-span-4 @4xl:pt-1.5">
              <p className="dayone-lead text-(--dayone-muted)">{TEXT}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#tickets" className="dayone-button dayone-primary">
                  Choose a ticket
                </a>
                <a href="#timetable" className="dayone-button dayone-secondary">
                  Read the timetable
                </a>
              </div>
            </div>
          </div>
          <dl className="mt-10 grid gap-x-8 gap-y-4 border-t border-(--dayone-line) pt-5 pb-12 @2xl:grid-cols-3 @4xl:mt-8 @4xl:pb-8">
            {FACTS.map(({ term, fact }) => (
              <div key={term} className="@6xl:flex @6xl:gap-3">
                <dt className="dayone-label whitespace-nowrap">{term}</dt>
                <dd className="dayone-small text-(--dayone-muted)">{fact}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
