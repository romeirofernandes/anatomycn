"use client";

import * as React from "react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Resize } from "@/components/templates/motion/resize";
import "@/components/templates/tenner/tenner.css";

const PRICE = "£29";
const TITLE = `A reader is ${PRICE}, once.`;
const BOX = ["Card reader, takes chip and tap", "Counter stand", "Two-metre USB-C cable", "Two rolls of paper"];
const NOTE = "Order by 3pm and it leaves us the same afternoon. If you stop using it, there’s nothing to cancel.";

export function Order() {
  const [sentTo, setSentTo] = React.useState("");
  const [error, setError] = React.useState("");
  const done = React.useRef<HTMLParagraphElement>(null);
  const id = React.useId();

  // the button that had focus is gone, so the message takes it
  React.useEffect(() => {
    if (sentTo) done.current?.focus({ preventScroll: true });
  }, [sentTo]);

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
    <section id="order" aria-labelledby={`${id}title`} className="tenner tenner-section tenner-dark">
      <div className="tenner-wrap">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)]">
          <h2 id={`${id}title`} className="tenner-quote">
            {TITLE}
          </h2>

          <Resize className="-mx-2 px-2">
            {sentTo ? (
              <p ref={done} tabIndex={-1} role="status" className="tenner-lead tenner-arrive flex gap-3 py-2 outline-none">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={28} strokeWidth={2} className="shrink-0 text-(--tenner-butter)" />
                <span className="wrap-anywhere">
                  We’ve sent a link to {sentTo}. Pay the {PRICE} there and pick your delivery day.
                </span>
              </p>
            ) : (
              <form noValidate onSubmit={order}>
                <label htmlFor={`${id}email`} className="block font-medium">
                  Where should we send the payment link?
                </label>
                <div className="mt-3 flex gap-3 max-sm:flex-col">
                  <input
                    id={`${id}email`}
                    className="tenner-field"
                    data-tone="glass"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="sam@example.com"
                    required
                    aria-invalid={error ? true : undefined}
                    aria-describedby={`${id}error`}
                    onChange={() => error && setError("")}
                  />
                  <button type="submit" className="tenner-button" data-tone="butter" data-size="large">
                    Order for {PRICE}
                  </button>
                </div>
                <p id={`${id}error`} role="alert" className="text-(--tenner-butter)">
                  {error ? <span className="tenner-arrive block pt-2.5">{error}</span> : null}
                </p>
              </form>
            )}
          </Resize>
        </div>

        <h3 className="mt-12 font-medium md:mt-16">In the box</h3>
        <ul className="tenner-box">
          {BOX.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-6 max-w-[40rem] text-pretty text-(--tenner-on-green)">{NOTE}</p>
      </div>
    </section>
  );
}
