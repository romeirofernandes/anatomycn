"use client";

import { readNotes } from "@/components/templates/longplay/deck";
import "@/components/templates/longplay/longplay.css";

const QUOTE = {
  words:
    "She had a cold and we had the room until six. I told her I was only setting a level, and I let the tape run. That is the take. She found out in March, when her mother rang to say it was on the radio.",
  who: "Pauline Achterberg",
  what: "Engineer on Cold Store, by Mirelle and the Kin",
  at: "41:07",
  episode: 59,
};

export function Quote() {
  return (
    <section aria-label={`From episode ${QUOTE.episode}`} className="longplay pt-20 lg:pt-32">
      <figure className="longplay-wrap longplay-grid gap-y-8">
        <p className="longplay-minute -ms-[0.03em] text-(--longplay-red) lg:col-span-4 lg:pt-2">
          <span className="sr-only">Said at </span>
          {QUOTE.at}
        </p>
        <div className="lg:col-span-8">
          <blockquote className="longplay-quote max-w-[54ch] -indent-[0.42em]">“{QUOTE.words}”</blockquote>
          <figcaption className="mt-6">
            <p className="longplay-label">{QUOTE.who}</p>
            <p className="text-(--longplay-quiet)">{QUOTE.what}</p>
            <a href={`#episode-${QUOTE.episode}`} onClick={() => readNotes(QUOTE.episode)} className="longplay-link inline-flex min-h-11 items-center">
              Read the notes for episode {QUOTE.episode}
            </a>
          </figcaption>
        </div>
      </figure>
    </section>
  );
}
