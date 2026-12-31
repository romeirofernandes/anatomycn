"use client";

import * as React from "react";
import "@/components/templates/tenner/tenner.css";

const DIGITS = Array.from({ length: 10 }, (_, i) => i);

/**
 * A number whose digits roll to their new value. Places are counted from the right, so the
 * pence stay the pence, and a place that comes or goes opens and closes instead of jumping.
 * Adapted from beUI (MIT), https://beui.dev
 */
export function Rolling({ value, className = "" }: { value: string; className?: string }) {
  const [, before, number] = /^([^\d]*)(.*)$/.exec(value)!;
  const places = number.split("").reverse();
  // places that were needed once stay, closed, so they can shut smoothly
  const [most, setMost] = React.useState(places.length);
  if (places.length > most) setMost(places.length);

  return (
    <span className={`tenner-roll ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="tenner-roll-line">
        {before}
        {Array.from({ length: Math.max(most, places.length) }, (_, i) => i)
          .reverse()
          .map((i) => {
            const char = places[i];
            const digit = char === undefined ? 0 : Number(char);
            const mark = char !== undefined && Number.isNaN(digit) ? char : null;
            return (
              <span key={i} className="tenner-roll-place" data-shut={char === undefined ? "" : undefined}>
                <span className="tenner-roll-window">
                  {mark ?? (
                    <span className="tenner-roll-column" style={{ transform: `translateY(${digit * -10}%)` }}>
                      {DIGITS.map((n) => (
                        <span key={n}>{n}</span>
                      ))}
                    </span>
                  )}
                </span>
              </span>
            );
          })}
      </span>
    </span>
  );
}
