import "@/components/templates/frontdesk/frontdesk.css";

const COPY = {
  title: "One call, start to finish",
  about: "Hobb Lane Bikes, a Tuesday in March, 3:41pm. The caller agreed to let us print it.",
  end: "Call ends after 1 minute 14. Hobb Lane pays nothing for it, because a person finished the job.",
};

type Turn = { at: string; who: "Frontdesk" | "Caller" | "Priya"; says: string };

const BEFORE: Turn[] = [
  { at: "0:00", who: "Frontdesk", says: "Hobb Lane Bikes, this is the front desk. I’m the automated one. How can I help?" },
  { at: "0:06", who: "Caller", says: "Oh. Right. What time are you open till?" },
  { at: "0:09", who: "Frontdesk", says: "Six tonight. Last bikes in by half past five." },
  { at: "0:13", who: "Caller", says: "Lovely. And a full service, that’s £85, isn’t it?" },
  { at: "0:18", who: "Frontdesk", says: "It is, and parts are extra." },
  { at: "0:21", who: "Caller", says: "See, that’s the thing. I’ve paid it twice. It’s on my card twice." },
  { at: "0:27", who: "Frontdesk", says: "I can’t see payments, so I’m no use to you there. Priya can. Shall I put you through? I’ll tell her what you’ve told me." },
  { at: "0:37", who: "Caller", says: "Yes please." },
];

const HANDOVER = {
  at: "0:39",
  title: "Priya’s phone rings",
  lead: "She hears this first. The caller hears nothing but a ring.",
  says: "Someone who’s been charged £85 twice for a service. Polite, a bit fed up. They already know you shut at six.",
};

const AFTER: Turn[] = [
  { at: "0:48", who: "Priya", says: "Hi, it’s Priya in the workshop. Two lots of £85, sorry about that. What name’s it under?" },
  { at: "0:55", who: "Caller", says: "Whitlock." },
  { at: "0:57", who: "Priya", says: "Got it. I can see both. I’m sending one back now, and it’ll be with you by Thursday." },
  { at: "1:06", who: "Caller", says: "Oh, brilliant. I thought I’d have to explain all that again." },
];

export function Transcript() {
  return (
    <section id="transcript" aria-labelledby="frontdesk-transcript" className="frontdesk bg-(--frontdesk-paper) pt-20 pb-24 lg:pt-28 lg:pb-32">
      <div className="frontdesk-wrap grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-end">
        <h2 id="frontdesk-transcript" className="frontdesk-title">
          {COPY.title}
        </h2>
        <p className="max-w-[26rem] text-lg leading-[1.5] text-(--frontdesk-ink-soft) text-pretty">{COPY.about}</p>
      </div>

      <Turns turns={BEFORE} />

      <div className="bg-(--frontdesk-pink) py-12 text-(--frontdesk-oxblood) lg:py-16">
        <div className="frontdesk-wrap grid gap-x-8 gap-y-3 lg:grid-cols-[5rem_minmax(0,4fr)_minmax(0,7fr)]">
          <p className="text-lg font-semibold tabular-nums lg:pt-2">{HANDOVER.at}</p>
          <div>
            <h3 className="text-3xl leading-[1.1] font-bold tracking-[-0.025em] lg:text-4xl">{HANDOVER.title}</h3>
            <p className="mt-3 max-w-[20rem] text-lg leading-[1.5] text-pretty">{HANDOVER.lead}</p>
          </div>
          <blockquote className="mt-4 text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.12] font-bold tracking-[-0.03em] text-pretty lg:mt-0">
            “{HANDOVER.says}”
          </blockquote>
        </div>
      </div>

      <Turns turns={AFTER} />

      <p className="frontdesk-wrap text-lg leading-[1.5] text-(--frontdesk-ink-soft)">
        <span className="block max-w-[34rem] text-pretty lg:ml-28">{COPY.end}</span>
      </p>
    </section>
  );
}

/** the caller speaks from the left, whoever is at the desk from further in */
function Turns({ turns }: { turns: Turn[] }) {
  return (
    <ol className="frontdesk-wrap grid gap-y-8 py-14 lg:gap-y-7 lg:py-20">
      {turns.map((turn) => (
        <li key={turn.at} className="grid gap-x-8 gap-y-1 lg:grid-cols-[5rem_minmax(0,1fr)]">
          <span className="text-lg text-(--frontdesk-ink-soft) tabular-nums max-lg:sr-only lg:pt-1.5">{turn.at}</span>
          <div className={turn.who === "Caller" ? "max-lg:pr-10" : "text-(--frontdesk-oxblood) max-lg:pl-10 lg:pl-[40%]"}>
            <p className="text-lg font-semibold">{turn.who}</p>
            <p className="max-w-[34ch] text-[clamp(1.375rem,2.5vw,2.25rem)] leading-[1.25] font-medium tracking-[-0.02em] text-pretty">{turn.says}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
