import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { InstallSheet } from "@/components/site/install-sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { Link } from "@/lib/link";
import { figuresIn, filesOf, itemOf, type TemplateEntry } from "@/lib/templates";

const HEADING = "m-0 text-xl font-medium tracking-[-0.02em] text-foreground";
const WIDTHS = { desktop: 1440, phone: 390 } as const;
type Device = keyof typeof WIDTHS;

/** The page in a frame at its real width, scaled to whatever room there is. */
function Preview({ entry, device }: { entry: TemplateEntry; device: Device }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [room, setRoom] = React.useState(0);

  React.useLayoutEffect(() => {
    const watch = new ResizeObserver(([seen]) => setRoom(seen.contentRect.width));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  const width = WIDTHS[device];
  const scale = Math.min(1, room / width);
  const height = device === "phone" ? 780 : 900;

  return (
    <div ref={box} className="flex justify-center overflow-hidden rounded-[1.375rem] border border-border bg-background">
      <div style={{ width: width * scale, height: height * scale }}>
        {room ? (
          <iframe
            title={`${entry.name}, live`}
            src={`/view/${entry.slug}`}
            className="block origin-top-left border-0"
            style={{ width, height, transform: `scale(${scale})` }}
          />
        ) : null}
      </div>
    </div>
  );
}

const PART =
  "press flex w-full flex-col gap-0.5 rounded-xl border-0 bg-transparent px-4 py-3 text-start transition-colors hover:bg-card aria-pressed:bg-secondary";

export function TemplatePage({ entry }: { entry: TemplateEntry }) {
  const [device, setDevice] = React.useState<Device>(() => (window.innerWidth < 640 ? "phone" : "desktop"));
  const [section, setSection] = React.useState<string>();
  const item = itemOf(entry, section);
  const part = entry.sections.find((row) => row.slug === section);
  const target = { slug: item, name: part ? `${entry.name} ${part.name}` : entry.name, files: filesOf(item) };
  const figures = figuresIn(item);

  return (
    <article className="px-4 pt-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h1 className="m-0 text-4xl font-medium tracking-[-0.04em] text-balance text-foreground sm:text-5xl">{entry.name}</h1>
          <p className="mt-3 max-w-[56ch] text-lg text-pretty text-muted-foreground">{entry.tagline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={device} onValueChange={(next) => setDevice(next as Device)} variant="segment">
            <TabsList aria-label="Preview width">
              <TabsTrigger value="desktop">Desktop</TabsTrigger>
              <TabsTrigger value="phone">Phone</TabsTrigger>
            </TabsList>
          </Tabs>
          <a
            href={`/view/${entry.slug}`}
            target="_blank"
            rel="noreferrer"
            className="press inline-flex h-11 items-center gap-1.5 rounded-xl bg-primary ps-5 pe-4 text-sm font-medium text-primary-foreground no-underline"
          >
            Open it
            <span className="sr-only"> (opens in a new tab)</span>
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={1.8} />
          </a>
        </div>
      </div>

      <div className="mt-7 rounded-[1.75rem] bg-card p-1.5">
        <Preview entry={entry} device={device} />
      </div>

      <div className="mt-14 grid gap-x-12 gap-y-12 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section>
          <h2 className={HEADING}>Take what you need</h2>
          <ul className="-mx-1 mt-4 grid gap-1 p-0">
            {[{ slug: undefined, name: "The whole page", what: `All ${entry.sections.length} sections, in order.` }, ...entry.sections].map((row) => (
              <li key={row.slug ?? "all"} className="list-none">
                <button type="button" aria-pressed={section === row.slug} onClick={() => setSection(row.slug)} className={PART}>
                  <span className="text-base font-medium text-foreground">{row.name}</span>
                  <span className="text-sm text-pretty text-muted-foreground">{row.what}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid min-w-0 content-start gap-12 lg:sticky lg:top-24 lg:self-start">
          {/* keyed, so the sheet starts over on the item it is now about */}
          <InstallSheet key={item} entry={target} />
          {figures.length ? (
            <section>
              <h2 className={HEADING}>Components in it</h2>
              <ul className="mt-4 flex flex-wrap gap-2 p-0">
                {figures.map((figure) => (
                  <li key={figure.slug} className="list-none">
                    <Link to={`/${figure.slug}`} className="press flex h-11 items-center rounded-xl bg-card px-4 text-sm font-medium text-foreground no-underline">
                      {figure.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {section ? null : (
            <section>
              <h2 className={HEADING}>Where it works</h2>
              <ul className="mt-4 grid gap-3 p-0">
                {entry.uses.map((use) => (
                  <li key={use} className="list-none text-base leading-normal text-pretty text-body">
                    {use}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
