import { TemplateCard } from "@/components/site/template-card";
import { TEMPLATES } from "@/lib/templates";

/**
 * On a desktop all six and the footer share the first screen: the two rows split what the
 * heading leaves, up to the height where a picture shows whole.
 */
export function Templates() {
  return (
    <div className="flex flex-col px-4 pt-6 sm:px-6 lg:h-[calc(100dvh-7.5rem)] lg:max-h-[calc(41.7vw+14rem)] lg:min-h-[33rem] lg:pt-4">
      <h1 className="m-0 text-4xl font-medium tracking-[-0.04em] text-balance text-foreground">Landing pages</h1>
      <p className="mt-2 text-base text-pretty text-muted-foreground">
        Whole pages with the components already in place. Take one as it is, or only the section you need.
      </p>
      <ul className="mt-6 grid lg:mt-4 gap-4 p-0 sm:grid-cols-2 lg:min-h-0 lg:flex-1 lg:grid-cols-3 lg:grid-rows-2">
        {TEMPLATES.map((entry) => (
          <TemplateCard key={entry.slug} entry={entry} fill />
        ))}
      </ul>
    </div>
  );
}
