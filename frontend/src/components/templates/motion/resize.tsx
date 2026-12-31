"use client";

import * as React from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * A box that eases to its new height when what's inside changes, so whatever sits under
 * it glides instead of jumping. A change that comes from the box's own width (a resized
 * window) is taken at once.
 */
export function Resize({ children, className, duration = 280 }: { children: React.ReactNode; className?: string; duration?: number }) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const box = outer.current;
    const content = inner.current;
    if (!box || !content) return;
    let { width, height } = content.getBoundingClientRect();
    let running: Animation | undefined;
    const watch = new ResizeObserver(() => {
      const next = content.getBoundingClientRect();
      const from = running?.playState === "running" ? box.getBoundingClientRect().height : height;
      const reflowed = Math.abs(next.width - width) > 0.5;
      const same = Math.abs(next.height - height) < 0.5;
      ({ width, height } = next);
      if (same) return;
      running?.cancel();
      if (reflowed || window.matchMedia(REDUCED).matches) return;
      box.style.overflow = "clip";
      running = box.animate([{ height: `${from}px` }, { height: `${height}px` }], { duration, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      running.onfinish = () => (box.style.overflow = "");
    });
    watch.observe(content);
    return () => {
      watch.disconnect();
      running?.cancel();
    };
  }, [duration]);

  return (
    <div ref={outer} className={className}>
      {/* flow-root, or a child's margin would leak out of the measurement */}
      <div ref={inner} className="flow-root">
        {children}
      </div>
    </div>
  );
}
