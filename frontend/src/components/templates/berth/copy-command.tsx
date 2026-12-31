"use client";

import * as React from "react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

/** a command on ink, with a button that copies it */
export function CopyCommand({ command }: { command: string }) {
  const [said, setSaid] = React.useState("");

  React.useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 2000);
    return () => clearTimeout(timer);
  }, [said]);

  const copy = () =>
    navigator.clipboard.writeText(command).then(
      () => setSaid("Copied"),
      () => setSaid("Not copied"),
    );

  return (
    <div className="flex flex-col items-stretch bg-(--berth-ink) text-(--berth-white) sm:flex-row">
      <code className="berth-mono min-w-0 flex-1 px-4 py-3.5 [overflow-wrap:anywhere]">{command}</code>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${command}`}
        className="berth-press flex min-h-12 shrink-0 items-center justify-center gap-2 bg-(--berth-white) font-bold text-(--berth-ink) ring-2 ring-(--berth-ink) ring-inset hover:bg-(--berth-pale) sm:w-32"
      >
        <HugeiconsIcon icon={said === "Copied" ? Tick02Icon : Copy01Icon} size={18} strokeWidth={2.25} aria-hidden="true" />
        <span aria-live="polite">{said || "Copy"}</span>
      </button>
    </div>
  );
}
