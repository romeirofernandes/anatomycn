import { CopyCommand } from "@/components/templates/berth/copy-command";
import "@/components/templates/berth/berth.css";

const INSTALL = "curl -sL berth.example/install | sh";

const STEPS = [
  {
    title: "Set up the folder",
    note: "Berth reads your Dockerfile and writes one short config file. Commit it with the rest of your code.",
    command: "berth init",
    output: `Found Dockerfile, listening on 8080
Service   storefront
Size      0.25 vCPU, 0.5 GB
Regions   fra, nyc
Wrote berth.toml`,
  },
  {
    title: "Ship it",
    note: "The build runs on our machines. Traffic moves only after the new containers answer their health check in every region.",
    command: "berth deploy",
    output: `Building 8f3c21a from ./Dockerfile
  6 steps, 4 from cache     25.4s
Pushing 84.2 MB              8.3s
Starting in 2 regions
  fra   2 of 2 healthy       5.1s
  nyc   2 of 2 healthy       5.8s
Moving traffic               1.4s

Live at https://storefront.berth.example
Done in 41s`,
  },
  {
    title: "Add a database",
    note: "It starts in the same region on a private network, and the connection string is already in your environment.",
    command: "berth postgres create --region fra",
    output: `Postgres 17, 1 vCPU, 2 GB, 10 GB disk
Ready in 48s
Set DATABASE_URL on storefront`,
  },
  {
    title: "Change your mind",
    note: "The last 20 releases stay on the machines, so going back is a traffic switch and not another build.",
    command: "berth rollback",
    output: `storefront   8f3c21a -> 5be09d4
Live in 1.8s`,
  },
];

export function Deploy() {
  return (
    <section id="deploy" aria-labelledby="berth-deploy-title" className="berth" style={{ background: "var(--berth-pale)" }}>
      <div className="berth-wrap py-20 lg:py-28">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
          <h2 id="berth-deploy-title" className="berth-title">
            Four commands is most of it
          </h2>
          <div>
            <p className="mb-3 font-medium">Start with the CLI, for macOS and Linux.</p>
            <CopyCommand command={INSTALL} />
          </div>
        </div>

        <ol className="mt-12 lg:mt-16">
          {STEPS.map(({ title, note, command, output }, i) => (
            <li key={command} className="grid grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)] lg:gap-x-10">
              <div className={i ? "pt-10 pb-4 lg:pt-8" : "pb-4 lg:pt-8"}>
                <h3 className="text-2xl leading-tight font-extrabold tracking-[-0.025em]">{title}</h3>
                <p className="mt-2 max-w-[42ch] text-pretty text-(--berth-muted)">{note}</p>
              </div>
              <pre tabIndex={0} aria-label={`Output of ${command}`} className="berth-mono berth-terminal overflow-x-auto bg-(--berth-ink) px-5 py-6 text-(--berth-on-ink) sm:px-8 lg:py-8">
                <code>
                  <span className="font-bold text-(--berth-orange)">$ </span>
                  <span className="font-bold text-(--berth-white)">{command}</span>
                  {`\n${output}`}
                </code>
              </pre>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
