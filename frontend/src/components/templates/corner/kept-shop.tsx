"use client";

import * as React from "react";
import { ShopFront } from "@/components/anatomy/shop-front/shop-front";

/** Reads how far the shop has got with opening or shutting off its own drawing. */
function stateOf(shop: HTMLElement) {
  const part = (name: string) => [...shop.querySelectorAll<SVGElement>(`[data-part="${name}"]`)];
  const dark = Number(part("night")[0]?.style.opacity ?? 0);
  const awning = Number(part("shade")[0]?.getAttribute("transform")?.match(/ ([\d.]+)\)/)?.[1] ?? 0);
  const chalk = part("chalk").map((line) => Number(line.getAttribute("width")));
  return { shut: dark === 1 && awning <= 0.701, open: dark === 0 && awning >= 3.199 && chalk.every((width) => width >= 2.6) };
}

/**
 * The shop front plays through a whole day by itself. This one is stopped where it should
 * be: awning out and lights on, or put away for the night, playing only what lies between.
 */
export const KeptShop = React.memo(function KeptShop({ open, board }: { open: boolean; board: string }) {
  const shop = React.useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [settled, setSettled] = React.useState<"open" | "shut">("open");

  React.useEffect(() => {
    const want = open ? "open" : "shut";
    if (settled === want && !playing) return;
    let frame = 0;
    let told = false;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const watch = () => {
      if (!shop.current) return;
      const state = stateOf(shop.current);
      if (calm || state[want]) {
        setPlaying(false);
        return setSettled(want);
      }
      setPlaying(true);
      if (!state.open) told = false;
      // a tap on the awning is how this figure is told to start its day again
      else if (!open && !told && playing) {
        told = true;
        shop.current.querySelector('[data-part="canvas"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
      frame = requestAnimationFrame(watch);
    };
    frame = requestAnimationFrame(watch);
    return () => cancelAnimationFrame(frame);
  }, [open, settled, playing]);

  return (
    <div ref={shop} className="corner-shop" data-shut={(!open && settled === "shut") || undefined}>
      <ShopFront name="Corner" line="Coffee and groceries" open={open || playing ? "Open" : "Closed"} closed="Closed" board={board} accent="#0b6b3a" playing={playing} />
    </div>
  );
});
