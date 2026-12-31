import { DatabaseDrums } from "@/components/anatomy/database-drums/database-drums";
import "@/components/templates/berth/berth.css";

const BEFORE = [
  { title: "Restore to any second", text: "We keep seven days of changes. A restore opens as a new database, so you can look before you switch." },
  { title: "A replica in another region", text: "One flag adds it. It costs the same as the primary and takes over if the primary's region goes down." },
];
const AFTER = [
  { title: "Connections are pooled", text: "500 clients on the smallest size. Your app can open as many as it likes and Postgres never notices." },
  { title: "It is ordinary Postgres", text: "Versions 16 and 17, with psql access and pg_dump whenever you want to leave. No superuser role, though." },
];

export function Postgres() {
  return (
    <section id="postgres" aria-labelledby="berth-postgres-title" className="berth overflow-hidden">
      <div className="berth-wrap pt-20 pb-20 lg:pt-28 lg:pb-28">
        <h2 id="berth-postgres-title" className="berth-title">
          Postgres on the same dock
        </h2>
        <div className="mt-6 grid grid-cols-1 items-center gap-x-6 gap-y-8 md:grid-cols-2 lg:mt-0 lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)_minmax(0,3fr)]">
          <Facts items={BEFORE} />
          <div className="-mx-[14%] row-start-1 sm:mx-0 md:col-span-2 lg:col-span-1 lg:col-start-2 lg:-mx-[15%]">
            <DatabaseDrums drums={["Primary", "Replica", "Backups"]} count="7 days kept" status="Backed up" brand="Berth" accent="#f4692a" />
          </div>
          <Facts items={AFTER} />
        </div>
      </div>
    </section>
  );
}

function Facts({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="grid gap-8 lg:gap-12">
      {items.map(({ title, text }) => (
        <div key={title}>
          <h3 className="text-2xl leading-tight font-extrabold tracking-[-0.025em] text-balance">{title}</h3>
          <p className="mt-2 text-pretty text-(--berth-muted)">{text}</p>
        </div>
      ))}
    </div>
  );
}
