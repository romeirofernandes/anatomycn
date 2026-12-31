import * as React from "react";

const ZONE = "Europe/London";
const DAY = 86_400_000;

/** The time in the shop, wherever the reader is. */
export type ShopTime = { /** midnight, as a UTC date to count days from */ date: Date; /** 0 is Monday */ weekday: number; /** 17.5 is half past five */ hour: number };

const PARTS = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" });

function shopTime(at: number): ShopTime {
  const part = Object.fromEntries(PARTS.formatToParts(at).map(({ type, value }) => [type, Number(value)]));
  const date = new Date(Date.UTC(part.year, part.month - 1, part.day));
  return { date, weekday: (date.getUTCDay() + 6) % 7, hour: part.hour + part.minute / 60 };
}

const minute = () => Math.floor(Date.now() / 60_000);
// a server can't know when the page will be read, so it draws a Monday noon and the browser corrects it
const drawnByServer = () => Date.UTC(2027, 0, 4, 12) / 60_000;
const everyMinute = (tell: () => void) => {
  const id = setInterval(tell, 10_000);
  return () => clearInterval(id);
};

export function useShopTime(): ShopTime {
  const now = React.useSyncExternalStore(everyMinute, minute, drawnByServer);
  return React.useMemo(() => shopTime(now * 60_000), [now]);
}

/* ————— opening hours ————— */

/** Monday first, [opens, closes] on a 24 hour clock */
export const HOURS: { day: string; opens: number; closes: number }[] = [
  { day: "Monday", opens: 8, closes: 18 },
  { day: "Tuesday", opens: 8, closes: 18 },
  { day: "Wednesday", opens: 8, closes: 18 },
  { day: "Thursday", opens: 8, closes: 18 },
  { day: "Friday", opens: 8, closes: 19 },
  { day: "Saturday", opens: 8, closes: 17 },
  { day: "Sunday", opens: 9, closes: 13 },
];

/** 8am, or 7:45pm */
export function clockFace(hour: number) {
  const whole = Math.floor(hour + 1e-6);
  const minutes = Math.floor((hour - whole) * 60 + 1e-6);
  return `${whole % 12 || 12}${minutes > 0 ? `:${String(minutes).padStart(2, "0")}` : ""}${whole < 12 ? "am" : "pm"}`;
}

/** Open until when, or shut until when. */
export function statusAt({ weekday, hour }: ShopTime) {
  const today = HOURS[weekday];
  if (hour >= today.opens && hour < today.closes) return { open: true, until: clockFace(today.closes), day: "today" };
  if (hour < today.opens) return { open: false, until: clockFace(today.opens), day: "today" };
  return { open: false, until: clockFace(HOURS[(weekday + 1) % 7].opens), day: "tomorrow" };
}

/** Days that keep the same hours, said once: Monday to Thursday, 8am to 6pm. */
export const HOURS_IN_SHORT = HOURS.reduce<{ from: string; to: string; hours: string }[]>((rows, { day, opens, closes }) => {
  const hours = `${clockFace(opens)} to ${clockFace(closes)}`;
  const last = rows.at(-1);
  return last?.hours === hours ? [...rows.slice(0, -1), { ...last, to: day }] : [...rows, { from: day, to: day, hours }];
}, []).map(({ from, to, hours }) => ({ days: from === to ? from : `${from} to ${to}`, hours }));

/* ————— the post ————— */

const CUT_OFF = 17;
const MONDAY = 0;
const TUESDAY = 1;

export const daysAfter = (date: Date, days: number) => new Date(date.getTime() + days * DAY);

/** We post on Tuesdays, and take orders for it until 5pm the day before. */
export function nextPost({ date, weekday, hour }: ShopTime) {
  const missed = weekday === MONDAY && hour >= CUT_OFF;
  return daysAfter(date, ((TUESDAY - weekday + 7) % 7 || 7) + (missed ? 7 : 0));
}

/** `say(date, { weekday: "long" })` is Tuesday */
export const say = (date: Date, parts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...parts, timeZone: "UTC" }).format(date);
