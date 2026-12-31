"use client";

import * as React from "react";
import { DeskCalendar } from "@/components/anatomy/desk-calendar/desk-calendar";
import { daysAfter, nextPost, say, useShopTime } from "@/components/templates/corner/clock";
import "@/components/templates/corner/corner.css";

const TITLE = "Everything goes out on Tuesday";
const NOTE = "We roast in the morning, pack over lunch and catch the 4pm collection. One posting day a week means nothing sits on a shelf.";
const PLACES = [
  { id: "town", label: "Aldermouth", days: 0, event: "Bike brings it", arrives: "Our bike brings it round after four" },
  { id: "mainland", label: "Mainland UK", days: 1, event: "Box arrives", arrives: "Box arrives by post" },
  { id: "islands", label: "Highlands and islands", days: 3, event: "Box arrives", arrives: "Box arrives by post" },
];
const WEEK = [0, 1, 2, 3, 4];
const TUESDAY = 1;

export function CornerDelivery() {
  const [at, setAt] = React.useState("mainland");
  const place = PLACES.find(({ id }) => id === at) ?? PLACES[0];
  const posts = nextPost(useShopTime());
  const lands = daysAfter(posts, place.days);

  const happening = (day: number) => {
    const since = day - TUESDAY;
    if (since < 0) return "Order by 5pm";
    if (since === place.days) return since ? place.arrives : `Roasted and packed. ${place.arrives}`;
    if (since === 0) return "Roasted, packed and posted";
    return since < place.days ? "In the post" : "";
  };

  return (
    <section id="delivery" aria-labelledby="corner-delivery-title" className="corner overflow-clip bg-(--corner-sky) pb-20 pt-6 md:pb-28 lg:pt-10">
      <div className="corner-wrap">
        <div className="grid items-center gap-x-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <DeskCalendar
            className="-mx-[22%] w-[144%]! lg:-ml-[27%] lg:mr-0 lg:w-[146%]! lg:max-w-none"
            month={say(lands, { month: "long" })}
            day={say(lands, { day: "numeric" })}
            weekday={say(lands, { weekday: "long" })}
            event={place.event}
            accent="#d42f1c"
          />
          <div className="lg:pt-10">
            <h2 id="corner-delivery-title" className="corner-sign" data-size="mid">
              {TITLE}
            </h2>
            <p className="mt-6 max-w-[32rem] text-xl">{NOTE}</p>
            <fieldset className="mt-8">
              <legend className="mb-4 text-2xl font-bold">Where’s it going?</legend>
              <div className="flex flex-wrap gap-2.5">
                {PLACES.map(({ id, label }) => (
                  <label key={id} className="corner-press relative flex min-h-12 items-center rounded-full bg-(--corner-white) px-5 text-xl font-bold has-checked:bg-(--corner-ink) has-checked:text-(--corner-white)">
                    <input type="radio" name="corner-place" className="sr-only" checked={at === id} onChange={() => setAt(id)} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
        <ol className="mt-10 grid gap-2 md:grid-cols-5" aria-label="The week of your delivery" aria-live="polite">
          {WEEK.map((day) => {
            const date = daysAfter(posts, day - TUESDAY);
            const landing = day - TUESDAY === place.days;
            return (
              <li
                key={day}
                className={`flex items-center gap-5 rounded-[1.75rem] px-6 py-4 transition-colors duration-150 md:block md:min-h-56 md:py-6 ${
                  landing ? "bg-(--corner-tomato) text-(--corner-white)" : happening(day) ? "bg-(--corner-white)" : "max-md:hidden"
                }`}
              >
                <p className="w-20 shrink-0 text-xl font-bold leading-none md:w-auto">
                  {say(date, { weekday: "short" })}
                  <span className="mt-1 block text-[2.75rem] font-extrabold tracking-[-0.03em] md:text-[4rem]">{say(date, { day: "numeric" })}</span>
                </p>
                <p className="text-xl font-semibold leading-snug md:mt-5">{happening(day)}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
