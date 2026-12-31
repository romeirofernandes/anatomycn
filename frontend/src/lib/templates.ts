import * as React from "react";
import registry from "../../registry.json";
import { FIGURES, type FigureEntry } from "@/figures";
import type { TemplateEntry } from "@/lib/template-entry";

export type * from "@/lib/template-entry";

const ORDER = ["berth", "tenner", "frontdesk", "longplay", "corner", "dayone"];
const rank = (entry: TemplateEntry) => (ORDER.indexOf(entry.slug) + ORDER.length + 1) % (ORDER.length + 1);

export const TEMPLATES: TemplateEntry[] = Object.values(
  import.meta.glob<TemplateEntry>("../templates/*.json", { eager: true, import: "default" }),
).sort((a, b) => rank(a) - rank(b));

export const templateAt = (slug: string) => TEMPLATES.find((entry) => entry.slug === slug);

/** a page's item is `page-berth`, a section's is `berth-hero` */
export const itemOf = (entry: TemplateEntry, section?: string) => (section ? `${entry.slug}-${section}` : `page-${entry.slug}`);

type Item = { name: string; files?: { target?: string }[]; registryDependencies?: string[] };
const itemNamed = (name: string) => (registry.items as Item[]).find((item) => item.name === name);

export const filesOf = (name: string) => (itemNamed(name)?.files ?? []).flatMap((file) => file.target ?? []);

/** the figures an item brings along */
export function figuresIn(name: string): FigureEntry[] {
  const slugs = (itemNamed(name)?.registryDependencies ?? []).map((url) => url.split("/").at(-1)?.replace(".json", ""));
  return FIGURES.filter((entry) => slugs.includes(entry.slug));
}

type Loaded = Record<string, React.ComponentType>;
const CODE = import.meta.glob<Loaded>("../components/templates/*/*.tsx");

/** the pages themselves, each one the only export of <slug>/<slug>.tsx, loaded when it is shown */
export const PAGES = Object.fromEntries(
  TEMPLATES.map(({ slug }) => [
    slug,
    React.lazy(async () => ({ default: Object.values(await CODE[`../components/templates/${slug}/${slug}.tsx`]())[0] })),
  ]),
);
