"use client";

import * as React from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DeskGlobe } from "@/components/anatomy/desk-globe/desk-globe";
import "@/components/templates/berth/berth.css";

const REGIONS = [
  { code: "fra", city: "Frankfurt" },
  { code: "lon", city: "London" },
  { code: "nyc", city: "New York" },
  { code: "gru", city: "São Paulo" },
  { code: "bom", city: "Mumbai" },
  { code: "sin", city: "Singapore" },
  { code: "tyo", city: "Tokyo" },
  { code: "syd", city: "Sydney" },
];
const MOST = 4;
/** the smallest container, for a month */
const SMALLEST = 7.665;

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function Regions() {
  const [picked, setPicked] = React.useState(["fra", "nyc"]);
  const cities = picked.map((code) => REGIONS.find((region) => region.code === code)!.city);

  const toggle = (code: string) =>
    setPicked((now) => (now.includes(code) ? now.filter((other) => other !== code) : [...now, code]));

  return (
    <section id="regions" aria-labelledby="berth-regions-title" className="berth overflow-hidden">
      <div className="berth-wrap relative grid grid-cols-1 gap-x-10 pt-20 pb-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:pt-28 lg:pb-24">
        <div className="relative z-1">
          <h2 id="berth-regions-title" className="berth-title">
            Run it near the people using it
          </h2>
          <p className="mt-6 max-w-[48ch] text-lg text-pretty text-(--berth-muted)">
            Requests go to the closest region that is healthy. Prices are the same in all eight, so the only question is where your users are.
          </p>
        </div>

        <div className="-mx-[18%] mt-2 sm:mx-0 lg:row-span-2 lg:-mr-[22%] lg:-ml-[26%] lg:mt-0 lg:self-center">
          <DeskGlobe
            places={cities}
            title={picked.length === 1 ? "Running in 1 region" : `Running in ${picked.length} regions`}
            line={`Postgres lives in ${cities[0]}`}
            accent="#f4692a"
          />
        </div>

        <div className="relative z-1 mt-4 lg:mt-10">
          <fieldset>
            <legend className="font-bold">Choose up to four</legend>
            <div className="mt-3 grid grid-cols-2 gap-x-6">
              {REGIONS.map(({ code, city }) => {
                const on = picked.includes(code);
                return (
                  <label
                    key={code}
                    className="flex min-h-12 cursor-pointer items-center gap-3 text-[clamp(1.25rem,2.1vw,1.875rem)] leading-none font-extrabold tracking-[-0.03em] text-(--berth-muted) hover:text-(--berth-ink) has-checked:text-(--berth-blue) has-disabled:cursor-not-allowed has-[:disabled:not(:checked)]:opacity-50"
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      disabled={on ? picked.length === 1 : picked.length === MOST}
                      onChange={() => toggle(code)}
                    />
                    <span
                      className={`grid size-6 shrink-0 place-items-center border-2 border-current ${on ? "bg-(--berth-blue)" : ""}`}
                      aria-hidden="true"
                    >
                      {on && <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={3} className="text-(--berth-white)" />}
                    </span>
                    {city}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6 max-w-[36rem]">
            <code className="berth-mono block bg-(--berth-ink) px-4 py-3.5 text-(--berth-white)">berth regions set {picked.join(" ")}</code>
            <p aria-live="polite" className="mt-3 min-h-12 text-pretty">
              {picked.length === MOST
                ? `That is the limit for one service. The smallest container in all four is ${dollars.format(SMALLEST * MOST)} a month.`
                : `One of the smallest containers in each comes to ${dollars.format(SMALLEST * picked.length)} a month.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
