import { CoinCounter } from "@/components/anatomy/coin-counter/coin-counter";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Monday’s money, Tuesday at 7am";
const TEXT = "Tenner closes your day at midnight and pays it out before breakfast. That happens every day of the year, Sundays and bank holidays included.";
const TAKEN = [
  { label: "Four card payments", tube: "Cards", pence: 28600 },
  { label: "One invoice", tube: "Invoices", pence: 14000 },
  { label: "Tips", tube: "Tips", pence: 1400 },
];

const total = TAKEN.reduce((sum, row) => sum + row.pence, 0);
const fee = feeOn(total);

export function Payouts() {
  return (
    <section id="payouts" aria-labelledby="payouts-title" className="tenner overflow-x-clip bg-(--tenner-butter)">
      <div className="mx-auto grid w-full max-w-[84rem] items-center gap-x-14 gap-y-4 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[minmax(0,13fr)_minmax(0,11fr)]">
        <div className="-mx-5 md:mx-auto md:w-full md:max-w-[44rem] lg:-ml-28 lg:w-[calc(100%+9rem)] lg:max-w-none">
          <CoinCounter
            theme="light"
            accent="#0b4a37"
            total={pounds(total - fee)}
            line="In your bank at 7am"
            tubes={TAKEN.map((row) => row.tube)}
            brand="Tenner"
          />
        </div>

        <div>
          <h2 id="payouts-title" className="tenner-title">
            {TITLE}
          </h2>
          <p className="mt-6 max-w-[34rem] text-pretty">{TEXT}</p>
          <dl className="mt-10 tabular-nums">
            {TAKEN.map((row) => (
              <div key={row.label} className="flex justify-between gap-6 py-1.5">
                <dt>{row.label}</dt>
                <dd className="font-medium">{pounds(row.pence)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-6 py-1.5">
              <dt>Our 1.5%</dt>
              <dd className="font-medium">−{pounds(fee)}</dd>
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 border-t-2 border-(--tenner-ink) pt-5">
              <dt className="font-semibold">Paid to you</dt>
              <dd className="text-[clamp(3rem,5.6vw,5rem)] leading-none font-[660] tracking-[-0.045em]">{pounds(total - fee)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
