import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import "@/components/templates/frontdesk/frontdesk.css";

const TITLE = "Asked at the desk";

type Question = { ask: string; answer: string };

/** two columns that open on their own, so one answer never moves the other side */
const COLUMNS: Question[][] = [
  [
    {
      ask: "Do we keep our phone number?",
      answer: "Yes. You forward it to the number we give you, either for every call or only the ones nobody picks up. Most people start with the second and switch within a month.",
    },
    {
      ask: "What if our help docs are a mess?",
      answer: "Most are. Every Monday you get a list of the questions it couldn’t answer, most asked first. Write a line for each and it knows them from then on.",
    },
    {
      ask: "What if nobody picks up the handover?",
      answer: "It does what your rule says: takes a message, books a call back or sends an email. Either way you’re emailed the whole conversation, and nobody listens to a ringing phone for more than 30 seconds.",
    },
  ],
  [
    {
      ask: "Do customers mind talking to it?",
      answer: "Some do. They say “can I talk to someone” and it puts them through without arguing. That costs you nothing.",
    },
    {
      ask: "Are calls recorded?",
      answer: "Yes, and callers are told so. Recordings and transcripts are deleted after 90 days, or sooner if you set it that way. We don’t train anything on them.",
    },
    {
      ask: "How do we leave?",
      answer: "Turn off the forwarding. There’s no contract, so the last bill is for whatever it sorted out that month.",
    },
  ],
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="frontdesk-faq" className="frontdesk frontdesk-section frontdesk-section-joined bg-(--frontdesk-paper)">
      <div className="frontdesk-wrap">
        <h2 id="frontdesk-faq" className="frontdesk-h2 text-(--frontdesk-oxblood)">
          {TITLE}
        </h2>
        <div className="mt-8 grid gap-x-8 lg:mt-12 lg:grid-cols-2">
          {COLUMNS.map((questions) => (
            <div key={questions[0]!.ask}>
              {questions.map((question) => (
                <details key={question.ask} className="frontdesk-question border-b border-(--frontdesk-line)">
                  <summary className="frontdesk-h3 flex min-h-16 cursor-pointer items-center justify-between gap-6 py-4 text-(--frontdesk-oxblood)">
                    {question.ask}
                    <HugeiconsIcon icon={PlusSignIcon} size={20} strokeWidth={1.6} className="frontdesk-question-icon shrink-0" />
                  </summary>
                  <p className="max-w-[34rem] pr-8 pb-6 text-pretty">{question.answer}</p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
