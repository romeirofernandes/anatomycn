"use client";

import * as React from "react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { clockFace, HOURS, statusAt, useShopTime } from "@/components/templates/corner/clock";
import { StreetMap } from "@/components/templates/corner/street-map";
import "@/components/templates/corner/corner.css";

const ADDRESS = "1 Fennel Street, Aldermouth, AL7 2DK";
const HOLIDAYS = "On bank holidays we keep Sunday hours.";
const WAYS = [
  { by: "On foot", how: "Five minutes from the station, downhill all the way." },
  { by: "By bike", how: "There’s a rail by the door, and we’ll lend you a lock." },
  { by: "By car", how: "Twenty minutes’ free parking outside, on Dock Road." },
];

function CopyAddress() {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  return (
    <div>
      <button type="button" onClick={() => navigator.clipboard.writeText(ADDRESS).then(() => setCopied(true), () => {})} className="corner-button corner-press min-h-11! pl-4!">
        <span aria-hidden="true" className="corner-swap">
          <span inert={copied}>
            <HugeiconsIcon icon={Copy01Icon} size={18} strokeWidth={1.9} />
          </span>
          <span inert={!copied}>
            <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={2.4} />
          </span>
        </span>
        <span className="corner-swap text-left">
          <span inert={copied}>Copy address</span>
          <span inert={!copied}>Copied</span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Address copied" : ""}
      </span>
    </div>
  );
}

export function CornerVisit() {
  const now = useShopTime();
  const { open, until, day } = statusAt(now);

  return (
    <section id="visit" aria-labelledby="corner-visit-title" className="corner bg-(--corner-white) pt-16 md:pt-28">
      <div className="corner-wrap grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-y-12">
        <h2 id="corner-visit-title" className="corner-h2">
          {open ? `Come in, we’re open until ${until}` : `We’re shut. Come by at ${until} ${day}`}
        </h2>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <address className="corner-lead text-balance not-italic">
            1 Fennel Street, corner of Dock Road
            <br />
            Aldermouth, AL7 2DK
          </address>
          <CopyAddress />
        </div>
        <div>
          <table className="w-full tabular-nums">
            <caption className="sr-only">Opening hours</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Hours</th>
              </tr>
            </thead>
            <tbody>
              {HOURS.map(({ day: name, opens, closes }, i) => {
                const today = i === now.weekday;
                return (
                  <tr key={name} aria-current={today ? "date" : undefined} className={`border-t border-(--corner-line) ${today ? "corner-label" : ""}`}>
                    <th scope="row" className="py-2.5 text-left [font-weight:inherit]">
                      {name}
                      {today ? <span className="text-(--corner-tomato)">, today</span> : null}
                    </th>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      {clockFace(opens)} to {clockFace(closes)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="corner-small border-t border-(--corner-line) pt-3 text-(--corner-muted)">{HOLIDAYS}</p>
        </div>
        <div>
          <StreetMap />
          <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-3">
            {WAYS.map(({ by, how }) => (
              <div key={by}>
                <dt className="corner-label">{by}</dt>
                <dd className="corner-small mt-1 text-(--corner-muted)">{how}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
