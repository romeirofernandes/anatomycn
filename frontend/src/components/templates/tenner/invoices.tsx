"use client";

import * as React from "react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import { Segments } from "@/components/templates/tenner/segments";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Write the invoice in the van. Stop chasing it.";
const LEAD = "This is what your customer gets. Pay it, and see what you’d see.";

const INVOICE = {
  number: "0147",
  from: { name: "Marsh Plumbing", lines: ["7 Tannery Lane", "Ludlow SY8 1AA"] },
  details: [
    { term: "Billed to", value: "Colin Day", detail: "14 Orchard Row, Ludlow" },
    { term: "Date", value: "9 June" },
    { term: "Due", value: "23 June" },
  ],
  lines: [
    { what: "Fit new kitchen tap", detail: "1.5 hours at £52", pence: 7800 },
    { what: "Mixer tap, chrome", detail: "1 at £94", pence: 9400 },
    { what: "Isolation valves", detail: "2 at £9", pence: 1800 },
    { what: "Call-out", detail: "Tuesday morning", pence: 3000 },
  ],
  transfer: "Or pay by bank transfer to Marsh Plumbing, sort code 00 00 00, account 00004471, reference 0147.",
  thanks: "Thank you. A receipt is on its way to you by text and email.",
};
const VAT = 0.2;

const net = INVOICE.lines.reduce((sum, line) => sum + line.pence, 0);
const vat = Math.round(net * VAT);
const due = net + vat;

const STEPS = [
  {
    value: "sent",
    label: "Sent",
    time: "Tuesday, 4:12pm",
    text: "Colin gets a text and an email with a link. It opens in any browser, with no app and no account to make.",
  },
  {
    value: "seen",
    label: "Seen",
    time: "Tuesday, 6:40pm",
    text: "Colin has opened it. If it isn’t paid by 23 June, Tenner sends a polite reminder, then one more a week later.",
  },
  {
    value: "paid",
    label: "Paid",
    time: "Tuesday, 6:43pm",
    text: `Colin has a receipt, and you have one less thing to chase. ${pounds(due - feeOn(due))} reaches your bank on Wednesday at 7am.`,
  },
] as const;

type State = (typeof STEPS)[number]["value"];

function Paper({ paid, onPay }: { paid: boolean; onPay: () => void }) {
  const receipt = React.useRef<HTMLParagraphElement>(null);
  const pressed = React.useRef(false);

  // paying takes the button away, so its focus goes to what replaced it
  React.useEffect(() => {
    if (paid && pressed.current) receipt.current?.focus({ preventScroll: true });
    pressed.current = false;
  }, [paid]);

  return (
    <article aria-label={`Invoice ${INVOICE.number}`} className="tenner-paper flex flex-col p-6 sm:p-12">
      <header className="flex items-start justify-between gap-6">
        <div>
          <h3 className="tenner-heading text-(--tenner-green)">{INVOICE.from.name}</h3>
          <address className="tenner-small text-(--tenner-quiet) not-italic">
            {INVOICE.from.lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
        <p className="tenner-heading whitespace-nowrap">
          <span className="max-sm:sr-only">Invoice </span>
          {INVOICE.number}
        </p>
      </header>

      <dl className="tenner-small mt-8 grid grid-cols-2 gap-x-4 gap-y-4 sm:mt-10 sm:grid-cols-[2fr_1fr_1fr]">
        {INVOICE.details.map((row, i) => (
          <div key={row.term} className={i ? "" : "max-sm:col-span-2"}>
            <dt className="text-(--tenner-quiet)">{row.term}</dt>
            <dd className="font-medium">{row.value}</dd>
            {row.detail ? <dd>{row.detail}</dd> : null}
          </div>
        ))}
      </dl>

      <table className="tenner-small mt-8 w-full text-left tabular-nums sm:mt-10">
        <caption className="sr-only">What the invoice is for</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Work</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {INVOICE.lines.map((line) => (
            <tr key={line.what} className="border-t border-(--tenner-line) align-top">
              <th scope="row" className="py-3 pr-4 font-medium">
                {line.what}
                <span className="block font-normal text-(--tenner-quiet)">{line.detail}</span>
              </th>
              <td className="py-3 text-right">{pounds(line.pence)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-(--tenner-line)">
            <th scope="row" className="pt-3 font-normal text-(--tenner-quiet)">
              Before VAT
            </th>
            <td className="pt-3 text-right">{pounds(net)}</td>
          </tr>
          <tr>
            <th scope="row" className="pt-1 font-normal text-(--tenner-quiet)">
              VAT at 20%
            </th>
            <td className="pt-1 text-right">{pounds(vat)}</td>
          </tr>
        </tfoot>
      </table>

      <div className="mt-auto pt-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-t border-(--tenner-ink) pt-5">
          <p>
            <span className="tenner-small block text-(--tenner-quiet)">{paid ? "Total paid" : "Total due"}</span>
            <span className="tenner-title block">{pounds(due)}</span>
          </p>
          <div className="tenner-swap max-sm:w-full sm:justify-items-end">
            <button
              type="button"
              className="tenner-button"
              inert={paid}
              onClick={() => {
                pressed.current = true;
                onPay();
              }}
            >
              Pay {pounds(due)}
            </button>
            <p ref={receipt} tabIndex={-1} inert={!paid} className="flex min-h-11 items-center gap-2 font-medium text-(--tenner-green) outline-none">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={22} strokeWidth={2} />
              Paid in full, 9 June
            </p>
          </div>
        </div>
        <div className="tenner-swap tenner-small mt-5 text-pretty text-(--tenner-quiet)">
          <p inert={paid}>{INVOICE.transfer}</p>
          <p inert={!paid}>{INVOICE.thanks}</p>
        </div>
      </div>
    </article>
  );
}

export function Invoices() {
  const [state, setState] = React.useState<State>("sent");
  const at = STEPS.findIndex((step) => step.value === state);

  return (
    <section id="invoices" aria-labelledby="invoices-title" className="tenner tenner-sheet" data-soft="">
      <div className="tenner-wrap grid gap-x-16 gap-y-10 max-lg:max-w-[37.5rem] lg:grid-cols-[minmax(0,37.5rem)_minmax(0,1fr)] lg:grid-rows-2 xl:gap-x-24">
        <div className="lg:col-start-2 lg:self-end">
          <h2 id="invoices-title" className="tenner-title">
            {TITLE}
          </h2>
          <p className="tenner-lead mt-5 text-(--tenner-quiet)">{LEAD}</p>
          <div className="mt-8 lg:mt-10">
            <Segments legend="Show the invoice once it is" name="invoice-state" options={STEPS} value={state} onChange={setState} />
          </div>
        </div>

        <ol aria-label="What you see" className="lg:col-start-2">
          {STEPS.map((step, i) => (
            <li key={step.value} data-done={i < at ? "" : undefined} aria-current={i === at ? "step" : undefined} className="relative pb-6 pl-9 last:pb-0">
              {i < STEPS.length - 1 ? (
                <>
                  <span aria-hidden="true" className="absolute top-4 -bottom-3 left-[0.4375rem] w-0.5 bg-(--tenner-line)" />
                  <span aria-hidden="true" className="tenner-step-rail absolute top-4 -bottom-3 left-[0.4375rem] w-0.5 bg-(--tenner-green)" />
                </>
              ) : null}
              <span
                aria-hidden="true"
                className={`absolute top-1.5 left-0 size-4 rounded-full border-2 transition-colors duration-200 ${i <= at ? "border-(--tenner-green) bg-(--tenner-green)" : "border-(--tenner-field) bg-(--tenner-soft)"}`}
              />
              <p className={`flex flex-wrap items-baseline justify-between gap-x-4 transition-colors duration-200 ${i <= at ? "" : "text-(--tenner-quiet)"}`}>
                <span className="font-medium">{step.label}</span>
                <span className="tenner-small text-(--tenner-quiet)">{i <= at ? step.time : ""}</span>
              </p>
              <div className="tenner-fold" data-open={i === at ? "" : undefined} inert={i !== at}>
                <p className="overflow-hidden text-pretty text-(--tenner-quiet)">
                  <span className="block pt-1">{step.text}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <Paper paid={state === "paid"} onPay={() => setState("paid")} />
        </div>

        <p role="status" className="sr-only">
          {STEPS[at].label}. {STEPS[at].text}
        </p>
      </div>
    </section>
  );
}
