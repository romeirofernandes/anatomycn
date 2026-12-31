"use client";

import * as React from "react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Refunds and questions";
const TEXT = "Not answered here?";
const MAIL = "hello@dayone.example";

const REFUNDS = [
  { until: "Until 16 July 2027", back: "All of it", note: "To the card you paid with, in five working days." },
  { until: "Until 16 August", back: "Half", note: "We offer the seat to the waiting list." },
  { until: "After that", back: "Pass it on", note: "Free, if you send us a name by 15 September." },
];

const QUESTIONS = [
  { q: "Do I need an idea already?", a: "No. About half the room has one. The rest have a job they want to leave and a date in mind." },
  { q: "Which language is it in?", a: "The stage and the workshops are in English. The desks work in German and English, and forms are explained in both." },
  { q: "How do I get into a workshop?", a: "With a workshop or dinner ticket. We send you the list four weeks before, and you pick one for each day. Each one runs once." },
  { q: "Will my employer find out?", a: "Not from us. There is no public attendee list, and the cameras point at the stage. A first name on the badge is enough." },
  { q: "Do you help with visas?", a: "Yes. Once you’ve paid, ask for an invitation letter and it arrives within two working days. If the visa is refused you get everything back, on any date." },
  { q: "Can I get in with a wheelchair?", a: "Yes. The hall is level from the street, the stage has places at the front and the side, and a companion comes free." },
  { q: "What is there to eat?", a: "Lunch is vegetarian, with vegan and gluten-free on the same table. Tell us about allergies when you pay." },
  { q: "Can I bring a baby?", a: "Yes, and there is a quiet room beside the ticket office. Under twos don’t need a seat." },
];

export function Questions() {
  return (
    <section id="questions" aria-labelledby="dayone-questions" className="dayone bg-(--dayone-light-7)">
      <div className="dayone-wrap dayone-section grid gap-x-8 gap-y-10 @4xl:grid-cols-12">
        <div className="@4xl:col-span-4">
          <h2 id="dayone-questions" className="dayone-h2">
            {HEADING}
          </h2>
          <p className="dayone-body mt-4 text-(--dayone-muted)">
            {TEXT}
            <br />
            <a href={`mailto:${MAIL}`} className="dayone-link text-(--dayone-ink)">
              {MAIL}
            </a>
          </p>
        </div>

        <div className="@4xl:col-span-8">
          <h3 className="dayone-h3">If you can’t come, you get back</h3>
          <dl className="mt-4 grid @2xl:grid-cols-3">
            {REFUNDS.map(({ until, back, note }) => (
              <div key={until} className="border-t border-(--dayone-line) pt-3 pb-5 @2xl:pr-6 @2xl:pb-0">
                <dt className="dayone-small text-(--dayone-muted)">{until}</dt>
                <dd>
                  <span className="dayone-title block">{back}</span>
                  <span className="dayone-small mt-1 block text-(--dayone-muted)">{note}</span>
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="dayone-h3 mt-14">Before you book</h3>
          <ul className="mt-4 border-b border-(--dayone-line)">
            {QUESTIONS.map((entry) => (
              <Question key={entry.q} {...entry} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Question({ q, a }: (typeof QUESTIONS)[number]) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <li className="border-t border-(--dayone-line)">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="dayone-title flex w-full cursor-pointer items-center justify-between gap-4 rounded-md py-4 text-left"
      >
        {q}
        <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2} className="dayone-turn" aria-hidden />
      </button>
      <div id={id} className="dayone-fold" data-open={open || undefined}>
        <div>
          <p className="dayone-body max-w-[36em] pb-5 text-(--dayone-muted)">{a}</p>
        </div>
      </div>
    </li>
  );
}
