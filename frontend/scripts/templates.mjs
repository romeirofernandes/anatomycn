/*
  node scripts/templates.mjs

  Writes the landing pages into registry.json, one item for a whole page and one
  for each of its sections. The files, packages and figures an item needs are read
  off its imports, so none of them are listed by hand. Figures stay links to their
  own items, which keeps a section down to the code somebody would want to read.
*/
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const registry = JSON.parse(readFileSync(resolve(root, "registry.json"), "utf8"));
const templates = readdirSync(resolve(root, "src/templates")).map((file) =>
  JSON.parse(readFileSync(resolve(root, "src/templates", file), "utf8")),
);

const packageOf = (name) => name.split("/").slice(0, name.startsWith("@") ? 2 : 1).join("/");
const IMPORT = /^\s*(?:import|export)\s(?:[^"';]*?\sfrom\s)?\s*["']([^"']+)["']|@import\s+["']([^"']+)["']/gm;

function walk(file, found = { files: new Set(), packages: new Set(), figures: new Set() }) {
  if (found.files.has(file)) return found;
  found.files.add(file);
  for (const [, code, css] of readFileSync(file, "utf8").matchAll(IMPORT)) {
    const name = code ?? css;
    const figure = name.match(/^@\/components\/anatomy\/([^/]+)\//);
    if (figure) {
      found.figures.add(figure[1]);
    } else if (name.startsWith("@/components/templates/") || name.startsWith(".")) {
      const base = name.startsWith(".") ? resolve(dirname(file), name) : resolve(root, name.replace("@/", "src/"));
      const at = ["", ".tsx", ".ts"].map((end) => base + end).find((path) => /\.\w+$/.test(path) && existsSync(path));
      if (!at) throw new Error(`${relative(root, file)} imports ${name}, which isn't there`);
      walk(at, found);
    } else if (name.startsWith("@/")) {
      throw new Error(`${relative(root, file)} imports ${name}. A page can only use figures and its own folder`);
    } else if (packageOf(name) !== "react") {
      found.packages.add(packageOf(name));
    }
  }
  return found;
}

function item(name, title, description, file) {
  const { files, packages, figures } = walk(resolve(root, file));
  for (const figure of figures) {
    if (!registry.items.some((row) => row.name === figure)) throw new Error(`${name} uses ${figure}, which has no item`);
  }
  return {
    name,
    type: "registry:block",
    title,
    description,
    categories: ["landing-page"],
    dependencies: [...packages].sort(),
    registryDependencies: [...figures].sort().map((figure) => `${registry.homepage}/r/${figure}.json`),
    files: [...files].map((path) => {
      const at = relative(root, path);
      const type = at.endsWith(".tsx") ? "registry:component" : at.endsWith(".ts") ? "registry:lib" : "registry:file";
      return { path: at, type, target: at.replace("src/", "@") };
    }),
  };
}

const made = templates.flatMap((page) => {
  const folder = `src/components/templates/${page.slug}`;
  return [
    item(`page-${page.slug}`, page.name, page.tagline, `${folder}/${page.slug}.tsx`),
    ...page.sections.map((section) => item(`${page.slug}-${section.slug}`, `${page.name} ${section.name}`, section.what, `${folder}/${section.slug}.tsx`)),
  ];
});
const names = new Set(made.map((row) => row.name));
// shadcn build never deletes, so a section that is gone would stay installable
for (const { name, categories } of registry.items) {
  if (categories?.includes("landing-page") && !names.has(name)) rmSync(resolve(root, `public/r/${name}.json`), { force: true });
}
registry.items = [...registry.items.filter((row) => !row.categories?.includes("landing-page")), ...made];
writeFileSync(resolve(root, "registry.json"), `${JSON.stringify(registry, null, 2)}\n`);
console.log(`${templates.length} pages, ${made.length} items`);
