import { FlapBoard } from "@/components/anatomy/flap-board/flap-board";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Two days for people about to start a company";
const TEXT =
  "16 and 17 September 2027 in Leipzig. Fourteen talks by people who have done it, with the invoices, the emails and the mistakes.";

/** up to 28 characters each, wrapped over three rows of the board */
const BOARD = { title: "Thursday", messages: ["08:30 Doors open", "09:30 Quit slowly", "12:00 Year one costs", "19:00 Dinner for 40"] };

const FACTS = [
  { term: "One stage", fact: "420 seats, and every talk recorded" },
  { term: "Open desks", fact: "A lawyer, a tax adviser and a notary" },
  { term: "From €290", fact: "VAT and lunch on both days included" },
];

/* from the sun outwards */
const DAWN = ["#ff8437", "#ffb27a", "#f3c9bc", "#8f93c4", "#2f4a8c", "#0c1630", "#0c1630", "#0c1630"];

export function Hero() {
  return (
    <section id="top" aria-labelledby="dayone-name" className="dayone overflow-hidden dayone-hero bg-(--dayone-light-1)">
      <div className="relative grid">
        {/* taller than its frame on a phone, which keeps the sun below the words */}
        <div className="absolute inset-x-0 top-0 bottom-(--dayone-ground) overflow-hidden">
          <TextureGradient
            colors={DAWN}
            shape="radial"
            surface="grain"
            origin={[0.88, 1.02]}
            spread={0.7}
            className="h-[126%] @4xl:h-full"
            style={{ background: "#0c1630" }}
          />
        </div>
        <div className="dayone-wrap relative grid @4xl:grid-cols-12 @4xl:gap-x-8">
          <div className="dayone-dark pt-16 @4xl:col-span-7 @4xl:pt-24 @4xl:pb-[calc(var(--dayone-ground)+4.5rem)]">
            <h1 id="dayone-name" className="dayone-h1 max-w-[11em]">
              {HEADING}
            </h1>
            <p className="dayone-lead mt-6 max-w-[25em] @4xl:max-w-[20em] @min-[72rem]:max-w-[25em] text-(--dayone-muted)">{TEXT}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#tickets" className="dayone-button dayone-primary">
                Choose a ticket
              </a>
              <a href="#timetable" className="dayone-button dayone-secondary">
                Read the timetable
              </a>
            </div>
          </div>
          <div className="-mx-5 aspect-4/3 @4xl:col-span-5 @4xl:-mr-[34%] @4xl:-ml-[12%] @4xl:translate-y-9 @4xl:self-end">
            <FlapBoard theme="light" title={BOARD.title} messages={BOARD.messages} accent="#ff8437" />
          </div>
        </div>
      </div>
      <div className="dayone-wrap relative @4xl:-mt-(--dayone-ground) @4xl:pointer-events-none">
        <dl className="grid gap-x-8 gap-y-5 pt-6 pb-14 @2xl:grid-cols-3 @4xl:w-7/12 @4xl:pt-10 @4xl:pb-24">
          {FACTS.map(({ term, fact }) => (
            <div key={term}>
              <dt className="dayone-title">{term}</dt>
              <dd className="dayone-small mt-1 text-(--dayone-muted)">{fact}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
