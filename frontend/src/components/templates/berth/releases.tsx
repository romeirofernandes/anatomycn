"use client";

import * as React from "react";
import { PlatformTrain } from "@/components/anatomy/platform-train/platform-train";
import "@/components/templates/berth/berth.css";

const RELEASES = [
  {
    commit: "8f3c21a",
    branch: "main",
    message: "Round cart totals per line",
    heading: "Next stop",
    destination: "Production",
    status: "Building",
    arrived: "Live in 41s",
    result: "Merged to main, so it goes to production. The old release serves traffic until the new one is healthy.",
  },
  {
    commit: "c17d0e2",
    branch: "fix/empty-basket",
    message: "Show recent items when the basket is empty",
    heading: "Next stop",
    destination: "Preview 214",
    status: "Building",
    arrived: "Up in 33s",
    result: "Any other branch gets its own address and a copy of the staging database. Both go when the branch does.",
  },
  {
    commit: "a90b7f4",
    branch: "staging",
    message: "Move receipts to the worker",
    heading: "Next stop",
    destination: "Staging",
    status: "Building",
    arrived: "Live in 39s",
    result: "Name a branch in berth.toml and it always lands in the same place. This one is behind a password.",
  },
  {
    commit: "5be09d4",
    branch: "main",
    message: "Roll back to yesterday",
    heading: "Returning to",
    destination: "Production",
    status: "Already built",
    arrived: "Live in 1.8s",
    result: "The image is still on the machines, so nothing is built. Traffic moves back and you can debug in peace.",
  },
];

export function Releases() {
  const [picked, setPicked] = React.useState(0);
  const release = RELEASES[picked]!;

  return (
    <section
      id="releases"
      aria-labelledby="berth-releases-title"
      className="berth overflow-hidden"
      style={{ background: "var(--berth-blue)", color: "var(--berth-white)", "--berth-focus": "var(--berth-white)" } as React.CSSProperties}
    >
      <div className="berth-wrap pt-20 pb-16 lg:pt-28 lg:pb-24">
        <h2 id="berth-releases-title" className="berth-title berth-title-huge">
          Every branch has somewhere to go
        </h2>

        <div className="mt-8 grid grid-cols-1 items-center gap-x-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
          <div className="-mx-5 sm:mx-0 lg:-mt-6 lg:-ml-[7vw]">
            <PlatformTrain
              key={release.commit}
              heading={release.heading}
              destination={release.destination}
              status={release.status}
              arrived={release.arrived}
              station={release.branch}
              brand="Berth"
              theme="dark"
              accent="#f4692a"
            />
          </div>

          <div className="mt-6 lg:mt-0">
            <fieldset>
              <legend className="mb-3 font-bold">Pick a commit to send</legend>
              {RELEASES.map(({ commit, branch, message }, i) => (
                <label
                  key={commit}
                  className="mt-1.5 block cursor-pointer bg-(--berth-blue-deep) px-4 py-3 hover:bg-(--berth-ink) has-checked:bg-(--berth-white) has-checked:text-(--berth-ink)"
                >
                  <input type="radio" name="berth-release" className="sr-only" checked={i === picked} onChange={() => setPicked(i)} />
                  <span className="block text-xl leading-snug font-bold tracking-[-0.015em]">{message}</span>
                  <span className="berth-mono mt-0.5 block">
                    {commit} on {branch}
                  </span>
                </label>
              ))}
            </fieldset>
            <p aria-live="polite" className="mt-5 min-h-[6.5rem] max-w-[46ch] text-pretty">
              {release.result}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
