import * as React from "react";
import { Resting } from "@/components/anatomy/figure-kit/figure-kit";
import { Frame } from "@/components/site/frame";
import { Link } from "@/lib/link";
import type { Theme } from "@/lib/theme";
import { defaultsOf, type FigureEntry } from "@/figures";

/**
 * A dozen figures looping at once is too much to look at and too much to draw,
 * so the rows in the middle of the screen play, and the rest finish what they
 * were doing and hold. The pointer wakes any of them. The link is the title's
 * stretched hit area rather than an anchor around the figure's own buttons.
 *
 * Memoed, and hidden rather than unmounted, so a filter never redraws a figure.
 */
export const FigureCard = React.memo(function FigureCard({
  entry,
  theme,
  outline,
  hidden,
  reason,
}: {
  entry: FigureEntry;
  theme: Theme;
  outline: boolean;
  hidden: boolean;
  /** what this figure answers in the reader's request */
  reason?: string;
}) {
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
      hidden={hidden}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // rows below the screen keep their place without being laid out or painted
      className="figure-card relative min-w-0 list-none [contain-intrinsic-size:auto_20rem] [content-visibility:auto]"
    >
      <Frame
        className="h-full"
        label={
          <>
            <h3 className="m-0 shrink-0 text-base font-medium tracking-[-0.01em] text-foreground">
              <Link
                to={`/${entry.slug}`}
                className="figure-card-link text-inherit no-underline after:absolute after:inset-0 after:rounded-[1.75rem] after:content-['']"
              >
                {entry.name}
              </Link>
            </h3>
            <p className="m-0 min-w-0 truncate text-sm text-muted-foreground" title={reason}>
              {reason ?? entry.category}
            </p>
          </>
        }
      >
        <div className="figure-bare pointer-events-none relative z-1 [&_[data-interactive]]:pointer-events-auto [&_button]:pointer-events-auto">
          <Resting value={!central && !hovered}>
            <Drawing entry={entry} theme={theme} outline={outline} />
          </Resting>
        </div>
      </Frame>
    </li>
  );
});

/* its own memo, so waking a card or changing its label leaves the drawing alone */
const Drawing = React.memo(function Drawing({ entry, theme, outline }: { entry: FigureEntry; theme: Theme; outline: boolean }) {
  const { Figure } = entry;
  return <Figure {...defaultsOf(entry)} theme={theme} accent={entry.accent} outline={outline} />;
});
