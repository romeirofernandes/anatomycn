import { Frame } from "@/components/site/frame";
import { Link } from "@/lib/link";
import type { TemplateEntry } from "@/lib/templates";
import { cn } from "@/lib/utils";

/** A landing page as its own first screen. The picture comes from scripts/shoot-pages.mjs. `fill` takes the height of its row on a desktop, and the picture gives up its foot. */
export function TemplateCard({ entry, fill = false }: { entry: TemplateEntry; fill?: boolean }) {
  return (
    <li className="figure-card relative min-w-0 list-none">
      <Frame
        className="h-full"
        panelClassName={fill ? "lg:min-h-0 lg:flex-1" : undefined}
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
          src={`/pages-art/${entry.slug}.webp`}
          alt={`The first screen of ${entry.name}`}
          width={1440}
          height={900}
          loading={fill ? "eager" : "lazy"}
          className={cn("block h-auto w-full", fill && "lg:h-full lg:object-cover lg:object-top")}
        />
      </Frame>
    </li>
  );
}
