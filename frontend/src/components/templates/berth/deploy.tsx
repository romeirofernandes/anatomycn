"use client";

import * as React from "react";
import { CopyButton } from "@/components/templates/berth/copy-command";
import "@/components/templates/berth/berth.css";

type Run = { command: string; output: string };
type Step = { title: string; note: string; runs: Run[] };

/* output lines stay under 41 characters, which is what a phone shows without scrolling */
const STEPS: Step[] = [
  {
    title: "Set up the folder",
    note: "Berth reads your Dockerfile and writes one short file. Commit it with the rest of your code.",
    runs: [
      {
        command: "berth init",
        output: `Found Dockerfile, listening on 8080
Wrote berth.toml`,
      },
      {
        command: "cat berth.toml",
        output: `service = "storefront"
port    = 8080
health  = "/up"
cpu     = 0.25
memory  = "512mb"

[regions]
fra = 2
nyc = 2

[release]
run = "bin/migrate"`,
      },
    ],
  },
  {
    title: "Ship it",
    note: "Traffic moves only after the new containers pass their health check in every region.",
    runs: [
      {
        command: "berth deploy",
        output: `Building 8f3c21a from ./Dockerfile
  6 steps, 4 from cache            25.4s
Pushing 84.2 MB                     8.3s
Starting in 2 regions
  fra   2 of 2 healthy              5.1s
  nyc   2 of 2 healthy              5.8s
Moving traffic                      1.5s

Live at storefront.berth.example
Done in 41s`,
      },
      {
        command: "berth status",
        output: `storefront   8f3c21a   live
  fra   2 of 2   cpu 4%   up 12s
  nyc   2 of 2   cpu 3%   up 12s`,
      },
    ],
  },
  {
    title: "Add a database",
    note: "It starts on the same private network, with the connection string already in your environment.",
    runs: [
      {
        command: "berth postgres create --region fra",
        output: `Postgres 17, 1 vCPU, 2 GB, 10 GB disk
Ready in 48s
Set DATABASE_URL on storefront`,
      },
      {
        command: "berth secrets list",
        output: `DATABASE_URL   set just now by postgres
SESSION_KEY    set 12 days ago by mara
MAIL_TOKEN     set 12 days ago by mara`,
      },
    ],
  },
  {
    title: "Change your mind",
    note: "The last 20 releases stay on the machines, so going back is a traffic switch and not a build.",
    runs: [
      {
        command: "berth rollback",
        output: `storefront   8f3c21a -> 5be09d4
Live in 1.8s`,
      },
      {
        command: "berth releases --last 4",
        output: `5be09d4   live         just now
8f3c21a   rolled back  7 hours ago
5be09d4   replaced     4 days ago
27ac9e1   replaced     6 days ago`,
      },
    ],
  },
];

export function Deploy() {
  const [step, setStep] = React.useState(0);
  const walk = React.useRef<HTMLDivElement>(null);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const marker = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const zones = [...walk.current!.querySelectorAll<HTMLElement>("[data-zone]")];
    const watch = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setStep(zones.indexOf(entered.target as HTMLElement));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    zones.forEach((zone) => watch.observe(zone));
    return () => watch.disconnect();
  }, []);

  // the marker rides the line between the steps and the terminal; it follows the row while the notes fold
  React.useEffect(() => {
    const tab = tabs.current[step]!;
    const place = () => {
      const el = marker.current;
      if (!el) return;
      const line = el.parentElement!.getBoundingClientRect();
      const row = tab.getBoundingClientRect();
      el.style.transform = `translateY(${row.top - line.top + row.height / 2 - 3}px)`;
    };
    const resize = new ResizeObserver(place);
    resize.observe(tab.closest("[role=tablist]")!);
    tabs.current.forEach((each) => each && resize.observe(each.nextElementSibling!));
    return () => resize.disconnect();
  }, [step]);

  const choose = (next: number) => {
    setStep(next);
    const stretch = walk.current!.querySelectorAll<HTMLElement>("[data-zone]")[1]!.offsetHeight;
    // on a small screen nothing is held, so there is nowhere to scroll to
    if (!stretch) return;
    const held = parseFloat(getComputedStyle(walk.current!.querySelector(".berth-walk-body")!).top);
    // the section is held in view, so this moves the page without anything on it moving
    window.scrollBy({ top: walk.current!.getBoundingClientRect().top - held + next * stretch, behavior: "instant" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = (step + by + STEPS.length) % STEPS.length;
    choose(next);
    tabs.current[next]!.focus({ preventScroll: true });
  };

  return (
    <section id="deploy" aria-labelledby="berth-deploy-title" className="berth berth-section">
      <div ref={walk} className="berth-walk">
        {STEPS.map(({ title }, i) => (
          <div key={title} data-zone={i} aria-hidden="true" className="berth-zone" style={{ "--berth-step": i } as React.CSSProperties} />
        ))}

        <div className="berth-wrap h-full">
          <div className="berth-split h-full">
            <div>
              <div className="berth-walk-body pt-16 lg:py-16">
                <h2 id="berth-deploy-title" className="berth-h2">
                  Four commands is most of it
                </h2>
                <p className="berth-lead mt-4">You keep your Dockerfile and your terminal. There is no console to learn.</p>

                <div role="tablist" aria-label="Steps" aria-orientation="vertical" onKeyDown={onKeyDown} className="mt-8 border-b border-(--berth-line)">
                  {STEPS.map(({ title, note, runs }, i) => (
                    <div key={title} role="presentation" className="border-t border-(--berth-line)">
                      <button
                        ref={(el) => void (tabs.current[i] = el)}
                        type="button"
                        role="tab"
                        id={`berth-step-${i}`}
                        aria-selected={i === step}
                        aria-controls={`berth-output-${i}`}
                        aria-describedby={`berth-note-${i}`}
                        tabIndex={i === step ? 0 : -1}
                        onClick={() => choose(i)}
                        className="-mx-3 flex min-h-13 w-[calc(100%+1.5rem)] cursor-pointer rounded-lg px-3 focus-visible:-outline-offset-4 items-center justify-between gap-4 text-start text-(--berth-muted) transition-colors duration-150 hover:text-(--berth-ink) aria-selected:text-(--berth-ink)"
                      >
                        <span className="berth-strong">{title}</span>
                        <code className="berth-code max-[22rem]:hidden">{runs[0]!.command.split(" --")[0]}</code>
                      </button>
                      <div className="berth-fold">
                        <p id={`berth-note-${i}`} className="text-pretty text-(--berth-muted)">
                          <span className="block max-w-[46ch] pb-4">{note}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="berth-walk-body pt-8 pb-16 lg:py-16">
                <span ref={marker} aria-hidden="true" className="berth-marker top-0 -start-[calc(3.5rem+0.5rem+0.5px)] hidden lg:block" />
                <div className="berth-terminal grid h-full">
                  {STEPS.map(({ runs }, i) => (
                    <div key={i} role="tabpanel" id={`berth-output-${i}`} aria-labelledby={`berth-step-${i}`} data-on={i === step} className="flex min-w-0 flex-col">
                      <div className="berth-code flex min-h-12 items-center justify-between border-b border-white/12 ps-4 pe-1 sm:ps-6">
                        ~/storefront
                        <CopyButton command={runs[0]!.command} />
                      </div>
                      <pre tabIndex={0} aria-label={`Terminal, ${runs[0]!.command}`} className="berth-code flex-1 overflow-x-auto p-4 sm:p-6">
                        {runs.map(({ command, output }, k) => (
                          <code key={command} className={`block ${k ? "mt-6" : ""}`}>
                            <span className="text-(--berth-orange)">$ </span>
                            <span className="text-(--berth-white)">{command}</span>
                            {`\n${output}`}
                          </code>
                        ))}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
