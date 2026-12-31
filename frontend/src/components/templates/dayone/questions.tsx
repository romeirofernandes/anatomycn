import "@/components/templates/dayone/dayone.css";

const HEADING = "If you can’t come";
const REFUNDS = [
  { back: "100%", until: "Until Friday 16 July 2027", note: "All of it, to the card you paid with, within five working days." },
  { back: "50%", until: "Until Monday 16 August 2027", note: "Half, and we try to sell the seat to someone on the waiting list." },
  { back: "0%", until: "After that", note: "Give the seat to somebody else for free. Email us their name by Wednesday 15 September." },
];

const QUESTIONS_HEADING = "Everything else people ask";
const QUESTIONS = [
  { q: "Do I need an idea already?", a: "No. About half the room has one. The rest have a job they want to leave and a date in mind." },
  { q: "Which language is it in?", a: "The stage and the workshops are in English. The desks work in German and English, and forms are explained in both." },
  { q: "How do I get into a workshop?", a: "With a workshop or dinner ticket. We send you the list four weeks before, and you pick one for each day. Each one runs once." },
  { q: "Will my employer find out?", a: "Not from us. There is no public attendee list, and the cameras point at the stage. A first name on the badge is enough." },
  { q: "Do you help with visas?", a: "Yes. Once you’ve paid, ask for an invitation letter and it arrives within two working days. If the visa is refused you get everything back, on any date." },
  { q: "Can I get in with a wheelchair?", a: "Yes. The hall is level from the street, the stage has places at the front and the side, and a companion comes free." },
  { q: "What is there to eat?", a: "Lunch is vegetarian, with vegan and gluten-free on the same table. Tell us about allergies when you pay." },
  { q: "Can I bring a baby?", a: "Yes, and there is a quiet room beside the ticket office. Under twos don’t need a seat." },
];

export function Questions() {
  return (
    <section id="questions" aria-labelledby="dayone-questions" className="dayone bg-(--dayone-yellow) text-(--dayone-black)">
      <div className="px-4 py-20 md:px-8 md:py-28">
        <h2 id="dayone-questions" className="dayone-display text-7xl md:text-9xl">
          {HEADING}
        </h2>
        <dl className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-[5fr_4.4fr_3.2fr]">
          {REFUNDS.map(({ back, until, note }) => (
            <div key={back} className="min-w-0">
              <dt className="dayone-display text-[44cqi] md:text-[16.5cqi] xl:text-[17.5cqi]">{back}</dt>
              <dd className="mt-2">
                <span className="dayone-display block text-4xl md:text-3xl xl:text-4xl">{until}</span>
                <span className="mt-2 block max-w-[26em] text-pretty">{note}</span>
              </dd>
            </div>
          ))}
        </dl>

        <h3 className="dayone-display mt-24 text-5xl md:mt-32 md:text-7xl">{QUESTIONS_HEADING}</h3>
        <dl className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-4">
          {QUESTIONS.map(({ q, a }) => (
            <div key={q}>
              <dt className="dayone-display text-3xl">{q}</dt>
              <dd className="mt-3 max-w-[34em] text-pretty">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
