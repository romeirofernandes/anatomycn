import * as React from "react";

export const CATEGORIES = ["Launch", "Pricing", "Product", "Proof", "Process"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Pair = { label: string; value: string };

/**
 * One thing a reader can rewrite. The limits are what the drawing has room for;
 * `valueMax` is for a pair whose second half has less of it.
 */
export type Control =
  | { kind: "text"; prop: string; label: string; value: string; max: number }
  | { kind: "list"; prop: string; label: string; value: string[]; max: number; items: number }
  | { kind: "pairs"; prop: string; label: string; value: Pair[]; max: number; valueMax?: number; items: number }
  | { kind: "pair"; prop: string; label: string; value: Pair; max: number; valueMax?: number };

export type ControlValue = Control["value"];

/** the props the site hands every figure, its own words aside */
export type FigureProps = {
  theme?: "dark" | "light";
  accent?: string;
  outline?: boolean;
  className?: string;
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
};

export type FigureEntry = {
  /** route, and the registry item name */
  slug: string;
  name: string;
  /** the export, when it is not the name with the spaces out */
  component?: string;
  /** the shelf it sits on in the library and the sidebar */
  category: Category;
  /** words a reader might ask with that the copy below never says */
  keywords: string;
  /** one line, for the card */
  tagline: string;
  /** a paragraph, for the figure's own page */
  summary: string;
  /** where it earns its keep */
  uses: string[];
  /** the paths the item writes, as registry targets: `@/` is the project root */
  files: string[];
  /** its own accent, for the figures that take one */
  accent?: string;
  controls?: Control[];
  // each figure's own words are typed where it is written; here they come from `controls`
  Figure: Drawing;
};

type Drawing = React.ComponentType<FigureProps & Record<string, unknown>> & {
  /** fetches the code ahead of the first draw */
  warm: () => void;
};

/** A figure's code comes when it is first drawn, so no page pays for the other fifty-odd. */
export function drawing(code: () => Promise<React.ComponentType<FigureProps & Record<string, unknown>>>): Drawing {
  const load = async () => ({ default: await code() });
  // a failed warm-up is not an error: drawing it asks again
  return Object.assign(React.lazy(load), { warm: () => void code().catch(() => {}) });
}

/** What every figure drawn with figure-kit installs beside its own file. */
export const KIT_FILES = [
  "@components/anatomy/figure-kit/figure-kit.tsx",
  "@components/anatomy/figure-kit/figure-kit.css",
  "@components/anatomy/iso-kit.ts",
  "@components/anatomy/react/live.tsx",
];

export const defaultsOf = (entry: FigureEntry): Record<string, ControlValue> =>
  Object.fromEntries((entry.controls ?? []).map((control) => [control.prop, control.value]));

const fill = (max: number) => "Wide Mountain Workflow Management".repeat(4).slice(0, max);

export const longestOf = (entry: FigureEntry): Record<string, ControlValue> =>
  Object.fromEntries(
    (entry.controls ?? []).map((control) => {
      const text = fill(control.max);
      const short = control.kind === "pair" || control.kind === "pairs" ? control.valueMax : undefined;
      const pair = { label: text, value: fill(short ?? control.max) };
      const value = {
        text: text,
        pair: pair,
        list: Array(control.kind === "list" ? control.items : 0).fill(text) as string[],
        pairs: Array(control.kind === "pairs" ? control.items : 0).fill(pair) as Pair[],
      }[control.kind];
      return [control.prop, value];
    }),
  );
