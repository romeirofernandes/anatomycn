"use client";

import * as React from "react";
import { COFFEES, FREE_POST_FROM, POSTAGE } from "@/components/templates/corner/stock";

export type Line = { id: string; name: string; note: string; price: number; count: number; /** boxes go post free, and take loose bags with them */ postFree?: boolean };

const bagOf = (id: string, count: number): Line[] =>
  COFFEES.filter((coffee) => coffee.id === id).map(({ name, price }) => ({ id, name, note: "250 g bag", price, count }));

/* two coffees to begin with, so there is a receipt to look at. Start a real shop with [] */
const START = [...bagOf("shopkeeper", 2), ...bagOf("long-weekend", 1)];

export function useOwnBasket() {
  const [lines, setLines] = React.useState<Line[]>(START);

  const setCount = (id: string, count: number) =>
    setLines((now) => {
      if (count < 1) return now.filter((line) => line.id !== id);
      return now.some((line) => line.id === id) ? now.map((line) => (line.id === id ? { ...line, count } : line)) : [...now, ...bagOf(id, count)];
    });
  const add = (line: Omit<Line, "count">) =>
    setLines((now) =>
      now.some(({ id }) => id === line.id) ? now.map((old) => (old.id === line.id ? { ...old, count: old.count + 1 } : old)) : [...now, { ...line, count: 1 }],
    );

  const goods = lines.reduce((sum, line) => sum + line.price * line.count, 0);
  const postage = !lines.length || goods >= FREE_POST_FROM || lines.some((line) => line.postFree) ? 0 : POSTAGE;
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.count, 0),
    postage,
    total: goods + postage,
    countOf: (id: string) => lines.find((line) => line.id === id)?.count ?? 0,
    setCount,
    add,
    empty: () => setLines([]),
  };
}

export const SharedBasket = React.createContext<ReturnType<typeof useOwnBasket> | null>(null);

/** The page's basket, or one of its own for a section used by itself. */
export function useBasket() {
  const own = useOwnBasket();
  return React.useContext(SharedBasket) ?? own;
}
