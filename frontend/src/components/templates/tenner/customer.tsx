import "@/components/templates/tenner/tenner.css";

const PERSON = { name: "Nell Okafor", role: "Dog groomer, Whitby" };
const FIGURES = [
  { term: "Dogs a month", value: "64" },
  { term: "For each one", value: "£45.00" },
  { term: "To Tenner in May", value: "£43.20" },
];
const QUOTE = "I used to do the books on Sunday night. Now it’s in the bank before I’ve fed my own dog.";
const STORY = [
  "Nell washes and clips dogs in a converted garage behind the house. Before Tenner that meant a cash tin, a paper diary and an evening a week working out who still owed for a spaniel.",
  "Now people tap on the way out, dog under one arm. The few who forget get an invoice by text before they reach the end of the road.",
];

export function Customer() {
  return (
    <section aria-labelledby="customer-title" className="tenner tenner-section bg-(--tenner-morning) [--tenner-line:var(--tenner-morning-line)]">
      <div className="tenner-wrap">
        <blockquote className="tenner-quote">
          <p>“{QUOTE}”</p>
        </blockquote>
        <div className="mt-10 grid gap-x-12 gap-y-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          {STORY.map((text) => (
            <p key={text} className="text-pretty text-(--tenner-quiet)">
              {text}
            </p>
          ))}
          <div className="max-lg:mt-6 md:max-lg:col-span-2">
            <h2 id="customer-title" className="tenner-heading">
              {PERSON.name}
            </h2>
            <p className="text-(--tenner-quiet)">{PERSON.role}</p>
            <dl className="mt-4 tabular-nums">
              {FIGURES.map((row) => (
                <div key={row.term} className="flex justify-between gap-6 border-t border-(--tenner-line) py-3 last:pb-0">
                  <dt className="text-(--tenner-quiet)">{row.term}</dt>
                  <dd className="font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
