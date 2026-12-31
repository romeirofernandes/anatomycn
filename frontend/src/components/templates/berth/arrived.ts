"use client";

import * as React from "react";

/**
 * Whether an element has come into view yet. True until the script has looked, so
 * nothing is hidden from anybody without it, and always true for less motion.
 */
export function useArrived(target: React.RefObject<HTMLElement | null>) {
  const [arrived, setArrived] = React.useState(true);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        const seen = entry!.isIntersecting || entry!.boundingClientRect.top < 0;
        setArrived(seen);
        if (seen) watch.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    watch.observe(target.current!);
    return () => watch.disconnect();
  }, [target]);

  return arrived;
}
