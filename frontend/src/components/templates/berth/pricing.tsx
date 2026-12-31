"use client";

import * as React from "react";
import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useArrived } from "@/components/templates/berth/arrived";
import { Rolling } from "@/components/templates/berth/rolling";
import "@/components/templates/berth/berth.css";

/** a month is 730 hours */
const RATES = { cpu: 0.028 * 730, memory: 0.007 * 730, disk: 0.25, traffic: 0.05, freeTraffic: 100, build: 0.006, freeBuild: 500 };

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

const UNITS = {
  containers: ["$0.028 a vCPU, an hour", "$0.007 a GB of memory, an hour"],
  postgres: ["Same hourly rates as a container", "$0.25 a GB of disk, a month"],
  traffic: ["First 100 GB free", "Then $0.05 a GB"],
  builds: ["First 500 minutes free", "Then $0.006 a minute"],
};

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US");
const machine = ({ cpu, memory }: { cpu: number; memory: number }) => cpu * RATES.cpu + memory * RATES.memory;
const over = (used: number, free: number, rate: number) => Math.max(0, used - free) * rate;

export function Pricing() {
  const [size, setSize] = React.useState(0);
  const [containers, setContainers] = React.useState(2);
  const [regions, setRegions] = React.useState(2);
  const [database, setDatabase] = React.useState(1);
  const [traffic, setTraffic] = React.useState(200);
  const [minutes, setMinutes] = React.useState(400);

  const bill = React.useRef<HTMLFormElement>(null);
  const arrived = useArrived(bill);
  const postgres = DATABASES[database]!;
  const cost = {
    containers: machine(SIZES[size]!) * containers * regions,
    postgres: machine(postgres) + postgres.disk * RATES.disk,
    traffic: over(traffic, RATES.freeTraffic, RATES.traffic),
    builds: over(minutes, RATES.freeBuild, RATES.build),
  };
  const total = dollars.format(Object.values(cost).reduce((sum, each) => sum + each, 0));

  return (
    <section id="pricing" aria-labelledby="berth-pricing-title" className="berth berth-section">
      <div className="berth-wrap py-16 lg:py-32">
        <h2 id="berth-pricing-title" className="berth-h2">
          You pay for what is switched on
        </h2>
        <p className="berth-lead mt-4 max-w-[58ch]">Billed by the second, with no seats and no plans. Set it to what you run and read the bill.</p>

        <form ref={bill} className="mt-12 border-t border-(--berth-ink)" onSubmit={(event) => event.preventDefault()}>
          <Row title="Containers" units={UNITS.containers} cost={cost.containers} empty={!arrived}>
            <div className="grid gap-5">
              <Choice legend="Container size" name="berth-size" options={SIZES} value={size} onChange={setSize} />
              <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                <Stepper label="In each region" value={containers} most={20} onChange={setContainers} />
                <Stepper label="Regions" value={regions} most={4} onChange={setRegions} />
              </div>
            </div>
          </Row>
          <Row title="Postgres" units={UNITS.postgres} cost={cost.postgres} empty={!arrived}>
            <Choice legend="Postgres size" name="berth-database" options={DATABASES} value={database} onChange={setDatabase} />
          </Row>
          <Row title="Traffic out" units={UNITS.traffic} cost={cost.traffic} empty={!arrived}>
            <Slider id="berth-traffic" label="Traffic out a month" unit="GB" most={2000} step={50} value={traffic} onChange={setTraffic} />
          </Row>
          <Row title="Builds" units={UNITS.builds} cost={cost.builds} empty={!arrived}>
            <Slider id="berth-builds" label="Build time a month" unit="minutes" most={4000} step={100} value={minutes} onChange={setMinutes} />
          </Row>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-(--berth-ink) pt-6">
            <p>
              <span className="berth-h3 block">A month, before tax</span>
              <span className="text-(--berth-muted)">New accounts start with $20 of credit.</span>
            </p>
            <output htmlFor="berth-traffic berth-builds" className="berth-h1">
              <Rolling value={total} empty={!arrived} />
            </output>
          </div>
        </form>
      </div>
    </section>
  );
}

type RowProps = { title: string; units: string[]; cost: number; empty: boolean; children: React.ReactNode };

/** one line of the bill: what it is and what a unit costs, how much of it, what that comes to */
function Row({ title, units, cost, empty, children }: RowProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-5 border-b border-(--berth-line) py-7 last-of-type:border-b-0 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h3 className="berth-h3">{title}</h3>
        <ul className="berth-small mt-1.5 text-(--berth-muted)">
          {units.map((unit) => (
            <li key={unit}>{unit}</li>
          ))}
        </ul>
      </div>
      <div className="max-lg:col-span-2 max-lg:row-start-2 lg:col-span-6">{children}</div>
      <p className="berth-h3 text-end lg:col-span-2">
        <Rolling value={dollars.format(cost)} empty={empty} />
      </p>
    </div>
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
      <legend className="sr-only">{legend}</legend>
      <div className="berth-segment">
        {options.map(({ label, detail }, i) => (
          <label key={label}>
            <input type="radio" name={name} className="sr-only" checked={i === value} onChange={() => onChange(i)} aria-describedby={`${name}-detail`} />
            {label}
            <span className="sr-only">, {detail}</span>
          </label>
        ))}
      </div>
      <p id={`${name}-detail`} className="berth-small mt-2 text-(--berth-muted)">
        {options[value]!.detail}
      </p>
    </fieldset>
  );
}

type StepperProps = { label: string; value: number; most: number; onChange: (value: number) => void };

function Stepper({ label, value, most, onChange }: StepperProps) {
  const change = (by: number, icon: typeof PlusSignIcon, does: string) => (
    <button
      type="button"
      className="berth-button berth-button-icon berth-button-quiet"
      disabled={value + by < 1 || value + by > most}
      onClick={() => onChange(value + by)}
      aria-label={`${does}, ${label.toLowerCase()}`}
    >
      <HugeiconsIcon icon={icon} size={16} strokeWidth={2} aria-hidden="true" />
    </button>
  );
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between">
      <p>{label}</p>
      <div className="flex items-center">
        {change(-1, MinusSignIcon, "One fewer")}
        <span aria-live="polite" className="w-11 text-center tabular-nums">
          {value}
        </span>
        {change(1, PlusSignIcon, "One more")}
      </div>
    </div>
  );
}

type SliderProps = { id: string; label: string; unit: string; most: number; step: number; value: number; onChange: (value: number) => void };

function Slider({ id, label, unit, most, step, value, onChange }: SliderProps) {
  const said = `${whole.format(value)} ${unit}`;
  return (
    <div>
      <div className="flex justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <span className="tabular-nums">{said}</span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={most}
        step={step}
        value={value}
        aria-valuetext={said}
        onChange={(event) => onChange(Number(event.target.value))}
        className="berth-range"
      />
    </div>
  );
}
