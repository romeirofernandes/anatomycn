import * as React from "react";

const ROOM = <div className="aspect-[4/3]" />;

/** Holds a figure's place, at a figure's proportion, until its code is here. */
export function Awaited({ children }: { children: React.ReactNode }) {
  return children ? <React.Suspense fallback={ROOM}>{children}</React.Suspense> : ROOM;
}
