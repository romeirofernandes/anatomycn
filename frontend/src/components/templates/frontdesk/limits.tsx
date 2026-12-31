import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "What it won’t do",
  body: "Better to know now than to find out from a customer.",
};

const LIMITS = [
  { what: "Pretend to be a person", why: "It says it’s automated before it asks how it can help. People mind less than you’d think." },
  { what: "Guess", why: "If your docs don’t say, it doesn’t either. It fetches someone." },
  { what: "Touch an account", why: "It can’t refund, cancel or look up an order. It reads your docs, and that is all it can open." },
  { what: "Ring customers first", why: "It answers. If your phone never rings, neither does it." },
  { what: "Manage a fifth language", why: "English, Spanish, French and German. Anything else goes to a person." },
];

export function Limits() {
  return (
    <section id="limits" aria-labelledby="frontdesk-limits" className="frontdesk frontdesk-section bg-(--frontdesk-paper)">
      <div className="frontdesk-wrap grid gap-x-8 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="frontdesk-limits" className="frontdesk-h2 text-(--frontdesk-oxblood)">
            {COPY.title}
          </h2>
          <p className="frontdesk-lead mt-5 max-w-[22rem] text-(--frontdesk-ink-soft)">{COPY.body}</p>
        </div>
        <dl className="grid gap-8 lg:col-span-7 lg:pt-2.5">
          {LIMITS.map((limit) => (
            <div key={limit.what}>
              <dt className="frontdesk-h3 text-(--frontdesk-oxblood)">{limit.what}</dt>
              <dd className="mt-1.5 max-w-[36rem] text-pretty text-(--frontdesk-ink-soft)">{limit.why}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
