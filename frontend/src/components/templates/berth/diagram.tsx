"use client";

import * as React from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

type Time = { time: MotionValue<number> };

/* when each thing the commands make turns up, in steps of the walkthrough */
const REPO = 0;
const RELEASES = 1.24;
const REGIONS = 1.42;
const TRAFFIC = 1.58;
const DATABASE = 2.34;
const NETWORK = 2.48;
const BACK = 3.16;

/** What the four commands make, from the folder on the left to the database on the right. */
export function Diagram({ time }: Time) {
  return (
    <div
      role="img"
      aria-label="Your repo builds release 8f3c21a, which runs in Frankfurt and New York beside release 5be09d4. A Postgres database in Frankfurt is linked to both. After a rollback, traffic goes to 5be09d4."
      className="berth-diagram"
    >
      <div aria-hidden="true" className="absolute inset-0">
        <Link time={time} column={0} at={RELEASES - 0.06} d="M0 50C50 50 50 28 100 28" />
        <Link time={time} column={1} at={TRAFFIC} until={BACK} d="M0 28H100M0 28C50 28 50 72 100 72" strong />
        <Link time={time} column={1} at={BACK + 0.06} d="M0 72H100M0 72C50 72 50 28 100 28" strong />
        <Link time={time} column={2} at={NETWORK} d="M0 28H100M0 72C50 72 50 28 100 28" />

        <Node time={time} column={0} row={50} at={REPO} name="storefront" phone="Your repo" detail="Dockerfile" />
        <Node time={time} column={1} row={28} at={RELEASES} name="8f3c21a" detail={<Change time={time} at={BACK} from="Newest" to="Rolled back" />} code />
        <Node time={time} column={1} row={72} at={RELEASES - 0.1} name="5be09d4" detail={<Change time={time} at={BACK + 0.1} from="4 days old" to="Live again" />} code />
        <Node time={time} column={2} row={28} at={REGIONS} name="Frankfurt" detail={<Running time={time} at={REGIONS + 0.05} />} />
        <Node time={time} column={2} row={72} at={REGIONS + 0.06} name="New York" detail={<Running time={time} at={REGIONS + 0.11} />} />
        <Node time={time} column={3} row={28} at={DATABASE} name="Postgres" detail="Frankfurt" />
      </div>
    </div>
  );
}

type Place = { column: number; row: number };
const placed = ({ column, row }: Place) => ({ "--berth-column": column, top: `${row}%` }) as React.CSSProperties;

type NodeProps = Time & Place & { at: number; name: string; phone?: string; detail: React.ReactNode; code?: boolean };

/** a card that comes down into the bay marked out for it */
function Node({ time, column, row, at, name, phone = name, detail, code }: NodeProps) {
  const opacity = useTransform(time, [at, at + 0.06], [0, 1]);
  const y = useTransform(time, [at, at + 0.1], [-14, 0]);
  return (
    <div className="berth-bay" style={placed({ column, row })}>
      <motion.div className="berth-node" style={at ? { opacity, y } : undefined}>
        <p className={code ? "berth-code text-(--berth-ink)" : "berth-small berth-strong"}>
          <span className="sm:hidden">{phone}</span>
          <span className="max-sm:hidden">{name}</span>
        </p>
        <div className="berth-small text-(--berth-muted) max-sm:hidden">{detail}</div>
      </motion.div>
    </div>
  );
}

/** the containers of one region, two of two */
function Running({ time, at }: Time & { at: number }) {
  const first = useTransform(time, [at, at + 0.05], [0, 1]);
  const second = useTransform(time, [at + 0.04, at + 0.09], [0, 1]);
  return (
    <span className="flex items-center gap-1">
      {[first, second].map((opacity, i) => (
        <motion.span key={i} style={{ opacity }} className="h-2 w-3.5 rounded-[1px] bg-(--berth-orange)" />
      ))}
      <span className="ms-1">2 of 2</span>
    </span>
  );
}

/** one word taking another's place */
function Change({ time, at, from, to }: Time & { at: number; from: string; to: string }) {
  const before = useTransform(time, [at, at + 0.04], [1, 0]);
  const after = useTransform(time, [at + 0.04, at + 0.08], [0, 1]);
  return (
    <span className="grid *:col-start-1 *:row-start-1">
      <motion.span style={{ opacity: before }}>{from}</motion.span>
      <motion.span style={{ opacity: after }}>{to}</motion.span>
    </span>
  );
}

type LinkProps = Time & { column: number; at: number; until?: number; d: string; strong?: boolean };

/** the lines between two columns, drawn from left to right. One that is no longer used stays as a trace. */
function Link({ time, column, at, until = 9, d, strong }: LinkProps) {
  const clipPath = useTransform(time, [at, at + 0.1], ["inset(-4px 100% -4px 0%)", "inset(-4px 0% -4px 0%)"]);
  const opacity = useTransform(time, [until, until + 0.06], [1, 0.16]);
  return (
    <motion.svg viewBox="0 0 100 100" preserveAspectRatio="none" className="berth-link" data-strong={strong} style={{ "--berth-column": column, clipPath, opacity } as React.ComponentProps<typeof motion.svg>["style"]}>
      <path d={d} vectorEffect="non-scaling-stroke" />
    </motion.svg>
  );
}
