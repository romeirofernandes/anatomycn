import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { ComponentNav } from "@/components/site/component-nav";
import { InstallSheet } from "@/components/site/install-sheet";
import { Playground } from "@/components/site/playground";
import { CATEGORIES, FIGURES, type FigureEntry } from "@/figures";
import { Link } from "@/lib/link";
import type { Theme } from "@/lib/theme";

// the order the sidebar reads in, so next is the row below
const ORDER = CATEGORIES.flatMap((shelf) => FIGURES.filter((entry) => entry.category === shelf));

const HEADING = "m-0 text-xl font-medium tracking-[-0.02em] text-foreground";
const STEP =
  "press flex h-12 items-center gap-2 rounded-xl bg-card px-4 text-sm font-medium text-foreground no-underline";

export function FigurePage({ entry, theme }: { entry: FigureEntry; theme: Theme }) {
  const at = ORDER.indexOf(entry);
  const previous = ORDER[at - 1];
  const next = ORDER[at + 1];

  return (
    <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <ComponentNav current={entry.slug} />

      {/* keyed, so one figure's controls never carry over to the next */}
      <article key={entry.slug} className="min-w-0 px-4 pt-4 sm:px-6 lg:ps-4">
        <h1 className="m-0 text-4xl font-medium tracking-[-0.04em] text-balance text-foreground sm:text-5xl">
          {entry.name}
        </h1>
        <p className="mt-3 mb-7 text-lg text-pretty text-muted-foreground">{entry.tagline}</p>

        <Playground entry={entry} theme={theme} />

        <div className="mt-14 grid gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <InstallSheet entry={entry} />
          <section>
            <h2 className={HEADING}>Where it works</h2>
            <ul className="mt-4 grid gap-3 p-0">
              {entry.uses.map((use) => (
                <li key={use} className="text-base leading-normal text-pretty text-body">
                  {use}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-14 max-w-[68ch]">
          <h2 className={HEADING}>How it moves</h2>
          <p className="mt-4 text-base leading-relaxed text-pretty text-body">{entry.summary}</p>
        </section>

        <nav aria-label="More components" className="mt-14 flex justify-between gap-4">
          {previous ? (
            <Link to={`/${previous.slug}`} className={STEP}>
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} strokeWidth={1.8} />
              {previous.name}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/${next.slug}`} className={STEP}>
              {next.name}
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} />
            </Link>
          ) : null}
        </nav>
      </article>
    </div>
  );
}
