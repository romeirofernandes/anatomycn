import { Frame } from "@/components/site/frame";
import { Link } from "@/lib/link";
import type { TemplateEntry } from "@/lib/templates";

/** A landing page as its own first screen. The picture comes from scripts/shoot-pages.mjs. */
export function TemplateCard({ entry }: { entry: TemplateEntry }) {
  return (
    <li className="figure-card relative min-w-0 list-none">
      <Frame
        className="h-full"
        label={
          <>
            <h3 className="m-0 shrink-0 text-base font-medium tracking-[-0.01em] text-foreground">
              <Link
                to={`/pages/${entry.slug}`}
                className="figure-card-link text-inherit no-underline after:absolute after:inset-0 after:rounded-[1.75rem] after:content-['']"
              >
                {entry.name}
              </Link>
            </h3>
            <p className="m-0 min-w-0 truncate text-sm text-muted-foreground">{entry.kind}</p>
          </>
        }
      >
        <img
          src={`/pages-art/${entry.slug}.jpg`}
          alt={`The first screen of ${entry.name}`}
          width={1440}
          height={900}
          loading="lazy"
          className="block h-auto w-full"
        />
      </Frame>
    </li>
  );
}
