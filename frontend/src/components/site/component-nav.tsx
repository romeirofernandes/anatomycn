import * as React from "react";
import { SharedLayoutBg } from "@/components/motion/shared-layout-bg";
import { CATEGORIES, FIGURES } from "@/figures";
import { Link } from "@/lib/link";
import { cn } from "@/lib/utils";

/** Every component, by shelf. A row of links on a phone, a column beside the page on a desktop. */
export function ComponentNav({ current }: { current: string }) {
  const nav = React.useRef<HTMLElement>(null);

  // the phone row is wider than the screen, so bring the current one into it
  React.useLayoutEffect(() => {
    const el = nav.current;
    const link = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !link) return;
    // measured from the row, because the lists between them are positioned
    const centre = () => {
      const [row, at] = [el.getBoundingClientRect(), link.getBoundingClientRect()];
      el.scrollLeft += at.left - row.left - (row.width - at.width) / 2;
    };
    centre();
    // the row grows when the font arrives, so once more then
    let left = false;
    if (document.fonts.status === "loading") void document.fonts.ready.then(() => left || centre());
    return () => {
      left = true;
    };
  }, [current]);

  return (
    <nav
      ref={nav}
      aria-label="Components"
      className="relative flex gap-6 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:px-6 lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:flex-col lg:gap-7 lg:overflow-y-auto lg:pt-6 lg:pb-10"
    >
      {CATEGORIES.map((shelf) => (
        <div key={shelf} className="flex shrink-0 items-center gap-1 lg:flex-col lg:items-stretch">
          <h2 className="m-0 text-sm font-medium text-foreground max-lg:sr-only lg:px-3 lg:pb-1.5">{shelf}</h2>
          <SharedLayoutBg as="ul" inset={0} pillClassName="rounded-xl bg-card" className="m-0 w-auto flex-row gap-1 p-0 lg:flex-col">
            {FIGURES.filter((entry) => entry.category === shelf).map((entry) => (
              <li key={entry.slug} className="list-none">
                <Link
                  to={`/${entry.slug}`}
                  aria-current={entry.slug === current ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center rounded-xl px-3 text-sm whitespace-nowrap no-underline transition-colors",
                    entry.slug === current
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {entry.name}
                </Link>
              </li>
            ))}
          </SharedLayoutBg>
        </div>
      ))}
    </nav>
  );
}
