import type * as React from "react";
import "./gradient-backdrop.css";

/** near to far: the empty side, then the four bands the light passes through */
export type GradientColors = readonly [string, string, string, string, string];

export type GradientBackdropProps = {
  colors?: GradientColors;
  /** Lets the bands drift. It holds still under reduced motion either way. */
  animated?: boolean;
  className?: string;
  children?: React.ReactNode;
};

const DAYBREAK: GradientColors = ["#06070d", "#1f45f0", "#fff1dc", "#ff9433", "#e8402c"];

/**
 * One arc of light across a dark sheet. The bands are a single radial gradient
 * mixed in oklab, so blue reaches cream without passing through grey, and the
 * drift is a transform on that one layer.
 */
export function GradientBackdrop({
  colors = DAYBREAK,
  animated = true,
  className,
  children,
}: GradientBackdropProps) {
  const [empty, first, second, third, fourth] = colors;
  const style = {
    "--gb-0": empty,
    "--gb-1": first,
    "--gb-2": second,
    "--gb-3": third,
    "--gb-4": fourth,
  } as React.CSSProperties;

  return (
    <div className={["gradient-backdrop", className].filter(Boolean).join(" ")} style={style}>
      <div className="gradient-backdrop-light" data-animated={animated || undefined} aria-hidden="true" />
      {children}
    </div>
  );
}
