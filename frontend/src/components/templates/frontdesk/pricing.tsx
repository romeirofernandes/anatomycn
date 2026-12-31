"use client";

import * as React from "react";
import { Button } from "@/components/templates/frontdesk/button";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "60p when it sorts something out, and nothing when it doesn’t.",
  body: "Sorted means the customer says so, or doesn’t come back about the same thing within three days. If they do, the 60p comes off your bill.",
};

const BILL = {
  title: "Hobb Lane Bikes, March",
  about: "412 conversations",
  rows: [
    { what: "Sorted by Frontdesk", count: "331", each: "60p", total: "£198.60" },
    { what: "Passed to a person", count: "74", each: "0p", total: "£0.00" },
    { what: "Wrong numbers and hang-ups", count: "7", each: "0p", total: "£0.00" },
    { what: "Phone number", count: "1", each: "£6", total: "£6.00" },
  ],
  total: { what: "To pay", total: "£204.60" },
};

const START = {
  title: "The first 50 are free",
  body: "No card. We’ll email you a link, and you’ll be testing it on your own docs in about ten minutes.",
  label: "Work email",
  send: "Set up a desk",
  error: "Enter an email address, like sam@hobblane.example",
  done: "Your desk is ready",
  sentTo: (email: string) => `The link is on its way to ${email}.`,
};

export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="frontdesk-pricing" className="frontdesk frontdesk-section frontdesk-section-joined bg-(--frontdesk-paper)">
      <div className="frontdesk-wrap">
        <h2 id="frontdesk-pricing" className="frontdesk-h2 max-w-[46rem] text-(--frontdesk-oxblood)">
          {COPY.title}
        </h2>
        <p className="frontdesk-lead mt-5 max-w-[40rem] text-(--frontdesk-ink-soft)">{COPY.body}</p>

        <div className="mt-10 grid items-start gap-x-8 gap-y-12 lg:mt-14 lg:grid-cols-12">
          <Bill />
          <div id="start" className="scroll-mt-8 lg:col-span-4 lg:col-start-9 lg:pt-8">
            <Start />
          </div>
        </div>
      </div>
    </section>
  );
}

function Bill() {
  return (
    <div className="rounded-(--frontdesk-radius-sheet) bg-(--frontdesk-sheet) p-5 sm:p-8 lg:col-span-7">
      <table className="w-full tabular-nums">
        <caption className="pb-5 text-left">
          <span className="frontdesk-h3 block text-(--frontdesk-oxblood)">{BILL.title}</span>
          <span className="frontdesk-small text-(--frontdesk-ink-soft)">{BILL.about}</span>
        </caption>
        <thead className="frontdesk-small text-(--frontdesk-ink-soft)">
          <tr className="border-b border-(--frontdesk-line) *:pb-2 *:font-normal">
            <th scope="col" className="text-left">
              Item
            </th>
            <th scope="col" className="text-right">
              Number
            </th>
            <th scope="col" className="pl-8 text-right max-sm:sr-only">
              Each
            </th>
            <th scope="col" className="text-right">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {BILL.rows.map((row) => (
            <tr key={row.what} className="border-b border-(--frontdesk-line) align-baseline *:py-3">
              <th scope="row" className="pr-3 text-left font-normal">
                {row.what}
                <span className="frontdesk-small block text-(--frontdesk-ink-soft) sm:hidden" aria-hidden="true">
                  {row.each} each
                </span>
              </th>
              <td className="text-right">{row.count}</td>
              <td className="pl-8 text-right text-(--frontdesk-ink-soft) max-sm:sr-only">{row.each}</td>
              <td className="pl-4 text-right sm:pl-8">{row.total}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="frontdesk-h3 align-baseline text-(--frontdesk-oxblood) *:pt-5">
            <th scope="row" className="text-left font-[450]">
              {BILL.total.what}
            </th>
            <td colSpan={3} className="text-right">
              {BILL.total.total}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function Start() {
  const [sentTo, setSentTo] = React.useState("");
  const [wrong, setWrong] = React.useState(false);
  const field = React.useId();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    const good = input.value.trim() !== "" && input.validity.valid;
    setWrong(!good);
    if (good) setSentTo(input.value.trim());
    else input.focus();
  };

  return (
    // tall enough for the form and its error, so neither answer moves the page
    <div className="min-h-[19rem]">
      <h3 className="frontdesk-h3 text-(--frontdesk-oxblood)">{sentTo ? START.done : START.title}</h3>
      <p role="status" className="mt-2 break-words text-pretty">
        {sentTo ? START.sentTo(sentTo) : START.body}
      </p>
      {sentTo ? null : (
        <form noValidate onSubmit={submit} className="mt-6">
          <label htmlFor={field} className="frontdesk-label">
            {START.label}
          </label>
          <input
            id={field}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="sam@hobblane.example"
            aria-invalid={wrong}
            aria-describedby={wrong ? `${field}-error` : undefined}
            className="mt-2 min-h-11 w-full rounded-(--frontdesk-radius) border border-(--frontdesk-ink-soft) bg-(--frontdesk-sheet) px-3.5 placeholder:text-(--frontdesk-ink-soft) aria-invalid:border-(--frontdesk-oxblood)"
          />
          {wrong ? (
            <p id={`${field}-error`} className="frontdesk-small mt-2 text-(--frontdesk-oxblood)">
              {START.error}
            </p>
          ) : null}
          <Button type="submit" className="mt-3 w-full">
            {START.send}
          </Button>
        </form>
      )}
    </div>
  );
}
