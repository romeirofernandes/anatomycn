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
export function FeedButton() {
  const [state, setState] = React.useState<keyof typeof SAID>("waiting");

  const copy = () =>
    navigator.clipboard.writeText(FEED).then(
      () => setState("copied"),
      () => setState("refused"),
    );

  return (
    <div>
      <button type="button" className="longplay-button" onClick={copy}>
        <HugeiconsIcon icon={state === "copied" ? Tick02Icon : Copy01Icon} size={20} strokeWidth={2.25} aria-hidden="true" />
        Copy the feed address
      </button>
      <p role="status" className="mt-3 max-w-[46ch] text-[0.9375rem] text-(--longplay-quiet) [overflow-wrap:anywhere]">
        {SAID[state]}
      </p>
    </div>
  );
}
