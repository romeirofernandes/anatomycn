"use client";

import * as React from "react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { clockFace, HOURS, statusAt, type ShopTime } from "@/components/templates/corner/clock";
import { DAWN, DUSK, NIGHTFALL } from "@/components/templates/corner/day";

type DaySliderProps = { hour: number; today: ShopTime; picked: boolean; onPick: (hour: number | null) => void; children: React.ReactNode };

const part = (hour: number) => (Math.min(DUSK, Math.max(DAWN, hour)) - DAWN) / (DUSK - DAWN);

/** The day as a rail, with a strip of awning over the hours the shop is open. */
export function DaySlider({ hour, today, picked, onPick, children }: DaySliderProps) {
  const id = React.useId();
  const { opens, closes } = HOURS[today.weekday];
  const { open, until, day } = statusAt({ ...today, hour });

  return (
    <div className="corner-day" style={{ "--corner-at": part(hour), "--corner-opens": part(opens), "--corner-closes": part(closes) } as React.CSSProperties}>
      <div className="flex min-h-8 items-center justify-between gap-4">
        <label htmlFor={id} className="corner-label tabular-nums">
          {children}
        </label>
        <button type="button" inert={!picked} onClick={() => onPick(null)} className="corner-link corner-small corner-back shrink-0 cursor-pointer py-1">
          <span className="max-[22.4rem]:hidden">Back to now</span>
          <span className="min-[22.4rem]:hidden">Now</span>
        </button>
      </div>
      <div className="corner-rail">
        <span aria-hidden="true" className="corner-rail-line" />
        <span aria-hidden="true" className="corner-rail-open" />
        <span aria-hidden="true" className="corner-rail-thumb" data-night={hour > NIGHTFALL || undefined}>
          <HugeiconsIcon icon={Sun03Icon} size={18} strokeWidth={2} />
          <HugeiconsIcon icon={Moon02Icon} size={18} strokeWidth={2} />
        </span>
        <input
          id={id}
          type="range"
          min={DAWN}
          max={DUSK}
          step={0.25}
          value={Math.min(DUSK, Math.max(DAWN, Math.round(hour * 4) / 4))}
          onChange={(event) => onPick(Number(event.target.value))}
          aria-valuetext={`${clockFace(hour)}, ${open ? `open until ${until}` : `shut until ${until} ${day}`}`}
        />
      </div>
      <div aria-hidden="true" className="corner-small corner-hours tabular-nums text-(--corner-muted)">
        <span>{clockFace(opens)}</span>
        <span>{clockFace(closes)}</span>
      </div>
    </div>
  );
}
