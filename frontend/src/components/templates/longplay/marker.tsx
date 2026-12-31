"use client";

import * as React from "react";

/** A line that slides to whichever control beside it is current or pressed. Its parent has to be positioned. */
export function Marker({ on }: { on: string }) {
  const line = React.useRef<HTMLSpanElement>(null);

  React.useLayoutEffect(() => {
    const el = line.current!;
    const row = el.parentElement!;
    const place = () => {
      const target = row.querySelector<HTMLElement>('[aria-current="true"], [aria-pressed="true"]');
      el.style.opacity = target ? "1" : "0";
      if (!target) return;
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = target;
      el.style.transform = `translate(${x}px, ${y + h - 2}px) scaleX(${w / 100})`;
    };
    place();
    const fit = new ResizeObserver(place);
    fit.observe(row);
    return () => fit.disconnect();
  }, [on]);

  return <span ref={line} aria-hidden="true" className="longplay-marker" />;
}
