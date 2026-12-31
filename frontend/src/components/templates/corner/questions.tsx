import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/corner/corner.css";

const TITLE = "Asked at the till";
const QUESTIONS = [
  { ask: "Can I skip a week?", answer: "Yes. Every coffee box email has a skip link and a stop link. Use either before 5pm on Monday and you won’t be charged for that week." },
  { ask: "What does postage cost?", answer: "Nothing on a coffee box or a pantry box, and loose bags travel free if they’re going with one. On their own they’re £3.50, or free from £30." },
  { ask: "Will it fit through the door?", answer: "Up to two bags of coffee will, in a flat box. A pantry box won’t, so reply to your receipt and tell us about a porch or a neighbour." },
  { ask: "Can you grind it for me?", answer: "Yes, for nothing. Reply to your receipt and say what you brew with. Whole beans keep longer, so that’s what we send if we don’t hear." },
  { ask: "A jar turned up broken. Now\u00a0what?", answer: "Send us a photo within a week and another goes out the next Tuesday. You don’t need to post anything back." },
  { ask: "Can I collect instead?", answer: "Yes. Ring us before 5pm on Monday and it’ll be behind the counter from 4pm on Tuesday, with any postage taken off." },
];
const HALF = Math.ceil(QUESTIONS.length / 2);
const COLUMNS = [QUESTIONS.slice(0, HALF), QUESTIONS.slice(HALF)];

export function CornerQuestions() {
  return (
    <section id="questions" aria-labelledby="corner-questions-title" className="corner bg-(--corner-white) py-18 md:py-32">
      <div className="corner-wrap">
        <h2 id="corner-questions-title" className="corner-h2">
          {TITLE}
        </h2>
        {/* two columns of their own, so an answer opening on one side leaves the other alone */}
        <div className="mt-8 grid items-start gap-x-16 md:mt-10 md:grid-cols-2">
          {COLUMNS.map((column) => (
            <div key={column[0].ask} className="border-t border-(--corner-line) max-md:last:border-t-0">
              {column.map(({ ask, answer }) => (
                <details key={ask} className="corner-answer border-b border-(--corner-line)">
                  <summary className="corner-label flex cursor-pointer items-center justify-between gap-6 py-4">
                    {ask}
                    <HugeiconsIcon icon={Add01Icon} size={20} strokeWidth={1.9} aria-hidden="true" className="corner-answer-mark -mr-0.5 shrink-0" />
                  </summary>
                  <p className="max-w-[34rem] pr-11 pb-5">{answer}</p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
