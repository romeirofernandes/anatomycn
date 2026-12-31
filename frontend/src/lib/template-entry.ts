/**
 * The landing pages. src/templates/<slug>.json says what each one is, the code
 * is in src/components/templates/<slug>, and scripts/templates.mjs turns the two
 * into registry items: one for the whole page and one for every section.
 */
export type TemplateSection = {
  /** the file, and the end of the registry item's name */
  slug: string;
  name: string;
  /** what the section does for whoever installs it, in a line */
  what: string;
};

export type TemplateEntry = {
  slug: string;
  /** the made-up company the page is for */
  name: string;
  /** the kind of site, two or three words */
  kind: string;
  tagline: string;
  /** who could start from it */
  uses: string[];
  sections: TemplateSection[];
};
