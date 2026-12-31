"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "You decide when it fetches you",
  body: "The rule is a sentence. Change the underlined parts and the next conversation follows it, on every channel.",
  hears: "What the customer hears",
  always: "Whatever you choose",
  alwaysBody: "It also fetches a person whenever someone asks for one, or when the answer isn’t in your docs.",
};

type Choice = { label: string; hears: string };
type Slot = { name: string; before: string; choices: Choice[]; after?: string };

/** each choice carries the words it puts in the customer's ear */
const SLOTS: Slot[] = [
  {
    name: "When",
    before: "If someone ",
    choices: [
      { label: "wants a refund", hears: "I can’t do refunds myself." },
      { label: "sounds upset", hears: "I’m sorry, that does sound frustrating." },
      { label: "mentions a solicitor", hears: "That’s one for a person." },
      { label: "is spending over £500", hears: "For an order that size you should have a person." },
    ],
    after: ",",
  },
  {
    name: "Who to ring",
    before: " ring ",
    choices: [
      { label: "Priya", hears: "I’ll try Priya now." },
      { label: "Tom", hears: "I’ll try Tom now." },
      { label: "whoever is free", hears: "I’ll see who’s free now." },
    ],
  },
  {
    name: "How long to ring",
    before: " for ",
    choices: [
      { label: "10 seconds", hears: "Give me ten seconds." },
      { label: "20 seconds", hears: "Give me twenty seconds." },
      { label: "30 seconds", hears: "Give me half a minute." },
    ],
    after: ".",
  },
  {
    name: "If nobody answers",
    before: " If nobody picks up, ",
    choices: [
      { label: "take a message", hears: "If I can’t get anyone, I’ll take a message." },
      { label: "book a call back", hears: "If I can’t get anyone, I’ll book you a call back." },
      { label: "send them an email", hears: "If I can’t get anyone, we’ll email you today." },
    ],
    after: ".",
  },
];

export function Handover() {
  const [picked, setPicked] = React.useState<number[]>(() => SLOTS.map((_, i) => (i === 2 ? 1 : 0)));
  const heard = SLOTS.map(({ choices }, i) => choices[picked[i]!]!.hears).join(" ");

  return (
    <section id="handover" aria-labelledby="frontdesk-handover" className="frontdesk scroll-mt-[-1rem] bg-(--frontdesk-paper) px-3 lg:scroll-mt-[-3.5rem]">
      <div className="mx-auto max-w-[80rem] rounded-(--frontdesk-radius-sheet) bg-(--frontdesk-pink) px-5 py-14 text-(--frontdesk-oxblood) sm:px-10 lg:px-16 lg:py-24">
        <h2 id="frontdesk-handover" className="frontdesk-h2">
          {COPY.title}
        </h2>
        <p className="frontdesk-lead mt-5 max-w-[36rem]">{COPY.body}</p>

        <div className="frontdesk-sentence relative mt-10 max-w-[56rem] lg:mt-14">
          {SLOTS.map((slot, i) => (
            <React.Fragment key={slot.name}>
              {slot.before}
              <span className="whitespace-nowrap">
                <Pick slot={slot} picked={picked[i]!} onPick={(choice) => setPicked(picked.map((old, at) => (at === i ? choice : old)))} />
                {slot.after}
              </span>
            </React.Fragment>
          ))}
        </div>

        <dl className="mt-10 grid gap-x-8 gap-y-6 lg:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <dt className="frontdesk-label">{COPY.hears}</dt>
            <dd role="status" className="mt-2 min-h-[6.5em] max-w-[34rem] text-pretty sm:min-h-[3.2em]">
              “{heard}”
            </dd>
          </div>
          <div className="lg:col-span-5">
            <dt className="frontdesk-label">{COPY.always}</dt>
            <dd className="mt-2 max-w-[26rem] text-pretty">{COPY.alwaysBody}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function Pick({ slot, picked, onPick }: { slot: Slot; picked: number; onPick: (choice: number) => void }) {
  const [open, setOpen] = React.useState(false);
  const button = React.useRef<HTMLButtonElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const id = React.useId();
  const options = () => [...list.current!.querySelectorAll<HTMLElement>("[role=option]")];

  React.useLayoutEffect(() => {
    if (!open) return;
    // under its word, but never past the edge of the sentence
    const [word, box, room] = [button.current!, list.current!, list.current!.offsetParent as HTMLElement];
    box.style.left = `${Math.max(0, Math.min(word.offsetLeft, room.clientWidth - box.offsetWidth))}px`;
    box.style.top = `${word.offsetTop + word.offsetHeight + 4}px`;
    options()[picked]!.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };
  const choose = (choice: number) => {
    onPick(choice);
    close();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const all = options();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: Math.min(at + 1, all.length - 1), ArrowUp: Math.max(at - 1, 0), Home: 0, End: all.length - 1 }[event.key];
    if (next !== undefined) all[next]!.focus();
    else if (event.key === "Enter" || event.key === " ") choose(at);
    else if (event.key === "Escape") close();
    else return;
    event.preventDefault();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${slot.name}: ${slot.choices[picked]!.label}`}
        // a press on the word closes the list through its blur, so it must not open it again
        onPointerDown={(event) => open && event.preventDefault()}
        onClick={() => (open ? close() : setOpen(true))}
        className="frontdesk-word inline-flex cursor-pointer items-center rounded-t-md leading-tight"
      >
        {slot.choices[picked]!.label}
        <HugeiconsIcon icon={ArrowDown01Icon} size="0.6em" strokeWidth={2} className={`mt-[0.12em] ml-[0.12em] transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <ul
          ref={list}
          id={id}
          role="listbox"
          aria-label={slot.name}
          onKeyDown={onKeyDown}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== button.current) setOpen(false);
          }}
          className="frontdesk-options absolute z-10 min-w-56 origin-top-left rounded-[0.875rem] bg-(--frontdesk-sheet) p-1 font-[family-name:inherit] shadow-[0_0_0_1px_rgb(61_8_19/0.08),0_12px_32px_-8px_rgb(61_8_19/0.28)]"
        >
          {slot.choices.map((choice, i) => (
            <li
              key={choice.label}
              role="option"
              aria-selected={i === picked}
              tabIndex={-1}
              onClick={() => choose(i)}
              className="frontdesk-h3 flex min-h-11 cursor-pointer items-center justify-between gap-6 rounded-(--frontdesk-radius) px-3 -outline-offset-2! hover:bg-(--frontdesk-paper) focus:bg-(--frontdesk-paper)"
            >
              {choice.label}
              {i === picked ? <HugeiconsIcon icon={Tick02Icon} size={20} strokeWidth={1.8} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
