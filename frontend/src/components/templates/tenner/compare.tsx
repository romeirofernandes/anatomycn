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
  return (
    <section id="compare" aria-labelledby="compare-title" className="tenner tenner-sheet">
      <div className="tenner-wrap grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h2 id="compare-title" className="tenner-title">
            {TITLE}
          </h2>
          <p className="tenner-lead mt-5 text-(--tenner-quiet)">{LEAD}</p>
        </div>

        <table role="table" className="tenner-small w-full text-left max-md:block md:table-fixed">
          <caption className="sr-only">Tenner, a rented card machine and bank transfer compared</caption>
          <thead role="rowgroup" className="max-md:sticky max-md:top-16 max-md:z-1 max-md:block max-md:bg-(--tenner-page)">
            <tr role="row" className="border-b border-(--tenner-ink) max-md:grid max-md:grid-cols-3 max-md:gap-x-3">
              <td role="cell" className="max-md:hidden" />
              {WAYS.map((way, i) => (
                <th key={way} role="columnheader" scope="col" className={`py-3 align-bottom font-medium max-md:self-end md:pl-5 ${i ? "" : "text-(--tenner-green) md:rounded-t-2xl md:bg-(--tenner-soft)"}`}>
                  {way}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="max-md:block">
            {ROWS.map((row) => (
              <tr key={row.what} role="row" className="border-b border-(--tenner-line) last:border-0 max-md:grid max-md:grid-cols-3 max-md:gap-x-3 max-md:py-3">
                <th role="rowheader" scope="row" className="font-normal text-(--tenner-quiet) max-md:col-span-3 max-md:pb-1 md:py-4">
                  {row.what}
                </th>
                {row.cells.map((cell, i) => (
                  <td key={WAYS[i]} role="cell" className={`text-pretty md:py-4 md:pr-3 md:pl-5 ${i ? "" : "font-medium text-(--tenner-green) md:bg-(--tenner-soft) md:in-[tr:last-child]:rounded-b-2xl"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
