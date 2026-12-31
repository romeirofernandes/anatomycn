import "@/components/templates/longplay/longplay.css";

const HOSTS = [
  {
    name: "Ines Okafor",
    was: "Session cellist, 2006 to 2019",
    words:
      "Ines has played on about ninety records and is named on thirty. That is where the show came from: a list of people who were in the room and not on the sleeve. Ines finds the guests, usually by ringing somebody’s old bandmate.",
  },
  {
    name: "Dov Marsh",
    was: "Ran a record shop until the lease ended",
    words:
      "Dov sold second-hand records for eleven years and can tell you what most of them cost to make. Dov does the reading, edits the episodes and has never once agreed with Ines about a drum sound.",
  },
];

const CREDITS = [
  { job: "Recorded at", who: "Pell Street, above a dry cleaner’s, Leeds" },
  { job: "Mixed by", who: "Hanne Lisgaard" },
  { job: "Clearances", who: "Owusu Reddick" },
  { job: "Theme", who: "Ines, four cellos, one take" },
];

export function Hosts() {
  return (
    <section id="hosts" aria-labelledby="longplay-hosts" className="longplay">
      <div className="mx-auto max-w-[1680px] px-5 pt-20 pb-20 md:px-8 lg:pt-32 lg:pb-28">
        <h2 id="longplay-hosts" className="longplay-wide text-[clamp(2.1rem,4.9vw,5.25rem)] text-balance">
          <span className="lg:block">Ines asks about the room.</span> <span className="lg:block">Dov asks who paid.</span>
        </h2>

        <div className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:mt-24 lg:grid-cols-12">
          {HOSTS.map((host, i) => (
            <article key={host.name} className={i ? "lg:col-span-4" : "lg:col-span-4 lg:col-start-2"}>
              <h3 className="longplay-wide text-2xl">{host.name}</h3>
              <p className="mt-2 text-(--longplay-quiet)">{host.was}</p>
              <p className="mt-5 max-w-[48ch] text-lg text-pretty">{host.words}</p>
            </article>
          ))}
          <dl className="grid content-start gap-y-4 md:col-span-2 md:grid-cols-2 lg:col-span-3 lg:col-start-10 lg:grid-cols-1">
            {CREDITS.map((credit) => (
              <div key={credit.job}>
                <dt className="text-(--longplay-quiet)">{credit.job}</dt>
                <dd className="font-bold">{credit.who}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
