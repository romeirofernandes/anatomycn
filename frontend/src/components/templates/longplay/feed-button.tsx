"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

const FEED = "https://longplay.example/feed.xml";

const SAID = {
  waiting: "Paste it into any podcast app. There is no account.",
  copied: "Copied. Paste it where your app says “add by URL”.",
  refused: `Your browser said no. The address is ${FEED}`,
};

/** Copies the podcast's address, and says so underneath. */
export function FeedButton({ kind }: { kind?: "primary" }) {
  const [state, setState] = React.useState<keyof typeof SAID>("waiting");
  const copied = state === "copied";

  const copy = () =>
    navigator.clipboard.writeText(FEED).then(
      () => setState("copied"),
      () => setState("refused"),
    );

  return (
    <div>
      <button type="button" data-kind={kind} className="longplay-button" onClick={copy}>
        <span className="longplay-swap">
          <HugeiconsIcon icon={Copy01Icon} size={18} strokeWidth={2} aria-hidden="true" data-off={copied} />
          <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={2} aria-hidden="true" data-off={!copied} />
        </span>
        Copy the feed address
      </button>
      <p role="status" className="longplay-small mt-3 min-h-[3em] max-w-[44ch] text-(--longplay-quiet) [overflow-wrap:anywhere] sm:min-h-[1.5em]">
        {SAID[state]}
      </p>
    </div>
  );
}
