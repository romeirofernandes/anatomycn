import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/berth/berth.css";

const QUESTIONS = [
  {
    question: "Do I need a Dockerfile?",
    answer: "Yes, or an image that is already built. Point berth deploy at any registry with --image and it skips the build.",
  },
  {
    question: "What happens when a container crashes?",
    answer: "It restarts within a second, then backs off if it keeps failing. After five crashes in ten minutes we stop, keep the last healthy release serving, and email you the final 200 log lines.",
  },
  {
    question: "Can a service scale to zero?",
    answer: "No. A container you deploy is on until you turn it off. That keeps the first request fast and the bill easy to predict. Previews are the exception: they sleep after an hour without traffic.",
  },
  {
    question: "Is there a free plan?",
    answer: "New accounts get $20 of credit, which runs one small container for about two and a half months. After that you need a card. There are no seats and no plans to compare.",
  },
  {
    question: "Can I cap what I spend?",
    answer: "Yes. Run berth budget 100 and we email you at 80 percent. At the cap we stop builds and previews, and leave production running.",
  },
  {
    question: "Where do secrets live?",
    answer: "Encrypted, per environment, and set with berth secrets set. They reach the container as environment variables and never appear in build logs.",
  },
  {
    question: "How do I leave?",
    answer: "Your images are standard, berth.toml is one page, and pg_dump works from anywhere. Run berth destroy and billing stops that second.",
  },
];

const LIMITS = [
  ["Image size", "8 GB"],
  ["Containers per service", "20 a region"],
  ["Regions per service", "4"],
  ["Largest container", "8 vCPU, 32 GB"],
  ["Largest Postgres disk", "2 TB"],
  ["Request length", "15 minutes"],
  ["Log history", "30 days"],
];

export function Faq() {
  return (
    <section id="questions" aria-labelledby="berth-faq-title" className="berth" style={{ background: "var(--berth-pale)" }}>
      <div className="berth-wrap grid grid-cols-1 gap-x-16 gap-y-14 py-20 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:py-28">
        <div>
          <h2 id="berth-faq-title" className="berth-title berth-title-small">
            Asked before signing up
          </h2>
          <div className="mt-10 border-t-2 border-(--berth-ink)">
            {QUESTIONS.map(({ question, answer }, i) => (
              <details key={question} open={i === 0} className="berth-question border-b border-(--berth-rule)">
                <summary className="flex min-h-16 items-center justify-between gap-6 py-4 text-[1.375rem] leading-tight font-bold tracking-[-0.02em] hover:text-(--berth-blue)">
                  {question}
                  <HugeiconsIcon icon={PlusSignIcon} size={24} strokeWidth={2.5} className="shrink-0" aria-hidden="true" />
                </summary>
                <p className="max-w-[64ch] pb-7 text-pretty">{answer}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="lg:self-end">
          <h3 className="text-2xl font-extrabold tracking-[-0.025em]">Hard limits</h3>
          <p className="mt-2 text-pretty text-(--berth-muted)">We raise most of these if you write and say why.</p>
          <dl className="mt-6 grid gap-3">
            {LIMITS.map(([what, limit]) => (
              <div key={what} className="flex justify-between gap-4">
                <dt>{what}</dt>
                <dd className="text-end font-bold">{limit}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
