import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import "@/components/templates/frontdesk/frontdesk.css";

const TITLE = "Asked at the desk";

const QUESTIONS = [
  {
    ask: "Do we keep our phone number?",
    answer: "Yes. You forward it to the number we give you, either for every call or only the ones nobody picks up. Most people start with the second and switch within a month.",
  },
  {
    ask: "What if our help docs are a mess?",
    answer: "Most are. Every Monday you get a list of the questions it couldn’t answer, most asked first. Write a line for each and it knows them from then on. Hobb Lane Bikes started with five short pages.",
  },
  {
    ask: "What if nobody picks up the handover?",
    answer: "It takes a message, tells the customer when you’re next open, and emails you the whole conversation. It won’t leave anyone listening to a ringing phone for more than 30 seconds.",
  },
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
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="frontdesk-faq" className="frontdesk bg-(--frontdesk-blush)">
      <div className="frontdesk-wrap py-20 lg:py-28">
        <h2 id="frontdesk-faq" className="frontdesk-title text-(--frontdesk-oxblood)">
          {TITLE}
        </h2>
        <div className="mt-10 grid gap-2 lg:mt-14 lg:ml-auto lg:max-w-[56rem]">
          {QUESTIONS.map((question, i) => (
            <details key={question.ask} name="frontdesk-faq" open={i === 0} className="frontdesk-question rounded-2xl bg-white">
              <summary className="frontdesk-press flex items-center justify-between gap-6 rounded-2xl px-5 py-5 text-xl leading-[1.3] font-semibold tracking-[-0.015em] sm:px-7 sm:text-2xl">
                {question.ask}
                <HugeiconsIcon icon={PlusSignIcon} size={26} strokeWidth={2.2} className="frontdesk-question-icon shrink-0 text-(--frontdesk-oxblood)" />
              </summary>
              <p className="max-w-[42rem] px-5 pb-7 text-lg leading-[1.55] text-pretty sm:px-7">{question.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
