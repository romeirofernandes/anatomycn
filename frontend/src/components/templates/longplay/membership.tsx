"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import "@/components/templates/longplay/longplay.css";

const TIERS = [
  { name: "Single", price: "£4" },
  { name: "Album", price: "£8" },
  { name: "Box set", price: "£15" },
];

/** one entry a tier: words, true for a tick, false for nothing */
const ROWS: { what: string; gets: (string | boolean)[] }[] = [
  { what: "Every episode without adverts", gets: [true, true, true] },
  { what: "New episodes early", gets: ["Two days", "Two days", "Two days"] },
  { what: "The whole conversation, uncut", gets: [false, "About 3 hours", "About 3 hours"] },
  { what: "First go at taping tickets", gets: [false, "A week ahead", "A week ahead"] },
  { what: "A 7-inch in the post", gets: [false, false, "Four a year"] },
  { what: "Your name read out by Dov", gets: [false, false, true] },
];

export function Membership() {
  const [chosen, setChosen] = React.useState<(typeof TIERS)[number] | null>(null);

  return (
    <section id="membership" aria-labelledby="longplay-membership" className="longplay pt-20 lg:pt-36">
      <div className="longplay-wrap">
        <div className="longplay-grid items-baseline gap-y-4">
          <h2 id="longplay-membership" className="longplay-h2 lg:col-span-6">
            Membership keeps the show going
          </h2>
          <p className="longplay-lead max-w-[54ch] text-(--longplay-quiet) lg:col-span-6">
            Every episode is free. About one listener in thirty pays, and that covers the studio, the clearances and the mixing.
            Stop whenever you like.
          </p>
        </div>

        {/* the roles are for the phone, where the rows are laid out as grids and stop counting as a table */}
        <table role="table" className="longplay-tiers mt-10 lg:mt-14">
          <caption className="sr-only">What each membership includes</caption>
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" />
              {TIERS.map((tier) => (
                <th key={tier.name} role="columnheader" scope="col">
                  <span className="longplay-h3 block">{tier.name}</span>
                  <span className="longplay-h2 longplay-data mt-1 block">{tier.price}</span>
                  <span className="longplay-small block text-(--longplay-quiet)">a month</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {ROWS.map((row) => (
              <tr role="row" key={row.what}>
                <th role="rowheader" scope="row">{row.what}</th>
                {row.gets.map((gets, i) => (
                  <td role="cell" key={TIERS[i].name}>
                    <Gets value={gets} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot role="rowgroup">
            <tr role="row">
              <td role="cell" />
              {TIERS.map((tier) => (
                <td role="cell" key={tier.name}>
                  {/* send people to your checkout from here */}
                  <button
                    type="button"
                    aria-pressed={tier === chosen}
                    data-kind={tier.name === "Album" ? "primary" : undefined}
                    className="longplay-button max-md:w-full"
                    onClick={() => setChosen(tier)}
                  >
                    <span>
                      <span className="max-md:sr-only">Join on</span> {tier.name}
                    </span>
                  </button>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
        <p role="status" className="longplay-grid min-h-[1.55em]">
          <span className="lg:col-span-9 lg:col-start-4">
            {chosen ? `${chosen.name}, ${chosen.price} a month. Payment is on the next page.` : ""}
          </span>
        </p>
      </div>
    </section>
  );
}

function Gets({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return (
    <>
      <span className="sr-only">{value ? "Yes" : "No"}</span>
      {value ? <HugeiconsIcon icon={Tick02Icon} size={20} strokeWidth={2} aria-hidden="true" /> : null}
    </>
  );
}
