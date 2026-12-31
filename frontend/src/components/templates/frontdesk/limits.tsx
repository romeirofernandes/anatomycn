import "@/components/templates/frontdesk/frontdesk.css";

const TITLE = "It won’t";

const LIMITS = [
  { what: "pretend to be a person.", why: "It says it’s automated before it asks how it can help. People mind less than you’d think." },
  { what: "guess.", why: "If your docs don’t say, it doesn’t either. It fetches someone." },
  { what: "touch an account.", why: "It can’t refund, cancel or look up an order. It reads your docs, and that is all it can open." },
  { what: "ring customers first.", why: "It answers. If your phone never rings, neither does it." },
  { what: "sell them a helmet.", why: "They asked about a puncture. They’ll hear about a puncture." },
  { what: "manage a fifth language.", why: "English, Spanish, French and German. Anything else goes to a person." },
];

export function Limits() {
  return (
    <section id="limits" aria-labelledby="frontdesk-limits" className="frontdesk bg-(--frontdesk-oxblood) text-white">
      <div className="frontdesk-wrap grid gap-x-10 gap-y-8 py-20 lg:grid-cols-[auto_minmax(0,1fr)] lg:py-32">
        <h2
          id="frontdesk-limits"
          className="text-[clamp(3rem,6.6vw,6.5rem)] leading-[1] font-extrabold tracking-[-0.05em] text-(--frontdesk-pink) lg:sticky lg:top-16 lg:self-start"
        >
          {TITLE}
        </h2>
        <ul className="grid gap-y-9 lg:gap-y-12">
          {LIMITS.map((limit) => (
            <li key={limit.what}>
              <p className="text-[clamp(2.25rem,6.6vw,6.5rem)] leading-[1] font-extrabold tracking-[-0.05em] text-balance">{limit.what}</p>
              <p className="mt-3 max-w-[34rem] text-lg leading-[1.5] text-(--frontdesk-pink) text-pretty lg:mt-4">{limit.why}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
