import { DAYS } from "@/components/templates/dayone/programme";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Fourteen people who have done it";

export function Speakers() {
  return (
    <section id="speakers" aria-labelledby="dayone-speakers" className="dayone bg-(--dayone-white) text-(--dayone-black)">
      <div className="px-4 py-20 md:px-8 md:py-28">
        <h2 id="dayone-speakers" className="dayone-display max-w-[9em] text-7xl md:text-9xl">
          {HEADING}
        </h2>

        {DAYS.map((day) => (
          <div key={day.id} className="mt-14 md:mt-20">
            <h3 className="dayone-display bg-(--dayone-black) px-4 py-3 text-4xl text-(--dayone-white)">{day.name}</h3>
            <ul>
              {day.rows.map((row) =>
                "talk" in row ? (
                  <li
                    key={row.time}
                    className="grid gap-x-8 gap-y-2 border-b-2 border-(--dayone-black) py-5 lg:grid-cols-12 lg:items-center lg:py-4"
                  >
                    <div className="lg:col-span-6">
                      <p className="dayone-display text-[11.5cqi] lg:text-[6cqi]">{row.talk.speaker}</p>
                    </div>
                    <p className="text-pretty lg:col-span-2">{row.talk.who}</p>
                    <div className="lg:col-span-4">
                      <p className="font-bold">
                        <span className="tabular-nums">{row.time}</span> {row.talk.title}
                      </p>
                      <p className="mt-1 max-w-[36em] text-pretty">{row.talk.about}</p>
                    </div>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
