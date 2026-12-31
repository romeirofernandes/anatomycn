"use client";

import * as React from "react";
import { daysAfter, nextPost, say, useShopTime } from "@/components/templates/corner/clock";
import "@/components/templates/corner/corner.css";

const TITLE = "Roasted and posted every Tuesday";
const TUESDAY = 1;

/** what happens from Monday to Friday, and how many days after posting it lands */
const PLACES = [
  { id: "town", label: "Aldermouth", days: 0, week: ["Orders in by 5pm", "Roasted, packed and on our bike to you after 4pm", "Not in? The bike tries again", "Still not in? It’s behind the counter", ""] },
  { id: "mainland", label: "Mainland", days: 1, week: ["Orders in by 5pm", "Roasted, packed and in the 4pm post", "Your box arrives", "Here by now if the post was slow", "Nothing yet? Ring us and we’ll send another"] },
  { id: "islands", label: "Islands", days: 3, week: ["Orders in by 5pm", "Roasted, packed and in the 4pm post", "On its way north or west", "On the ferry", "Your box arrives, Highlands included"] },
];

export function CornerDelivery() {
  const [at, setAt] = React.useState(1);
  const now = useShopTime();
  const posts = nextPost(now);
  const { days, week } = PLACES[at];
  const long = (date: Date) => say(date, { weekday: "long", day: "numeric", month: "long" });

  return (
    <section id="delivery" aria-labelledby="corner-delivery-title" className="corner bg-(--corner-sky) py-18 md:pt-28 md:pb-24">
      <div className="corner-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <div>
            <h2 id="corner-delivery-title" className="corner-h2">
              {TITLE}
            </h2>
            <p role="status" className="corner-lead mt-4 max-w-[36rem]">
              Order by 5pm on {long(daysAfter(posts, -1))} and it’s with you on {long(daysAfter(posts, days))}.
            </p>
          </div>
          <fieldset className="max-sm:w-full">
            <legend className="corner-small mb-2" data-strong="">
              Where’s it going?
            </legend>
            <div className="relative grid grid-cols-3 rounded-(--corner-round) bg-(--corner-sky-deep) p-1 sm:w-96">
              <span
                aria-hidden="true"
                className="corner-switch-thumb absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-(--corner-white)"
                style={{ transform: `translateX(${at * 100}%)` }}
              />
              {PLACES.map(({ id, label }, i) => (
                <label key={id} className="corner-small relative grid min-h-10 cursor-pointer place-items-center rounded-lg" data-strong="">
                  <input type="radio" name="corner-place" className="sr-only" checked={i === at} onChange={() => setAt(i)} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="relative mt-10 md:mt-14">
          <ol aria-label="The week of your delivery" className="grid max-md:pl-6 md:grid-cols-5 md:gap-x-6">
            {week.map((happening, day) => {
              const date = daysAfter(posts, day - TUESDAY);
              const today = date.getTime() === now.date.getTime();
              const quiet = day - TUESDAY > days;
              return (
                <li key={day} className="grid min-h-20 grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 md:block">
                  <p className={quiet ? "text-(--corner-muted)" : ""}>
                    <span className={`corner-small block ${today ? "text-(--corner-tomato)" : ""}`} data-strong="">
                      {today ? "Today" : say(date, { weekday: "short" })}
                    </span>
                    <span className="corner-h2 block tabular-nums">{say(date, { day: "numeric" })}</span>
                  </p>
                  <p className={`md:mt-9 md:min-h-20 md:max-w-[12rem] ${quiet ? "text-(--corner-muted)" : ""} ${day - TUESDAY === days ? "corner-label" : ""}`}>{happening}</p>
                </li>
              );
            })}
          </ol>
          {/* the line runs from the day it's posted to the day it lands */}
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1 rounded-full bg-(--corner-sky-deep) md:inset-x-0 md:top-22 md:bottom-auto md:h-1 md:w-full" />
          <div
            aria-hidden="true"
            className="corner-journey absolute top-1/5 bottom-0 left-0 w-1 bg-(--corner-green) md:top-22 md:right-0 md:bottom-auto md:left-[calc(20%+0.3rem)] md:h-1 md:w-auto"
            style={{ "--corner-part": (days + 1) / 4 } as React.CSSProperties}
          />
        </div>
      </div>
    </section>
  );
}
