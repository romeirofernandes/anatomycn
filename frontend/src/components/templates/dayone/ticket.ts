import * as React from "react";

export type Ticket = {
  id: "seat" | "workshops" | "dinner";
  name: string;
  price: string;
  places: number;
  includes: string[];
  /** what the fob beside the badge says, up to 12 characters */
  fob: string;
};

export const TICKETS: Ticket[] = [
  {
    id: "seat",
    name: "Seat",
    price: "€290",
    places: 300,
    includes: ["Both days at the stage", "The desks: law, tax, notary and more", "Lunch twice", "Every talk as a recording"],
    fob: "Seat",
  },
  {
    id: "workshops",
    name: "Seat and workshops",
    price: "€420",
    places: 80,
    includes: ["Everything in a seat", "One workshop a day, in a room of 40"],
    fob: "Workshops",
  },
  {
    id: "dinner",
    name: "Seat, workshops, dinner",
    price: "€520",
    places: 40,
    includes: ["Everything in a seat, and the workshops", "A place at the one long table on Thursday night"],
    fob: "Dinner",
  },
];

/* The ticket picked in one section is the ticket in the other, and each still works alone. */
let picked = TICKETS[0];
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const pick = (ticket: Ticket) => {
  picked = ticket;
  listeners.forEach((listener) => listener());
};

export function useTicket() {
  const ticket = React.useSyncExternalStore(subscribe, () => picked, () => TICKETS[0]);
  return [ticket, pick] as const;
}
