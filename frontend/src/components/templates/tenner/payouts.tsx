import { feeOn, pounds } from "@/components/templates/tenner/money";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Monday’s money, Tuesday at 7am";
const LEAD = "Tenner closes your day at midnight and pays it out before breakfast, Sundays and bank holidays included.";
const STATEMENT = { name: "Marsh Plumbing", week: "8 to 14 June", account: "Paid to the account ending 4471" };
const DAYS = [
  { day: "Monday", cards: 8500, invoices: 0, arrives: "Tue, 7am" },
  { day: "Tuesday", cards: 6000, invoices: 26400, arrives: "Wed, 7am" },
  { day: "Wednesday", cards: 11000, invoices: 0, arrives: "Thu, 7am" },
  { day: "Thursday", cards: 0, invoices: 14000, arrives: "Fri, 7am" },
  { day: "Friday", cards: 9500, invoices: 0, arrives: "Sat, 7am" },
  { day: "Saturday", cards: 4500, invoices: 0, arrives: "Sun, 7am" },
  { day: "Sunday", cards: 0, invoices: 0, arrives: "–" },
];

const rows = DAYS.map((row) => {
  const taken = row.cards + row.invoices;
  return { ...row, fee: feeOn(taken), paid: taken - feeOn(taken) };
});
const sum = (key: "cards" | "invoices" | "fee" | "paid") => rows.reduce((total, row) => total + row[key], 0);

/* the two columns a phone has no room for */
const WIDE = "max-md:hidden";

function Money({ pence, className = "" }: { pence: number; className?: string }) {
  return <td className={`py-3 pl-4 text-right ${pence ? "" : "text-(--tenner-quiet)"} ${className}`}>{pence ? pounds(pence) : "–"}</td>;
}

export function Payouts() {
  return (
    <section id="payouts" aria-labelledby="payouts-title" className="tenner tenner-sheet">
      <div className="tenner-wrap">
        <div className="mx-auto max-w-[36rem] text-center">
          <h2 id="payouts-title" className="tenner-title">
            {TITLE}
          </h2>
          <p className="tenner-lead mt-5 text-(--tenner-quiet)">{LEAD}</p>
        </div>

        <div className="mx-auto mt-12 max-w-[56rem] md:mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="tenner-heading">{STATEMENT.name}</h3>
            <p className="tenner-small text-(--tenner-quiet)">{STATEMENT.week}</p>
          </div>
          <table className="mt-4 w-full table-fixed text-left tabular-nums">
            <caption className="sr-only">
              {STATEMENT.name}, {STATEMENT.week}, day by day
            </caption>
            <thead className="tenner-small text-(--tenner-quiet)">
              <tr className="border-b border-(--tenner-ink) [&>th]:py-3 [&>th]:font-normal">
                <th scope="col">Day</th>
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
                  <th scope="row" className="py-3 font-normal">
                    {row.day}
                  </th>
                  <Money pence={row.cards} className={WIDE} />
                  <Money pence={row.invoices} className={WIDE} />
                  <Money pence={row.fee} />
                  <Money pence={row.paid} className={row.paid ? "font-medium" : ""} />
                  <td className={`py-3 pl-4 text-right text-(--tenner-quiet) ${WIDE}`}>{row.arrives}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <p className="tenner-small text-(--tenner-quiet)">
              {pounds(sum("cards") + sum("invoices"))} taken, {pounds(sum("fee"))} to us
              <span className="block">{STATEMENT.account}</span>
            </p>
            <p className="tenner-title ml-auto text-(--tenner-green)">{pounds(sum("paid"))}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
