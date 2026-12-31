"use client";

import * as React from "react";
import { Mailbox } from "@/components/anatomy/mailbox/mailbox";
import "@/components/templates/longplay/longplay.css";

export function LinerNotes() {
  const [name, setName] = React.useState("");
  const [sentTo, setSentTo] = React.useState("");

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSentTo(String(new FormData(event.currentTarget).get("email")));
  };

  return (
    <section id="liner-notes" aria-labelledby="longplay-liner-notes" data-surface="bone" className="longplay overflow-hidden">
      <div className="mx-auto grid max-w-[1680px] items-center gap-x-8 px-5 pt-20 md:px-8 lg:grid-cols-12 lg:pt-12 lg:pb-12">
        <div className="lg:col-span-5">
          <h2 id="longplay-liner-notes" className="longplay-wide text-[clamp(2.3rem,4.6vw,4.75rem)] text-balance">
            Liner notes, by post
          </h2>
          <p className="mt-5 max-w-[46ch] text-lg text-pretty">
            Well, by email. One goes out with each episode: who played what, the photographs we were lent, and the parts Dov cut.
            It is free and there is nothing for sale in it.
          </p>

          <form onSubmit={submit} className="mt-8 grid max-w-lg gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="longplay-first-name" className="font-bold">
                First name
              </label>
              <input
                id="longplay-first-name"
                name="name"
                autoComplete="given-name"
                required
                maxLength={12}
                placeholder="Sam"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="longplay-field mt-2"
              />
            </div>
            <div>
              <label htmlFor="longplay-email" className="font-bold">
                Email
              </label>
              <input
                id="longplay-email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                required
                placeholder="sam@example.com"
                className="longplay-field mt-2"
              />
            </div>
            <button type="submit" className="longplay-button sm:col-span-2 sm:justify-self-start">
              Send me the notes
            </button>
            <p role="status" className="min-h-[3em] text-pretty text-(--longplay-quiet) [overflow-wrap:anywhere] sm:col-span-2">
              {sentTo ? `Done. The next one goes to ${sentTo} on Friday.` : "Every other Friday. The link to stop is at the top, not the bottom."}
            </p>
          </form>
        </div>

        <div className="-mx-5 lg:col-span-7 lg:-mr-16 lg:ml-0">
          <Mailbox
            key={sentTo}
            theme="light"
            accent="#ff4320"
            name={name.trim() || "Your name"}
            message={sentTo ? "See you on Friday" : "Liner notes, episode 61"}
            note="From Ines and Dov"
          />
        </div>
      </div>
    </section>
  );
}
