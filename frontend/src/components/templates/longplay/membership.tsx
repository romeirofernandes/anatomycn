"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Disc } from "@/components/templates/longplay/covers";
import { Resize } from "@/components/templates/motion/resize";
import { useProgress } from "@/components/templates/motion/progress";
import "@/components/templates/longplay/longplay.css";

/** `records` is how many are drawn over the price, `inches` how big */
const TIERS = [
  { name: "Single", price: "£4", records: 1, inches: 7 },
  { name: "Album", price: "£8", records: 1, inches: 12 },
  { name: "Box set", price: "£15", records: 4, inches: 12 },
];
type Tier = (typeof TIERS)[number];

/** one entry a tier: words, true for a tick, false for nothing */
const ROWS: { what: string; gets: (string | boolean)[] }[] = [
  { what: "Every episode without adverts", gets: [true, true, true] },
  { what: "New episodes early", gets: ["Two days", "Two days", "Two days"] },
  { what: "The whole conversation, uncut", gets: [false, "About 3 hours", "About 3 hours"] },
  { what: "First go at taping tickets", gets: [false, "A week ahead", "A week ahead"] },
  { what: "A 7-inch in the post", gets: [false, false, "Four a year"] },
  { what: "Your name read out by Dov", gets: [false, false, true] },
];

type Step = { tier: Tier; email?: string } | null;

export function Membership() {
  // nothing chosen, then a tier to confirm, then an address it was sent to
  const [step, setStep] = React.useState<Step>(null);
  const chosen = step?.tier;
  const table = React.useRef<HTMLTableElement>(null);
  const rolled = useProgress(table, ["start end", "start 0.45"]);

  return (
    <section id="membership" aria-labelledby="longplay-membership" data-side="b" className="longplay overflow-x-clip pt-20 pb-20 lg:pt-36 lg:pb-32">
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
        <table ref={table} role="table" className="longplay-tiers mt-8 lg:mt-10" data-chosen={chosen ? TIERS.indexOf(chosen) + 1 : undefined}>
          <caption className="sr-only">What each membership includes</caption>
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" />
              {TIERS.map((tier, i) => (
                <th key={tier.name} role="columnheader" scope="col">
                  <Records tier={tier} rolled={rolled} turn={i} />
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
        </table>

        <Resize className="border-t border-(--longplay-rule)">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={!step ? "choose" : step.email ? "done" : "confirm"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="pt-6"
            >
              {step ? <Confirm step={step} onStep={setStep} /> : <Choose onChoose={(tier) => setStep({ tier })} />}
            </motion.div>
          </AnimatePresence>
        </Resize>
      </div>
    </section>
  );
}

function Choose({ onChoose }: { onChoose: (tier: Tier) => void }) {
  return (
    <div className="longplay-joins">
      {TIERS.map((tier) => (
        <button key={tier.name} type="button" data-kind={tier.name === "Album" ? "primary" : undefined} className="longplay-button" onClick={() => onChoose(tier)}>
          <span>
            <span className="max-md:sr-only">Join on</span> {tier.name}
          </span>
        </button>
      ))}
    </div>
  );
}

function Confirm({ step: { tier, email }, onStep }: { step: NonNullable<Step>; onStep: (step: Step) => void }) {
  const heading = React.useRef<HTMLHeadingElement>(null);
  // the button that was pressed has gone, so the focus comes here
  React.useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  // take the payment here, then show that it went through
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onStep({ tier, email: String(new FormData(event.currentTarget).get("email")) });
  };

  return (
    <div className="longplay-grid items-start gap-y-5">
      <div className="lg:col-span-6">
        <h3 ref={heading} tabIndex={-1} className="longplay-h3 flex items-center gap-2">
          {email ? <HugeiconsIcon icon={Tick02Icon} size={22} strokeWidth={2} aria-hidden="true" className="flex-none" /> : null}
          {email ? `You’re a member, on ${tier.name}` : `${tier.name}, ${tier.price} a month`}
        </h3>
        <p className="mt-1 max-w-[52ch] text-pretty text-(--longplay-quiet) [overflow-wrap:anywhere]">
          {email
            ? `Your own feed address is on its way to ${email}. Paste it over the free one and the adverts stop.`
            : `The first ${tier.price} goes out today and the next in a month. There’s a link to stop it at the foot of every receipt.`}
        </p>
      </div>
      {email ? (
        <div className="lg:col-span-6">
          <button type="button" className="longplay-button" onClick={() => onStep(null)}>
            Back to the three tiers
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-wrap gap-2 lg:col-span-6">
          <label htmlFor="longplay-member-email" className="sr-only">
            Email
          </label>
          <input
            id="longplay-member-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            placeholder="sam@example.com"
            className="longplay-field min-w-0 flex-1 basis-full sm:basis-52"
          />
          <button type="submit" data-kind="primary" className="longplay-button">
            Join for {tier.price}
          </button>
          <button type="button" className="longplay-button" onClick={() => onStep(null)}>
            Change
          </button>
        </form>
      )}
    </div>
  );
}

const LABELS = ["#dba13a", "#ee4c32", "#a9c2c4", "#ece5da"];

/** A tier's records, to scale, which roll in along the top of the table: as far round as they have come. */
function Records({ tier, rolled, turn }: { tier: Tier; rolled: MotionValue<number>; turn: number }) {
  return (
    <span aria-hidden="true" className="longplay-stack" style={{ "--longplay-inches": tier.inches } as React.CSSProperties}>
      {LABELS.slice(0, tier.records).map((label, i) => (
        <Rolling key={label} label={tier.records > 1 ? label : LABELS[turn]} rolled={rolled} late={turn * 0.12 + i * 0.08} />
      ))}
    </span>
  );
}

/** how many of its own widths a record rolls */
const ROLL = 2.2;

function Rolling({ label, rolled, late }: { label: string; rolled: MotionValue<number>; late: number }) {
  const still = useReducedMotion();
  const left = useTransform(rolled, [late, late + 0.45], [ROLL, 0]);
  const x = useTransform(left, (now) => `${-now * 100}%`);
  const rotate = useTransform(left, (now) => (-now * 360) / Math.PI);
  const opacity = useTransform(left, [ROLL, ROLL * 0.7], [0, 1]);
  return (
    <motion.span style={still ? undefined : { x, rotate, opacity }}>
      <Disc label={label} />
    </motion.span>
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
