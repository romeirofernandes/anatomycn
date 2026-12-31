"use client";

import * as React from "react";
import { motion, useReducedMotion, useTransform } from "motion/react";
import { useProgress } from "@/components/templates/motion/progress";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Next to the other ways of getting paid";
const LEAD = "A bank transfer is free. If your customers always pay on the day, you don’t need us.";
const WAYS = ["Tenner", "A rented machine", "Bank transfer"];
const ROWS = [
  { what: "To start", cells: ["£29, once", "Often a setup fee", "Nothing"] },
  { what: "Every month", cells: ["Nothing", "Rent, used or not", "Nothing"] },
  { what: "On each payment", cells: ["1.5%, any card", "Varies by card", "Nothing"] },
  { what: "Contract", cells: ["None", "Usually a year or more", "None"] },
  { what: "Money arrives", cells: ["Next day at 7am", "In working days", "When they remember"] },
  { what: "Late invoices", cells: ["We remind them", "Not included", "You remind them"] },
];

/* the roles are written out because a phone lays each row out as a grid, which would drop them */
export function Compare() {
  const box = React.useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const arrived = useProgress(box, ["start 85%", "start 35%"]);
  // our column stands up out of the table as the table comes up the page
  const rise = useTransform(arrived, [0, 1], still ? ["0%", "0%"] : ["32%", "0%"]);

  return (
    <section id="compare" aria-labelledby="compare-title" className="tenner tenner-section bg-(--tenner-page)">
      <div ref={box} className="tenner-wrap tenner-compare">
        <div className="tenner-compare-words">
          <h2 id="compare-title" className="tenner-title">
            {TITLE}
          </h2>
        </div>

        <div aria-hidden="true" className="tenner-compare-column">
          <motion.span style={{ y: rise }} />
        </div>
        <table role="table" className="tenner-compare-table w-full text-left max-md:block md:table-fixed">
          <caption className="sr-only">Tenner, a rented card machine and bank transfer compared</caption>
          <thead role="rowgroup" className="max-md:sticky max-md:top-16 max-md:z-1 max-md:block max-md:bg-(--tenner-page)">
            <tr role="row" className="border-b border-(--tenner-line) max-md:grid max-md:grid-cols-3 max-md:gap-x-3">
              <td role="cell" className="max-md:hidden md:w-[34%]" />
              {WAYS.map((way, i) => (
                <th key={way} role="columnheader" scope="col" className={`py-3 align-bottom max-md:self-end max-md:text-[0.9375rem] md:pb-5 md:pl-7 md:text-xl lg:text-[1.375rem] ${i ? "font-medium" : "tenner-compare-ours font-medium"}`}>
                  {way}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="max-md:block">
            {ROWS.map((row) => (
              <tr key={row.what} role="row" className="border-b border-(--tenner-line) last:border-0 max-md:grid max-md:grid-cols-3 max-md:gap-x-3 max-md:py-3">
                <th role="rowheader" scope="row" className="font-normal text-(--tenner-quiet) max-md:col-span-3 max-md:pb-1 max-md:text-[0.9375rem] md:py-4.5">
                  {row.what}
                </th>
                {row.cells.map((cell, i) => (
                  <td key={WAYS[i]} role="cell" className={`text-pretty max-md:text-[0.9375rem] md:py-4.5 md:pr-3 md:pl-7 ${i ? "" : "tenner-compare-ours font-medium"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="tenner-compare-note text-pretty text-(--tenner-quiet)">{LEAD}</p>
      </div>
    </section>
  );
}
