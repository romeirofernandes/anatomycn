"use client";

import * as React from "react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const TITLE = "Get a reader";
const PRICE = "£29";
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
    <div id="order" className="rounded-(--tenner-r-panel) bg-(--tenner-soft) p-6 md:p-10 lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="tenner-heading">{TITLE}</h3>
        <p className="tenner-heading">{PRICE}</p>
      </div>
      <ul className="mt-4 text-(--tenner-quiet)">
        {BOX.map((item) => (
          <li key={item} className="border-t border-(--tenner-line) py-2.5">
            {item}
          </li>
        ))}
      </ul>

      <div className="tenner-swap mt-4">
        <form noValidate onSubmit={order} inert={Boolean(sentTo)}>
          <label htmlFor={`${id}email`} className="tenner-small font-medium">
            Email
          </label>
          <input
            id={`${id}email`}
            className="tenner-field mt-1.5"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="sam@example.com"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}error`}
            onChange={() => error && setError("")}
          />
          <p id={`${id}error`} role="alert" className="tenner-small min-h-10 pt-1.5 text-(--tenner-error)">
            {error}
          </p>
          <button type="submit" className="tenner-button w-full">
            Order a reader, {PRICE}
          </button>
        </form>
        <p ref={done} tabIndex={-1} role="status" inert={!sentTo} className="flex gap-3 self-center outline-none">
          {sentTo ? (
            <>
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={24} strokeWidth={2} className="shrink-0 text-(--tenner-green)" />
              <span className="wrap-anywhere">We’ve sent a link to {sentTo}. Pay the {PRICE} there and pick your delivery day.</span>
            </>
          ) : null}
        </p>
      </div>
      <p className="tenner-small mt-4 text-pretty text-(--tenner-quiet)">{NOTE}</p>
    </div>
  );
}
