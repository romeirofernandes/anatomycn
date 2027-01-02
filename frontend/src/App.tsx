import * as React from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { figureAt } from "@/figures";
import { HOME_TITLE } from "@/lib/home-title";
import { usePathname } from "@/lib/router";
import { useTheme } from "@/lib/theme";
import { FigurePage } from "@/pages/figure-page";
import { Landing } from "@/pages/landing";
import { TemplatePage } from "@/pages/template-page";
import { Templates } from "@/pages/templates";
import { View } from "@/pages/view";
import { templateAt } from "@/lib/templates";

export default function App() {
  const path = usePathname();
  const view = templateAt(path.match(/^\/view\/([^/]+)$/)?.[1] ?? "");
  return view ? <View entry={view} /> : <Site path={path} />;
}

function Site({ path }: { path: string }) {
  const { theme, toggle } = useTheme();
  const entry = figureAt(path);
  const template = templateAt(path.match(/^\/pages\/([^/]+)$/)?.[1] ?? "");
  const main = React.useRef<HTMLElement>(null);
  const shown = React.useRef(path);

  React.useEffect(() => {
    const name = entry?.name ?? template?.name ?? (path === "/pages" ? "Landing pages" : undefined);
    document.title = name ? `${name} · anatomycn` : path === "/" ? HOME_TITLE : "anatomycn";
  }, [entry, template, path]);

  /*
    A route change swaps the page under the reader: the link they activated is
    gone, so focus falls back to the body and nothing announces the new view.
    Move it to the page instead, but only on a change, never on the first paint.
    The router owns the scroll, so focus must not touch it.
  */
  React.useEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    main.current?.focus({ preventScroll: true });
  }, [path]);

  return (
    <div className="sheet min-h-dvh bg-background text-body">
      <a
        className="pointer-events-none absolute start-2 top-2 z-30 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground opacity-0 no-underline focus-visible:pointer-events-auto focus-visible:opacity-100"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader theme={theme} onToggle={toggle} />
      <main id="main" ref={main} tabIndex={-1}>
        {entry ? (
          <FigurePage entry={entry} theme={theme} />
        ) : template ? (
          <TemplatePage key={template.slug} entry={template} />
        ) : path === "/pages" ? (
          <Templates />
        ) : (
          <Landing theme={theme} />
        )}
      </main>
      {/* the landing pages share one screen with it, so there it is a strip of a known height */}
      <SiteFooter className={path === "/pages" ? "lg:h-14 lg:py-0" : undefined} />
    </div>
  );
}
