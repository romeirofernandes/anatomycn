"use client";

import * as React from "react";
import { ReceiptPrinter } from "@/components/anatomy/receipt-printer/receipt-printer";
import { feeOn, pounds, roundPounds } from "@/components/templates/tenner/money";
import { Segments } from "@/components/templates/tenner/segments";
import "@/components/templates/tenner/tenner.css";

const TITLE = "1.5% of what you take. That’s the whole price list.";
const LEAD = "Card or invoice, big job or small. In a month with no work, Tenner costs nothing.";

const TRADES = [
  { value: "plumber", label: "Plumber", jobs: 22, price: 140 },
  { value: "barber", label: "Barber", jobs: 180, price: 24 },
  { value: "groomer", label: "Groomer", jobs: 64, price: 45 },
] as const;

type SliderProps = { label: string; shown: string; value: number; min: number; max: number; onChange: (value: number) => void };

function Slider({ label, shown, value, min, max, onChange }: SliderProps) {
  const id = React.useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <span aria-hidden="true" className="tenner-heading tabular-nums">
          {shown}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="tenner-range"
        style={{ "--tenner-fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
        min={min}
        max={max}
        value={value}
        aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

/**
 * While a slider moves, the printer holds a finished receipt so the numbers can
 * be read as they change. A moment after it stops, it goes back to printing.
 */
function usePrinter() {
  const [state, setState] = React.useState({ sheet: 0, held: false });
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const hold = () => {
    setState((now) => (now.held ? now : { sheet: now.sheet + 1, held: true }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState((now) => ({ ...now, held: false })), 500);
  };
  return { ...state, hold };
}

export function Pricing() {
  const [month, setMonth] = React.useState<{ jobs: number; price: number }>(TRADES[0]);
  const printer = usePrinter();

  const change = (next: Partial<typeof month>) => {
    setMonth((now) => ({ ...now, ...next }));
    printer.hold();
  };

  const trade = TRADES.find((row) => row.jobs === month.jobs && row.price === month.price);
  const taken = month.jobs * month.price * 100;
  const fee = feeOn(taken);

  return (
    <section id="price" aria-labelledby="price-title" className="tenner tenner-sheet" data-soft="">
      <div className="tenner-wrap">
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <h2 id="price-title" className="tenner-title max-w-[15em]">
            {TITLE}
          </h2>
          <p className="tenner-lead max-w-[30rem] text-(--tenner-quiet)">{LEAD}</p>
        </div>

        <div className="mt-10 grid rounded-(--tenner-r-panel) bg-(--tenner-page) p-3 md:mt-14 lg:grid-cols-2">
          <div className="grid place-items-center rounded-(--tenner-r-block) bg-(--tenner-green) px-2 py-6">
            <div className="aspect-4/3 w-full max-w-[36rem]">
              <ReceiptPrinter
                key={printer.sheet}
                playing={!printer.held}
                theme="dark"
                accent="#ffd966"
                title="Tenner"
                items={[
                  { label: `1.5% of ${roundPounds(taken)}`, value: pounds(fee) },
                  { label: "Invoices sent", value: pounds(0) },
                  { label: "Monthly fee", value: pounds(0) },
                ]}
                total={{ label: "You pay", value: pounds(fee) }}
              />
            </div>
          </div>

          <div className="flex flex-col justify-center px-3 pt-8 pb-5 md:px-10 md:py-10 lg:px-14">
            <Segments
              legend="Start from a trade"
              name="trade"
              options={TRADES}
              value={trade?.value ?? null}
              onChange={(value) => change(TRADES.find((row) => row.value === value)!)}
            />
            <div className="mt-8 grid gap-4">
              <Slider label="Jobs a month" shown={String(month.jobs)} value={month.jobs} min={0} max={250} onChange={(jobs) => change({ jobs })} />
              <Slider label="What you charge for one" shown={`£${month.price}`} value={month.price} min={5} max={250} onChange={(price) => change({ price })} />
            </div>
            <p className="tenner-heading mt-6 min-h-26 border-t border-(--tenner-line) pt-6 md:min-h-0">
              You take {roundPounds(taken)} and pay{"\u00a0"}us{"\u00a0"}{pounds(fee)}.
              <span className="block text-(--tenner-green)">You keep {pounds(taken - fee)}.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
