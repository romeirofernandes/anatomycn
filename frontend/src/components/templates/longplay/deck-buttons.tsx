"use client";

import type * as React from "react";
import { skip, toggleDeck, useDeck } from "@/components/templates/longplay/deck";

/* drawn on whole pixels at the size they're shown, so the bars and squares have hard edges */
const Icon = ({ d, ...rest }: { d: string } & React.SVGProps<SVGSVGElement>) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...rest}>
    <path d={d} />
  </svg>
);

const PREVIOUS = "M4 4h2v12H4zM16 4v12L7 10z";
const NEXT = "M14 4h2v12h-2zM4 4v12l9-6z";
const STOP = "M5 5h10v10H5z";
const PLAY = "M6 4v12l10-6z";

/** Previous, stop or start, next. They work the turntable in the hero, wherever they are put. */
export function DeckButtons({ className = "" }: { className?: string }) {
  const spinning = useDeck((deck) => deck.spinning);
  return (
    <div role="group" aria-label="Turntable" className={`flex ${className}`}>
      <button type="button" aria-label="Previous record" onClick={() => skip(-1)} className="longplay-icon-button longplay-previous">
        <Icon d={PREVIOUS} />
      </button>
      <button type="button" aria-label={spinning ? "Stop the deck" : "Start the deck"} onClick={toggleDeck} className="longplay-icon-button">
        <span className="longplay-swap">
          <Icon d={STOP} data-off={!spinning} />
          <Icon d={PLAY} data-off={spinning} />
        </span>
      </button>
      <button type="button" aria-label="Next record" onClick={() => skip(1)} className="longplay-icon-button">
        <Icon d={NEXT} />
      </button>
    </div>
  );
}
