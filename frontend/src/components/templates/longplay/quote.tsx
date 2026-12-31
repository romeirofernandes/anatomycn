import "@/components/templates/longplay/longplay.css";

const QUOTE = {
  words:
    "She had a cold and we had the room until six. I told her I was only setting a level, and I let the tape run. That is the take. She found out in March, when her mother rang to say it was on the radio.",
  who: "Pauline Achterberg, engineer, on Cold Store",
  at: "41:07",
  link: { label: "Read the notes for episode 59", href: "#episode-59" },
};

export function Quote() {
  return (
    <section aria-labelledby="longplay-quote" data-surface="red" className="longplay">
      <figure className="mx-auto max-w-[1680px] px-5 pt-14 pb-10 md:px-8 md:pt-20 md:pb-14">
        <blockquote className="longplay-narrow text-[clamp(2.9rem,7.9vw,8.4rem)] text-pretty">
          <p>“{QUOTE.words}”</p>
        </blockquote>
        <figcaption className="mt-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mt-16">
          <div>
            <h2 id="longplay-quote" className="text-xl font-bold text-balance md:text-2xl">
              {QUOTE.who}
            </h2>
            <a href={QUOTE.link.href} className="longplay-link inline-flex min-h-11 items-center">
              {QUOTE.link.label}
            </a>
          </div>
          <p className="longplay-wide text-[clamp(3.5rem,8vw,8rem)] leading-[0.75] tabular-nums">
            <span className="sr-only">Said at </span>
            {QUOTE.at}
          </p>
        </figcaption>
      </figure>
    </section>
  );
}
