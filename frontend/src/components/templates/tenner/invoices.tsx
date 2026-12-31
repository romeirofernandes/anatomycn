"use client";

import * as React from "react";
import { CheckmarkCircle02Icon, SentIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Choices } from "@/components/templates/tenner/choices";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Write the invoice in the van. Stop chasing it.";
const INVOICE = {
  number: "0147",
  date: "9 June",
  due: "23 June",
  from: ["Marsh Plumbing", "7 Tannery Lane, Ludlow"],
  to: ["Colin Day", "14 Orchard Row, Ludlow"],
  lines: [
    { what: "Fit new kitchen tap", detail: "1.5 hours at £52", pence: 7800 },
    { what: "Mixer tap, chrome", detail: "1 at £94", pence: 9400 },
    { what: "Isolation valves", detail: "2 at £9", pence: 1800 },
    { what: "Call-out", detail: "Tuesday morning", pence: 3000 },
  ],
};
const VAT = 0.2;

const net = INVOICE.lines.reduce((sum, line) => sum + line.pence, 0);
const vat = Math.round(net * VAT);
const due = net + vat;
const kept = pounds(due - feeOn(due));

const STATES = {
  sent: {
    label: "Sent",
    icon: SentIcon,
    stamp: "Sent Tuesday, 4:12pm",
    title: "It goes by text and email",
    text: "Colin gets a link that opens in any browser. There is nothing to install and no account to make, only the invoice and a button to pay it.",
  },
  seen: {
    label: "Seen",
    icon: ViewIcon,
    stamp: "Opened Tuesday, 6:40pm",
    title: "You know it was opened",
    text: "If it isn’t paid by 23 June, Tenner sends Colin a polite reminder. It sends another a week later, then tells you it’s time to ring.",
  },
  paid: {
    label: "Paid",
    icon: CheckmarkCircle02Icon,
    stamp: "Paid Tuesday, 6:43pm",
    title: `${kept} by Wednesday at 7am`,
    text: `That is ${pounds(due)} less our 1.5%. The invoice is marked paid, Colin has a receipt, and it’s already in the right month for your tax return.`,
  },
} as const;

type State = keyof typeof STATES;
const OPTIONS = (Object.keys(STATES) as State[]).map((value) => ({ value, label: STATES[value].label }));

export function Invoices() {
  const [state, setState] = React.useState<State>("sent");
  const now = STATES[state];
  const paid = state === "paid";

  return (
    <section id="invoices" aria-labelledby="invoices-title" className="tenner bg-(--tenner-page)">
      <div className="mx-auto w-full max-w-[84rem] px-5 py-20 md:px-10 md:py-32">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 id="invoices-title" className="tenner-title mb-10 lg:mb-14">
              {TITLE}
            </h2>
            <Choices legend="Show the invoice when it is" name="invoice-state" options={OPTIONS} value={state} onChange={setState} />
            <div aria-live="polite" className="mt-8">
              <h3 className="text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance">{now.title}</h3>
              <p className="mt-3 max-w-[30rem] text-pretty text-(--tenner-quiet)">{now.text}</p>
            </div>
          </div>

          <article aria-label={`Invoice ${INVOICE.number}`} className="rounded-2xl bg-(--tenner-soft) p-5 sm:p-10">
            <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
              <h3 className="text-3xl leading-tight font-[640] tracking-[-0.03em] sm:text-4xl">Invoice {INVOICE.number}</h3>
              <p
                className={`flex min-h-10 items-center gap-2 rounded-lg px-3 text-base font-semibold transition-colors duration-200 ${paid ? "bg-(--tenner-green) text-white" : state === "seen" ? "bg-(--tenner-butter)" : "bg-white"}`}
              >
                <HugeiconsIcon icon={now.icon} size={20} strokeWidth={2} />
                {now.stamp}
              </p>
            </header>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 text-base leading-snug sm:grid-cols-[2fr_2fr_1fr_1fr]">
              {[
                { term: "From", lines: INVOICE.from },
                { term: "To", lines: INVOICE.to },
                { term: "Date", lines: [INVOICE.date] },
                { term: "Due", lines: [INVOICE.due] },
              ].map((part) => (
                <div key={part.term}>
                  <dt className="text-(--tenner-quiet)">{part.term}</dt>
                  {part.lines.map((line, i) => (
                    <dd key={line} className={i ? "" : "font-semibold"}>
                      {line}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>

            <table className="mt-10 w-full text-left tabular-nums">
              <caption className="sr-only">What the invoice is for</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Work</th>
                  <th scope="col">Amount</th>
                </tr>
              </thead>
              <tbody>
                {INVOICE.lines.map((line) => (
                  <tr key={line.what} className="border-t border-(--tenner-line-strong) align-baseline">
                    <th scope="row" className="py-3 pr-4 font-medium">
                      {line.what}
                      <span className="block text-base font-normal text-(--tenner-quiet) sm:ml-3 sm:inline">{line.detail}</span>
                    </th>
                    <td className="py-3 text-right">{pounds(line.pence)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-(--tenner-line-strong)">
                  <th scope="row" className="pt-4 font-normal text-(--tenner-quiet)">
                    VAT at 20%
                  </th>
                  <td className="pt-4 text-right">{pounds(vat)}</td>
                </tr>
              </tfoot>
            </table>

            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
              <p className="leading-tight">
                <span className="block text-base text-(--tenner-quiet)">{paid ? "Paid in full" : "To pay"}</span>
                <span className="mt-1 block text-5xl leading-none font-[660] tracking-[-0.04em] tabular-nums sm:text-6xl">{pounds(due)}</span>
              </p>
              {paid ? (
                <p className="flex min-h-14 items-center font-semibold">Card ending 2204</p>
              ) : (
                <button type="button" className="tenner-button w-full sm:w-auto" onClick={() => setState("paid")}>
                  Pay {pounds(due)}
                </button>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
