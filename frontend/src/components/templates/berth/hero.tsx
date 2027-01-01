"use client";

import * as React from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ContainerCrane } from "@/components/anatomy/container-crane/container-crane";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { CopyCommand } from "@/components/templates/berth/copy-command";
import { Before, Behind, Lapping } from "@/components/templates/berth/harbour";
import { Resize } from "@/components/templates/motion/resize";
import "@/components/templates/berth/berth.css";

const INSTALL = "curl -sL berth.example/install | sh";
const RUNNING = ["Postgres", "worker", "api"];
const FIRST = "storefront";
/** what fits on the side of a container */
const LONGEST = 12;
/** the water: from the page's own surface down to a pale harbour blue */
const WATER = ["#f7f9fb", "#e6edf4", "#cddbe8", "#b9cddf", "#adc4d9"];
/** from the crane's start to the container standing in its place */
const LANDS = 6100;

const serviceName = (typed: string) =>
  typed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, LONGEST);
const trimmed = (name: string) => name.replace(/-$/, "");

export function Hero() {
  const [typed, setTyped] = React.useState("");
  const [shipped, setShipped] = React.useState({ name: "", live: false });
  const scene = React.useRef<HTMLDivElement>(null);
  const name = trimmed(typed) || shipped.name || FIRST;

  React.useEffect(() => {
    if (!shipped.name || shipped.live) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setShipped((now) => ({ ...now, live: true })), still ? 0 : LANDS);
    return () => clearTimeout(timer);
  }, [shipped]);

  const ship = (service: string) => {
    setShipped({ name: service, live: false });
    // the crane starts its round again when its cab is pressed
    scene.current?.querySelector("[data-hot=press]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  };

  return (
    <section id="top" aria-labelledby="berth-hero-title" className="berth relative isolate flex min-h-svh flex-col overflow-hidden">
      <div className="berth-wrap grid items-end gap-x-6 gap-y-5 pt-24 lg:grid-cols-12 lg:pt-28">
        <h1 id="berth-hero-title" className="berth-h1 lg:col-span-7 lg:mb-2 xl:col-span-8 lg:whitespace-nowrap">
          Push an image. <br className="sm:hidden" />
          It runs.
        </h1>
        <div className="lg:col-span-5 xl:col-span-4">
          <p className="berth-lead max-w-[46ch]">
            Container hosting for small teams. Choose the regions, put Postgres beside them, and stay out of the cloud console.
          </p>
          <div id="install" className="mt-5 max-w-[30rem] scroll-mt-[30rem]">
            <CopyCommand command={INSTALL} />
          </div>
        </div>
      </div>

      <div className="relative flex grow flex-col">
        <TextureGradient colors={WATER} shape="linear" surface="dither" angle={90} speed={0.5} className="berth-water" style={{ position: "absolute", insetInline: 0, zIndex: -1 }} />
        <div className="berth-wrap relative flex grow flex-col lg:pb-10">
          <div ref={scene} className="berth-scene">
            <Behind />
            <div className="absolute inset-0">
              <ContainerCrane words={[...RUNNING, name]} busy={`Deploying ${name}`} done={`${name} is live`} brand="Berth" dock="Production" accent="#f4692a" />
            </div>
            <Before />
            <Lapping />
          </div>
          <NameForm typed={typed} onType={setTyped} shipped={shipped} onShip={ship} />
        </div>
      </div>
    </section>
  );
}

type NameFormProps = { typed: string; onType: (typed: string) => void; shipped: { name: string; live: boolean }; onShip: (name: string) => void };

function NameForm({ typed, onType, shipped, onShip }: NameFormProps) {
  const [empty, setEmpty] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);

  const deploy = (event: React.FormEvent) => {
    event.preventDefault();
    const name = trimmed(typed);
    setEmpty(!name);
    if (!name) return input.current?.focus();
    onType(name);
    onShip(name);
  };

  const note = empty
    ? "Type a name first, such as checkout."
    : shipped.name && !shipped.live
      ? `The crane has ${shipped.name}.`
      : `Letters, numbers and hyphens, up to ${LONGEST}.`;

  return (
    <form onSubmit={deploy} noValidate className="berth-dockside">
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
            onType(serviceName(event.target.value));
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
      <Resize>
        <div id="berth-service-note" role="status" className="berth-small pt-3">
          {shipped.live && (
            <p className="berth-arrive mb-1 flex items-center gap-2">
              <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2.25} className="shrink-0 text-(--berth-orange)" aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="berth-strong">{shipped.name}.berth.example</span>, live in 41s
              </span>
            </p>
          )}
          <p className="text-(--berth-muted)">{note}</p>
        </div>
      </Resize>
    </form>
  );
}
