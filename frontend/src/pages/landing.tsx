import * as React from "react";
import { TextMorph } from "torph/react";
import { FigureCard } from "@/components/site/figure-card";
import { Hero } from "@/components/site/hero";
import { TemplateCard } from "@/components/site/template-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { CATEGORIES, FIGURES } from "@/figures";
import { LOOKS, useLook, type Look } from "@/lib/look";
import { matchFigures } from "@/lib/match";
import { Link } from "@/lib/link";
import { requestUrl } from "@/lib/repo";
import { TEMPLATES } from "@/lib/templates";
import type { Theme } from "@/lib/theme";

const ALL = "All";

export function Landing({ theme }: { theme: Theme }) {
  // the request lives in the address, so a shared or revisited link still answers
  const [request, setRequest] = React.useState(
    () => new URLSearchParams(window.location.search).get("q") ?? "",
  );
  const [shelf, setShelf] = React.useState<string>(ALL);
  const [look, setLook] = useLook();
  const library = React.useRef<HTMLElement>(null);

  const ask = (next: string) => {
    setRequest(next);
    setShelf(ALL);
    const query = next.trim() ? `?${new URLSearchParams({ q: next })}` : "";
    window.history.replaceState(null, "", window.location.pathname + query);
  };

  // figures are heavy to mount, so the box stays ahead of the grid while typing
  const settled = React.useDeferredValue(request);
  const matches = React.useMemo(() => matchFigures(settled), [settled]);
  const rows = matches ?? FIGURES.map((entry) => ({ entry, reason: undefined }));
  const shown = rows.filter((row) => shelf === ALL || row.entry.category === shelf);
  // every card stays mounted, the ones that don't fit are only hidden: drawing
  // figures again is what made a filter slow
  const cards = [...rows, ...FIGURES.filter((entry) => !rows.some((row) => row.entry === entry)).map((entry) => ({ entry, reason: undefined }))];
  const visible = new Set(shown.map((row) => row.entry));
  // the switch moves at once, the drawings follow
  const drawn = React.useDeferredValue(look);
  const heading = matches
    ? shown.length === 1
      ? "1 that fits"
      : `${shown.length} that fit`
    : `${shown.length} components`;

  return (
    <>
      <Hero
        request={request}
        onRequest={ask}
        matches={matches}
        onSubmit={() => library.current?.scrollIntoView({ block: "start" })}
      />

      {/* out of the way while somebody is looking for a component */}
      {matches ? null : (
        <section className="px-4 pt-14 sm:px-6" aria-labelledby="pages">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="pages" className="m-0 text-3xl font-medium tracking-[-0.035em] text-foreground">
              See them on a page
            </h2>
            <Link to="/pages" className="rounded-md text-sm text-muted-foreground no-underline transition-colors hover:text-foreground">
              All {TEMPLATES.length} landing pages
            </Link>
          </div>
          <ul className="mt-7 grid gap-4 p-0 md:grid-cols-3">
            {TEMPLATES.slice(0, 3).map((entry) => (
              <TemplateCard key={entry.slug} entry={entry} />
            ))}
          </ul>
        </section>
      )}

      <section ref={library} className="scroll-mt-16 px-4 pt-14 sm:px-6" aria-labelledby="library">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="library" className="m-0 text-3xl font-medium tracking-[-0.035em] text-foreground">
            <TextMorph as="span">{heading}</TextMorph>
          </h2>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <Tabs value={look} onValueChange={(next) => setLook(next as Look)} variant="segment">
              <TabsList aria-label="Style">
                {LOOKS.map(({ value, label }) => (
                  <TabsTrigger key={value} value={value}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Tabs value={shelf} onValueChange={setShelf} variant="segment">
              <TabsList aria-label="Filter by category">
                {[ALL, ...CATEGORIES].map((name) => (
                  <TabsTrigger key={name} value={name}>
                    {name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>

        <ul
          hidden={!shown.length}
          className="mt-7 grid grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))] gap-4 p-0 [&[hidden]]:hidden"
        >
          {cards.map(({ entry, reason }) => (
            <FigureCard
              key={entry.slug}
              entry={entry}
              theme={theme}
              outline={drawn === "outline"}
              hidden={!visible.has(entry)}
              reason={reason}
            />
          ))}
        </ul>
        {shown.length ? null : (
          <div className="mt-7 rounded-2xl bg-card px-6 py-16 text-center">
            <p className="m-0 text-lg text-foreground">
              {matches?.length ? `Nothing in ${shelf} fits that.` : "We don\u2019t have that one yet."}
            </p>
            {matches?.length ? null : (
              <a
                href={requestUrl(request.trim())}
                target="_blank"
                rel="noreferrer"
                className="press mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground no-underline"
              >
                Request it on GitHub
              </a>
            )}
          </div>
        )}
      </section>
    </>
  );
}
