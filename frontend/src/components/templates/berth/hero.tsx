"use client";

import * as React from "react";
import { ContainerCrane } from "@/components/anatomy/container-crane/container-crane";
import { CopyCommand } from "@/components/templates/berth/copy-command";
import "@/components/templates/berth/berth.css";

const INSTALL = "curl -sL berth.example/install | sh";
const RUNNING = ["Postgres", "worker", "api"];
const FIRST = "storefront";
/** what fits on the side of a container */
const LONGEST = 12;

const serviceName = (typed: string) =>
  typed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, LONGEST);

export function Hero() {
  const [typed, setTyped] = React.useState("");
  const [service, setService] = React.useState({ name: FIRST, run: 0 });
  const [empty, setEmpty] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);

  const deploy = (event: React.FormEvent) => {
    event.preventDefault();
    const name = typed.replace(/-$/, "");
    setEmpty(!name);
    if (!name) return input.current?.focus();
    setTyped(name);
    // a new key sends the crane back for another container
    setService(({ run }) => ({ name, run: run + 1 }));
  };

  return (
    <section id="top" aria-labelledby="berth-hero-title" className="berth overflow-hidden" style={{ background: "var(--berth-orange)" }}>
      <div className="berth-wrap grid grid-cols-1 gap-x-8 pt-8 pb-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:pt-6 lg:pb-16">
        <h1
          id="berth-hero-title"
          className="berth-enter text-[clamp(3.5rem,11.4vw,12rem)] leading-[0.84] font-extrabold tracking-[-0.055em] lg:col-span-2"
        >
          Push an image.
          <br />
          It runs.
        </h1>

        <div className="berth-enter mt-8 self-end lg:mt-12" style={{ "--berth-delay": "80ms" } as React.CSSProperties}>
          <p className="max-w-[34ch] text-xl leading-snug font-medium text-pretty">
            Berth hosts containers for small teams. Choose the regions, put Postgres beside them, and never open a cloud console again.
          </p>
          <div className="mt-6 max-w-[33rem]">
            <CopyCommand command={INSTALL} />
          </div>
        </div>

        <div className="-mx-5 mt-6 sm:mx-0 lg:row-span-2 lg:-mt-[9vw] lg:-mr-[4vw] lg:self-end">
          <ContainerCrane
            key={service.run}
            words={[...RUNNING, service.name]}
            busy={`Deploying ${service.name}`}
            done={`${service.name} is live`}
            brand="Berth"
            dock="Production"
            accent="#17489c"
          />
        </div>

        <form onSubmit={deploy} noValidate className="mt-6 max-w-[33rem] lg:mt-10">
          <label htmlFor="berth-service" className="font-bold">
            Name a service for the crane to bring in
          </label>
          <div className="mt-2 flex">
            <input
              ref={input}
              id="berth-service"
              name="service"
              value={typed}
              onChange={(event) => setTyped(serviceName(event.target.value))}
              placeholder="checkout"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={empty}
              aria-describedby="berth-service-note"
              className="min-h-12 min-w-0 flex-1 border-2 border-(--berth-ink) bg-(--berth-white) px-4 font-semibold placeholder:font-normal placeholder:text-(--berth-muted)"
            />
            <button type="submit" className="berth-press min-h-12 w-28 shrink-0 bg-(--berth-ink) font-bold text-(--berth-white) hover:bg-(--berth-ink-raised)">
              Deploy it
            </button>
          </div>
          <p id="berth-service-note" role="status" className="mt-2 min-h-6 text-[0.9375rem] font-medium">
            {empty
              ? "Type a name first, such as checkout."
              : service.run > 0
                ? `It would answer at ${service.name}.berth.example`
                : `Letters, numbers and hyphens, up to ${LONGEST}.`}
          </p>
        </form>
      </div>
    </section>
  );
}
