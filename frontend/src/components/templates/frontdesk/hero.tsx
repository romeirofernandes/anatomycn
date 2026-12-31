"use client";

import * as React from "react";
import { DeskBell } from "@/components/anatomy/desk-bell/desk-bell";
import { ButtonLink } from "@/components/templates/frontdesk/button";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: ["Somebody", "should get that."],
  body: "Frontdesk is an AI agent that answers your phone, chat and email from the help docs you already have. When a customer needs a person, it fetches one.",
  start: "Start with 50 free",
  ring: "Ring the bell",
};

/** what the card says after each ring; the last one stays */
const REPLIES = ["How can we help?", "Hello again", "Yes, still here", "It does work", "Once is plenty", "Other guests, please"];

/** how long the card takes to drop back into its slot */
const CARD_DOWN = 380;

export function Hero() {
  const [rings, setRings] = React.useState(0);
  const stage = React.useRef<HTMLDivElement>(null);
  const audio = React.useRef<AudioContext>(null);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const answer = (event: React.MouseEvent) => {
    if (!(event.target as Element).closest("[data-hot]")) return;
    ding((audio.current ??= new AudioContext()));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRings((count) => count + 1), CARD_DOWN);
  };

  // the bell is a drawing, so the keyboard reaches it through this button
  const ring = () => stage.current?.querySelector('[data-hot="press"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

  return (
    <section id="top" aria-labelledby="frontdesk-hero" className="frontdesk overflow-hidden bg-(--frontdesk-pink) text-(--frontdesk-oxblood)">
      <div className="frontdesk-wrap relative pt-6 lg:min-h-[min(54rem,calc(100svh-5rem))] lg:pt-8">
        <h1
          id="frontdesk-hero"
          className="frontdesk-enter text-[13.4vw] lg:text-[min(10.4vw,9.75rem)] leading-[0.93] font-extrabold tracking-[-0.055em]"
        >
          {COPY.title.map((line) => (
            <span key={line} className="block">
              {line}{" "}
            </span>
          ))}
        </h1>

        <div className="frontdesk-enter mt-8 max-w-[25rem] lg:absolute lg:bottom-16 lg:mt-0" style={{ "--frontdesk-step": 1 } as React.CSSProperties}>
          <p className="text-xl leading-[1.45] font-medium text-pretty">{COPY.body}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="#start">{COPY.start}</ButtonLink>
            <button type="button" onClick={ring} className="frontdesk-press frontdesk-link min-h-12 text-lg font-semibold">
              {COPY.ring}
            </button>
          </div>
        </div>

        <div
          ref={stage}
          onClick={answer}
          className="frontdesk-enter -mx-[8vw] mt-4 lg:absolute lg:-right-14 lg:-bottom-20 lg:mx-0 lg:mt-0 lg:w-[min(62vw,56rem)]"
          style={{ "--frontdesk-step": 2 } as React.CSSProperties}
        >
          <DeskBell sign="Ring for help" reply={REPLIES[Math.min(rings, REPLIES.length - 1)]} note="Day and night" brand="Frontdesk" accent="#74101f" />
        </div>
      </div>
    </section>
  );
}

/** a small brass bell: the note, two overtones that don't quite agree, and a quick fade */
function ding(audio: AudioContext) {
  const now = audio.currentTime;
  [
    { pitch: 2093, loud: 0.08, length: 1.4 },
    { pitch: 4220, loud: 0.035, length: 0.8 },
    { pitch: 6480, loud: 0.015, length: 0.35 },
  ].forEach(({ pitch, loud, length }) => {
    const tone = new OscillatorNode(audio, { frequency: pitch });
    const volume = new GainNode(audio, { gain: loud });
    volume.gain.exponentialRampToValueAtTime(0.0001, now + length);
    tone.connect(volume).connect(audio.destination);
    tone.start(now);
    tone.stop(now + length);
  });
}
