"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { NextIcon, PlayIcon, PreviousIcon, StopIcon } from "@hugeicons/core-free-icons";
import { skip, toggleDeck, useDeck } from "@/components/templates/longplay/deck";

/** Previous, stop or start, next. They work the turntable in the hero, wherever they are put. */
export function DeckButtons({ className = "" }: { className?: string }) {
  const spinning = useDeck((deck) => deck.spinning);
  return (
    <div role="group" aria-label="Turntable" className={`flex [&_path]:fill-current ${className}`}>
      <button type="button" aria-label="Previous record" onClick={() => skip(-1)} className="longplay-icon-button longplay-previous">
        <HugeiconsIcon icon={PreviousIcon} size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <button type="button" aria-label={spinning ? "Stop the deck" : "Start the deck"} onClick={toggleDeck} className="longplay-icon-button">
        <span className="longplay-swap">
          <HugeiconsIcon icon={StopIcon} size={20} strokeWidth={1.75} aria-hidden="true" data-off={!spinning} />
          <HugeiconsIcon icon={PlayIcon} size={20} strokeWidth={1.75} aria-hidden="true" data-off={spinning} />
        </span>
      </button>
      <button type="button" aria-label="Next record" onClick={() => skip(1)} className="longplay-icon-button">
        <HugeiconsIcon icon={NextIcon} size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
