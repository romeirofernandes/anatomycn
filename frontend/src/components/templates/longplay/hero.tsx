"use client";

import * as React from "react";
import { TheTurntable } from "@/components/anatomy/the-turntable/the-turntable";
import { readNotes, toggleDeck, useDeck } from "@/components/templates/longplay/deck";
import { DeckButtons } from "@/components/templates/longplay/deck-buttons";
import { FeedButton } from "@/components/templates/longplay/feed-button";
import { labelOf } from "@/components/templates/longplay/records";
import "@/components/templates/longplay/longplay.css";

/** the size of each groove: close together where the song is loud, wide apart between songs */
const GROOVES = [66, 71, 75, 78, 86, 91, 95, 98, 107, 113, 118, 122, 132, 139];

export function Hero() {
  const record = useDeck((deck) => deck.record);

  return (
    <section aria-labelledby="longplay-hero" className="longplay relative isolate overflow-hidden">
      <div className="longplay-wrap longplay-grid items-center gap-y-6 pt-8 md:pt-10 lg:pt-6">
        <div className="lg:col-span-6">
          <h1 id="longplay-hero" className="longplay-h1">
            One record, told by someone who made it
          </h1>
          <p className="longplay-lead mt-6 max-w-[46ch] text-(--longplay-quiet)">
            Longplay is a podcast. Every other Friday, Ines Okafor and Dov Marsh go through one record with a drummer, a tape
            operator or whoever took the photograph.
          </p>
          <div className="mt-8">
            <FeedButton kind="primary" />
          </div>
        </div>
        <Deck />
      </div>

      <div className="longplay-wrap longplay-grid mt-6 gap-y-4 lg:mt-10">
        <div key={record.episode} className="longplay-ruled longplay-new flex items-start gap-3 lg:col-span-4">
          <span aria-hidden="true" className="longplay-disc mt-0.75" style={labelOf(record)} />
          <div>
            <h2 className="longplay-h3">{record.title}</h2>
            <p className="text-(--longplay-quiet)">
              {record.artist}, {record.year}
            </p>
          </div>
        </div>
        <p className="longplay-ruled-wide lg:col-span-4">
          <a href={`#episode-${record.episode}`} onClick={() => readNotes(record.episode)} className="longplay-link">
            Episode {record.episode}
          </a>
          , with {record.guest}, {record.job}
        </p>
        <div className="longplay-ruled-wide flex items-start justify-between gap-4 lg:col-span-4">
          <p className="longplay-small text-balance text-(--longplay-quiet)">The deck is only for show. To listen, copy the feed address.</p>
          <DeckButtons className="-me-3" />
        </div>
      </div>
    </section>
  );
}

function Deck() {
  const record = useDeck((deck) => deck.record);
  const spinning = useDeck((deck) => deck.spinning);
  const deck = React.useRef<HTMLDivElement>(null);
  const on = React.useRef(record);

  // a new record: the arm lifts and comes down again, as if it had been pressed
  React.useEffect(() => {
    if (on.current === record) return;
    on.current = record;
    deck.current?.querySelector('[data-hot="press"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, [record]);

  return (
    <div
      ref={deck}
      // a press on the deck does what the stop button does, so the two never disagree
      onClickCapture={(event) => {
        if (!event.nativeEvent.isTrusted || !(event.target as Element).closest("svg g")) return;
        event.stopPropagation();
        toggleDeck();
      }}
      className="longplay-deck lg:col-span-6"
    >
      <svg viewBox="-150 -150 300 300" aria-hidden="true" className="longplay-grooves">
        {GROOVES.map((r) => (
          <circle key={r} r={r} opacity={(150 - r) / 90} />
        ))}
      </svg>
      <TheTurntable theme="dark" title={record.title} artist={record.artist} brand="Longplay" accent={record.label} playing={spinning} />
    </div>
  );
}
