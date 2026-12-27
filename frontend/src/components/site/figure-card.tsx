import * as React from "react";
import { Resting } from "@/components/anatomy/figure-kit/figure-kit";
import { Link } from "@/lib/link";
import type { Theme } from "@/lib/theme";
import { defaultsOf, type FigureEntry } from "@/figures";

/**
 * A dozen figures looping at once is too much to look at and too much to draw,
 * so the rows in the middle of the screen play, and the rest finish what they
 * were doing and hold. The pointer wakes any of them. The link is the title's
 * stretched hit area rather than an anchor around the figure's own buttons.
 */
export function FigureCard({
  entry,
  theme,
  outline,
  reason,
}: {
  entry: FigureEntry;
  theme: Theme;
  outline: boolean;
  /** what this figure answers in the reader's request; stands in for the tagline */
  reason?: string;
}) {
  const { Figure } = entry;
  const card = React.useRef<HTMLLIElement>(null);
  const [central, setCentral] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);

  React.useEffect(() => {
    const band = new IntersectionObserver((seen) => setCentral(Boolean(seen.at(-1)?.isIntersecting)), {
      rootMargin: "-42% 0px -34% 0px",
    });
    band.observe(card.current!);
    return () => band.disconnect();
  }, []);

  return (
    <li
      ref={card}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="figure-card group/card relative flex min-w-0 flex-col rounded-2xl bg-card"
    >
      <div className="figure-bare pointer-events-none relative z-1 [&_[data-interactive]]:pointer-events-auto [&_button]:pointer-events-auto">
        <Resting value={!central && !hovered}>
          <Figure {...defaultsOf(entry)} theme={theme} accent={entry.accent} outline={outline} />
        </Resting>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-5 pt-1 pb-5">
        <h3 className="m-0 text-base font-medium tracking-[-0.01em] text-foreground">
          <Link
            to={`/${entry.slug}`}
            className="figure-card-link text-inherit no-underline after:absolute after:inset-0 after:rounded-2xl after:content-['']"
          >
            {entry.name}
          </Link>
        </h3>
        <p className="m-0 text-sm leading-normal text-pretty text-muted-foreground">
          {reason ?? entry.tagline}
        </p>
      </div>
    </li>
  );
}
