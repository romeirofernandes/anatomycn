"use client";

import * as React from "react";
import { motion, motionValue, useMotionTemplate, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { CardTerminal } from "@/components/anatomy/card-terminal/card-terminal";
import { useProgress } from "@/components/templates/motion/progress";
import { feeOn, pounds } from "@/components/templates/tenner/money";
import { Rolling } from "@/components/templates/tenner/rolling";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Monday’s money, Tuesday at 7am";
const READER = { shop: "Marsh Plumbing", before: "Tap to pay", after: "Paid", brand: "Larch Bank", number: "5412 7500 1234 5678", holder: "Amara Lowe" };

const TAKEN = 8500;
const FEE = feeOn(TAKEN);
const KEPT = TAKEN - FEE;
const BALANCE = 120418;

const STEPS = [
  { when: "4:12pm", text: `A customer taps for ${pounds(TAKEN)} on the doorstep.`, slip: "Card, tapped at the door" },
  { when: "The same second", text: `Our 1.5% comes off. ${pounds(FEE)}, and nothing else ever does.`, slip: "After our 1.5%" },
  { when: "Midnight", text: "Monday closes by itself. There’s nothing for you to cash up.", slip: "Monday, closed" },
  { when: "7am", text: `${pounds(KEPT)} is in your bank before you’re in the van.`, slip: "Monday’s takings" },
];
/* how far down the scene each step begins */
const AT = [0, 0.2, 0.46, 0.8];

const ACCOUNT = {
  name: "Marsh Plumbing",
  detail: "Account ending 4471",
  rows: [
    { who: "Tenner", what: "Saturday’s takings", amount: "+£118.20" },
    { who: "Teme Van Insurance", what: "Direct debit", amount: "−£41.00" },
    { who: "Castle Street Garage", what: "Card", amount: "−£62.40" },
  ],
};

const FINISHED = motionValue(1);

const clock = (minutes: number) => {
  const now = Math.round(minutes) % 1440;
  const hour = Math.floor(now / 60);
  return `${hour % 12 || 12}:${String(now % 60).padStart(2, "0")}${hour < 12 ? "am" : "pm"}`;
};

type WordsProps = { step: number; tone: "night" | "morning"; line: React.ComponentProps<typeof motion.span>["style"]; time: React.Ref<HTMLSpanElement>; day: React.Ref<HTMLSpanElement> };

/** The words are laid out twice, in the colours of either side of the horizon, and the morning wipes over the night. */
function Words({ step, tone, line, time, day }: WordsProps) {
  const Title = tone === "night" ? "h2" : "p";
  return (
    <div aria-hidden={tone === "morning"} className="tenner-night-words" data-tone={tone}>
      <div className="flex items-start justify-between gap-2 md:items-end md:gap-4">
        <Title id={tone === "night" ? "payouts-title" : undefined} className="tenner-title">
          {TITLE}
        </Title>
        <p aria-hidden="true" className="tenner-clock">
          <span ref={day} className="tenner-small tenner-clock-day">
            Monday
          </span>
          <span ref={time}>4:12pm</span>
        </p>
      </div>
      <div className="tenner-night-steps">
        <span aria-hidden="true" className="tenner-night-line">
          <motion.span style={line} />
        </span>
        <ol>
          {STEPS.map((row, i) => (
            <li key={row.when} data-now={i === step ? "" : undefined} data-past={i < step ? "" : undefined}>
              <p className="font-medium">{row.when}</p>
              <p className="text-pretty">{row.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Night() {
  const scene = React.useRef<HTMLElement>(null);
  const times = React.useRef<(HTMLSpanElement | null)[]>([]);
  const days = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [step, setStep] = React.useState(0);

  const still = useReducedMotion();
  const travelled = useProgress(scene, ["start start", "end end"]);
  // without motion there is no journey to follow: the scene is one still picture of the morning
  const progress = still ? FINISHED : travelled;

  const tell = React.useCallback((at: number) => {
    setStep(AT.reduce((now, from, i) => (at >= from ? i : now), 0));
    const minutes = at < 0.34 ? 972 : at < 0.48 ? 972 + ((at - 0.34) / 0.14) * 468 : at < 0.56 ? 1440 : Math.min(1860, 1440 + ((at - 0.56) / 0.24) * 420);
    for (const time of times.current) if (time) time.textContent = clock(minutes);
    for (const day of days.current) if (day) day.textContent = minutes < 1440 ? "Monday" : "Tuesday";
  }, []);
  useMotionValueEvent(travelled, "change", (at) => still || tell(at));
  // a page opened half way down starts half way through the night
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => tell(progress.get()));
    return () => cancelAnimationFrame(frame);
  }, [progress, tell]);

  const line = useTransform(progress, [...AT, 1], [0, 0.25, 0.5, 0.75, 1]);
  const deep = useTransform(progress, [0.3, 0.5], [0, 1]);
  const horizon = useTransform(progress, [0.6, 0.84], [70, 180]);
  const sunrise = useMotionTemplate`circle(${horizon}vmax at 50% calc(100% + 70vmax))`;

  // where the slip is: 1 0 is on the reader's screen, 0 1 is out in the night, 0 0 is in its row at the bank
  const tapped = useTransform(progress, [0.05, 0.16], [1, 0]);
  const waiting = useTransform(progress, [0.05, 0.16, 0.74, 0.88], [0, 1, 1, 0]);
  const drift = useTransform(progress, [0.16, 0.74], [-1, 1]);
  const slipAt = useMotionTemplate`translate(calc(var(--tap-x) * ${tapped} + var(--out-x) * ${waiting} + var(--drift) * ${drift} * ${waiting}), calc(var(--tap-y) * ${tapped} + var(--out-y) * ${waiting}))`;
  const slipSize = useTransform(progress, [0.05, 0.16], [0.4, 1]);
  const slipSeen = useTransform(progress, [0.04, 0.08], [0, 1]);
  const lifted = useTransform(progress, [0.8, 0.88], [1, 0]);
  const room = useTransform(progress, [0.7, 0.8], ["0%", "100%"]);

  const lineStyle = { scaleX: line };
  const words = (tone: WordsProps["tone"], i: number) => (
    <Words
      step={step}
      tone={tone}
      line={lineStyle}
      time={(el) => {
        times.current[i] = el;
      }}
      day={(el) => {
        days.current[i] = el;
      }}
    />
  );

  return (
    <section ref={scene} id="payouts" aria-labelledby="payouts-title" className="tenner tenner-night">
      <div className="tenner-night-stage">
        <motion.div aria-hidden="true" className="tenner-night-deep" style={{ opacity: deep }} />
        {words("night", 0)}
        <motion.div className="tenner-night-morning" style={{ clipPath: sunrise }}>
          {words("morning", 1)}
        </motion.div>

        <div className="tenner-night-things">
          <div className="tenner-night-reader">
            <CardTerminal theme="dark" accent="#ffd966" amount={pounds(TAKEN)} playing={step === 0} {...READER} />
          </div>

          <div role="group" aria-label={`${ACCOUNT.name}, ${ACCOUNT.detail}`} className="tenner-bank">
            <div className="flex items-end justify-between gap-4 px-4 pt-4 pb-3">
              <p>
                <span className="block font-medium">{ACCOUNT.name}</span>
                <span className="tenner-small block whitespace-nowrap text-(--tenner-quiet)">{ACCOUNT.detail}</span>
              </p>
              <Rolling value={pounds(BALANCE + (step === 3 ? KEPT : 0))} className="tenner-heading" />
            </div>
            <div className="tenner-bank-rows">
              <motion.ul style={{ y: room }}>
                {ACCOUNT.rows.map((row) => (
                  <li key={row.what} className="tenner-bank-row">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{row.who}</span>
                      <span className="tenner-small block truncate text-(--tenner-quiet)">{row.what}</span>
                    </span>
                    <span className="tabular-nums">{row.amount}</span>
                  </li>
                ))}
              </motion.ul>
            </div>
            <motion.div className="tenner-slip" style={{ transform: slipAt, opacity: slipSeen }}>
              <motion.div className="h-full origin-center" style={{ scale: slipSize }}>
                <div className="tenner-slip-tab" data-out={step === 1 ? "" : undefined}>
                  <span>1.5% to Tenner</span>
                  <span className="tabular-nums">−{pounds(FEE)}</span>
                </div>
                <motion.span aria-hidden="true" className="tenner-slip-shadow" style={{ opacity: lifted }} />
                <div className="tenner-bank-row tenner-slip-face">
                  <span className="min-w-0">
                    <span className="block font-medium">Tenner</span>
                    <span className="tenner-swap tenner-small text-(--tenner-quiet)">
                      {STEPS.map((row, i) => (
                        <span key={row.slip} inert={i !== step} className="whitespace-nowrap">
                          {row.slip}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="font-medium text-(--tenner-green)">
                    <Rolling value={`+${pounds(step ? KEPT : TAKEN)}`} />
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
