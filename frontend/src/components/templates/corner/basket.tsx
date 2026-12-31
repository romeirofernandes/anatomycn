"use client";

import * as React from "react";
import { ReceiptPrinter } from "@/components/anatomy/receipt-printer/receipt-printer";
import { useBasket, type Line } from "@/components/templates/corner/use-basket";
import { nextPost, say, useShopTime } from "@/components/templates/corner/clock";
import { Stepper } from "@/components/templates/corner/stepper";
import { money } from "@/components/templates/corner/stock";
import "@/components/templates/corner/corner.css";

const TITLE = "Your basket";
const POUNDS = (amount: number) => `£${amount.toFixed(2)}`;

/** The printer has four lines: three for the shopping, and one for the post. */
function printed(lines: Line[], postage: number) {
  const rows = lines.map(({ name, count, price }) => ({ label: `${count} ${name}`, count, amount: count * price }));
  const rest = rows.length > 3 ? rows.splice(2) : [];
  if (rest.length) {
    const count = rest.reduce((sum, row) => sum + row.count, 0);
    rows.push({ label: `${count} more things`, count, amount: rest.reduce((sum, row) => sum + row.amount, 0) });
  }
  const post = { label: "Postage", value: postage ? POUNDS(postage) : "Free" };
  return [...rows.map(({ label, amount }) => ({ label, value: POUNDS(amount) })), ...(lines.length ? [post] : [])];
}

export function CornerBasket() {
  const { lines, postage, total, setCount, empty } = useBasket();
  const [sentTo, setSentTo] = React.useState("");
  const [error, setError] = React.useState("");
  const email = React.useRef<HTMLInputElement>(null);
  const posts = say(nextPost(useShopTime()), { weekday: "long", day: "numeric", month: "long" });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const field = email.current;
    if (!field) return;
    if (!field.value || !field.validity.valid) {
      setError("Enter an email address, like robin@example.com.");
      return field.focus();
    }
    setError("");
    setSentTo(field.value);
  };

  return (
    <section id="basket" aria-labelledby="corner-basket-title" className="corner overflow-clip bg-(--corner-green) py-20 md:py-28" data-on="colour">
      <div className="corner-wrap grid grid-cols-1 items-start gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] lg:gap-y-12">
        <div>
          <h2 id="corner-basket-title" className="corner-sign" data-size="big">
            {TITLE}
          </h2>
          {sentTo ? null : lines.length ? (
            <ul className="mt-10 grid gap-7">
              {lines.map(({ id, name, note, price, count }) => (
                <li key={id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 sm:gap-x-6">
                  <div>
                    <h3 className="text-2xl sm:text-[1.75rem] font-extrabold leading-tight">{name}</h3>
                    <p className="leading-snug">
                      {money(price)}. {note}
                    </p>
                  </div>
                  <Stepper name={name} count={count} onChange={(next) => setCount(id, next)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 text-2xl font-semibold">
              Nothing in it yet.{" "}
              <a href="#coffees" className="corner-link">
                Pick a coffee
              </a>{" "}
              or{" "}
              <a href="#box" className="corner-link">
                build a box
              </a>
              .
            </p>
          )}
          <div role="status">
            {sentTo ? (
              <div className="mt-10 max-w-[30rem]">
                <p className="text-[1.75rem] font-extrabold leading-tight">Thanks, that’s ordered.</p>
                <p className="mt-3 text-xl">
                  It goes out on {posts}. We’ve sent the receipt to {sentTo}. Reply to it if you’d like your coffee ground.
                </p>
              </div>
            ) : null}
          </div>
        </div>
        <ReceiptPrinter
          className="-mx-[28%] w-[156%]! lg:sticky! lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-ml-[14%] lg:mr-0 lg:-mt-16 lg:w-[154%]!"
          title="Corner"
          items={printed(lines, postage)}
          total={{ label: "Total", value: POUNDS(total) }}
          accent="#d42f1c"
        />
        <div>
          {sentTo ? (
            <button type="button" onClick={() => (empty(), setSentTo(""))} className="corner-press rounded-full bg-(--corner-white) px-8 py-4 text-xl font-bold text-(--corner-ink) hover:bg-(--corner-sky)">
              Start another order
            </button>
          ) : lines.length ? (
            <form onSubmit={submit} noValidate>
              <p className="flex items-baseline justify-between text-[2.75rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums md:text-[4rem]">
                Total <span>{POUNDS(total)}</span>
              </p>
              <p className="mt-3">
                {postage ? `Includes ${POUNDS(postage)} postage.` : "Postage is free on this one."} Goes out on {posts}.
              </p>
              <label htmlFor="corner-basket-email" className="mb-3 mt-8 block text-xl font-bold">
                Email for the receipt
              </label>
              <div className="flex flex-wrap gap-3">
                <input
                  ref={email}
                  id="corner-basket-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="robin@example.com"
                  aria-invalid={error ? true : undefined}
                  aria-describedby="corner-basket-error"
                  className="h-16 min-w-0 flex-[1_1_16rem] rounded-full bg-(--corner-white) px-7 text-xl font-semibold text-(--corner-ink) placeholder:text-(--corner-ink-soft)"
                />
                <button type="submit" className="corner-press h-16 grow rounded-full bg-(--corner-tomato) px-9 text-2xl font-bold hover:bg-(--corner-tomato-deep) sm:grow-0">
                  Place order
                </button>
              </div>
              <p id="corner-basket-error" role="alert" className="mt-3 min-h-7 font-semibold">
                {error}
              </p>
            </form>
          ) : null}
        </div>
      </div>
    </section>
  );
}
