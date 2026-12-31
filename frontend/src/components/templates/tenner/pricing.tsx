"use client";

import * as React from "react";
import { ReceiptPrinter } from "@/components/anatomy/receipt-printer/receipt-printer";
import { Choices } from "@/components/templates/tenner/choices";
import { feeOn, pounds, READER, roundPounds } from "@/components/templates/tenner/money";
import "@/components/templates/tenner/tenner.css";

const RATE = "1.5%";
const TITLE = "of what you take, with no monthly fee";
const TEXT = "Card or invoice, big job or small. In a month with no work, Tenner costs nothing.";

const TRADES = [
  { value: "plumber", label: "Plumber", jobs: 22, price: 140 },
  { value: "tutor", label: "Tutor", jobs: 48, price: 35 },
  { value: "barber", label: "Barber", jobs: 180, price: 24 },
  { value: "groomer", label: "Dog groomer", jobs: 64, price: 45 },
] as const;

type SliderProps = { label: string; shown: string; value: number; min: number; max: number; onChange: (value: number) => void };

function Slider({ label, shown, value, min, max, onChange }: SliderProps) {
  const id = React.useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <span aria-hidden="true" className="text-3xl font-semibold tracking-[-0.03em] tabular-nums">
          {shown}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="tenner-range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export function Pricing() {
  const [jobs, setJobs] = React.useState<number>(TRADES[0].jobs);
  const [price, setPrice] = React.useState<number>(TRADES[0].price);
  const [first, setFirst] = React.useState(false);

  const trade = TRADES.find((row) => row.jobs === jobs && row.price === price);
  const taken = jobs * price * 100;
  const fee = feeOn(taken);
  const total = fee + (first ? READER : 0);

  return (
    <section
      id="price"
      aria-labelledby="price-title"
      className="tenner overflow-x-clip bg-(--tenner-green) text-white [--tenner-focus:var(--tenner-butter)]"
    >
      <div className="mx-auto w-full max-w-[84rem] px-5 pt-16 pb-12 md:px-10 md:pt-24 md:pb-20">
        <div className="grid items-center gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
          <div>
            <h2 id="price-title" className="font-[640]">
              <span className="block text-[clamp(7rem,19vw,17.5rem)] leading-[0.78] font-[680] tracking-[-0.065em] text-(--tenner-butter)">{RATE}</span>{" "}
              <span className="mt-6 block text-[clamp(1.75rem,3.1vw,2.75rem)] leading-[1.08] tracking-[-0.035em] text-balance md:mt-9">{TITLE}</span>
            </h2>
            <p className="mt-5 max-w-[30rem] text-xl text-pretty">{TEXT}</p>
            <div className="mt-9">
              <Choices
                legend="Start from a trade"
                name="trade"
                tone="dark"
                options={TRADES}
                value={trade?.value ?? null}
                onChange={(value) => {
                  const next = TRADES.find((row) => row.value === value);
                  if (!next) return;
                  setJobs(next.jobs);
                  setPrice(next.price);
                }}
              />
            </div>
            <div className="mt-8 grid gap-5">
              <Slider label="Jobs a month" shown={String(jobs)} value={jobs} min={0} max={250} onChange={setJobs} />
              <Slider label="What you charge for one" shown={`£${price}`} value={price} min={5} max={250} onChange={setPrice} />
            </div>
            <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="size-6 shrink-0 cursor-pointer accent-(--tenner-butter)"
                checked={first}
                onChange={(event) => setFirst(event.target.checked)}
              />
              It’s my first month, add the reader
            </label>
            <output className="sr-only">
              Tenner costs {pounds(total)} on {roundPounds(taken)} of work
            </output>
          </div>

          <div className="-mx-[18%] md:-mx-[4%] lg:-mr-36 lg:-ml-28">
            {/* a new key puts the finished receipt up at once, whatever the printer was doing */}
            <ReceiptPrinter
              key={`${jobs} ${price} ${first}`}
              theme="dark"
              accent="#ffd966"
              title="Tenner"
              items={[
                { label: `1.5% of ${roundPounds(taken)}`, value: pounds(fee) },
                { label: "Invoices sent", value: pounds(0) },
                { label: "Monthly fee", value: pounds(0) },
                ...(first ? [{ label: "Card reader", value: pounds(READER) }] : []),
              ]}
              total={{ label: "You pay", value: pounds(total) }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
