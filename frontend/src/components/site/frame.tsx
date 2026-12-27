import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A card in two parts: a tinted tray, and a bordered panel sitting in it. What
 * the card is about goes on the panel, and its label on the strip of tray left
 * showing underneath. The two corners share a centre: 28 outside, 22 in, 6 apart.
 */
export function Frame({
  label,
  className,
  panelClassName,
  children,
}: {
  label?: React.ReactNode;
  className?: string;
  panelClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("frame flex min-w-0 flex-col rounded-[1.75rem] bg-card p-1.5", className)}>
      <div className={cn("frame-panel min-w-0 overflow-hidden rounded-[1.375rem] border border-border bg-background", panelClassName)}>
        {children}
      </div>
      {label ? <div className="flex min-h-12 items-center justify-between gap-4 px-4 pt-1.5 pb-1">{label}</div> : null}
    </div>
  );
}
