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

export function Hosts() {
  return (
    <section id="hosts" aria-labelledby="longplay-hosts" className="longplay pt-20 lg:pt-36">
      <div className="longplay-wrap">
        <h2 id="longplay-hosts" className="longplay-h2">
          <span className="inline-block">Ines asks about the room.</span> <span className="inline-block">Dov asks who paid.</span>
        </h2>
        <div className="longplay-grid mt-10 gap-y-10 md:grid-cols-2 lg:mt-12">
          {HOSTS.map((host) => (
            <article key={host.name} className="longplay-ruled lg:col-span-6">
              <h3 className="longplay-h3">{host.name}</h3>
              <p className="text-(--longplay-quiet)">{host.was}</p>
              <p className="mt-4 max-w-[58ch] text-pretty">{host.words}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
