"use client";

import * as React from "react";
import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/berth/berth.css";

/** a month is 730 hours */
const RATES = { cpu: 0.028 * 730, memory: 0.007 * 730, disk: 0.25, traffic: 0.05, freeTraffic: 100 };

const SIZES = [
  { label: "Small", detail: "0.25 vCPU, 0.5 GB", cpu: 0.25, memory: 0.5 },
  { label: "Medium", detail: "0.5 vCPU, 1 GB", cpu: 0.5, memory: 1 },
  { label: "Large", detail: "1 vCPU, 2 GB", cpu: 1, memory: 2 },
];

const DATABASES = [
  { label: "None", detail: "Bring your own", cpu: 0, memory: 0, disk: 0 },
  { label: "Starter", detail: "1 vCPU, 2 GB, 10 GB disk", cpu: 1, memory: 2, disk: 10 },
  { label: "Bigger", detail: "2 vCPU, 4 GB, 50 GB disk", cpu: 2, memory: 4, disk: 50 },
];

const PRICES = [
  { what: "vCPU", price: "$0.028", unit: "an hour", month: "$20.44 for a whole month", note: "Billed by the second, for containers and Postgres alike" },
  { what: "Memory", price: "$0.007", unit: "a GB, an hour", month: "$5.11 a GB for a whole month", note: "What you ask for, not what you peak at" },
  { what: "Postgres disk", price: "$0.25", unit: "a GB, a month", month: "10 GB is $2.50 a month", note: "Seven days of backups included" },
  { what: "Traffic out", price: "$0.05", unit: "a GB", month: "First 100 GB free", note: "Traffic in, and between your own services, is free" },
  { what: "Build time", price: "$0.006", unit: "a minute", month: "First 500 minutes free", note: "Four cores, and the cache is kept for 14 days" },
];

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const machine = ({ cpu, memory }: { cpu: number; memory: number }) => cpu * RATES.cpu + memory * RATES.memory;

export function Pricing() {
  const [size, setSize] = React.useState(0);
  const [containers, setContainers] = React.useState(2);
  const [regions, setRegions] = React.useState(2);
  const [database, setDatabase] = React.useState(1);
  const [traffic, setTraffic] = React.useState(200);

  const postgres = DATABASES[database]!;
  const lines = [
    { label: "Containers", cost: machine(SIZES[size]!) * containers * regions },
    { label: "Postgres", cost: machine(postgres) + postgres.disk * RATES.disk },
    { label: "Traffic", cost: Math.max(0, traffic - RATES.freeTraffic) * RATES.traffic },
  ];
  const total = dollars.format(lines.reduce((sum, { cost }) => sum + cost, 0));

  return (
    <section id="pricing" aria-labelledby="berth-pricing-title" className="berth" style={{ background: "var(--berth-pale)" }}>
      <div className="berth-wrap py-20 lg:py-28">
        <h2 id="berth-pricing-title" className="berth-title max-w-[14ch]">
          You pay for what is switched on
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-2">
          <form className="grid gap-8" onSubmit={(event) => event.preventDefault()}>
            <Choice legend="Container size" name="berth-size" options={SIZES} value={size} onChange={setSize} />
            <div className="flex flex-wrap gap-x-12 gap-y-6">
              <Stepper label="Containers in each region" value={containers} most={20} onChange={setContainers} />
              <Stepper label="Regions" value={regions} most={4} onChange={setRegions} />
            </div>
            <Choice legend="Postgres" name="berth-database" options={DATABASES} value={database} onChange={setDatabase} />
            <div>
              <div className="flex justify-between gap-4">
                <label htmlFor="berth-traffic" className="font-bold">
                  Traffic out
                </label>
                <span className="tabular-nums">{traffic} GB a month</span>
              </div>
              <input
                id="berth-traffic"
                type="range"
                min={0}
                max={2000}
                step={50}
                value={traffic}
                aria-valuetext={`${traffic} GB a month`}
                onChange={(event) => setTraffic(Number(event.target.value))}
                className="berth-range mt-1"
              />
            </div>
          </form>

          <div className="flex flex-col justify-end">
            <output htmlFor="berth-traffic" className="block">
              <span
                className={`block leading-[0.85] font-extrabold tracking-[-0.06em] text-(--berth-blue) ${
                  total.length > 7 ? "text-[clamp(3.5rem,8.2vw,8.75rem)]" : "text-[clamp(4.25rem,11vw,11.5rem)]"
                }`}
              >
                {total}
              </span>
              <span className="mt-4 block text-xl font-bold">a month, before tax</span>
            </output>
            <dl className="mt-8 grid max-w-md gap-2">
              {lines.map(({ label, cost }) => (
                <div key={label} className="flex justify-between">
                  <dt>{label}</dt>
                  <dd className="font-semibold">{dollars.format(cost)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <table className="mt-16 w-full text-start lg:mt-24">
          <caption className="mb-4 text-start text-2xl font-extrabold tracking-[-0.025em]">Unit prices, the same in every region</caption>
          <thead className="hidden md:table-header-group">
            <tr className="border-b-2 border-(--berth-ink) text-[0.9375rem]">
              <th scope="col" className="py-3 text-start font-semibold">Item</th>
              <th scope="col" className="py-3 text-start font-semibold">Price</th>
              <th scope="col" className="py-3 text-start font-semibold">In practice</th>
              <th scope="col" className="py-3 text-start font-semibold">Worth knowing</th>
            </tr>
          </thead>
          <tbody>
            {PRICES.map(({ what, price, unit, month, note }) => (
              <tr key={what} className="grid grid-cols-2 gap-x-4 border-b border-(--berth-rule) py-4 md:table-row md:py-0">
                <th scope="row" className="text-start text-xl font-bold tracking-[-0.015em] md:py-4 md:pe-6">{what}</th>
                <td className="md:py-4 md:pe-6">
                  <strong className="text-xl font-bold">{price}</strong> {unit}
                </td>
                <td className="col-span-2 mt-1 md:py-4 md:pe-6">{month}</td>
                <td className="col-span-2 mt-1 text-pretty text-(--berth-muted) md:py-4">{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

type ChoiceProps = {
  legend: string;
  name: string;
  options: { label: string; detail: string }[];
  value: number;
  onChange: (value: number) => void;
};

function Choice({ legend, name, options, value, onChange }: ChoiceProps) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold">{legend}</legend>
      <div className="grid grid-cols-3 border-2 border-(--berth-ink)">
        {options.map(({ label, detail }, i) => (
          <label
            key={label}
            className="cursor-pointer border-(--berth-ink) px-3 not-first:border-s-2 py-3 hover:bg-(--berth-white) has-checked:bg-(--berth-ink) has-checked:text-(--berth-white) sm:px-4"
          >
            <input type="radio" name={name} className="sr-only" checked={i === value} onChange={() => onChange(i)} />
            <span className="block font-bold">{label}</span>
            <span className="mt-0.5 block text-sm leading-snug">{detail}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type StepperProps = { label: string; value: number; most: number; onChange: (value: number) => void };

function Stepper({ label, value, most, onChange }: StepperProps) {
  const button = "berth-press grid size-12 place-items-center bg-(--berth-ink) text-(--berth-white) hover:bg-(--berth-ink-raised) disabled:bg-(--berth-rule) disabled:text-(--berth-muted)";
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 font-bold">{label}</p>
      <div className="flex items-center">
        <button type="button" className={button} disabled={value === 1} onClick={() => onChange(value - 1)} aria-label={`Remove one, ${label.toLowerCase()}`}>
          <HugeiconsIcon icon={MinusSignIcon} size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
        <span aria-live="polite" className="w-16 text-center text-3xl leading-none font-extrabold tabular-nums">
          {value}
        </span>
        <button type="button" className={button} disabled={value === most} onClick={() => onChange(value + 1)} aria-label={`Add one, ${label.toLowerCase()}`}>
          <HugeiconsIcon icon={PlusSignIcon} size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
