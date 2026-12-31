import * as React from "react";
import { RECORDS, type Craft, type Record } from "@/components/templates/longplay/records";

export type Filter = Craft | "all";

type Deck = {
  record: Record;
  spinning: boolean;
  /** who the episode list is filtered to */
  filter: Filter;
  /** the episodes with their notes open */
  open: readonly number[];
};

// one deck for the page: the hero shows it, the list and the dock work it, and none of them needs a provider
const FIRST: Deck = { record: RECORDS[0], spinning: true, filter: "all", open: [] };
let deck = FIRST;
const listeners = new Set<() => void>();

const set = (change: Partial<Deck>) => {
  deck = { ...deck, ...change };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Reads one thing off the deck, and renders again only when that thing changes. */
export function useDeck<T>(read: (deck: Deck) => T) {
  return React.useSyncExternalStore(
    subscribe,
    () => read(deck),
    () => read(FIRST),
  );
}

export const toggleDeck = () => set({ spinning: !deck.spinning });

/** Puts a record on. The crate brings it to the front and the deck takes it from there. */
export const play = (record: Record) => set({ record, spinning: true });

export const filterBy = (filter: Filter) => set({ filter });

/** 1 is the record below in the list, -1 the one above. It goes round. */
export const skip = (by: 1 | -1) =>
  set({ record: RECORDS[(RECORDS.indexOf(deck.record) + by + RECORDS.length) % RECORDS.length], spinning: true });

/** Opens an episode's notes and puts its record on. The list drops its filter if it was hiding it. */
export function readNotes(episode: number) {
  const record = RECORDS.find((one) => one.episode === episode);
  if (!record) return;
  set({
    record,
    spinning: true,
    open: deck.open.includes(episode) ? deck.open : [...deck.open, episode],
    filter: deck.filter === record.craft ? deck.filter : "all",
  });
}

export const closeNotes = (episode: number) => set({ open: deck.open.filter((one) => one !== episode) });
