"use client";

import * as React from "react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

/** the button alone, for a command that is shown somewhere else */
export function CopyButton({ command, className = "" }: { command: string; className?: string }) {
  const [said, setSaid] = React.useState("");

  React.useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 2000);
    return () => clearTimeout(timer);
  }, [said]);

  const copy = () =>
    navigator.clipboard.writeText(command).then(
      () => setSaid("Copied"),
      () => setSaid("Could not copy. Select the command instead."),
    );

  return (
    <>
      <button type="button" onClick={copy} aria-label={`Copy ${command}`} className={`berth-button berth-button-icon ${className}`}>
        <span className="berth-swap" aria-hidden="true">
          <HugeiconsIcon icon={Copy01Icon} size={18} strokeWidth={1.75} data-on={said !== "Copied"} />
          <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={2} data-on={said === "Copied"} />
        </span>
      </button>
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}

/** a command on one line, and the button that copies it */
export function CopyCommand({ command }: { command: string }) {
  return (
    <div className="relative flex items-center gap-2 rounded-xl border border-(--berth-line) bg-(--berth-white) p-1 ps-4 [#install:target_&]:border-(--berth-ink)">
      <code className="berth-code min-w-0 flex-1 [overflow-wrap:anywhere]">{command}</code>
      <CopyButton command={command} className="berth-button-quiet border-transparent" />
    </div>
  );
}
