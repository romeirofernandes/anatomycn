/*
  Development only: /bench.html?figure=receipt-printer&theme=dark&accent=%23ff5500&long
  draws one figure alone at 640 by 480. It loads just that folder, so a figure
  somebody else has broken never takes this one down. `long` fills every
  control to its limit, which is the text somebody will eventually paste in.
  /bench.html?gradient draws every surface, on ?shape=ribbon or another.
*/
import * as React from "react";
import { createRoot } from "react-dom/client";
import { SURFACES, type Shape } from "@/components/anatomy/texture-gradient/shader";
import { TextureGradient } from "@/components/anatomy/texture-gradient/texture-gradient";
import { defaultsOf, longestOf, type FigureEntry } from "@/lib/catalog";

const query = new URLSearchParams(window.location.search);
const entries = import.meta.glob<{ default: FigureEntry }>("./catalog/*.tsx");
const slug = query.get("figure") ?? "";
const load = entries[`./catalog/${slug}.tsx`];
const root = createRoot(document.getElementById("root")!);

if (query.has("gradient")) {
  root.render(
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      {SURFACES.map((surface) => (
        <TextureGradient key={surface} surface={surface} shape={(query.get("shape") ?? "ribbon") as Shape} colors={query.get("colors")?.split(",")} style={{ height: 440, color: "#fff", font: "16px sans-serif" }}>
          <p style={{ margin: 16 }}>{surface}</p>
        </TextureGradient>
      ))}
    </div>,
  );
} else if (load) {
  const { default: entry } = await load();
  const theme = query.get("theme") === "dark" ? "dark" : "light";
  const props = query.has("long") ? longestOf(entry) : defaultsOf(entry);
  const accent = query.get("accent");
  root.render(
    <React.StrictMode>
      <div style={{ width: 640, height: 480, background: theme === "dark" ? "#13141b" : "#f7f7f8" }}>
        <entry.Figure {...props} {...(accent ? { accent } : {})} theme={theme} outline={query.has("outline")} />
      </div>
    </React.StrictMode>,
  );
} else {
  root.render(<p>No figure called {slug}</p>);
}
