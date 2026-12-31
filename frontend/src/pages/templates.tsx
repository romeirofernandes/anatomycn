import { TemplateCard } from "@/components/site/template-card";
import { TEMPLATES } from "@/lib/templates";

export function Templates() {
  return (
    <div className="px-4 pt-10 sm:px-6">
      <h1 className="m-0 text-4xl font-medium tracking-[-0.04em] text-balance text-foreground sm:text-5xl">Landing pages</h1>
      <p className="mt-3 max-w-[56ch] text-lg text-pretty text-muted-foreground">
        Whole pages with the components already in place. Take one as it is, or only the section you need.
      </p>
      <ul className="mt-9 grid grid-cols-[repeat(auto-fill,minmax(min(100%,28rem),1fr))] gap-4 p-0">
        {TEMPLATES.map((entry) => (
          <TemplateCard key={entry.slug} entry={entry} />
        ))}
      </ul>
    </div>
  );
}
