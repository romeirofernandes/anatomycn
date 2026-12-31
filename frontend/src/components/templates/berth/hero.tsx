"use client";

import * as React from "react";
import { ContainerCrane } from "@/components/anatomy/container-crane/container-crane";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { CopyCommand } from "@/components/templates/berth/copy-command";
import "@/components/templates/berth/berth.css";

const INSTALL = "curl -sL berth.example/install | sh";
const RUNNING = ["Postgres", "worker", "api"];
const FIRST = "storefront";
/** what fits on the side of a container */
const LONGEST = 12;
/** the water: from the page's own surface down to a pale harbour blue */
const WATER = ["#f7f9fb", "#e6edf4", "#cddbe8", "#adc4d9"];

const serviceName = (typed: string) =>
  typed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, LONGEST);

export function Hero() {
  const [service, setService] = React.useState({ name: FIRST, run: 0 });

  return (
    <section id="top" aria-labelledby="berth-hero-title" className="berth relative isolate overflow-hidden">
      <TextureGradient
        colors={WATER}
        shape="linear"
        surface="dither"
        angle={90}
        speed={0.5}
        className="berth-water"
        style={{ position: "absolute", insetInline: 0, zIndex: -1 }}
      />

      <div className="berth-wrap grid gap-x-6 gap-y-8 pt-28 pb-10 lg:grid-cols-12 lg:pt-32 lg:pb-16">
        <div className="lg:col-span-5">
          <h1 id="berth-hero-title" className="berth-h1">
            Push an image. <br />
            It runs.
          </h1>
          <p className="berth-lead mt-6 max-w-[40ch]">
            Container hosting for small teams. Choose the regions, put Postgres beside them, and stay out of the cloud console.
          </p>
          <div id="install" className="mt-8 scroll-mt-[30rem]">
            <CopyCommand command={INSTALL} />
          </div>
        </div>

        <div className="-mx-3 aspect-4/3 self-end sm:mx-0 lg:col-span-7 lg:row-span-2">
          {/* a new key sends the crane back for another container */}
          <ContainerCrane
            key={service.run}
            words={[...RUNNING, service.name]}
            busy={`Deploying ${service.name}`}
            done={`${service.name} is live`}
            brand="Berth"
            dock="Production"
            accent="#f4692a"
          />
        </div>

        <NameForm service={service.name} named={service.run > 0} onName={(name) => setService(({ run }) => ({ name, run: run + 1 }))} />
      </div>
    </section>
  );
}

type NameFormProps = { service: string; named: boolean; onName: (name: string) => void };

function NameForm({ service, named, onName }: NameFormProps) {
  const [typed, setTyped] = React.useState("");
  const [empty, setEmpty] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);

  const deploy = (event: React.FormEvent) => {
    event.preventDefault();
    const name = typed.replace(/-$/, "");
    setEmpty(!name);
    if (!name) return input.current?.focus();
    setTyped(name);
    onName(name);
  };

  const note = empty
    ? "Type a name first, such as checkout."
    : named
      ? `It would answer at ${service}.berth.example`
      : `Letters, numbers and hyphens, up to ${LONGEST}.`;

  return (
    <form onSubmit={deploy} noValidate className="rounded-xl border border-(--berth-line) bg-(--berth-white) p-5 lg:col-span-5 lg:self-end">
      <label htmlFor="berth-service" className="berth-strong">
        Name a service to ship
      </label>
      <div className="mt-3 flex gap-2">
        <input
          ref={input}
          id="berth-service"
          name="service"
          value={typed}
          onChange={(event) => {
            setTyped(serviceName(event.target.value));
            setEmpty(false);
          }}
          placeholder="checkout"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={empty}
          aria-describedby="berth-service-note"
          className="berth-input"
        />
        <button type="submit" className="berth-button">
          Deploy it
        </button>
      </div>
      <p id="berth-service-note" role="status" className="berth-small mt-3 text-(--berth-muted)">
        {note}
      </p>
    </form>
  );
}
