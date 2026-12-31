"use client";

import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const KEY = "corner-press grid size-12 place-items-center rounded-full bg-(--corner-white) text-(--corner-ink) hover:bg-(--corner-sky)";

/** How many of something. The minus stays put at none, so the keyboard keeps its place. */
export function Stepper({ name, count, onChange }: { name: string; count: number; onChange: (count: number) => void }) {
  return (
    <div role="group" aria-label={`How many ${name}`} className="flex w-32 sm:w-40 items-center justify-between">
      <button type="button" className={`${KEY} aria-disabled:cursor-default aria-disabled:opacity-45`} aria-disabled={!count} onClick={() => count && onChange(count - 1)} aria-label={`Take out one ${name}`}>
        <HugeiconsIcon icon={MinusSignIcon} size={22} strokeWidth={2.5} aria-hidden="true" />
      </button>
      <output className="text-2xl font-extrabold tabular-nums">{count}</output>
      <button type="button" className={KEY} onClick={() => onChange(count + 1)} aria-label={`Add one ${name}`}>
        <HugeiconsIcon icon={Add01Icon} size={22} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}
