"use client";

import * as React from "react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import "@/components/templates/tenner/tenner.css";

const ENOUGH = 0.8;
const SETTLE = { type: "spring", stiffness: 420, damping: 38, mass: 0.6 } as const;

/**
 * Slide the arrow across to pay, so nobody pays by brushing the screen. A plain press or
 * Enter works as well: the arrow then makes the trip by itself.
 * Adapted from beUI (MIT), https://beui.dev
 */
export function SlideToPay({ children, onPay }: { children: string; onPay: () => void }) {
  const track = React.useRef<HTMLDivElement>(null);
  const thumb = React.useRef<HTMLButtonElement>(null);
  const [room, setRoom] = React.useState(0);
  const dragged = React.useRef(false);
  const still = useReducedMotion();
  const x = useMotionValue(0);
  const label = useTransform(x, [0, Math.max(room, 1) * 0.6], [1, 0]);
  const filled = useTransform(x, (at) => `inset(0 calc(100% - 3.5rem - ${at}px) 0 0 round 0.875rem)`);

  React.useLayoutEffect(() => {
    if (!track.current || !thumb.current) return;
    const watch = new ResizeObserver(() => setRoom(track.current!.clientWidth - thumb.current!.offsetWidth - 8));
    watch.observe(track.current);
    return () => watch.disconnect();
  }, []);

  const pay = () => {
    if (still) return onPay();
    animate(x, room, { ...SETTLE, onComplete: onPay });
  };

  return (
    <div ref={track} className="tenner-slide">
      <motion.span aria-hidden="true" className="tenner-slide-fill" style={{ clipPath: filled }} />
      <motion.span aria-hidden="true" className="tenner-slide-label" style={{ opacity: label }}>
        {children}
      </motion.span>
      <motion.button
        ref={thumb}
        type="button"
        aria-label={children}
        className="tenner-slide-thumb"
        drag="x"
        dragConstraints={{ left: 0, right: room }}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
        onPointerDown={() => {
          dragged.current = false;
        }}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={() => (x.get() >= room * ENOUGH ? pay() : animate(x, 0, SETTLE))}
        onClick={() => dragged.current || pay()}
      >
        <HugeiconsIcon icon={ArrowRight02Icon} size={22} strokeWidth={2} />
      </motion.button>
    </div>
  );
}
