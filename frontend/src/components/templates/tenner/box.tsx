"use client";

import * as React from "react";
import "@/components/templates/tenner/tenner.css";

const TITLE = "£29 once, then only when you’re paid";
const FORM_TITLE = "Get a reader";
const TEXT = "Leave your email and we’ll send a link to pick your delivery day. Readers leave us the same afternoon if you order by 3pm.";
const GROUPS = [
  {
    name: "In the box",
    rows: [
      { what: "Card reader", detail: "Takes chip and tap, lasts two days between charges", price: "£29" },
      { what: "Counter stand", detail: "Weighted, so it stays put when people tap", price: "Included" },
      { what: "USB-C cable", detail: "Two metres, for the van or the wall", price: "Included" },
      { what: "Two rolls of paper", detail: "For customers who like a receipt in their hand", price: "Included" },
    ],
  },
  {
    name: "What you don’t pay for",
    rows: [
      { what: "The app", detail: "Invoices, reminders and a yearly tax summary", price: "£0" },
      { what: "Next-morning payouts", detail: "Every day of the year", price: "£0" },
      { what: "Refunds", detail: "Our 1.5% goes back to you as well", price: "£0" },
      { what: "Leaving", detail: "No contract, and the reader is yours", price: "£0" },
    ],
  },
];

export function Box() {
  const [sentTo, setSentTo] = React.useState("");
  const [error, setError] = React.useState("");
  const id = React.useId();

  function order(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    if (field.validity.valid) {
      setError("");
      setSentTo(field.value);
    } else {
      setError("Enter an email address like sam@example.com");
      field.focus();
    }
  }

  return (
    <section aria-labelledby="box-title" className="tenner bg-(--tenner-page)">
      <div className="mx-auto w-full max-w-[84rem] px-5 py-20 md:px-10 md:py-32">
        <h2 id="box-title" className="tenner-title max-w-[12em]">
          {TITLE}
        </h2>
        <div className="mt-12 grid gap-x-20 gap-y-16 md:mt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <table className="w-full text-left">
            <caption className="sr-only">What comes with Tenner and what it costs</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Price</th>
              </tr>
            </thead>
            {GROUPS.map((group) => (
              <tbody key={group.name} className="group">
                <tr>
                  <th scope="rowgroup" colSpan={2} className="pb-4 text-2xl font-semibold tracking-[-0.02em] text-(--tenner-green) group-not-first-of-type:pt-14">
                    {group.name}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.what} className="border-t border-(--tenner-line)">
                    <th scope="row" className="py-4 pr-6 leading-snug font-medium">
                      {row.what}
                      <span className="mt-1 block text-base font-normal text-pretty text-(--tenner-quiet)">{row.detail}</span>
                    </th>
                    <td className={`py-4 text-right whitespace-nowrap ${row.price.startsWith("£") ? "text-4xl font-[640] tracking-[-0.04em]" : ""}`}>{row.price}</td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>

          <div id="order" className="scroll-mt-10 lg:sticky lg:top-10 lg:self-start">
            <h3 className="text-2xl font-semibold tracking-[-0.02em] text-(--tenner-green)">{FORM_TITLE}</h3>
            <p className="mt-4 max-w-[30rem] text-pretty">{TEXT}</p>
            <form noValidate onSubmit={order} className="mt-8 max-w-[28rem]">
              {sentTo ? null : (
                <>
                  <label htmlFor={`${id}email`} className="text-base font-semibold">
                    Email
                  </label>
                  <input
                    id={`${id}email`}
                    className="tenner-field mt-2"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="sam@example.com"
                    required
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}error` : undefined}
                  />
                  {error ? (
                    <p id={`${id}error`} className="mt-2 text-base font-medium text-(--tenner-error)">
                      {error}
                    </p>
                  ) : null}
                  <button type="submit" className="tenner-button mt-4 w-full sm:w-auto">
                    Order a reader, £29
                  </button>
                </>
              )}
              <p role="status" className={sentTo ? "rounded-2xl bg-(--tenner-butter) p-6 text-xl font-semibold wrap-anywhere" : ""}>
                {sentTo ? `The link is on its way to ${sentTo}. You pay the £29 there.` : ""}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
