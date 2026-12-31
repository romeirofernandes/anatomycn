"use client";

import * as React from "react";
import { useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { CopyButton } from "@/components/templates/berth/copy-command";
import { Diagram } from "@/components/templates/berth/diagram";
import { useProgress } from "@/components/templates/motion/progress";
import "@/components/templates/berth/berth.css";

/** what a line says, and what it ends on at the far side */
type Output = [text: string, end?: string];
type Step = { short: string; title: string; note: string; runs: { command: string; output: Output[] }[] };

/* a line and its end stay under 36 characters together, which is what a phone has room for */
const STEPS: Step[] = [
  {
    short: "init",
    title: "Set up the folder",
    note: "Berth reads your Dockerfile and writes one short file. Commit it with the rest of your code.",
    runs: [
      { command: "berth init", output: [["Found Dockerfile", "port 8080"], ["Wrote berth.toml", "6 lines"]] },
      {
        command: "cat berth.toml",
        output: [['service = "storefront"'], ["port    = 8080"], ['health  = "/up"'], ["[regions]"], ["fra = 2"], ["nyc = 2"]],
      },
    ],
  },
  {
    short: "deploy",
    title: "Ship it",
    note: "Traffic moves only after the new containers pass their health check in every region.",
    runs: [
      {
        command: "berth deploy",
        output: [
          ["Building 8f3c21a", "25.4s"],
          ["Pushing 84.2 MB", "8.3s"],
          ["Starting in 2 regions", "5.8s"],
          ["  fra", "2 of 2 healthy"],
          ["  nyc", "2 of 2 healthy"],
          ["Moving traffic", "1.5s"],
          ["storefront.berth.example", "live in 41s"],
        ],
      },
    ],
  },
  {
    short: "postgres",
    title: "Add a database",
    note: "It starts on the same private network, with the connection string already in your environment.",
    runs: [
      {
        command: "berth postgres create --region fra",
        output: [["Postgres 17", "1 vCPU, 2 GB"], ["Starting in fra", "48s"], ["DATABASE_URL", "set on storefront"]],
      },
    ],
  },
  {
    short: "rollback",
    title: "Change your mind",
    note: "The last 20 releases stay on the machines, so going back is a traffic switch and not a build.",
    runs: [
      { command: "berth rollback", output: [["8f3c21a to 5be09d4", "live in 1.8s"]] },
      { command: "berth releases --last 3", output: [["5be09d4  live", "4 days ago"], ["8f3c21a  rolled back", "2 min ago"], ["27ac9e1  replaced", "6 days ago"]] },
    ],
  },
];

/** the session is already under way when it is first held in view, so it never opens on nothing */
const OPENS = 0.24;
/** the part of a step that runs; for the rest of it everything stands still to be read */
const RUNS = 0.7;
const STOP = 0.86;
const progressAt = (step: number) => (step + STOP - OPENS) / (STEPS.length - OPENS);

type Line = { text: string; end?: string; command: boolean; step: number; from: number; to: number };

/** the whole session as one list of lines, each with the time it is typed or printed */
const SESSION: Line[] = STEPS.flatMap(({ runs }, step) => {
  const lines = runs.flatMap(({ command, output }, i): (Pick<Line, "text" | "end" | "command"> & { takes: number })[] => [
    ...(step + i ? [{ text: "", command: false, takes: 0 }] : []),
    { text: command, command: true, takes: 6 },
    ...output.map(([text, end]) => ({ text, end, command: false, takes: 1.4 })),
  ]);
  const all = lines.reduce((sum, { takes }) => sum + takes, 0);
  let clock = step;
  return lines.map(({ takes, ...line }) => {
    const from = clock;
    clock += (takes / all) * RUNS;
    return { ...line, step, from, to: clock };
  });
});

const QUERY = "(min-height: 40.5rem) and (max-width: 63.99rem) and (prefers-reduced-motion: no-preference), (min-height: 45rem) and (prefers-reduced-motion: no-preference)";
/** whether the session can be held in view and run by scrolling. If not, all of it is simply there. */
function useHeld() {
  return React.useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(QUERY);
      query.addEventListener("change", changed);
      return () => query.removeEventListener("change", changed);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

export function Deploy() {
  const held = useHeld();
  // a fresh start when it changes, with nothing left over from the other way of showing it
  return <Session key={String(held)} held={held} />;
}

function Session({ held }: { held: boolean }) {
  const [step, setStep] = React.useState(held ? 0 : STEPS.length - 1);
  const track = React.useRef<HTMLDivElement>(null);
  const log = React.useRef<HTMLPreElement>(null);
  const caret = React.useRef<HTMLSpanElement>(null);
  const progress = useProgress(track, ["start 64px", "end end"]);
  const over = useMotionValue(STEPS.length);
  const run = useTransform(progress, (p) => OPENS + p * (STEPS.length - OPENS));
  const time = held ? run : over;

  const type = React.useCallback((now: number) => {
    const rows = log.current?.querySelectorAll<HTMLElement>("[data-line]");
    if (!rows) return;
    // a short screen gets a shorter terminal
    const shown = Math.round(log.current!.offsetHeight / rows[0]!.offsetHeight);
    let [row, column] = [0, 0];
    SESSION.forEach(({ text, command, from, to }, i) => {
      const started = now >= from;
      if (command) {
        const typed = Math.round(Math.min(1, Math.max(0, (now - from) / (to - from))) * text.length);
        rows[i]!.style.clipPath = `inset(0 calc(100% - ${typed + 2}ch) 0 0)`;
        if (started) [row, column] = [i, typed + 2];
      } else if (started) [row, column] = [i + 1, 0];
      rows[i]!.style.opacity = started ? "1" : "0";
    });
    log.current!.style.transform = `translateY(calc(${Math.min(0, shown - 1 - row)} * 1lh))`;
    caret.current!.style.transform = `translate(${column}ch, ${row}lh)`;
  }, []);

  React.useLayoutEffect(() => {
    if (held) type(run.get());
  }, [held, run, type]);

  useMotionValueEvent(run, "change", (now) => {
    if (!held) return;
    type(now);
    setStep(Math.min(STEPS.length - 1, Math.floor(now)));
  });

  const choose = (next: number) => {
    setStep(next);
    if (!held) return log.current!.querySelector(`[data-step="${next}"]`)!.scrollIntoView({ block: "center" });
    const { top, height } = track.current!.getBoundingClientRect();
    const hold = track.current!.firstElementChild!.getBoundingClientRect().height;
    window.scrollBy({ top: top - 64 + progressAt(next) * (height - hold), behavior: "smooth" });
  };

  return (
    <section id="deploy" aria-labelledby="berth-deploy-title" className="berth berth-section">
      <div ref={track} className="berth-session" data-held={held}>
        <div className="berth-hold">
          <div className="berth-wrap flex h-full flex-col justify-center py-3 max-lg:in-data-[held=false]:py-16 lg:in-data-[held=false]:py-28">
            <h2 id="berth-deploy-title" className="berth-h2">
              Four commands is most of it
            </h2>
            <p className="berth-lead mt-2 max-sm:in-data-[held=true]:hidden">You keep your Dockerfile and your terminal. There is no console to learn.</p>

            <div className="berth-panel">
              <Diagram time={time} />

              <ol className="berth-steps">
                {STEPS.map(({ short, title, note }, i) => (
                  <li key={title}>
                    <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => choose(i)}>
                      <Bar time={time} step={i} />
                      <span className="sr-only sm:not-sr-only">{title}</span>
                      <span aria-hidden="true" className="berth-code sm:hidden">
                        {short}
                      </span>
                    </button>
                    <p className="berth-small">{note}</p>
                  </li>
                ))}
              </ol>

              <div className="berth-terminal">
                <div className="berth-code flex h-10 items-center justify-between border-b border-white/12 ps-4 pe-1 lg:ps-6 lg:pe-3">
                  ~/storefront
                  <CopyButton command={STEPS[step]!.runs[0]!.command} />
                </div>
                <div className="berth-code berth-window" tabIndex={held ? undefined : 0} role="group" aria-label="Terminal session">
                  <pre ref={log} className="berth-log">
                    {SESSION.map(({ text, end, command, step: of }, i) => (
                      <code key={i} data-line="" data-step={command ? of : undefined}>
                        {command ? (
                          <>
                            <span className="text-(--berth-orange)">$ </span>
                            <span className="text-(--berth-white)">{text}</span>
                          </>
                        ) : (
                          <>
                            {text || " "}
                            {end && (
                              <>
                                <span className="berth-leader" />
                                {end}
                              </>
                            )}
                          </>
                        )}
                      </code>
                    ))}
                    {held && <span ref={caret} aria-hidden="true" className="berth-caret" />}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** how much of a step has run, along the top of it */
function Bar({ time, step }: { time: ReturnType<typeof useMotionValue<number>>; step: number }) {
  const bar = React.useRef<HTMLSpanElement>(null);
  const fill = (now: number) => {
    bar.current!.style.transform = `scaleX(${Math.min(1, Math.max(0, (now - step) / STOP))})`;
  };
  React.useLayoutEffect(() => fill(time.get()));
  useMotionValueEvent(time, "change", fill);
  return <span ref={bar} aria-hidden="true" className="berth-bar" />;
}
