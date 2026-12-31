import * as React from "react";
import { DAYS, type Talk } from "@/components/templates/dayone/programme";

type View = { day: number; open: string[] };

/* Shared, so a speaker's name can open their talk from another section. */
let view: View = { day: 0, open: [] };
const listeners = new Set<() => void>();

const change = (next: Partial<View>) => {
  view = { ...view, ...next };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const talkId = (talk: Talk) => `talk-${talk.speaker.toLowerCase().replaceAll(" ", "-")}`;

/** every talk, with the day and time it is on */
export const TALKS = DAYS.flatMap((day, index) =>
  day.rows.flatMap((row) => ("talk" in row ? [{ ...row.talk, id: talkId(row.talk), day: index, when: `${day.short}, ${row.time}` }] : [])),
);

export const showDay = (day: number) => change({ day });

export const toggleTalk = (id: string) =>
  change({ open: view.open.includes(id) ? view.open.filter((other) => other !== id) : [...view.open, id] });

export const showTalk = (id: string) => {
  const talk = TALKS.find((entry) => entry.id === id);
  if (talk) change({ day: talk.day, open: [...new Set([...view.open, id])] });
};

const first = view;
export const useTimetable = () => React.useSyncExternalStore(subscribe, () => view, () => first);
