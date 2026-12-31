"use client";

import * as React from "react";
import { ChatMachine } from "@/components/anatomy/chat-machine/chat-machine";
import { Button } from "@/components/templates/frontdesk/button";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "It has read your docs. Someone had to.",
  body: "Chat and email answer from the same pages as the phone, so nobody gets three versions of the truth. Ask Hobb Lane Bikes something.",
  label: "Your question",
  send: "Ask",
  docs: "The five pages it knows",
  used: "Used for this answer",
};

const DOCS = [
  { id: "hours", title: "Opening hours", text: "Open 8 to 6, Monday to Saturday. Closed on Sunday. Last bikes in by 5:30." },
  { id: "prices", title: "Service prices", text: "A full service is £85 and takes two days. Parts are extra. Punctures are £12 while you wait." },
  { id: "repairs", title: "What we repair", text: "Any bike with pedals. E-bikes too, but not the motor or the battery." },
  { id: "returns", title: "Returning parts", text: "Unused parts come back within 30 days. Bring the receipt." },
  { id: "place", title: "Finding us", text: "14 Hobb Lane, behind the bakery. If the shutter is half down, we’re in." },
];

/** a stand-in for the real agent: the entry with the most of these words in the question wins */
const ANSWERS = [
  { doc: "hours", words: ["sunday", "weekend"], says: "No, we’re closed on Sundays. Monday from 8, though." },
  { doc: "hours", words: ["open", "close", "shut", "time", "late", "hours", "today"], says: "We’re open 8 to 6, Monday to Saturday. Last bikes in by 5:30." },
  { doc: "prices", words: ["puncture", "flat", "tyre", "tire", "tube"], says: "£12, and we do it while you wait." },
  { doc: "prices", words: ["service", "price", "cost", "much"], says: "A full service is £85 and takes two days. Parts are extra." },
  { doc: "repairs", words: ["e-bike", "ebike", "electric", "motor", "battery", "fix", "repair"], says: "We fix e-bikes too, just not the motor or the battery." },
  { doc: "returns", words: ["return", "back", "swap", "receipt"], says: "Yes, within 30 days if it’s unused. Bring the receipt." },
  { doc: "place", words: ["where", "address", "find", "street", "park"], says: "14 Hobb Lane, behind the bakery." },
];
const NOT_WRITTEN = { doc: "", says: "That isn’t in the docs and I don’t guess. I’ll fetch Priya." };

const TRY = ["Are you open Sunday?", "How much is a puncture?", "Can I return a chain?", "Is my bike ready?"];

function lookUp(question: string) {
  const asked = question.toLowerCase();
  const scored = ANSWERS.map((answer) => ({ answer, hits: answer.words.filter((word) => asked.includes(word)).length }));
  const best = scored.reduce((top, one) => (one.hits > top.hits ? one : top));
  return best.hits ? best.answer : NOT_WRITTEN;
}

export function Chat() {
  const [draft, setDraft] = React.useState("");
  const [asked, setAsked] = React.useState({ question: TRY[0]!, turn: 0 });
  const field = React.useId();
  const reply = lookUp(asked.question);

  const ask = (question: string) => {
    if (question.trim()) setAsked(({ turn }) => ({ question: question.trim(), turn: turn + 1 }));
  };

  return (
    <section id="chat" aria-labelledby="frontdesk-chat" className="frontdesk overflow-hidden bg-(--frontdesk-ink) text-white">
      <div className="frontdesk-wrap py-20 lg:py-28">
        <div className="grid items-center gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 id="frontdesk-chat" className="frontdesk-title">
              {COPY.title}
            </h2>
            <p className="mt-6 max-w-[32rem] text-lg leading-[1.55] text-(--frontdesk-pink) text-pretty">{COPY.body}</p>

            <form
              className="mt-8 max-w-[30rem]"
              onSubmit={(event) => {
                event.preventDefault();
                ask(draft);
              }}
            >
              <label htmlFor={field} className="text-lg font-semibold">
                {COPY.label}
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id={field}
                  name="question"
                  value={draft}
                  maxLength={24}
                  autoComplete="off"
                  placeholder="Do you fix e-bikes?"
                  onChange={(event) => setDraft(event.target.value)}
                  className="min-h-12 w-full min-w-0 rounded-xl bg-white px-4 text-lg text-(--frontdesk-ink) placeholder:text-(--frontdesk-ink-soft) focus-visible:outline-(--frontdesk-brass)"
                />
                <Button type="submit" look="pink">
                  {COPY.send}
                </Button>
              </div>
            </form>
            <ul className="mt-4 flex max-w-[30rem] flex-wrap gap-x-6">
              {TRY.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(question);
                      ask(question);
                    }}
                    className="frontdesk-press frontdesk-link min-h-11 text-lg text-(--frontdesk-pink)"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="-mx-6 lg:-mr-24 lg:ml-0">
            <ChatMachine key={asked.turn} theme="dark" prompt={asked.question} answer={reply.says} brand="Frontdesk" accent="#a3182d" />
            <p role="status" className="sr-only">
              {reply.says}
            </p>
          </div>
        </div>

        <h3 className="mt-14 text-2xl font-bold tracking-[-0.02em]">{COPY.docs}</h3>
        <ul className="mt-4 -mx-5 grid sm:grid-cols-2 lg:grid-cols-5">
          {DOCS.map((doc) => {
            const used = doc.id === reply.doc;
            return (
              <li
                key={doc.id}
                className={`rounded-xl p-5 transition-colors duration-150 ${used ? "bg-(--frontdesk-pink) text-(--frontdesk-oxblood)" : "text-(--frontdesk-pink-soft)"}`}
              >
                <h4 className="text-lg font-semibold">{doc.title}</h4>
                <p className="mt-1 text-base leading-[1.5] text-pretty">{doc.text}</p>
                {used ? <p className="mt-3 text-base font-semibold">{COPY.used}</p> : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
