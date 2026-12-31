import * as React from "react";

export type Ticket = {
  id: "seat" | "workshops" | "dinner";
  name: string;
  price: string;
  places: number;
  includes: string;
  /** what the machine shows and prints, inside its character limits */
  printed: string;
  number: string;
  /** what the fob beside the badge says, up to 12 characters */
  fob: string;
};

export const TICKETS: Ticket[] = [
  {
    id: "seat",
    name: "Seat",
    price: "€290",
    places: 300,
    includes: "Both days at the stage, the desks, lunch twice, and every talk as a recording.",
    printed: "Seat, both days",
    number: "S118",
    fob: "Seat",
  },
  {
    id: "workshops",
    name: "Seat and workshops",
    price: "€420",
    places: 80,
    includes: "Everything in Seat, and one workshop a day in a room of 40.",
    printed: "Seat and workshops",
    number: "W043",
    fob: "Workshops",
  },
  {
    id: "dinner",
    name: "Seat, workshops, dinner",
    price: "€520",
    places: 40,
    includes: "All of that, and a place at the one long table on Thursday night.",
    printed: "Seat, workshops, dinner",
    number: "D017",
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
