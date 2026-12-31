"use client";

import * as React from "react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CardTerminal } from "@/components/anatomy/card-terminal/card-terminal";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import "@/components/templates/tenner/tenner.css";

const TITLE = ["Take a card at\u00a0the\u00a0door.", "Have the money by\u00a07am."];
const LEAD = "A card reader and an app for people who work for themselves. One flat fee of 1.5%, and nothing in the months you don’t work.";
const READER = { shop: "Marsh Plumbing", before: "Tap to pay", after: "Paid", brand: "Larch Bank", number: "5412 7500 1234 5678", holder: "Amara Lowe" };

/* the ribbed glass in a front door, with the porch light on */
const GLASS = ["#0b4533", "#0f523d", "#1d7453", "#63a86f", "#c3d27a", "#ffd966"];

/* up to £9,999.99, which is what the reader's screen has room for */
const AMOUNT = /^\d{0,4}(\.\d{0,2})?$/;

export function Hero() {
  const [amount, setAmount] = React.useState("85.00");
  const id = React.useId();

  const pence = Math.round(Number(amount || 0) * 100) || 0;
  const fee = feeOn(pence);

  return (
    <section id="top" aria-labelledby={`${id}title`} className="tenner bg-(--tenner-page) p-(--tenner-inset) pb-[calc(var(--tenner-r-sheet)+var(--tenner-inset))]">
      <div className="tenner-panel text-white [--tenner-focus:var(--tenner-butter)]">
        <div className="tenner-panel-words pt-28 pb-10 lg:self-center lg:pt-32 lg:pb-0">
          <h1 id={`${id}title`} className="tenner-display">
            {TITLE.map((line) => (
              <span key={line} className="block">
                {line}{" "}
              </span>
            ))}
          </h1>
          <p className="tenner-lead mt-6 max-w-[29rem] text-(--tenner-on-green)">{LEAD}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#order" className="tenner-button" data-tone="butter">
              Order a reader, £29
            </a>
            <a href="#price" className="tenner-link">
              Work out your fee
              <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2} />
            </a>
          </div>
        </div>

        <TextureGradient
          colors={GLASS}
          surface="ribbed"
          shape="linear"
          angle={50}
          spread={1.15}
          speed={0.6}
          className="grid place-items-center px-4 py-6 lg:row-span-2 lg:px-8 lg:pt-20"
        >
          <div className="aspect-4/3 w-full max-w-[38rem]">
            <CardTerminal theme="dark" accent="#ffd966" amount={pounds(pence)} {...READER} />
          </div>
        </TextureGradient>

        <div className="tenner-panel-words flex flex-wrap items-center gap-x-4 gap-y-3 py-6 lg:pt-8 lg:pb-12">
          <label htmlFor={`${id}amount`} className="tenner-small font-medium">
            Try an amount
          </label>
          <span className="relative w-32">
            <span aria-hidden="true" className="absolute inset-y-0 left-3.5 flex items-center text-(--tenner-quiet)">
              £
            </span>
            <input
              id={`${id}amount`}
              className="tenner-field pl-7 font-medium tabular-nums"
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => AMOUNT.test(event.target.value) && setAmount(event.target.value)}
            />
          </span>
          <output htmlFor={`${id}amount`} className="tenner-small tabular-nums">
            You keep {pounds(pence - fee)}
          </output>
        </div>
      </div>
    </section>
  );
}
