"use client";

import { Crate } from "@/components/templates/longplay/crate";
import { readNotes, useDeck } from "@/components/templates/longplay/deck";
import { DeckButtons } from "@/components/templates/longplay/deck-buttons";
import { FeedButton } from "@/components/templates/longplay/feed-button";
import { labelOf } from "@/components/templates/longplay/records";
import { Resize } from "@/components/templates/motion/resize";
import "@/components/templates/longplay/longplay.css";

export function Hero() {
  const record = useDeck((deck) => deck.record);

  return (
    <section aria-labelledby="longplay-hero" className="longplay longplay-hero relative isolate overflow-hidden">
      <div className="longplay-wrap pt-6 lg:pt-[clamp(1.25rem,3svh,3.5rem)]">
        <h1 id="longplay-hero" className="longplay-h1">
          One record, told by someone who made it
        </h1>
        <div className="longplay-grid mt-5 gap-y-6 lg:mt-[clamp(1.5rem,2.7svh,2.5rem)]">
          <p className="longplay-lead max-w-[58ch] lg:col-span-8 text-(--longplay-quiet)">
            Longplay is a podcast. Every other Friday, Ines Okafor and Dov Marsh go through one record with a drummer, a tape
            operator or whoever took the photograph.
          </p>
          <div className="lg:col-span-4">
            <FeedButton kind="primary" />
          </div>
        </div>
      </div>

      <Crate />

      <div className="longplay-counter">
        <Resize className="longplay-wrap">
          <div className="longplay-grid items-start gap-y-4 pt-5 pb-8 lg:pt-6 lg:pb-9">
            <div key={record.episode} className="longplay-new flex items-start gap-3 lg:col-span-4">
              <span aria-hidden="true" className="longplay-disc mt-0.75" style={labelOf(record)} />
              <div>
                <h2 className="longplay-h3">{record.title}</h2>
                <p className="text-(--longplay-quiet)">
                  {record.artist}, {record.year}
                </p>
              </div>
            </div>
            <p key={`guest-${record.episode}`} className="longplay-new lg:col-span-4">
              <a href={`#episode-${record.episode}`} onClick={() => readNotes(record.episode)} className="longplay-link">
                Episode {record.episode}
              </a>
              , with {record.guest}, {record.job}
            </p>
            <div className="flex items-start justify-between gap-4 lg:col-span-4">
              <p className="longplay-small text-balance text-(--longplay-quiet)">The deck is only for show. To listen, copy the feed address.</p>
              <DeckButtons className="-me-3 lg:-mt-2.5" />
            </div>
          </div>
        </Resize>
      </div>
    </section>
  );
}
