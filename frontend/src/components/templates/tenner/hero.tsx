"use client";

import * as React from "react";
import { CardTerminal } from "@/components/anatomy/card-terminal/card-terminal";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import "@/components/templates/tenner/tenner.css";

const TITLE = ["Take a card at the door.", "Have the money by 7am."];
const LEDE = "Tenner is a card reader and an app for people who work for themselves. It takes the payment, does the invoice and charges one flat fee.";
const FIRST = { amount: "85.00", business: "Marsh Plumbing" };
const CARD = { brand: "Larch Bank", number: "5412 7500 1234 5678", holder: "Amara Lowe" };

/* up to £9,999.99, which is what the terminal's screen has room for */
const AMOUNT = /^\d{0,4}(\.\d{0,2})?$/;

export function Hero() {
  const [amount, setAmount] = React.useState(FIRST.amount);
  const [business, setBusiness] = React.useState(FIRST.business);
  const id = React.useId();

  const pence = Math.round(Number(amount || 0) * 100) || 0;
  const fee = feeOn(pence);

  return (
    <section id="top" aria-labelledby={`${id}title`} className="tenner overflow-x-clip bg-(--tenner-page)">
      <div className="mx-auto w-full max-w-[84rem] px-5 pt-8 pb-14 md:px-10 md:pt-12 md:pb-20">
        <h1 id={`${id}title`} className="tenner-enter text-[clamp(2.75rem,7.3vw,6.75rem)] leading-[1.02] font-[660] tracking-[-0.045em] text-(--tenner-green)">
          {TITLE.map((line) => (
            <span key={line} className="block text-balance">
              {line}{" "}
            </span>
          ))}
        </h1>

        <div className="grid items-start gap-x-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="tenner-enter pt-7 lg:pt-10" style={{ "--tenner-wait": "80ms" } as React.CSSProperties}>
            <p className="max-w-[34rem] text-xl text-pretty">{LEDE}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#order" className="tenner-button">
                Order a reader, £29
              </a>
              <a href="#price" className="tenner-link font-semibold">
                Work out your fee
              </a>
            </div>

            <div className="mt-12 grid max-w-[34rem] gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <label className="block text-base font-semibold">
                Charge a customer
                <span className="relative mt-2 block">
                  <span aria-hidden="true" className="absolute inset-y-0 left-4 flex items-center text-2xl font-semibold">
                    £
                  </span>
                  <input
                    className="tenner-field pl-9 text-2xl font-semibold tabular-nums"
                    name="amount"
                    inputMode="decimal"
                    autoComplete="off"
                    value={amount}
                    onChange={(event) => AMOUNT.test(event.target.value) && setAmount(event.target.value)}
                  />
                </span>
              </label>
              <label className="block text-base font-semibold">
                Your business
                <input
                  className="tenner-field mt-2 text-lg font-medium"
                  name="business"
                  autoComplete="organization"
                  maxLength={20}
                  value={business}
                  onChange={(event) => setBusiness(event.target.value)}
                />
              </label>
            </div>
            <p className="mt-4 max-w-[34rem] text-pretty text-(--tenner-quiet)">
              <output className="font-semibold text-(--tenner-ink) tabular-nums">
                You keep {pounds(pence - fee)} and we take {pounds(fee)}.
              </output>{" "}
              Press the green key on the reader to charge it again.
            </p>
          </div>

          <div className="-mx-5 mt-4 md:mx-auto md:w-full md:max-w-[46rem] lg:-mt-10 lg:-mr-10 lg:max-w-none">
            <CardTerminal
              theme="light"
              accent="#0b4a37"
              amount={pounds(pence)}
              shop={business || "Your business"}
              before="Tap to pay"
              after="Paid"
              {...CARD}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
