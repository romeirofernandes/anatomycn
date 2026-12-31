import { feeOn, pounds } from "@/components/templates/tenner/money";
import "@/components/templates/tenner/tenner.css";

const TITLE = "And the rest of the week";
const STATEMENT = { name: "Marsh Plumbing", week: "8 to 14 June" };
const DAYS = [
  { day: "Monday", cards: 8500, invoices: 0, arrives: "Tuesday, 7am" },
  { day: "Tuesday", cards: 6000, invoices: 26400, arrives: "Wednesday, 7am" },
  { day: "Wednesday", cards: 11000, invoices: 0, arrives: "Thursday, 7am" },
  { day: "Thursday", cards: 0, invoices: 14000, arrives: "Friday, 7am" },
  { day: "Friday", cards: 9500, invoices: 0, arrives: "Saturday, 7am" },
  { day: "Saturday", cards: 4500, invoices: 0, arrives: "Sunday, 7am" },
  { day: "Sunday", cards: 0, invoices: 0, arrives: "–" },
];

const rows = DAYS.map((row) => {
  const taken = row.cards + row.invoices;
  return { ...row, fee: feeOn(taken), paid: taken - feeOn(taken) };
});
const sum = (key: "cards" | "invoices" | "fee" | "paid") => rows.reduce((total, row) => total + row[key], 0);

/* the columns a phone has no room for */
const WIDE = "max-md:hidden";

function Money({ pence, className = "" }: { pence: number; className?: string }) {
  return <td className={`py-3.5 pl-4 text-right ${pence ? "" : "text-(--tenner-quiet)"} ${className}`}>{pence ? pounds(pence) : "–"}</td>;
}

export function Payouts() {
  return (
    <section aria-labelledby="week-title" className="tenner bg-(--tenner-morning) pt-12 pb-20 [--tenner-line:var(--tenner-morning-line)] md:pt-16 md:pb-32">
      <div className="tenner-wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 id="week-title" className="tenner-heading">
            {TITLE}
          </h3>
          <p className="tenner-small text-(--tenner-quiet)">
            {STATEMENT.name}, {STATEMENT.week}
          </p>
        </div>
        <table className="tenner-week mt-4 w-full text-left tabular-nums md:table-fixed">
          <caption className="sr-only">
            {STATEMENT.name}, {STATEMENT.week}, day by day
          </caption>
          <thead className="tenner-small text-(--tenner-quiet)">
            <tr className="border-y border-(--tenner-line) [&>th]:py-3 [&>th]:font-normal">
              <th scope="col">Taken on</th>
              <th scope="col" className={`text-right ${WIDE}`}>
                Cards
              </th>
              <th scope="col" className={`text-right ${WIDE}`}>
                Invoices
              </th>
              <th scope="col" className="text-right">
                Our 1.5%
              </th>
              <th scope="col" className="text-right">
                Paid to you
              </th>
              <th scope="col" className={`text-right ${WIDE}`}>
                In your bank
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.day} className="border-b border-(--tenner-line)">
                <th scope="row" className="py-3.5 font-normal">
                  {row.day}
                </th>
                <Money pence={row.cards} className={WIDE} />
                <Money pence={row.invoices} className={WIDE} />
                <Money pence={row.fee} />
                <Money pence={row.paid} className={row.paid ? "font-medium" : ""} />
                <td className={`py-3.5 pl-4 text-right text-(--tenner-quiet) ${WIDE}`}>{row.arrives}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-medium">
              <th scope="row" className="py-3.5 font-medium">
                The week
              </th>
              <Money pence={sum("cards")} className={WIDE} />
              <Money pence={sum("invoices")} className={WIDE} />
              <Money pence={sum("fee")} />
              <td className="py-3.5 pl-4 text-right text-(--tenner-green)">{pounds(sum("paid"))}</td>
              <td className={WIDE} />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
