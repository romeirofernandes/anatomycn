"use client";

import { clockFace, HOURS, statusAt, useShopTime } from "@/components/templates/corner/clock";
import "@/components/templates/corner/corner.css";

const FINDING = [
  "Corner of Fennel Street and Dock Road, Aldermouth. Look for the red stripes.",
  "Five minutes’ walk from the station, downhill. There’s a rail for bikes, and parking outside for twenty minutes.",
];
const PHONE = { label: "Ring the shop on 01632 960 114", href: "tel:+441632960114" };

export function CornerVisit() {
  const now = useShopTime();
  const { open, until, day } = statusAt(now);

  return (
    <section id="visit" aria-labelledby="corner-visit-title" className="corner bg-(--corner-white) py-20 md:py-28">
      <div className="corner-wrap grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-10">
          <h2 id="corner-visit-title" className="corner-sign" data-size="big">
            {open ? `Come in, we’re open until ${until}` : `We’re shut. Come by at ${until} ${day}`}
          </h2>
          <div className="grid max-w-[30rem] gap-4 text-xl">
            {FINDING.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>
              <a href={PHONE.href} className="corner-link font-bold">
                {PHONE.label}
              </a>
            </p>
          </div>
        </div>
        <table className="w-full self-start text-xl font-semibold tabular-nums sm:text-2xl md:text-[2rem] lg:text-2xl xl:text-[2rem]">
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
                <tr key={name} className={today ? "bg-(--corner-tomato) font-extrabold text-(--corner-white)" : ""} aria-current={today ? "date" : undefined}>
                  <th scope="row" className="rounded-l-full py-4 pl-6 text-left font-[inherit] md:py-5 md:pl-8">
                    {name}
                    {today ? <span className="font-medium">, today</span> : null}
                  </th>
                  <td className="whitespace-nowrap rounded-r-full py-4 pr-6 text-right md:py-5 md:pr-8">
                    {clockFace(opens)} to {clockFace(closes)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
