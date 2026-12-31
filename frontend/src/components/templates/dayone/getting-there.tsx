import "@/components/templates/dayone/dayone.css";

const HEADING = "Come by train, it’s twelve minutes on foot";

const NOTE = "Leave by these times and you’re at the hall for coffee at 08:30.";
const JOURNEYS = [
  { from: "Leipzig airport", time: "15 min", leave: "08:00" },
  { from: "Dresden", time: "1 h 10 min", leave: "06:55" },
  { from: "Berlin", time: "1 h 15 min", leave: "06:50" },
  { from: "Frankfurt", time: "3 h", leave: "05:00" },
  { from: "Munich", time: "3 h 15 min", leave: "Wed evening" },
  { from: "Prague, via Dresden", time: "3 h 30 min", leave: "Wed evening" },
];

const DIRECTIONS = [
  { title: "From the station", text: "Leave by the east exit and follow the old goods line. The hall is the one with the orange door." },
  { title: "If you drive", text: "There is no parking at the hall. Use the station car park and walk from there." },
  { title: "Where to sleep", text: "We hold 60 rooms in two hotels by the station until 16 August. The code comes with your ticket." },
];

export function GettingThere() {
  return (
    <section id="getting-there" aria-labelledby="dayone-getting-there" className="dayone bg-(--dayone-light-6)">
      <div className="dayone-wrap dayone-section">
        <h2 id="dayone-getting-there" className="dayone-h2 max-w-[13em]">
          {HEADING}
        </h2>
        <div className="mt-10 grid gap-x-8 gap-y-12 @4xl:mt-12 @4xl:grid-cols-12">
          <div className="@4xl:col-span-7">
            <table className="w-full text-left">
              <caption className="sr-only">Travel times to Leipzig</caption>
              <thead className="dayone-small text-(--dayone-muted) [&_th]:pb-3 [&_th]:align-bottom [&_th]:font-normal">
                <tr>
                  <th scope="col">From</th>
                  <th scope="col">Train</th>
                  <th scope="col" className="text-right">
                    Leave by
                  </th>
                </tr>
              </thead>
              <tbody className="border-b border-(--dayone-line) tabular-nums">
                {JOURNEYS.map(({ from, time, leave }) => (
                  <tr key={from} className="border-t border-(--dayone-line)">
                    <th scope="row" className="dayone-title py-3.5 pr-3">
                      {from}
                    </th>
                    <td className="dayone-body py-3.5 pr-3 whitespace-nowrap text-(--dayone-muted)">{time}</td>
                    <td className="dayone-body py-3.5 text-right whitespace-nowrap">{leave}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="dayone-small mt-4 text-(--dayone-muted)">{NOTE}</p>
          </div>
          <dl className="grid content-start gap-7 @4xl:col-span-4 @4xl:col-start-9">
            {DIRECTIONS.map(({ title, text }) => (
              <div key={title}>
                <dt className="dayone-title">{title}</dt>
                <dd className="dayone-body mt-1 text-(--dayone-muted)">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
