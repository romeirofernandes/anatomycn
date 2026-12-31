"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import "@/components/templates/longplay/longplay.css";

export function Letter() {
  const [sentTo, setSentTo] = React.useState("");

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSentTo(String(new FormData(event.currentTarget).get("email")));
  };

  return (
    <section id="letter" aria-labelledby="longplay-letter" data-side="label" className="longplay py-14 lg:py-20">
      <div className="longplay-wrap">
        <div className="longplay-grid items-center gap-y-6">
          <div className="lg:col-span-6">
            <h2 id="longplay-letter" className="longplay-h2">
              Liner notes, by email
            </h2>
            <p className="mt-2 max-w-[48ch] text-pretty">
              Who played what, the photographs we were lent and the parts Dov cut. One with each episode, free.
            </p>
          </div>

          <div className="longplay-swap lg:col-span-6">
            <form onSubmit={submit} data-off={Boolean(sentTo)} inert={Boolean(sentTo)} className="flex flex-wrap gap-2">
              <label htmlFor="longplay-email" className="sr-only">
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
                className="longplay-field min-w-0 flex-1 basis-44"
              />
              <button type="submit" data-kind="ink" className="longplay-button">
                Send me them
              </button>
            </form>
            <p role="status" data-off={!sentTo} className="flex items-center gap-2 [overflow-wrap:anywhere]">
              {sentTo ? (
                <>
                  <HugeiconsIcon icon={Tick02Icon} size={20} strokeWidth={2} aria-hidden="true" className="flex-none" />
                  The next one goes to {sentTo} on Friday.
                </>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
