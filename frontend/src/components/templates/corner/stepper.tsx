"use client";

import * as React from "react";
import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

type StepperProps = { name: string; count: number; onChange: (count: number) => void; plus?: React.Ref<HTMLButtonElement>; inert?: boolean };

const KEY = "corner-press corner-key grid size-11 place-items-center rounded-(--corner-round)";

const FIGURES = "0123456789";

/** A count or a price whose figures turn to their next value. Counted from the right, so the pence stay pence. */
export function Roll({ children }: { children: string | number }) {
  const text = String(children);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="corner-roll">
        {[...text].map((letter, i) =>
          FIGURES.includes(letter) ? (
            <span key={text.length - i} className="corner-wheel" style={{ "--corner-figure": Number(letter) } as React.CSSProperties}>
              <span>
                {[...FIGURES].map((figure) => (
                  <span key={figure}>{figure}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={text.length - i}>{letter}</span>
          ),
        )}
      </span>
    </>
  );
}

export function Stepper({ name, count, onChange, plus, inert }: StepperProps) {
  return (
    <div role="group" aria-label={`How many ${name}`} inert={inert} className="corner-stepper flex w-32 items-center justify-between rounded-(--corner-round) bg-(--corner-sky)">
      <button type="button" className={KEY} onClick={() => onChange(count - 1)} aria-label={`Take out one ${name}`}>
        <HugeiconsIcon icon={MinusSignIcon} size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      <output className="corner-label grid">
        <Roll>{count}</Roll>
      </output>
      <button ref={plus} type="button" className={KEY} onClick={() => onChange(count + 1)} aria-label={`Add one ${name}`}>
        <HugeiconsIcon icon={Add01Icon} size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}

/** An add button that turns into a stepper once there is one in the basket. */
export function AddButton({ name, count, onChange }: Omit<StepperProps, "plus" | "inert">) {
  const add = React.useRef<HTMLButtonElement>(null);
  const plus = React.useRef<HTMLButtonElement>(null);

  // whichever of the two takes over takes the keyboard's place with it
  const change = (next: number) => {
    onChange(next);
    if (!count || !next) requestAnimationFrame(() => (next ? plus : add).current?.focus({ preventScroll: true }));
  };

  return (
    <div className="corner-add">
      <button ref={add} type="button" inert={count > 0} onClick={() => change(1)} className="corner-button corner-press" aria-label={`Add ${name}`}>
        Add
      </button>
      <Stepper name={name} count={count || 1} onChange={change} plus={plus} inert={!count} />
    </div>
  );
}
