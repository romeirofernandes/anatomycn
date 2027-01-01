"use client";

import * as React from "react";
import { DeskBell } from "@/components/anatomy/desk-bell/desk-bell";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { ButtonLink } from "@/components/templates/frontdesk/button";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "Somebody should get that.",
  body: "Frontdesk is an AI agent that answers your phone, chat and email from the help docs you already have. When a customer needs a person, it fetches one.",
  start: "Set up a desk",
  ring: "Ring the bell",
};

/** what the card says after each ring, then round again */
const REPLIES = ["How can we help?", "Nights included", "Sundays too", "60p if it’s sorted", "A person? Of course"];

const SILK = ["#38060f", "#3b0711", "#470a16", "#741a2c", "#b04a5d"];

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
    <section id="top" aria-labelledby="frontdesk-hero" className="frontdesk frontdesk-hero bg-(--frontdesk-paper)">
      <TextureGradient colors={SILK} shape="linear" surface="silk" angle={90} speed={0.6} className="frontdesk-dark frontdesk-hero-silk">
        <div className="frontdesk-wrap my-auto flex flex-col items-center pt-32 text-center text-white lg:pt-[clamp(7.5rem,17svh,10rem)]">
          <h1 id="frontdesk-hero" className="frontdesk-h1">
            {COPY.title}
          </h1>
          <p className="frontdesk-lead mt-6 max-w-[37rem] text-(--frontdesk-pink)">{COPY.body}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <ButtonLink look="light" href="#start">
              {COPY.start}
            </ButtonLink>
            <button type="button" onClick={ring} className="frontdesk-press frontdesk-link frontdesk-label min-h-11">
              {COPY.ring}
            </button>
          </div>
        </div>
      </TextureGradient>

      <div ref={stage} onClick={answer} className="frontdesk-hero-bell relative mx-auto">
        <DeskBell sign="Ring for help" reply={REPLIES[rings % REPLIES.length]} note="Day and night" brand="Frontdesk" accent="#5c0f1d" />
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
