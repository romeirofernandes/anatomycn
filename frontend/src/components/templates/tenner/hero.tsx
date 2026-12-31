"use client";

import * as React from "react";
import { CardTerminal } from "@/components/anatomy/card-terminal/card-terminal";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import { Rolling } from "@/components/templates/tenner/rolling";
import "@/components/templates/tenner/tenner.css";

const LEAD = "A card reader and an app for people who work for themselves. One flat fee of 1.5%, and nothing in the months you don’t work.";
const READER = { shop: "Marsh Plumbing", before: "Tap to pay", after: "Paid", brand: "Larch Bank", number: "5412 7500 1234 5678", holder: "Amara Lowe" };

/* the ribbed glass in a front door, with the porch light on behind the reader; dark by the time it meets the next section */
const GLASS = ["#6fa765", "#33825a", "#176045", "#0b4533", "#0b4533", "#0b4533"];

/* up to £9,999.99, which is what the reader's screen has room for */
const AMOUNT = /^\d{0,4}(\.\d{0,2})?$/;

export function Hero() {
  const [amount, setAmount] = React.useState("85.00");
  const id = React.useId();

  const pence = Math.round(Number(amount || 0) * 100) || 0;

  return (
    <section id="top" aria-labelledby={`${id}title`} className="tenner tenner-hero">
      <div aria-hidden="true" className="tenner-hero-glass">
        <TextureGradient colors={GLASS} surface="ribbed" shape="radial" origin={[0.44, 0.42]} spread={0.95} speed={0.6} className="h-full" />
      </div>

      <div className="tenner-hero-stage">
        <h1 id={`${id}title`} className="tenner-hero-type">
          {/* the breaks differ: three lines round the reader on a desk, four on a phone */}
          Take a card <br className="md:hidden" />
          at <br className="max-md:hidden" />
          the <span aria-hidden="true" className="tenner-hero-gap" />
          door. <br className="max-md:hidden" />
          Paid <br className="md:hidden" />
          by <span aria-hidden="true" className="tenner-hero-gap" data-card="" />
          7am.
        </h1>
        <div className="tenner-hero-reader">
          <CardTerminal theme="dark" accent="#ffd966" amount={pounds(pence)} {...READER} />
        </div>
      </div>

      <div className="tenner-hero-foot">
        <p className="tenner-lead text-(--tenner-on-green)">{LEAD}</p>
        <div className="tenner-try">
          <label htmlFor={`${id}amount`} className="tenner-small text-(--tenner-on-green)">
            Try an amount
          </label>
          <output htmlFor={`${id}amount`} className="tenner-small justify-self-end text-(--tenner-on-green)">
            You keep <Rolling value={pounds(pence - feeOn(pence))} className="font-medium text-white" />
          </output>
          <span className="relative col-span-2">
            <span aria-hidden="true" className="absolute inset-y-0 left-4 flex items-center text-(--tenner-on-green)">
              £
            </span>
            <input
              id={`${id}amount`}
              className="tenner-field pl-8 font-medium tabular-nums"
              data-tone="glass"
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => AMOUNT.test(event.target.value) && setAmount(event.target.value)}
            />
          </span>
        </div>
        <a href="#order" className="tenner-button" data-tone="butter" data-size="large">
          Order a reader, £29
        </a>
      </div>
    </section>
  );
}
