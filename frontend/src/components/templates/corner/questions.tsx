import "@/components/templates/corner/corner.css";

const TITLE = "Asked at the till";
const QUESTIONS = [
  {
    ask: "Can I skip a week?",
    answer: "Yes. Every coffee box email has a skip link and a stop link. Use either before 5pm on Monday and you won’t be charged for that week.",
  },
  {
    ask: "What does postage cost?",
    answer: "Nothing on a coffee box or a pantry box, and loose bags travel free if they’re going in with one. On their own they’re £3.50, or free from £30.",
  },
  {
    ask: "Will it fit through the door?",
    answer: "Up to two bags of coffee will, in a flat box. A pantry box won’t, so reply to your receipt and tell us about a porch or a neighbour.",
  },
  {
    ask: "A jar turned up broken. Now what?",
    answer: "Send us a photo within a week and another goes out the next Tuesday. You don’t need to post anything back.",
  },
  {
    ask: "Can I collect instead?",
    answer: "Yes. Ring us before 5pm on Monday and it’ll be behind the counter from Tuesday at 4pm, with any postage taken off.",
  },
  {
    ask: "Do you send abroad?",
    answer: "Not at the moment. We post to any address in the UK, including the islands, for the same price.",
  },
];

export function CornerQuestions() {
  return (
    <section id="questions" aria-labelledby="corner-questions-title" className="corner bg-(--corner-sky-pale) py-20 md:py-28">
      <div className="corner-wrap">
        <h2 id="corner-questions-title" className="corner-sign" data-size="mid">
          {TITLE}
        </h2>
        <dl className="mt-12 gap-x-16 md:mt-16 md:columns-2">
          {QUESTIONS.map(({ ask, answer }) => (
            <div key={ask} className="mb-11 max-w-[36rem] break-inside-avoid">
              <dt className="text-[1.75rem] font-extrabold leading-tight tracking-[-0.015em]">{ask}</dt>
              <dd className="mt-2.5 text-xl">{answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
