"use client";

import * as React from "react";

/**
 * For a box: eases it from the height it had to the one it gets when `key` changes. Only then:
 * what opens inside it (a talk, an error line) has a movement of its own.
 */
export function useGlide<Box extends HTMLElement>(key: unknown) {
  const box = React.useRef<Box>(null);
  const height = React.useRef(0);
  const last = React.useRef(key);

  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (last.current !== key) {
      last.current = key;
      const [from, to] = [height.current, el.offsetHeight];
      if (from && Math.abs(from - to) > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.style.overflow = "clip";
        const run = el.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        run.onfinish = run.oncancel = () => (el.style.overflow = "");
      }
    }
    height.current = el.offsetHeight;
    const watch = new ResizeObserver(() => (height.current = el.offsetHeight));
    watch.observe(el);
    return () => watch.disconnect();
  }, [key]);

  return box;
}
