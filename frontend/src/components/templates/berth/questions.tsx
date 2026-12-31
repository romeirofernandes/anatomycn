"use client";

import * as React from "react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/berth/berth.css";

const LIMITS = [
  ["Image size", "8 GB"],
  ["Containers in a region", "20"],
  ["Regions for a service", "4"],
  ["Largest container", "8 vCPU, 32 GB"],
  ["Largest Postgres disk", "2 TB"],
  ["Longest request", "15 minutes"],
  ["Logs kept", "30 days"],
];

const QUESTIONS = [
  {
    question: "Do I need a Dockerfile?",
    answer: "Yes, or an image that is already built. Point berth deploy at any registry with --image and it skips the build.",
  },
  {
    question: "What happens when a container crashes?",
    answer:
      "It restarts within a second, then backs off if it keeps failing. After five crashes in ten minutes we stop, keep the last healthy release serving, and email you the final 200 log lines.",
  },
  {
    question: "Can a service scale to zero?",
    answer:
      "No. A container you deploy is on until you turn it off, which keeps the first request fast and the bill easy to predict.",
  },
  {
    question: "Is there a free plan?",
    answer: "New accounts get $20 of credit, which runs one small container for about two and a half months. After that you need a card.",
  },
  {
    question: "Can I cap what I spend?",
    answer: "Yes. Run berth budget 100 and we email you at 80 percent. At the cap we stop builds and leave production running.",
  },
  {
    question: "Where do secrets live?",
    answer: "Encrypted, and set with berth secrets set. They reach the container as environment variables and never appear in build logs.",
  },
  {
    question: "How do I leave?",
    answer: "Your images are standard, berth.toml is one page, and pg_dump works from anywhere. Run berth destroy and billing stops that second.",
  },
];

export function Questions() {
  return (
    <section id="questions" aria-labelledby="berth-questions-title" className="berth berth-section">
      <div className="berth-wrap">
        <div className="berth-split">
          <div className="pt-16 lg:py-24">
            <h2 id="berth-questions-title" className="berth-h2">
              Limits and questions
            </h2>
            <p className="berth-lead mt-4">We raise most of these if you write and say why.</p>
            <dl className="mt-8 border-b border-(--berth-line)">
              {LIMITS.map(([what, limit]) => (
                <div key={what} className="flex justify-between gap-4 border-t border-(--berth-line) py-2.5">
                  <dt className="text-(--berth-muted)">{what}</dt>
                  <dd className="text-end tabular-nums">{limit}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pt-12 pb-16 lg:py-24">
            <div className="border-b border-(--berth-line) lg:-mt-5 lg:border-b-0">
              {QUESTIONS.map((each, i) => (
                <Question key={each.question} {...each} first={i === 0} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Question({ question, answer, first }: { question: string; answer: string; first: boolean }) {
  const [open, setOpen] = React.useState(first);
  const id = React.useId();
  return (
    <div className="border-(--berth-line) not-first:border-t max-lg:border-t">
      <h3 className="berth-h3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-6 rounded-lg py-4 text-start"
        >
          {question}
          <HugeiconsIcon icon={PlusSignIcon} size={20} strokeWidth={1.75} className="berth-plus shrink-0 text-(--berth-muted)" aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className="berth-answer" data-open={open}>
        <div>
          <p className="max-w-[60ch] pb-6 text-pretty text-(--berth-muted)">{answer}</p>
        </div>
      </div>
    </div>
  );
}
