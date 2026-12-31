import * as React from "react";

/** The edge of an awning, hung off the bottom of whatever is above it. */
export function Awning({ className = "" }: { className?: string }) {
  const id = React.useId();
  return (
    <svg aria-hidden="true" className={`block h-16 w-full ${className}`}>
      <defs>
        <pattern id={id} width="128" height="64" patternUnits="userSpaceOnUse">
          <path d="M0 0H64V36A32 28 0 0 1 0 36Z" fill="var(--corner-white)" />
          <path d="M64 0H128V36A32 28 0 0 1 64 36Z" fill="var(--corner-tomato)" />
        </pattern>
      </defs>
      <rect width="100%" height="64" fill={`url(#${id})`} />
    </svg>
  );
}
