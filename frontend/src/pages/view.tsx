import * as React from "react";
import { PAGES, type TemplateEntry } from "@/lib/templates";

/** A landing page alone, with none of the site round it. The frame on its page shows this too. */
export function View({ entry }: { entry: TemplateEntry }) {
  const Page = PAGES[entry.slug];

  React.useEffect(() => {
    document.title = entry.name;
  }, [entry.name]);

  return (
    <div data-view={entry.slug}>
      <React.Suspense fallback={null}>
        <Page />
      </React.Suspense>
    </div>
  );
}
