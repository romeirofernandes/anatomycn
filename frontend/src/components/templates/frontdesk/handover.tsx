"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { ControlPanel } from "@/components/anatomy/control-panel/control-panel";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "You decide when it fetches you.",
  before: "Get a person if they",
  after: "And always if they ask for one, or the answer isn’t written down.",
  body: "Rules apply to phone, chat and email alike. Change them whenever you like and the next conversation follows them.",
  full: "Four is the most you can have. After that it’s just a very polite way of transferring calls.",
};

/** `rule` finishes the sentence, `label` is what fits on the switch */
const RULES = [
  { rule: "want a refund", label: "Refunds" },
  { rule: "sound upset", label: "Upset" },
  { rule: "are spending over £500", label: "Over £500" },
  { rule: "mention a solicitor", label: "Solicitor" },
  { rule: "are from the press", label: "Press" },
  { rule: "are a regular", label: "Regulars" },
];
const MOST = 4;
const COUNTS = ["Only if they ask", "One rule on", "Two rules on", "Three rules on", "Four rules on"];

export function Handover() {
  const [on, setOn] = React.useState(["Refunds", "Upset", "Solicitor"]);
  const [refused, setRefused] = React.useState(false);

  const toggle = (label: string) => {
    const adding = !on.includes(label);
    setRefused(adding && on.length === MOST);
    if (adding && on.length === MOST) return;
    setOn(RULES.map((one) => one.label).filter((one) => (one === label ? adding : on.includes(one))));
  };

  return (
    <section id="handover" aria-labelledby="frontdesk-handover" className="frontdesk overflow-hidden bg-(--frontdesk-pink) text-(--frontdesk-oxblood)">
      <div className="frontdesk-wrap pt-20 lg:pt-28">
        <h2 id="frontdesk-handover" className="text-2xl font-bold tracking-[-0.02em] lg:text-3xl">
          {COPY.title}
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-3 text-[clamp(1.5rem,4.4vw,4.25rem)] leading-[1.1] font-bold tracking-[-0.035em]">
          <span>{COPY.before}</span>
          {RULES.map(({ rule, label }) => {
            const active = on.includes(label);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(label)}
                className="frontdesk-press inline-flex items-center gap-[0.3em] rounded-[0.3em] bg-(--frontdesk-blush) py-[0.14em] pr-[0.38em] pl-[0.28em] text-left hover:bg-white aria-pressed:bg-(--frontdesk-oxblood) aria-pressed:text-white"
              >
                <HugeiconsIcon icon={active ? Tick02Icon : PlusSignIcon} size="0.7em" strokeWidth={2.6} className="shrink-0" />
                {rule}
              </button>
            );
          })}
        </div>
        <p role="status" className="mt-4 min-h-[3em] text-lg leading-[1.5] font-semibold text-pretty lg:min-h-[1.5em]">
          {refused ? COPY.full : ""}
        </p>
      </div>

      <div className="frontdesk-wrap grid gap-x-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center">
        <div className="mt-2 max-w-[26rem] text-lg leading-[1.55] lg:mt-0">
          <p className="text-2xl leading-[1.3] font-semibold tracking-[-0.015em] text-pretty">{COPY.after}</p>
          <p className="mt-4 text-pretty">{COPY.body}</p>
        </div>
        <div className="-mx-6 mt-4 lg:-mr-12 lg:mt-0 lg:ml-0">
          <ControlPanel
            switches={on}
            title="Fetch a person"
            before="Setting up"
            after={COUNTS[on.length]}
            master="Person"
            brand="Frontdesk"
            accent="#a3182d"
          />
        </div>
      </div>
    </section>
  );
}
