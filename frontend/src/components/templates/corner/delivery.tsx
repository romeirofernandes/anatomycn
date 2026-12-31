"use client";

import * as React from "react";
import { DaySlab, Traveller } from "@/components/templates/corner/journey";
import { useProgress } from "@/components/templates/motion/progress";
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

const DAY = 86_400_000;

/** Monday is the day to order by, so it says how long there is. */
const wait = (days: number) => (days === 1 ? "tomorrow" : `in ${days} days`);

export function CornerDelivery() {
  const [at, setAt] = React.useState(1);
  const section = React.useRef<HTMLElement>(null);
  const week = React.useRef<HTMLOListElement>(null);
  const progress = useProgress(section, ["start 0.12", "end end"]);
  const now = useShopTime();
  const posts = nextPost(now);
  const { days, week: happenings } = PLACES[at];
  const long = (date: Date) => say(date, { weekday: "long", day: "numeric", month: "long" });

  return (
    <section ref={section} id="delivery" aria-labelledby="corner-delivery-title" className="corner corner-delivery bg-(--corner-sky)">
      <div className="corner-delivery-hold">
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
          <div className="relative mt-8 md:mt-4">
            <ol ref={week} aria-label="The week of your delivery" className="relative grid gap-y-2 md:grid-cols-5 md:gap-x-6">
              {happenings.map((happening, day) => {
                const date = daysAfter(posts, day - TUESDAY);
                const ahead = Math.round((date.getTime() - now.date.getTime()) / DAY);
                const quiet = day - TUESDAY > days;
                return (
                  <li key={day} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-x-4 md:block">
                    <div aria-hidden="true" className="md:-mx-[21%]">
                      <DaySlab posts={day === TUESDAY && days > 0} lands={day === TUESDAY + days} />
                    </div>
                    <div className="md:mt-3">
                      <p className={quiet ? "text-(--corner-muted)" : ""}>
                        <span className="corner-small block" data-strong="">
                          {ahead === 0 ? <span className="text-(--corner-tomato-deep)">Today</span> : say(date, { weekday: "long" })}
                          {day === 0 && ahead > 0 ? <span className="font-normal text-(--corner-muted)">, {wait(ahead)}</span> : null}
                        </span>
                        <span className="corner-h2 tabular-nums max-md:hidden">{say(date, { day: "numeric" })}</span>
                      </p>
                      <p key={happening} className={`corner-arrive md:mt-1 md:min-h-20 md:max-w-[13rem] ${quiet ? "text-(--corner-muted)" : ""} ${day - TUESDAY === days ? "corner-label" : ""}`}>
                        {happening}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <Traveller week={week} progress={progress} days={days} />
          </div>
        </div>
      </div>
    </section>
  );
}
