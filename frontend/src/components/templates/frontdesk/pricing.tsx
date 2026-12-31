"use client";

import * as React from "react";
import { Button } from "@/components/templates/frontdesk/button";
import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "60p when it sorts something out.",
  body: "Nothing when it doesn’t. A conversation counts as sorted when the customer says so, or doesn’t come back about the same thing within three days. If they do come back, we take the 60p off.",
};

const BILL = {
  title: "What Hobb Lane Bikes paid in March",
  rows: [
    { what: "Sorted by Frontdesk", count: "331", each: "60p", total: "£198.60" },
    { what: "Passed to Priya", count: "74", each: "0p", total: "£0.00" },
    { what: "Wrong numbers and hang-ups", count: "7", each: "0p", total: "£0.00" },
    { what: "Phone number", count: "1", each: "£6", total: "£6.00" },
  ],
  total: { what: "412 conversations", total: "£204.60" },
};

const START = {
  title: "The first 50 are on us.",
  body: "No card. We’ll send a link and you’ll be testing it in about ten minutes.",
  label: "Work email",
  send: "Set up a desk",
  error: "Enter an email address, like sam@hobblane.example",
  done: "Your desk is ready. The link is on its way to",
};

export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="frontdesk-pricing" className="frontdesk bg-(--frontdesk-paper)">
      <div className="frontdesk-wrap grid gap-x-16 gap-y-14 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-28">
        <div>
          <h2 id="frontdesk-pricing" className="frontdesk-title text-(--frontdesk-oxblood)">
            {COPY.title}
          </h2>
          <p className="mt-6 max-w-[32rem] text-lg leading-[1.55] text-pretty">{COPY.body}</p>
        </div>

        <Bill />

        <div id="start" className="grid scroll-mt-8 gap-x-16 gap-y-6 rounded-3xl bg-(--frontdesk-blush) p-6 sm:p-10 lg:col-span-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center">
          <div>
            <h3 className="text-3xl leading-[1.1] font-bold tracking-[-0.025em] text-(--frontdesk-oxblood)">{START.title}</h3>
            <p className="mt-3 max-w-[26rem] text-lg leading-[1.5] text-pretty">{START.body}</p>
          </div>
          <StartForm />
        </div>
      </div>
    </section>
  );
}

function Bill() {
  return (
    <table className="w-full self-end text-lg tabular-nums">
      <caption className="pb-5 text-left text-2xl font-bold tracking-[-0.02em]">{BILL.title}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Item</th>
          <th scope="col">How many</th>
          <th scope="col">Each</th>
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        {BILL.rows.map((row) => (
          <tr key={row.what} className="align-baseline">
            <th scope="row" className="py-2.5 pr-3 text-left font-normal">
              {row.what}
            </th>
            <td className="py-2.5 text-right">{row.count}</td>
            <td className="py-2.5 pl-3 text-right text-(--frontdesk-ink-soft) sm:pl-8">
              <span className="sr-only">at </span>
              {row.each}
            </td>
            <td className="py-2.5 pl-3 text-right sm:pl-8">{row.total}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t-[3px] border-(--frontdesk-oxblood) align-baseline text-(--frontdesk-oxblood)">
          <th scope="row" className="pt-4 pr-3 text-left font-semibold">
            {BILL.total.what}
          </th>
          <td colSpan={3} className="pt-4 text-right text-[clamp(2.75rem,5vw,4.5rem)] leading-none font-extrabold tracking-[-0.045em]">
            {BILL.total.total}
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

function StartForm() {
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
    <div>
      {sentTo ? null : (
        <form noValidate onSubmit={submit}>
          <label htmlFor={field} className="text-lg font-semibold">
            {START.label}
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id={field}
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="sam@hobblane.example"
              aria-invalid={wrong}
              aria-describedby={wrong ? `${field}-error` : undefined}
              className="min-h-12 w-full min-w-0 rounded-xl border-2 border-(--frontdesk-oxblood) bg-white px-4 text-lg placeholder:text-(--frontdesk-ink-soft)"
            />
            <Button type="submit">{START.send}</Button>
          </div>
          {wrong ? (
            <p id={`${field}-error`} className="mt-2 font-semibold text-(--frontdesk-oxblood)">
              {START.error}
            </p>
          ) : null}
        </form>
      )}
      <p role="status" className="text-2xl leading-[1.3] font-semibold tracking-[-0.015em] break-words text-(--frontdesk-oxblood)">
        {sentTo ? `${START.done} ${sentTo}` : ""}
      </p>
    </div>
  );
}
