import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { createServer, type Plugin } from "vite";
import type { FigureEntry } from "../src/lib/catalog.ts";
import { HOME_TITLE } from "../src/lib/home-title.ts";
import type { TemplateEntry } from "../src/lib/template-entry.ts";

/**
 * The site is drawn in the browser, so a search engine or an assistant that
 * doesn't run it would find an empty page. After the build this writes one html
 * file per component and per landing page with its own title, description, preview picture and plain
 * text, all read from src/catalog, plus robots.txt, sitemap.xml, llms.txt and
 * the component list the skill reads. Nothing here is written twice by hand.
 */

const SITE = "https://anatomycn.vercel.app";
const REPO = "https://github.com/romeirofernandes/anatomycn";
const ROOT = resolve(import.meta.dirname, "..");

const WHAT =
  "Animated isometric illustrations for React. Real objects with your own words on them, installed with one shadcn command.";

const esc = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const install = (slug: string) => `npx shadcn@latest add ${SITE}/r/${slug}.json`;
const componentOf = (entry: FigureEntry) => entry.component ?? entry.name.replaceAll(" ", "");

const usage = (entry: FigureEntry) => {
  const props = (entry.controls ?? []).map(({ prop, value }) =>
    typeof value === "string" ? `  ${prop}=${JSON.stringify(value)}` : `  ${prop}={${JSON.stringify(value)}}`,
  );
  return `<${componentOf(entry)}${props.length ? `\n${props.join("\n")}\n` : " "}/>`;
};

const questions = (count: number): [string, string][] => [
  [
    "What is anatomycn?",
    `anatomycn is a library of ${count} animated isometric illustrations for React: a laptop, a phone, a receipt printer, a card terminal, a lighthouse and more. Each one is a component, and every word on it is a prop, so the drawing says what your page says.`,
  ],
  [
    "How do I install a component?",
    `Run ${install("the-loom")} with the name of the component you want at the end. The shadcn CLI copies the source into your project, so you own it and can change it.`,
  ],
  [
    "What do I need in my project?",
    "React, and the @/* path alias that shadcn uses. Two packages come along with a component: torph, which morphs changing text, and the Mona Sans font.",
  ],
  [
    "Can I change the text and the colours?",
    "Yes. The words are props, and long text shrinks to fit the object. Components that carry a brand colour take an accent prop, and all of them take theme for light or dark and outline for a version in lines only.",
  ],
  [
    "Are they images or videos?",
    "Neither. They are SVG drawn by React, so they stay sharp at any size, react to the pointer, pause when they are off screen and hold still for people who ask for reduced motion.",
  ],
  [
    "How do I find the right one?",
    "Type what the section is for into the box on the home page, for example pricing or integrations, and it picks one for you.",
  ],
];

function head(page: { path: string; title: string; description: string; image: string; alt: string; graph: unknown[] }) {
  const url = `${SITE}${page.path}`;
  const data = JSON.stringify({ "@context": "https://schema.org", "@graph": page.graph }).replaceAll("<", "\\u003c");
  return [
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="anatomycn" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE}${page.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(page.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:creator" content="@whotookromeiro" />`,
    `<script type="application/ld+json">${data}</script>`,
    // for whoever reads the page without running it; everyone else gets the site in its place
    `<style>#plain{max-width:42rem;margin:0 auto;padding:3rem 1.5rem;line-height:1.6}@media (scripting:enabled){#plain{display:none}}</style>`,
  ].join("\n    ");
}

const WEBSITE = { "@type": "WebSite", "@id": `${SITE}/#site`, name: "anatomycn", url: `${SITE}/`, description: WHAT };
const AUTHOR = { "@type": "Person", name: "Romeiro Fernandes", url: "https://github.com/romeirofernandes" };

const sourceCode = (entry: FigureEntry) => ({
  "@type": "SoftwareSourceCode",
  "@id": `${SITE}/${entry.slug}#component`,
  name: entry.name,
  description: entry.tagline,
  url: `${SITE}/${entry.slug}`,
  image: `${SITE}/og/${entry.slug}.jpg`,
  codeRepository: REPO,
  programmingLanguage: "TypeScript",
  runtimePlatform: "React",
  keywords: entry.keywords.split(" ").join(", "),
  isAccessibleForFree: true,
  author: AUTHOR,
  isPartOf: { "@id": `${SITE}/#site` },
});

const homePage = (figures: FigureEntry[]) => ({
  head: head({
    path: "/",
    title: "anatomycn: illustrations that move",
    description: WHAT,
    image: "/og/home.jpg",
    alt: "Isometric illustrations from anatomycn",
    graph: [
      WEBSITE,
      {
        "@type": "ItemList",
        name: "Components",
        numberOfItems: figures.length,
        itemListElement: figures.map((entry, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: entry.name,
          url: `${SITE}/${entry.slug}`,
        })),
      },
    ],
  }),
  body: `<main id="plain"><h1>anatomycn: animated isometric illustrations for React</h1><p>${esc(WHAT)}</p>${questions(figures.length)
    .map(([q, a]) => `<h2>${esc(q)}</h2><p>${esc(a)}</p>`)
    .join("")}<h2>Components</h2><ul>${figures
    .map((entry) => `<li><a href="/${entry.slug}">${esc(entry.name)}</a>: ${esc(entry.tagline)}</li>`)
    .join("")}</ul><p><a href="${REPO}">Source on GitHub</a></p></main>`,
});

const figurePage = (entry: FigureEntry) => ({
  head: head({
    path: `/${entry.slug}`,
    title: `${entry.name}: animated React illustration`,
    description: `${entry.tagline} An animated isometric illustration for React, with your own words on it. Installs with one shadcn command.`,
    image: `/og/${entry.slug}.jpg`,
    alt: `${entry.name}, an isometric illustration`,
    graph: [
      WEBSITE,
      sourceCode(entry),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "anatomycn", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: entry.name, item: `${SITE}/${entry.slug}` },
        ],
      },
    ],
  }),
  body: `<main id="plain"><p><a href="/">anatomycn</a></p><h1>${esc(entry.name)}: an animated React illustration</h1><p>${esc(entry.tagline)}</p><img src="/og/${entry.slug}.jpg" alt="${esc(entry.name)}" width="1200" height="630" style="max-width:100%;height:auto" /><h2>Install it</h2><pre><code>${esc(install(entry.slug))}</code></pre><h2>Use it</h2><pre><code>${esc(usage(entry))}</code></pre><h2>Where it works</h2><ul>${entry.uses
    .map((use) => `<li>${esc(use)}</li>`)
    .join("")}</ul><h2>How it moves</h2><p>${esc(entry.summary)}</p></main>`,
});

const galleryPage = (templates: TemplateEntry[]) => ({
  head: head({
    path: "/pages",
    title: "Landing pages for React, with the code",
    description: `${templates.length} complete landing pages built with anatomycn. Install a whole page or one section with a shadcn command.`,
    image: `/og/page-${templates[0].slug}.jpg`,
    alt: `The ${templates[0].name} landing page`,
    graph: [WEBSITE],
  }),
  body: `<main id="plain"><p><a href="/">anatomycn</a></p><h1>Landing pages for React</h1><ul>${templates
    .map((entry) => `<li><a href="/pages/${entry.slug}">${esc(entry.name)}</a>: ${esc(entry.tagline)}</li>`)
    .join("")}</ul></main>`,
});

const templatePage = (entry: TemplateEntry) => ({
  head: head({
    path: `/pages/${entry.slug}`,
    title: `${entry.name}: ${entry.kind} landing page for React`,
    description: `${entry.tagline} A complete React landing page in ${entry.sections.length} sections. Install all of it or one section.`,
    image: `/og/page-${entry.slug}.jpg`,
    alt: `The first screen of ${entry.name}`,
    graph: [WEBSITE],
  }),
  body: `<main id="plain"><p><a href="/pages">Landing pages</a></p><h1>${esc(entry.name)}: ${esc(entry.kind)} landing page</h1><p>${esc(entry.tagline)}</p><h2>Install it</h2><pre><code>${esc(install(`page-${entry.slug}`))}</code></pre><h2>Sections</h2><ul>${entry.sections
    .map((section) => `<li>${esc(section.name)}: ${esc(section.what)} <code>${esc(install(`${entry.slug}-${section.slug}`))}</code></li>`)
    .join("")}</ul></main>`,
});

const llms = (figures: FigureEntry[], templates: TemplateEntry[]) => `# anatomycn

> ${WHAT}

${questions(figures.length)
  .map(([q, a]) => `## ${q}\n\n${a}`)
  .join("\n\n")}

## Components

${figures.map((entry) => `- [${entry.name}](${SITE}/${entry.slug}): ${entry.tagline} Good for: ${entry.uses.join("; ")}. Install: \`${install(entry.slug)}\``).join("\n")}

## Landing pages

${templates.map((entry) => `- [${entry.name}](${SITE}/pages/${entry.slug}): ${entry.kind}. ${entry.tagline} Install: \`${install(`page-${entry.slug}`)}\`. One section: ${entry.sections.map((section) => `\`${entry.slug}-${section.slug}\``).join(", ")}`).join("\n")}

## Links

- [Source](${REPO})
- [Registry](${SITE}/r/registry.json)
`;

const typeOf = { text: "string", list: "string[]", pair: "{ label, value }", pairs: "{ label, value }[]" };

const skillList = (figures: FigureEntry[]) => `# components

written by \`npm run build\` from \`frontend/src/catalog\`. don't edit it by hand.

${figures
  .map((entry) => {
    const rows = (entry.controls ?? []).map((control) => {
      const items = "items" in control ? `, up to ${control.items}` : "";
      const second = "valueMax" in control && control.valueMax ? ` / ${control.valueMax}` : "";
      return `- \`${control.prop}\` (${typeOf[control.kind]}${items}, ${control.max}${second} characters): ${control.label}`;
    });
    return `## ${entry.name}

${entry.tagline}

- slug: \`${entry.slug}\`, component: \`${componentOf(entry)}\`${entry.accent ? `, accent: \`${entry.accent}\`` : ", no accent"}
${rows.join("\n")}
- good for: ${entry.uses.join("; ")}

\`\`\`tsx
${usage(entry)}
\`\`\``;
  })
  .join("\n\n")}
`;

export function pages(): Plugin {
  let out = "";
  const code = new Map<string, string>();
  return {
    name: "pages",
    apply: "build",
    configResolved: (config) => {
      out = resolve(config.root, config.build.outDir);
    },
    // where each figure's code went, so its page can ask for it before the site has started
    generateBundle: (_, bundle) => {
      for (const file of Object.values(bundle)) {
        if (file.type !== "chunk") continue;
        for (const id of file.moduleIds) {
          const slug = id.match(/components\/anatomy\/([^/]+)\/\1\.tsx$/)?.[1];
          if (slug) code.set(slug, file.fileName);
        }
      }
    },
    closeBundle: async () => {
      const server = await createServer({
        root: ROOT,
        configFile: false,
        // its own, or a build would pull the packages out from under a running dev server
        cacheDir: resolve(ROOT, "node_modules/.vite-pages"),
        logLevel: "error",
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        appType: "custom",
        optimizeDeps: { noDiscovery: true },
        plugins: [react()],
        resolve: { alias: { "@": resolve(ROOT, "src") } },
      });
      let figures: FigureEntry[];
      let templates: TemplateEntry[];
      try {
        figures = (await server.ssrLoadModule("/src/figures.ts")).FIGURES;
        templates = (await server.ssrLoadModule("/src/lib/templates.ts")).TEMPLATES;
      } finally {
        await server.close();
      }

      const shell = readFileSync(resolve(out, "index.html"), "utf8");
      const write = (file: string, text: string) => {
        mkdirSync(dirname(resolve(out, file)), { recursive: true });
        writeFileSync(resolve(out, file), text);
      };
      const fill = (page: { head: string; body: string }, title = "anatomycn") =>
        shell
          .replace("<title>anatomycn</title>", () => `<title>${esc(title)}</title>`)
          .replace("<!--head-->", () => page.head)
          .replace("<!--page-->", () => page.body);

      const early = (slug: string) => (code.has(slug) ? `\n    <link rel="modulepreload" crossorigin href="/${code.get(slug)}" />` : "");
      const home = homePage(figures);
      // the figure the hero opens on
      home.head += early("flap-board");
      write("index.html", fill(home, HOME_TITLE));
      // an address that isn't a component still opens the library, but as a 404
      write("404.html", fill({ head: `<meta name="robots" content="noindex" />`, body: home.body }));
      for (const entry of figures) {
        const page = figurePage(entry);
        write(`${entry.slug}/index.html`, fill({ ...page, head: page.head + early(entry.slug) }, `${entry.name} · anatomycn`));
      }

      write("pages/index.html", fill(galleryPage(templates), "Landing pages · anatomycn"));
      for (const entry of templates) {
        write(`pages/${entry.slug}/index.html`, fill(templatePage(entry), `${entry.name} · anatomycn`));
        write(`view/${entry.slug}/index.html`, fill({ head: `<meta name="robots" content="noindex" />`, body: "" }, entry.name));
      }

      write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
      write(
        "sitemap.xml",
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", ...figures.map((entry) => entry.slug), "pages", ...templates.map((entry) => `pages/${entry.slug}`)]
          .map((slug) => `  <url><loc>${SITE}/${slug}</loc></url>`)
          .join("\n")}\n</urlset>\n`,
      );
      write("llms.txt", llms(figures, templates));
      write("../../skills/anatomycn/components.md", skillList(figures));
    },
  };
}
