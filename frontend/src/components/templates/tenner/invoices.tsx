"use client";

import * as React from "react";
import { Resize } from "@/components/templates/motion/resize";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import { Segments } from "@/components/templates/tenner/segments";
import { SlideToPay } from "@/components/templates/tenner/slide-to-pay";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Write the invoice in the van. Stop chasing it.";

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
  transfer: [
    { term: "Sort code", value: "00 00 00" },
    { term: "Account", value: "00004471" },
    { term: "Reference", value: "0147" },
  ],
  card: "There’s no charge to you for paying by card.",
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
    time: "Tuesday, 11:50am",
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

function Sheet() {
  return (
    <div className="tenner-sheet-main">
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

      <dl className="tenner-small mt-8 grid grid-cols-2 gap-4 sm:grid-cols-[2fr_1fr_auto]">
        {INVOICE.details.map((row, i) => (
          <div key={row.term} className={i ? "" : "max-sm:col-span-2"}>
            <dt className="text-(--tenner-quiet)">{row.term}</dt>
            <dd className="font-medium">{row.value}</dd>
            {row.detail ? <dd>{row.detail}</dd> : null}
          </div>
        ))}
      </dl>

      <table className="mt-8 w-full text-left tabular-nums">
        <caption className="sr-only">What the invoice is for</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Work</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {INVOICE.lines.map((line) => (
            <tr key={line.what} className="border-t border-(--tenner-line) align-baseline">
              <th scope="row" className="py-3 pr-4 font-normal">
                {line.what}
                <span className="tenner-small text-(--tenner-quiet) max-sm:block sm:pl-3">{line.detail}</span>
              </th>
              <td className="py-3 text-right">{pounds(line.pence)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="tenner-small">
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
    </div>
  );
}

/** The part you'd tear off and hand over with the money. */
function Stub({ paid, onPay }: { paid: boolean; onPay: () => void }) {
  const receipt = React.useRef<HTMLParagraphElement>(null);
  const pressed = React.useRef(false);

  // paying takes the button away, so its focus goes to what replaced it
  React.useEffect(() => {
    if (paid && pressed.current) receipt.current?.focus({ preventScroll: true });
    pressed.current = false;
  }, [paid]);

  return (
    <div className="tenner-sheet-stub" data-paid={paid ? "" : undefined}>
      <div>
        <p className="tenner-swap">
          <span inert={paid}>To pay by 23 June</span>
          <span inert={!paid}>Paid by Colin Day</span>
        </p>
        <p className="tenner-total mt-1">{pounds(due)}</p>
      </div>

      <div className="tenner-swap tenner-stamp-room">
        <div inert={paid} className="tenner-small w-full">
          <p className="pb-2 text-(--tenner-quiet)">By bank transfer</p>
          <dl className="tabular-nums">
            {INVOICE.transfer.map((row) => (
              <div key={row.term} className="flex justify-between border-t border-(--tenner-line) py-2">
                <dt className="text-(--tenner-quiet)">{row.term}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p ref={receipt} tabIndex={-1} inert={!paid} className="tenner-stamp">
          <span className="tenner-title block">Paid</span>
          <span className="tenner-small block font-medium">9 June, 6:43pm</span>
        </p>
      </div>

      <div>
        <div className="tenner-swap">
          <div inert={paid}>
            {/* a new one each time, so the arrow is back at the start */}
            <SlideToPay
              key={String(paid)}
              onPay={() => {
                pressed.current = true;
                onPay();
              }}
            >
              {`Slide to pay ${pounds(due)}`}
            </SlideToPay>
          </div>
          <p inert={!paid} className="flex items-center border-t border-(--tenner-line) font-medium text-(--tenner-green)">
            Reference {INVOICE.number}, by card
          </p>
        </div>
        <div className="tenner-swap tenner-small mt-4 text-pretty text-(--tenner-quiet)">
          <p inert={paid}>{INVOICE.card}</p>
          <p inert={!paid}>{INVOICE.thanks}</p>
        </div>
      </div>
    </div>
  );
}

export function Invoices() {
  const [state, setState] = React.useState<State>("sent");
  const step = STEPS.find((row) => row.value === state)!;

  return (
    <section id="invoices" aria-labelledby="invoices-title" className="tenner tenner-section bg-(--tenner-soft)">
      <div className="tenner-wrap">
        <h2 id="invoices-title" className="tenner-title max-w-[14em]">
          {TITLE}
        </h2>

        <article aria-label={`Invoice ${INVOICE.number}`} className="tenner-invoice mt-10 md:mt-14">
          <Sheet />
          <Stub paid={state === "paid"} onPay={() => setState("paid")} />
        </article>

        <div className="mt-8 grid items-start gap-x-12 gap-y-5 md:mt-10 lg:grid-cols-[24rem_minmax(0,1fr)]">
          <Segments legend="Show the invoice once it is" name="invoice-state" options={STEPS} value={state} onChange={setState} />
          <Resize>
            <p key={state} role="status" className="tenner-arrive max-w-[44rem] text-pretty text-(--tenner-quiet)">
              <span className="font-medium text-(--tenner-ink)">{step.time}. </span>
              {step.text}
            </p>
          </Resize>
        </div>
      </div>
    </section>
  );
}
