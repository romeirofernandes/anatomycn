"use client";

import * as React from "react";
import { Headset } from "@/components/anatomy/headset/headset";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "One customer, three ways to ask",
  body: "Hobb Lane Bikes is a repair shop with three staff and one phone. Here is the same afternoon’s question as a call, a chat and an email, answered each time from the shop’s own help pages.",
  switch: "Channel",
};

const CHANNELS = [
  { name: "Phone", Panel: Call },
  { name: "Chat", Panel: Thread },
  { name: "Email", Panel: Letters },
];

export function Channels() {
  const [picked, setPicked] = React.useState(0);
  const id = React.useId();
  const tabs = React.useRef<HTMLDivElement>(null);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = CHANNELS.length - 1;
    const next = { ArrowRight: picked === last ? 0 : picked + 1, ArrowLeft: picked === 0 ? last : picked - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPicked(next);
    tabs.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  return (
    <section id="channels" aria-labelledby="frontdesk-channels" className="frontdesk frontdesk-section bg-(--frontdesk-paper) lg:pb-24!">
      <div className="frontdesk-wrap">
        <div className="grid items-end gap-x-8 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 id="frontdesk-channels" className="frontdesk-h2 text-(--frontdesk-oxblood)">
              {COPY.title}
            </h2>
            <p className="frontdesk-lead mt-5 max-w-[40rem] text-(--frontdesk-ink-soft)">{COPY.body}</p>
          </div>

          <div
            ref={tabs}
            role="tablist"
            aria-label={COPY.switch}
            onKeyDown={onKeyDown}
            className="relative grid grid-cols-3 rounded-[0.875rem] bg-(--frontdesk-pink) p-1 lg:col-span-4"
          >
            <span
              aria-hidden="true"
              className="frontdesk-thumb absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-(--frontdesk-radius) bg-(--frontdesk-sheet)"
              style={{ "--frontdesk-at": picked } as React.CSSProperties}
            />
            {CHANNELS.map(({ name }, i) => (
              <button
                key={name}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-controls={`${id}-panel-${i}`}
                aria-selected={i === picked}
                tabIndex={i === picked ? 0 : -1}
                onClick={() => setPicked(i)}
                className="frontdesk-label relative min-h-11 cursor-pointer rounded-(--frontdesk-radius) text-(--frontdesk-oxblood)"
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] lg:mt-14">
          {CHANNELS.map(({ name, Panel }, i) => (
            <div key={name} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} data-away={i !== picked || undefined} className="frontdesk-panel [grid-area:1/1]">
              <Panel />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ————— the call ————— */

type Turn = { at: string; who: string; says: string };
/** `headset` is the same exchange, cut to what fits on its display */
type Exchange = { headset: { caller: string; answer: string; status: string }; turns: Turn[] };

const CALL: Exchange[] = [
  {
    headset: { caller: "What time are you open till?", answer: "Six tonight. Last bikes in by half past five.", status: "Opening hours" },
    turns: [
      { at: "0:00", who: "Frontdesk", says: "Hobb Lane Bikes, this is the automated front desk. How can I help?" },
      { at: "0:06", who: "Caller", says: "Oh, right. What time are you open till?" },
      { at: "0:09", who: "Frontdesk", says: "Six tonight. Last bikes in by half past five." },
    ],
  },
  {
    headset: { caller: "A full service is £85, isn’t it?", answer: "It is. Parts are extra, and it takes two days.", status: "Service prices" },
    turns: [
      { at: "0:13", who: "Caller", says: "And a full service, that’s £85, isn’t it?" },
      { at: "0:17", who: "Frontdesk", says: "It is. Parts are extra, and it takes two days." },
    ],
  },
  {
    headset: { caller: "I’ve paid it twice.", answer: "I can’t see payments. I’ll put you through.", status: "Ringing Priya" },
    turns: [
      { at: "0:22", who: "Caller", says: "See, that’s the thing. I’ve paid it twice. It’s on my card twice." },
      { at: "0:28", who: "Frontdesk", says: "I can’t see payments, but Priya can. I’ll put you through, and pass on what you’ve told me." },
    ],
  },
  {
    headset: { caller: "Whitlock.", answer: "Found it. You’ll have it back by Thursday.", status: "Done by Priya" },
    turns: [
      { at: "0:43", who: "Priya", says: "Hi, it’s Priya. Two lots of £85, sorry about that. What name’s it under?" },
      { at: "0:50", who: "Caller", says: "Whitlock." },
      { at: "0:52", who: "Priya", says: "Found it. I’m sending one back now, and you’ll have it by Thursday." },
    ],
  },
];
const CALL_NOTE = "Pick any part of the call to put it on the headset. This one ran for 1 minute 4 and cost the shop nothing, because a person finished it.";

function Call() {
  const [picked, setPicked] = React.useState(0);
  const { headset } = CALL[picked]!;

  return (
    <div className="grid gap-x-8 gap-y-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="mx-auto aspect-4/3 max-w-[32rem] lg:-mx-7 lg:max-w-none">
          <Headset key={picked} {...headset} brand="Frontdesk" accent="#c8344f" />
        </div>
        <p className="frontdesk-small mt-6 max-w-[25rem] text-(--frontdesk-ink-soft)">{CALL_NOTE}</p>
      </div>

      <ol className="grid content-start gap-2 lg:col-span-7">
        {CALL.map(({ turns }, i) => (
          <li
            key={turns[0]!.at}
            className={`relative -mx-3 grid gap-3 rounded-2xl px-3 py-4 transition-colors duration-150 sm:-mx-5 sm:px-5 ${i === picked ? "bg-(--frontdesk-sheet)" : "hover:bg-(--frontdesk-sheet)/60"}`}
          >
            {turns.map((turn, n) => (
              <div key={turn.at} className="grid grid-cols-[3.25rem_minmax(0,1fr)] sm:grid-cols-[3.25rem_6.5rem_minmax(0,1fr)]">
                {n === 0 ? (
                  <button
                    type="button"
                    aria-pressed={i === picked}
                    onClick={() => setPicked(i)}
                    className="frontdesk-small cursor-pointer self-start pt-0.5 text-left text-(--frontdesk-oxblood) tabular-nums after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-(--frontdesk-focus)"
                  >
                    {turn.at}
                    <span className="sr-only"> on the headset</span>
                  </button>
                ) : (
                  <span className="frontdesk-small pt-0.5 text-(--frontdesk-ink-soft) tabular-nums">{turn.at}</span>
                )}
                <span className={`frontdesk-label pt-1 ${turn.who === "Caller" ? "text-(--frontdesk-ink-soft)" : "text-(--frontdesk-oxblood)"}`}>{turn.who}</span>
                <p className="text-pretty max-sm:col-start-2">{turn.says}</p>
              </div>
            ))}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ————— the chat ————— */

type Message = { from: "customer" | "desk" | "priya"; says: string; source?: string };

const CHAT = {
  shop: "Hobb Lane Bikes",
  about: "Tuesday, 3:41pm",
  before: [
    { from: "customer", says: "Hi, what time are you open till today?" },
    { from: "desk", says: "Six. Last bikes in by half past five.", source: "Opening hours" },
    { from: "customer", says: "And a full service is £85?" },
    { from: "desk", says: "It is. Parts are extra, and it takes two days.", source: "Service prices" },
    { from: "customer", says: "I’ve paid that twice though. It’s on my card twice." },
    { from: "desk", says: "I can’t see payments, but Priya can. I’ve passed this on, so you won’t have to explain it again." },
  ] as Message[],
  joined: "Priya joined at 3:43pm",
  after: [
    { from: "priya", says: "Two lots of £85, sorry about that. What name’s it under?" },
    { from: "customer", says: "Whitlock" },
    { from: "priya", says: "Found it. One’s on its way back. You’ll have it by Thursday." },
  ] as Message[],
};

const NOTE = {
  title: "What Priya was sent",
  says: "Charged £85 twice for a full service. Polite, a bit fed up. Already knows you close at six and that parts are extra.",
  facts: [
    { term: "Waiting since", detail: "3:42pm" },
    { term: "Read from", detail: "Opening hours, Service prices" },
    { term: "Couldn’t answer", detail: "Why the card was charged twice" },
  ],
};

function Thread() {
  return (
    <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-12">
      <div className="rounded-(--frontdesk-radius-sheet) bg-(--frontdesk-sheet) lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-(--frontdesk-line) px-5 py-4 sm:px-6">
          <p className="frontdesk-label text-(--frontdesk-oxblood)">{CHAT.shop}</p>
          <p className="frontdesk-small text-(--frontdesk-ink-soft)">{CHAT.about}</p>
        </div>
        <div className="px-4 py-5 sm:px-6">
          <Messages list={CHAT.before} />
          <p className="frontdesk-small my-5 text-center text-(--frontdesk-ink-soft)">{CHAT.joined}</p>
          <Messages list={CHAT.after} />
        </div>
      </div>

      <div className="lg:col-span-4 lg:col-start-9 lg:pt-4">
        <h3 className="frontdesk-h3 text-(--frontdesk-oxblood)">{NOTE.title}</h3>
        <p className="mt-3 text-pretty">{NOTE.says}</p>
        <dl className="mt-6 grid gap-4">
          {NOTE.facts.map(({ term, detail }) => (
            <div key={term} className="frontdesk-small">
              <dt className="text-(--frontdesk-ink-soft)">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

const SPEAKER = { customer: "Customer", desk: "Frontdesk", priya: "Priya" };
const BUBBLE = {
  customer: "justify-self-end rounded-br-md bg-(--frontdesk-oxblood) text-white",
  desk: "rounded-bl-md bg-(--frontdesk-paper)",
  priya: "rounded-bl-md bg-(--frontdesk-pink)",
};

function Messages({ list }: { list: Message[] }) {
  return (
    <ul className="grid justify-items-start gap-2.5">
      {list.map(({ from, says, source }) => (
        <li key={says} className={`max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[31rem] ${BUBBLE[from]}`}>
          <span className="sr-only">{SPEAKER[from]}: </span>
          <p className="leading-normal">{says}</p>
          {source ? <p className="frontdesk-small text-(--frontdesk-ink-soft)">From {source}</p> : null}
        </li>
      ))}
    </ul>
  );
}

/* ————— the email ————— */

const EMAIL = {
  subject: "Charged twice?",
  letters: [
    {
      from: "Dana Whitlock",
      to: "hello@hobblane.example",
      at: "Tue 3 March, 15:41",
      body: [
        "Afternoon,",
        "Two things. What time do you shut today, and is a full service still £85? I ask because I’ve paid it twice. It’s on my card twice, both on Saturday.",
        "Dana",
      ],
    },
    {
      from: "Hobb Lane Bikes",
      to: "Dana Whitlock",
      copy: "Priya",
      at: "Tue 3 March, 15:42",
      body: [
        "Hello Dana,",
        "We shut at six tonight, and the last bikes come in at half past five. A full service is still £85, with parts extra, so you should only have paid that once.",
        "I’m the automated front desk and I can’t see payments. Priya in the workshop can, and is copied in with your email and the date, so there’s nothing to explain again.",
      ],
      source: "Answered from Opening hours and Service prices",
    },
    {
      from: "Priya, Hobb Lane Bikes",
      to: "Dana Whitlock",
      at: "Tue 3 March, 16:05",
      body: ["Found it, sorry Dana. One £85 is on its way back and you’ll have it by Thursday."],
    },
  ],
};

function Letters() {
  return (
    <article className="rounded-(--frontdesk-radius-sheet) bg-(--frontdesk-sheet) px-5 pt-6 pb-2 sm:px-8 sm:pt-8">
      <h3 className="frontdesk-h3 text-(--frontdesk-oxblood)">{EMAIL.subject}</h3>
      {EMAIL.letters.map((letter) => (
        <div key={letter.at} className="grid gap-x-8 gap-y-4 border-b border-(--frontdesk-line) py-7 last:border-0 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <dl className="frontdesk-small grid grid-cols-[3.25rem_minmax(0,1fr)] content-start gap-y-0.5">
            <Field name="From">
              <span className="font-[550] text-(--frontdesk-ink)">{letter.from}</span>
            </Field>
            <Field name="To">{letter.to}</Field>
            {letter.copy ? <Field name="Cc">{letter.copy}</Field> : null}
            <Field name="Sent">{letter.at}</Field>
          </dl>
          <div className="grid max-w-[38rem] gap-3">
            {letter.body.map((line) => (
              <p key={line} className="text-pretty">
                {line}
              </p>
            ))}
            {letter.source ? <p className="frontdesk-small text-(--frontdesk-ink-soft)">{letter.source}</p> : null}
          </div>
        </div>
      ))}
    </article>
  );
}

function Field({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-(--frontdesk-ink-soft)">{name}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </>
  );
}
