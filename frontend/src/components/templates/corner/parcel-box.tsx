"use client";

import * as React from "react";
import { BAGS, boxAt, SOLID } from "@/components/templates/corner/parcel-shape";

/** A parcel drawn open. The one who moves it sets the `data-shape` paths from `boxAt`. */
export function ParcelBox({ packed, children, ...rest }: { packed: number } & React.ComponentPropsWithRef<"svg">) {
  const [shapes] = React.useState(() => boxAt(packed));
  const shape = (name: string, fill: string) => <path data-shape={name} d={shapes[name]} fill={fill} />;
  return (
    <svg viewBox="0 0 640 480" aria-hidden="true" stroke="#8b693f" strokeWidth="1.4" strokeLinejoin="round" {...rest}>
      <path d={SOLID.far} fill="#a47d4e" />
      <path d={SOLID.west} fill="#b48c5b" />
      <path d={SOLID.floor} fill="#8f6c42" />
      {shape("flap-far", "#c29a68")}
      {shape("flap-west", "#b48c5b")}
      <g stroke="#b9ad97">
        {BAGS.map(({ label }, i) => (
          <g key={label}>
            {shape(`bag${i}-top`, "#f7f3e8")}
            {shape(`bag${i}-right`, "#cfc6b2")}
            {shape(`bag${i}-left`, "#efe9da")}
            {shape(`bag${i}-label`, label)}
          </g>
        ))}
      </g>
      <path d={SOLID.left} fill="#c9a270" />
      <path d={SOLID.right} fill="#9c7749" />
      {shape("flap-east", "#cfab7b")}
      {shape("flap-near", "#dab88a")}
      <path data-shape="tape" d={shapes.tape} fill="#efe0c0" stroke="none" />
      <path d={SOLID.label} fill="#ffffff" stroke="none" />
      <path d={SOLID.lines} fill="none" stroke="#12352a" strokeWidth="4" strokeLinecap="round" />
      {children}
    </svg>
  );
}
