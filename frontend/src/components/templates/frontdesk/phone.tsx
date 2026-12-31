"use client";

import * as React from "react";
import { Headset } from "@/components/anatomy/headset/headset";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "It picks up on the second ring.",
  body: "Every time, including Sundays and the middle of lunch. These are four calls to Hobb Lane Bikes, a repair shop with three staff and one phone. Pick one.",
  line: "Or ring ours and be difficult:",
  number: "020 7946 0142",
};

const CALLS = [
  { caller: "What time do you close tonight?", answer: "Six. Last bikes in by half past five.", status: "Solved", note: "Answered from Opening hours in 9 seconds." },
  { caller: "How much is a full service?", answer: "£85, parts are extra. It takes two days.", status: "Solved", note: "Answered from Service prices in 11 seconds." },
  { caller: "Do you fix e-bikes?", answer: "Yes. Just not the motor or the battery.", status: "Solved", note: "Answered from What we repair in 8 seconds." },
  { caller: "You’ve charged me twice.", answer: "Priya can sort that. I’ll put you through.", status: "Passed to Priya", note: "It can’t see payments, so a person took over." },
];

export function Phone() {
  const [picked, setPicked] = React.useState(0);
  const call = CALLS[picked]!;

  return (
    <section id="phone" aria-labelledby="frontdesk-phone" className="frontdesk overflow-hidden bg-(--frontdesk-oxblood) text-white">
      <div className="frontdesk-wrap grid items-center gap-y-6 py-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-12 lg:py-28">
        <div className="lg:col-start-2 lg:row-start-1">
          <h2 id="frontdesk-phone" className="frontdesk-title">
            {COPY.title}
          </h2>
          <p className="mt-6 max-w-[34rem] text-lg leading-[1.55] text-(--frontdesk-pink) text-pretty">{COPY.body}</p>

          <ul className="mt-8 -mx-4 grid gap-1">
            {CALLS.map((one, i) => (
              <li key={one.caller}>
                <button
                  type="button"
                  aria-pressed={i === picked}
                  onClick={() => setPicked(i)}
                  className="frontdesk-press w-full rounded-xl px-4 py-3 text-left text-2xl leading-[1.25] font-semibold tracking-[-0.015em] hover:bg-(--frontdesk-oxblood-deep) aria-pressed:bg-(--frontdesk-pink) aria-pressed:text-(--frontdesk-oxblood)"
                >
                  {one.caller}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="-mx-6 lg:col-start-1 lg:row-start-1 lg:-ml-24 lg:mr-0">
          <Headset key={picked} theme="dark" caller={call.caller} answer={call.answer} status={call.status} brand="Frontdesk" accent="#f0b93a" />
          <p role="status" className="text-center text-lg text-(--frontdesk-pink)">
            {call.note}
          </p>
        </div>

        <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-lg text-(--frontdesk-pink) lg:col-span-2 lg:mt-16">
          {COPY.line}
          <a
            href={`tel:${COPY.number.replaceAll(" ", "")}`}
            className="text-[clamp(2.5rem,9vw,8.5rem)] leading-none font-extrabold tracking-[-0.05em] whitespace-nowrap text-white tabular-nums underline-offset-[0.12em] hover:underline hover:decoration-[0.05em]"
          >
            {COPY.number}
          </a>
        </p>
      </div>
    </section>
  );
}
