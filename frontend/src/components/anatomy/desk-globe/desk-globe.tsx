"use client";

import * as React from "react";
import {
  Cylinder,
  during,
  ease,
  fade,
  FEEL,
  Figure,
  type FigureBaseProps,
  mix,
  OnFace,
  type Paint,
  place,
  Shadow,
  useOutline,
  useParts,
  useTimeline,
  viewOf,
  Words,
} from "@/components/anatomy/figure-kit/figure-kit";
import { iso, pathOf, type Flat, type Point3 } from "@/components/anatomy/iso-kit";

export type DeskGlobeProps = FigureBaseProps & {
  /** up to four paper flags, in the order the line visits them. Cities, countries and regions it knows are pinned where they are; any other word gets a spot of its own */
  places?: string[];
  /** engraved in the brass plate */
  title?: string;
  /** the small line under it */
  line?: string;
};

const PLACES = ["São Paulo", "New York", "London", "Nairobi"];

/*
  A 300 mm desk globe, 480 mm tall, its axis leaning 23.5 degrees in a brass
  meridian arm, on a turned walnut base 255 mm wide. One unit is 25 mm.
*/
const R = 6;
const BASE = { r: 5.05, foot: 0.36, wall: 2.2 };
const DECK = BASE.foot + BASE.wall;
const STEP = 0.34;
const HEART = DECK + 8.25;
const LEAN = (23.5 * Math.PI) / 180;
const ARM = { low: R + 0.36, high: R + 0.68, half: 0.26 };

/*
  The drawing thinks in what the reader sees: `a` to the right, `b` toward them,
  `z` up, with the globe's axis standing over the origin.
*/
const world = (a: number, b: number, z: number): Point3 => [(a + b) * Math.SQRT1_2, (b - a) * Math.SQRT1_2, z];
const VIEW = viewOf([world(-9.2, 0, HEART), world(9.2, 0, HEART), world(0, BASE.r + 0.1, 0), world(0, 0, HEART + (R + 1.2) / Math.cos(Math.PI / 6))], 22);
const at = (a: number, b: number, z: number): Flat => iso(world(a, b, z), VIEW);
const [AX, AY] = at(0, 0, 0);
const ACROSS = at(1, 0, 0)[0] - AX;
const TOWARD = at(0, 1, 0)[1] - AY;
const UP = AY - at(0, 0, 1)[1];
const [GX, GY] = at(0, 0, HEART);
/** a ball is a circle from anywhere */
const BALL = R * ACROSS;
/** one unit along the plane the flags lie in */
const ALONG: Flat = [iso([1, 0, 0], VIEW)[0] - AX, iso([1, 0, 0], VIEW)[1] - AY];
const f = (value: number) => value.toFixed(1);

/* ————— the map ————— */

/*
  Coastlines from Natural Earth (public domain), thinned to what shows at this
  size. Four letters a point: longitude and latitude in tenths of a degree, two
  letters each, from the south west corner. One string to a printing tone.
*/
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const TONES = [
  "AALjAALe4KLc4QLj vjUTvDUJvIUdufUHu1T4vAT_vRT1vDTzuwThu6TcvLTBvNSuurR5uPRot6RltcRatARcspRDtJQdtMP5skPasbPtsKP-rxQKroPor1POsFPCsSO1sTOQr-OgrxPFrhPYriPnrkP2rUQtrCQhq2Qkq3Q6qkRTqaRoqCRhpuRbppROpbRHorQjonPsoPPUoGPdnnQkneRanJRVmyRxmgSClvR_lGSFk9STkrSNkLSbj9SxjuSvjoSwjsSij-SPkER8kKR6kMR2kkR1k5SJk7SFk8R9leRjlKRDkxQwkbQrkSQgjvQQi7QCi0QnihRHiPRZiPRmhnSdhmSqhlSrhfS8hnTPhwTehxTqhjT0hNTtgcTzgOUPgsUgg_UfhoUoiHUdioUjiYU2h3VIiGVbiVVjiZV0hqV-haWPhGWNhPWag9WwgiW2gZXDggXXghXhhDX5g0YAg0YpgmY3g_Y8h1Y3ijYgiIYYhbYghlYIjFYgi7YyjXYujXYfkhY1lUY1lmY_m1YtmjZKnDZenpYwnRYbn3YqnjZOolZXotZkpsZnpwZzr4aAsEaJtfaDt7Z1tOZqvYZewOZewpZIwzZSx_ZPyFZczfZW0CZI0-ZJ1RY62xZB4CY6AAY2BlYYA9YHABYXAAYO4QYO32YK4KX63RXt2vXb2hXi1rXb1cXK1oXE1dWp1MWj0oWC0aWu0oXG04XJ1tXn11X21JXh1BXu0nXq0OXayWXSxPWnxuWex_WiyNWXyBVoxNU2wzU1wkUqwDUSwMUGwXT0wTTjv5Tcv2T9vnUB I8VuIOWAHvWoHLXJGyXKGRXXFJXlFAXcELXRDYW0CXWmDCW0DfXECiXaCLXrCaX7DAYCDAYMCWYIB3YVCbYeC3YZCEYwC1ZDDqZOEVZGGGY9GzY1IHZFKVYwKZYpLjY0L1YsNVYtNDZBNQZTOMY5OfYkOxY_PbY4PaYjOuYeOfYMOFYENaXlNVXRNtW_OOW9O2WtPRWrPaWOPpWEP2WSPqWnQLW5P3XQQDXbP7XzQmX0RQXnRTXSRjXKSCXfSiW-SeW3TLWmTbWNSwV6RwV6RBVYRuVvSDVSSyVPR6U3RpVHREUxRMUkQvUgQTT_QLUHQTToP2TXPZS3PnSRPcSAPDSvOoS0OISyOKSoN0StNVSrM6SWM9SHM1RkNJRANYQ5N8RFOBRWOhRbOaQ7OVQ9OPQjOWQhO8QiPJQaPDPxPPPkPaPcPsPkQCPbP9PMPxPePoPPPKPWOuPpOvPzOfQGOaQKODQNNuQVNVQmNCQhL9Q7LnRQLkRoLDSMKmSmKdS8KMTCKNSyKsSPLCRuKmR7KlSIKPSTKSSiKFSsJ1TJJnTYJUTcIzUKIrUwIxVLIqVoJBVe TcWFTQV2TxVwT1VXTqViS3VgTKV_ P0ZYP-ZcRYZFRYYzSdYhSJYORtYcRfYVR7YIR-X3RYYBRyXvRXXzP9YRQkYTQxYlPyZCPbY9ORZEOCZWOUZjPRZm LfZfLzZKMWZAMIY0LkY4KbYxJzZAJtZb N0a3QwbESda8QWaVPiZ-OJaBO1ad yTUMyKUCyITqx2TfxkTexWTTxPTewmTXwwTPwpS_wWTRw2TmxVTnx6UCyDUgyOUi kVUmj_VCkaVJkaVZjzVUjbVCjuUmj4UajxUDj0T8kTTzkjT4 yKNqyuNdy8NNzMNHzGNBzXMpzsMdzPMfy8MzyvM4yaMnyKMpyBMxxoMwxzM7xrNOxBNhw6NbwyNuwhN7w0OAxEN8xINoxTNixbNtxvNz ujOtudOkuuONuiOMuWN1uRNcuFNbt1NltWNntLN_tROYtgOXt-OxuLO6uXPJuwO6 vVONvsOSvkOIu6OGvBN2vZN-vHNxvYNPvONPu7Nnu8NNuyNOuzNhusNou4OKvBOR tFNEtuM_tyM4uNMwuCMstDM2smM_stNJ scN5stNlsqNJsfNJsKNariOWrCO2rXO4r2OZsBOZsWOF kfZmk0ZzmyaFmyZ-lRZrkyZYlHZHkhZIkLZU ydWdyvVuygVxyjVYyVVQyWWCyRWZ v4PYvuO8viPCvcPSvNPJvPPUv2Ph AAZPAAZI4FZI4DZL PRRsP5RlQiRPP-RLQFRQP1RcPMRn vPQ6vJQTvgQOu-QPu5Qau_Q9",
  "iQNViMNDiQMvibMdigLxiTLdh-LUhkK-hsKnhmKPhOKDhQJ5hNJpgiI8gKIxfqIxfMIoe-Ixe-JHerJmegJ1eXKnd9LXeCL0eQMMeMMueDNHeCNKd_NSd3NcdgN5dnOOdoObddO0dDOvczPDcjPDcbPBcTO_b0OzbrO2bOO2a7OwaWPIaEPdZxPyZhQAZgQIZhQMZYQXZjQlZlRNZdRWZeRaZ4SLaKScaoSvamS8axTQbDTZbNTqbyTkcXTydHT3dcT1dyTwduTbd7TPegTHelS-fHSzfZTLftTKgETAgpS5g1S_hfS8hlSrhbSYhPSjh5Rgh_Q-iIQ4iRQji3QDi3P3jBPsjxP2kHP8kGPuj3PIjaOhi3OHioNzibNq 3xHz3oHn3SH53aIA3XIX3GIr3XIj3hIQ4BIL 2pHQ3IHv3WHi2lGy2LG22OHB v1JCvdIxu3IwukIluGIuuOJCt-Jrt2KQt9KqvBK_vWLgvxL2v_L6wMLvwiMHw2MLw0MVxRMKxiMIxSLxx5LWyJLWyRLuyRMIyZMZynLzy2LuzALGzYK4zhKl0BKH0IJr0BJIz1I6zkIOy_H-yGIIx8IbxgIjxqI7xYInxHI-wpJJ eTVMeDVKeGU9enUjfAUYepUAeiUUeJUhdhVAdSU5c2U2cmUtcQUecJUHbzTzbSTra9T3avT1apUHauUna4U5b1U2b8VQbaVrb4VqchWDcpWFc3WXdNWbddWqdZW5dyXFdrWqd1WgeVWee4WpfNWkfrWjfdWsfbW0fgXCf7XGfxXUggXXgZXDgiW2g9WwhPWahGWNhaWPhqV-iZV0iVVjiGVbhmVNhWVQg7VWgwVJgmU5ggUogNUmgNUcfsUZf4UCfhT0fSUQfKUnfAUteoU3eRVL bpWabQWtbKW8bWXOb0XFbzWzcNWVcZWTcNWAbOV6bdWEbaWb Z3YdaAYPZNX_YVYU ghXhftXafbX2gGYPf3YYe6X3ezXpfEXdewXPenW1eJWud2XRdBXOc6XwdxYJecYqfIY-giZMg_Y8gmY3g0Ypg0YAhDX5 TAIxTQITS4IBSZIASbHtR9HpSNHaR8HRR4HCRkG1R4GsRVGJRaF5RCFqQbF5QUGdQjGvQUGyQgHLQsHHQxHcQhHUQsIRQ-JAQ9JjRDJwRLKuRILNQ9LWQQLyPqM8PbNHPaNVPlNiPeNuPnOMPzOSQFOqP9PMQCPbQTPiQVPuQqP0Q6QAQ_P6Q-PyRXP2RePuSdPvSYPnSyPYTNPATsO-UDOuUVOOUQODUiOCVHN0VKNpVWNsV4NnWUNUWoNNWtM7WpMqWCL6WDLnV6LAVkKeU3KTUjKBUfJlTyIyTjIm U0a-WpbIY4a_YgawaOaxZDaYZGZrYcZhYuZHYJZOYAZCYpZBXzYxXKYtWyYfV6YTVcX3VWXdUlXlUEYATsYkULY_TxY5TaZRTlZaS-Z3RbZ9QsaUR3aeRgalTMa6 j3MHkBLsjfKLjOKEjAKKi5KnjEK7jALWjELijXLm",
];
/** the longitude that faces the reader before anything asks for another */
const FACING = 17;

const [SIN, COS] = [Math.sin(LEAN), Math.cos(LEAN)];
type Spot = readonly [out: number, east: number, north: number];
const spotOf = (lon: number, lat: number): Spot => {
  const [l, p] = [((lon - FACING) * Math.PI) / 180, (lat * Math.PI) / 180];
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
};
/** a place on the ball, once it has turned: a, b, z from its heart */
const turned = ([out, east, north]: Spot, turn: number): Point3 => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const across = out * s + east * c;
  return [across * COS + north * SIN, out * c - east * s, north * COS - across * SIN];
};
const onBall = (spot: Spot, turn: number, height = 1): Flat => {
  const [a, b, z] = turned(spot, turn);
  return [GX + a * R * height * ACROSS, GY + b * R * height * TOWARD - z * R * height * UP];
};

const LAND: Spot[][][] = TONES.map((tone) =>
  tone.split(" ").map((ring) =>
    Array.from({ length: ring.length / 4 }, (_, i) => {
      const [a, b, c, d] = [0, 1, 2, 3].map((k) => LETTERS.indexOf(ring[i * 4 + k]!)) as [number, number, number, number];
      return spotOf((a * 64 + b) / 10 - 180, (c * 64 + d) / 10 - 90);
    }),
  ),
);

/**
 * The outlines as they stand after a turn. What has gone over the horizon is
 * pushed out just past it, where the clip hides it, so a coast that is cut by
 * the horizon closes along it.
 */
const mapOf = (rings: Spot[][], turn: number, outline: boolean) => {
  // in lines, coasts squeezed against the horizon and small islands would run together
  const edge = outline ? 0.2 : 0;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  let d = "";
  for (const ring of rings) {
    if (outline && ring.length < 12) continue;
    let seen = false;
    let path = "";
    for (const [out, east, north] of ring) {
      const across = out * s + east * c;
      const b = out * c - east * s;
      const z = north * COS - across * SIN;
      let x = across * COS + north * SIN;
      let y = b * 0.5 - z * 0.8660254;
      if (b * 0.8660254 + z * 0.5 < edge) {
        const far = 1.03 / (Math.hypot(x, y) || 1);
        x *= far;
        y *= far;
      } else seen = true;
      path += `${path ? "L" : "M"}${f(GX + x * BALL)} ${f(GY + y * BALL)}`;
    }
    if (seen) d += `${path}Z`;
  }
  return d;
};

/** a line on the ball, only where it can be seen */
const lineOf = (spots: Spot[], turn: number) => {
  let d = "";
  let on = false;
  for (const spot of spots) {
    const [a, b, z] = turned(spot, turn);
    const seen = b * 0.8660254 + z * 0.5 > 0;
    if (seen) d += `${on ? "L" : "M"}${f(GX + a * BALL)} ${f(GY + b * R * TOWARD - z * R * UP)}`;
    on = seen;
  }
  return d;
};
const MERIDIANS = Array.from({ length: 12 }, (_, i) => Array.from({ length: 21 }, (_, k) => spotOf(i * 30, -75 + k * 7.5)));
const gridOf = (turn: number) => MERIDIANS.map((line) => lineOf(line, turn)).join("");
/** these only slide along themselves as it turns */
const PARALLELS = [-60, -30, 30, 60].map((lat) => lineOf(Array.from({ length: 121 }, (_, i) => spotOf(i * 3, lat)), 0)).join("");
const EQUATOR = lineOf(Array.from({ length: 121 }, (_, i) => spotOf(i * 3, 0)), 0);

/* ————— pins ————— */

/*
  Places people name, as "name,other name longitude latitude". Regions and
  countries are pinned in their middle.
*/
const GAZETTEER =
  "london 0 51.5/paris 2.3 48.9/berlin 13.4 52.5/madrid -3.7 40.4/barcelona 2.2 41.4/lisbon -9.1 38.7/amsterdam 4.9 52.4/brussels 4.4 50.8/dublin -6.3 53.3/rome 12.5 41.9/milan 9.2 45.5/zurich 8.5 47.4/munich 11.6 48.1/frankfurt 8.7 50.1/vienna 16.4 48.2/prague 14.4 50.1/warsaw 21 52.2/stockholm 18.1 59.3/oslo 10.8 59.9/copenhagen 12.6 55.7/helsinki 24.9 60.2/athens 23.7 38/istanbul 29 41/kyiv,kiev 30.5 50.5/" +
  "new york,nyc,new york city -74 40.7/san francisco,sf,bay area -122.4 37.8/los angeles,la -118.2 34.1/seattle -122.3 47.6/chicago -87.6 41.9/austin -97.7 30.3/miami -80.2 25.8/boston -71.1 42.4/washington,washington dc -77 38.9/denver -105 39.7/toronto -79.4 43.7/vancouver -123.1 49.3/montreal -73.6 45.5/mexico city,cdmx -99.1 19.4/" +
  "sao paulo -46.6 -23.5/rio de janeiro,rio -43.2 -22.9/buenos aires -58.4 -34.6/santiago -70.7 -33.4/lima -77 -12/bogota -74.1 4.7/" +
  "lagos 3.4 6.5/nairobi 36.8 -1.3/cape town 18.4 -33.9/johannesburg 28 -26.2/accra -0.2 5.6/cairo 31.2 30/casablanca -7.6 33.6/addis ababa 38.7 9/" +
  "dubai 55.3 25.2/abu dhabi 54.4 24.5/riyadh 46.7 24.7/doha 51.5 25.3/tel aviv 34.8 32.1/" +
  "mumbai,bombay 72.9 19.1/bengaluru,bangalore 77.6 13/delhi,new delhi 77.2 28.6/hyderabad 78.5 17.4/chennai 80.3 13.1/kolkata 88.4 22.6/karachi 67 24.9/dhaka 90.4 23.8/colombo 79.9 6.9/" +
  "singapore 103.8 1.4/bangkok 100.5 13.8/jakarta 106.8 -6.2/kuala lumpur 101.7 3.1/manila 121 14.6/ho chi minh city,saigon 106.7 10.8/hanoi 105.8 21/hong kong 114.2 22.3/taipei 121.6 25/shanghai 121.5 31.2/beijing 116.4 39.9/shenzhen 114.1 22.5/seoul 127 37.6/tokyo 139.7 35.7/osaka 135.5 34.7/" +
  "sydney 151.2 -33.9/melbourne 145 -37.8/brisbane 153 -27.5/perth 115.9 -32/auckland 174.8 -36.8/" +
  "europe,eu 12 49/asia 88 41/africa 20 6/north america -100 43/south america -58 -12/latin america,latam -62 -8/central america -86 14/middle east,mena 46 26/oceania,anz 135 -26/apac,asia pacific 112 20/southeast asia,sea 103 15/emea 20 40/americas -92 34/" +
  "usa,us,united states,united states of america,america -98 39.5/us east -78 38/us west -119 38/canada -105 57/mexico -102 24/brazil -52 -11/argentina -65 -35/chile -71 -31/colombia -73 4/peru -75 -10/" +
  "uk,united kingdom,great britain,britain,england -1.5 52.8/scotland -4 57/ireland -8 53.2/france 2.5 46.8/germany 10.3 51/spain -3.8 40/portugal -8.2 39.7/italy 12.5 42.8/netherlands 5.6 52.2/belgium 4.6 50.6/switzerland 8.2 46.8/austria 14.3 47.6/poland 19.3 52/sweden 15.5 61/norway 9.5 61.5/denmark 9.4 56/finland 26 63/iceland -18.6 65/greece 22 39.5/ukraine 31.5 49/turkey,turkiye 34 39/russia 90 61/" +
  "nigeria 8 9.5/kenya 38 0.5/south africa 24 -29.5/egypt 30 27/morocco -6.5 32/ghana -1.2 7.8/ethiopia 39.5 8.7/uae,united arab emirates 54.3 23.8/saudi arabia 45 24/qatar 51.2 25.3/israel 35 31.4/" +
  "india 79 22/pakistan 69.5 30/bangladesh 90.2 24/sri lanka 80.7 7.6/china 104 35/japan 138.3 36.5/south korea,korea 127.8 36.4/taiwan 121 23.8/thailand 101 15.5/vietnam 106 16/malaysia 102.3 4/indonesia 113.5 -1/philippines 121.5 16/australia 134.5 -25/new zealand 172.5 -42";
const plain = (words: string) =>
  words
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z ]+/g, (mark) => (/[-/&_]/.test(mark) ? " " : ""))
    .replace(/^ *the /, "")
    .replace(/ +/g, " ")
    .trim();
const KNOWN = new Map(
  GAZETTEER.split("/").flatMap((entry) => {
    const [, names, lon, lat] = entry.match(/^(.+) (\S+) (\S+)$/)!;
    return names!.split(",").map((name): [string, Flat] => [name, [Number(lon), Number(lat)]]);
  }),
);
/** "London, UK" is London */
const whereIs = (words: string) => KNOWN.get(plain(words)) ?? KNOWN.get(plain(words.split(",")[0]!));

/** Where words that are no place go, from the longitude that faces the reader. The default four are set by hand here too. */
const HOUSE = [
  { lon: -63.6, lat: -21.5, tall: 1.7, side: -1 },
  { lon: -93, lat: 41, tall: 1.35, side: -1 },
  { lon: -16.5, lat: 51.2, tall: 2.1, side: -1 },
  { lon: 20.5, lat: -1.1, tall: 2.9, side: 1 },
] as const;
const HOUSE_BENDS = [-0.24, 0, -0.15];
const MOST = HOUSE.length;
const FLAG = { h: 1.12, least: 2.2, most: 4.4, wrap: 0.12 };
const STEEP = 0.3;

const slerp = (p: Spot, q: Spot, t: number): Spot => {
  const angle = angleOf(p, q);
  if (angle < 1e-3 || angle > Math.PI - 1e-3) return t < 0.5 ? p : q;
  const [m, n] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
  return [p[0] * m + q[0] * n, p[1] * m + q[1] * n, p[2] * m + q[2] * n];
};
const angleOf = (p: Spot, q: Spot) => Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));

type Route = { spots: Spot[]; high: number };
/** the way over the surface, bent to one side so it does not run up along a pin */
const wayOf = (p: Spot, q: Spot, bend: number): Route => {
  const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]] as const;
  // a short hop is a low, straight one
  const reach = Math.min(1, angleOf(p, q) / 0.85);
  const by = (bend * reach * reach) / (Math.hypot(...n) || 1);
  const spots = Array.from({ length: 29 }, (_, k): Spot => {
    const on = slerp(p, q, k / 28);
    const off = by * Math.sin((k / 28) * Math.PI);
    const to = [on[0] + n[0] * off, on[1] + n[1] * off, on[2] + n[2] * off] as const;
    const size = Math.hypot(...to);
    return [to[0] / size, to[1] / size, to[2] / size];
  });
  return { spots, high: 0.09 * reach };
};
/** it comes down to the globe at both ends, and where it goes over the horizon */
const raisedBy = (high: number, k: number, near: number) => 1 + high * Math.sin((k / 28) * Math.PI) * Math.min(1, Math.max(0, near) / 0.25);
/** the first part of it, as far as it has grown, and only where the globe is not in front */
const routeOf = ({ spots, high }: Route, turn: number, grown: number, raised: boolean) => {
  const last = grown * 28;
  let d = "";
  let on = false;
  for (let k = 0; k < last + 1 && k < 29; k++) {
    const t = Math.min(k, last);
    const spot = t === k ? spots[k]! : slerp(spots[k - 1]!, spots[k]!, t - k + 1);
    const [a, b, z] = turned(spot, turn);
    const near = b * 0.8660254 + z * 0.5;
    const size = raised ? raisedBy(high, t, near) : 1;
    const [x, y] = [a * size, (b * 0.5 - z * 0.8660254) * size];
    const seen = near > 0;
    if (seen) d += `${on ? "L" : "M"}${f(GX + x * BALL)} ${f(GY + y * BALL)}`;
    on = seen;
  }
  return d;
};

/* ————— the arm ————— */

const rad = (deg: number) => (deg * Math.PI) / 180;
const [FROM, TO] = [rad(-100), rad(90 - 23.5 + 5)];
const onArm = (angle: number, r: number, b: number) => at(r * Math.cos(angle), b, HEART + r * Math.sin(angle));
const strip = (from: number, to: number, r1: number, b1: number, r2: number, b2: number, steps = 60) => {
  const run = Array.from({ length: steps + 1 }, (_, i) => mix(from, to, i / steps));
  return pathOf([...run.map((t) => onArm(t, r1, b1)), ...run.reverse().map((t) => onArm(t, r2, b2))], true);
};
const ARM_FACE = strip(FROM, TO, ARM.low, ARM.half, ARM.high, ARM.half);
/** its back edge: above the middle you look down on its outside, below it on its inside */
const ARM_OUT = strip(0, TO, ARM.high, ARM.half, ARM.high, -ARM.half);
const ARM_IN = strip(FROM, 0, ARM.low, ARM.half, ARM.low, -ARM.half);
const ARM_END = pathOf([onArm(TO, ARM.low, ARM.half), onArm(TO, ARM.high, ARM.half), onArm(TO, ARM.high, -ARM.half), onArm(TO, ARM.low, -ARM.half)], true);
const HORIZON = pathOf([[GX, -200], [900, -200], [900, GY], [GX, GY]], true);

/** the outline round a set of points */
const hull = (points: Flat[]) => {
  const all = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (from: Flat[]) => {
    const line: Flat[] = [];
    for (const p of from) {
      while (line.length > 1) {
        const [m, n] = [line.at(-2)!, line.at(-1)!];
        if ((n[0] - m[0]) * (p[1] - m[1]) - (n[1] - m[1]) * (p[0] - m[0]) > 0) break;
        line.pop();
      }
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return pathOf([...half(all), ...half(all.reverse())], true);
};
/** a ring round the globe's axis, `far` from its heart */
const collar = (far: number, r: number): Flat[] =>
  Array.from({ length: 40 }, (_, i) => {
    const t = (i / 40) * Math.PI * 2;
    const [p, q] = [r * Math.cos(t), r * Math.sin(t)];
    return at(far * SIN + p * COS, q, HEART + far * COS - p * SIN);
  });

/* ————— where the flags go ————— */

type Quad = Flat[];
/** how far apart two convex shapes are, in the drawing's units; less than 0 when they overlap */
const gap = (one: Quad, two: Quad) => {
  let best = -Infinity;
  for (const shape of [one, two])
    for (let i = 0; i < shape.length; i++) {
      const [p, q] = [shape[i]!, shape[(i + 1) % shape.length]!];
      const size = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const [nx, ny] = [(q[1] - p[1]) / size, (p[0] - q[0]) / size];
      let [a0, a1, b0, b1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const [x, y] of one) {
        const on = x * nx + y * ny;
        if (on < a0) a0 = on;
        if (on > a1) a1 = on;
      }
      for (const [x, y] of two) {
        const on = x * nx + y * ny;
        if (on < b0) b0 = on;
        if (on > b1) b1 = on;
      }
      best = Math.max(best, b0 - a1, a0 - b1);
    }
  return best;
};
/** closer than `room`; most pairs are far apart, and that is quick to see */
const closer = (one: Quad, two: Quad, room: number) => {
  for (let k = 0 as 0 | 1; ; k = 1) {
    let [a0, a1, b0, b1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (let i = 0; i < one.length; i++) {
      const on = one[i]![k];
      if (on < a0) a0 = on;
      if (on > a1) a1 = on;
    }
    for (let i = 0; i < two.length; i++) {
      const on = two[i]![k];
      if (on < b0) b0 = on;
      if (on > b1) b1 = on;
    }
    if (b0 - a1 >= room || a0 - b1 >= room) return false;
    if (k) return gap(one, two) < room;
  }
};
const boxOf = (x: number, y: number, w: number, h = w): Quad => [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]];

/** the brass a flag has to stay clear of */
const PIVOT = (() => {
  const all = [...collar(R, 0.6), ...collar(ARM.high + 0.42, 0.24), onArm(TO, ARM.low, ARM.half), onArm(TO, ARM.high, -ARM.half)];
  const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return boxOf((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2);
})();
const BRASSWORK: Quad[] = [
  PIVOT,
  ...Array.from({ length: 15 }, (_, i): Quad => {
    const [from, to] = [rad(-74 + i * 10), rad(-64 + i * 10)];
    return [onArm(from, ARM.low, ARM.half), onArm(from, ARM.high, ARM.half), onArm(to, ARM.high, -ARM.half), onArm(to, ARM.low, -ARM.half)];
  }),
];

type Pinned = {
  i: number;
  words: string;
  spot: Spot;
  /** where its pin shows over the horizon, for a place round the back of the globe */
  over?: Flat;
  width: number;
  tall: number;
  side: -1 | 1;
  /** a pin among others is stuck in at an angle, so their heads stand apart */
  lean: number;
};
type Layout = { rest: number; pins: Pinned[]; routes: Route[] };

type Stand = Pick<Pinned, "tall" | "side" | "lean"> & { over?: Flat; base: Flat; flag: Quad; pole: Quad; head: Quad; dot: Quad; cost: number };
const HEIGHTS = [1.35, 1.7, 2.1, 2.5, 2.9, 3.4, 3.9, 4.5, 5.2, 6];

function standOf(base: Flat, width: number, tall: number, side: -1 | 1, lean = 0, over?: Flat): Stand {
  const top = base[1] - tall * UP;
  const [near, far] = [-side * FLAG.wrap, side * (width - FLAG.wrap)];
  const tilt = ([x, y]: Flat): Flat => [x + (base[1] - y) * lean, y];
  const on = (x: number, y: number): Flat => tilt([base[0] + x * ALONG[0], top + x * ALONG[1] + y * UP]);
  const flag = [on(near, 0), on(far, 0), on(far, FLAG.h), on(near, FLAG.h)];
  const pole = boxOf(base[0], (base[1] + top - STEEP * UP) / 2, 1.2, (base[1] - top + STEEP * UP) / 2).map(tilt);
  const head = boxOf(base[0], top - STEEP * UP - 2, 4.8).map(tilt);
  let cost = Math.abs(lean) * 16 + tall * 1.2 + (tall > 3 ? (tall - 3) * 3 : 0);
  for (const brass of BRASSWORK) {
    if (closer(flag, brass, 5)) cost += 400;
    if (closer(pole, brass, 3) || closer(head, brass, 3)) cost += 60;
  }
  // it needs room above it to be lifted out
  if (Math.min(flag[1]![1], head[0]![1]) < 19) cost += 1000;
  if (Math.max(...flag.map((p) => p[1])) > GY + BALL * 0.93) cost += 200;
  // sea and sky are better than land, so out is better than in
  const [mx, my] = [(flag[0]![0] + flag[2]![0]) / 2 - GX, (flag[0]![1] + flag[2]![1]) / 2 - GY];
  cost += 3 * Math.max(0, 1 - Math.hypot(mx, my) / BALL);
  return { tall, side, lean, over, base, flag, pole, head, dot: boxOf(base[0], base[1], 3.4, 2.4), cost };
}

/** what it costs to have two of them side by side */
const clash = (p: Stand, q: Stand) => {
  let cost = 0;
  if (closer(p.flag, q.flag, 5)) cost += 2000;
  for (const [one, two] of [[p, q], [q, p]] as const) {
    if (closer(one.flag, two.head, 2.5)) cost += 500;
    if (closer(one.flag, two.pole, 2)) cost += 70;
    if (closer(one.head, two.pole, 1.5)) cost += 120;
    if (!two.over && closer(one.flag, two.dot, 2)) cost += 150;
  }
  if (closer(p.head, q.head, 2)) cost += 300;
  return cost;
};

/** where on the edge of the globe a pin round the back may show, in degrees from the right */
const EDGE = [164, 156, 148, 140, 130, 120, 110, 100, 90, 80];
const seenAt = (spot: Spot, turn: number) => {
  const [a, b, z] = turned(spot, turn);
  return { x: a, y: z * 0.8660254 - b * 0.5, near: b * 0.8660254 + z * 0.5 };
};

type Asked = { i: number; words: string; width: number; spot?: Spot };

/** how well a longitude shows everything that was asked for */
function facingCost(asked: Asked[], facing: number) {
  const turn = rad(FACING - facing);
  let cost = Math.abs(((facing - FACING + 540) % 360) - 180) * 0.004;
  for (const { spot } of asked) {
    if (!spot) continue;
    const { x, y, near } = seenAt(spot, turn);
    if (near < 0.17) cost += 300 - near * 30 + (x > 0.3 ? x * 20 : 0) + (y < 0 ? 10 : 0);
    else cost += Math.max(0, 0.7 - near) * 24 + Math.max(0, x - 0.6) * 70;
  }
  return cost;
}

/** Every flag on a side and at a height where it is clear of the others, for one longitude. */
function arrange(asked: Asked[], facing: number) {
  const turn = rad(FACING - facing);
  const taken: Flat[] = asked.flatMap(({ spot }) => {
    if (!spot) return [];
    const { x, y } = seenAt(spot, turn);
    return [[x, y] as Flat];
  });
  const free = [...HOUSE];
  const placed = asked.map((one) => {
    if (one.spot) return { ...one, spot: one.spot };
    // no place: whichever spot is furthest from everything so far
    const room = free.map(({ lon, lat }) => {
      const { x, y } = seenAt(spotOf(lon + facing, lat), turn);
      return { at: [x, y] as Flat, far: Math.min(9, ...taken.map((p) => Math.hypot(p[0] - x, p[1] - y))) };
    });
    const pick = !asked.some(({ spot }) => spot) ? 0 : room.reduce((best, r, k) => (r.far > room[best]!.far + 1e-9 ? k : best), 0);
    taken.push(room[pick]!.at);
    const [{ lon, lat }] = free.splice(pick, 1) as [(typeof HOUSE)[number]];
    return { ...one, spot: spotOf(lon + facing, lat) };
  });
  const stands = placed.map(({ spot, width }) => {
    const { x, y, near } = seenAt(spot, turn);
    const sides = [-1, 1] as const;
    if (near >= 0.17) {
      const base = onBall(spot, turn);
      const crowded = placed.some((other) => {
        if (other.spot === spot) return false;
        const [ox, oy] = onBall(other.spot, turn);
        return Math.abs(ox - base[0]) < 16 && Math.abs(oy - base[1]) < 70;
      });
      const leans = crowded ? [0, -0.14, 0.14, -0.26, 0.26] : [0];
      return HEIGHTS.flatMap((tall) => sides.flatMap((side) => leans.map((lean) => standOf(base, width, tall, side, lean))));
    }
    const way = (Math.atan2(y, x) * 180) / Math.PI;
    return EDGE.flatMap((deg) => {
      const over: Flat = [GX + Math.cos(rad(deg)) * BALL, GY - Math.sin(rad(deg)) * BALL];
      const off = Math.abs(((deg - way + 540) % 360) - 180);
      return [1.7, 2.4, 3.2].flatMap((tall) =>
        sides.map((side) => {
          const stand = standOf(over, width, tall, side, 0, over);
          return { ...stand, cost: stand.cost + off * 0.12 };
        }),
      );
    });
  });
  const order = stands.map((_, k) => k).sort((a, b) => stands[a]!.length - stands[b]!.length);
  for (const all of stands) {
    all.sort((a, b) => a.cost - b.cost);
    all.length = Math.min(all.length, 48);
  }
  // each pair is only ever measured once, and the search has a limit: this runs while somebody types
  const known = new Map<Stand, Map<Stand, number>>();
  const between = (p: Stand, q: Stand) => {
    let row = known.get(p);
    if (!row) known.set(p, (row = new Map()));
    let cost = row.get(q);
    if (cost === undefined) row.set(q, (cost = clash(p, q)));
    return cost;
  };
  let looks = 3000;
  const cheapest = order.map((_, n) => order.slice(n).reduce((sum, k) => sum + stands[k]![0]!.cost, 0));
  let best: { cost: number; chosen: Stand[] } = { cost: Infinity, chosen: [] };
  const chosen: Stand[] = [];
  const search = (n: number, cost: number) => {
    if (n === order.length) {
      best = { cost, chosen: order.map((_, k) => chosen[order.indexOf(k)]!) };
      return;
    }
    for (const stand of stands[order[n]!]!) {
      const so = cost + stand.cost;
      if (so + (cheapest[n + 1] ?? 0) >= best.cost || (looks-- < 0 && best.chosen.length)) break;
      let total = so;
      for (let m = 0; m < n && total < best.cost; m++) total += between(chosen[m]!, stand);
      if (total + (cheapest[n + 1] ?? 0) >= best.cost) continue;
      chosen[n] = stand;
      search(n + 1, total);
    }
  };
  search(0, 0);
  return { cost: best.cost, facing, placed, chosen: best.chosen };
}

/** which way each line bends: clear of the brass first, then of pins and flags */
function bendOf(p: Spot, q: Spot, turn: number, stands: Stand[]) {
  let best = { cost: Infinity, bend: 0 };
  for (const bend of [0, -0.15, 0.15, -0.24, 0.24, -0.36, 0.36]) {
    const way = wayOf(p, q, bend);
    let cost = Math.abs(bend) * 26;
    for (let k = 3; k < 26; k++) {
      const { x, y, near } = seenAt(way.spots[k]!, turn);
      if (near < 0) continue;
      const size = raisedBy(way.high, k, near);
      const dot = boxOf(GX + x * size * BALL, GY - y * size * BALL, 1.5);
      if (BRASSWORK.some((brass) => closer(dot, brass, 4))) cost += 12;
      for (const stand of stands) {
        if (closer(dot, stand.flag, 1)) cost += 1;
        if (closer(dot, stand.pole, 2.5)) cost += 1.5;
      }
    }
    if (cost < best.cost) best = { cost, bend };
  }
  return best.bend;
}

/** cut to the words, but a long name is mostly set smaller */
const flagWide = ({ length }: string) => Math.min(FLAG.most, Math.max(FLAG.least, Math.min(3.7, 0.95 + length * 0.42) + Math.max(0, length - 9) * 0.2));

/** an arrangement that costs less than this has nothing touching anything */
const CLEAR = 60;
function layoutOf(places: string[]): Layout {
  const spots: Flat[] = [];
  const asked = places.slice(0, MOST).flatMap((words, i): (Asked & { at?: Flat })[] => {
    if (!words.trim()) return [];
    let at = whereIs(words);
    // two names for one place still need a hole each
    while (at && spots.some((p) => Math.hypot((p[0] - at![0]) * Math.cos(rad(at![1])), p[1] - at![1]) < 2)) at = [at[0] + 2.4, at[1] - 0.8];
    if (at) spots.push(at);
    return [{ i, words, width: flagWide(words), at, spot: at && spotOf(...at) }];
  });
  const house = asked.length === MOST && asked.every(({ at, width }, k) => width <= 3.7 && (!at || Math.hypot(at[0] - HOUSE[k]!.lon - FACING, at[1] - HOUSE[k]!.lat) < 3));
  if (house) {
    const pins = asked.map(({ i, words, width, spot }, k): Pinned => {
      const { lon, lat, tall, side } = HOUSE[k]!;
      return { i, words, width, spot: spot ?? spotOf(lon + FACING, lat), tall, side, lean: 0 };
    });
    return { rest: 0, pins, routes: pins.slice(1).map((pin, k) => wayOf(pins[k]!.spot, pin.spot, HOUSE_BENDS[k]!)) };
  }
  const facings = asked.some(({ spot }) => spot) ? Array.from({ length: 72 }, (_, k) => FACING + k * 5) : [FACING];
  const tried = facings
    .map((facing) => ({ facing, cost: facingCost(asked, facing) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 24);
  let best: (ReturnType<typeof arrange> & { total: number }) | undefined;
  // smaller flags only when there is no room for these
  for (const size of [1, 0.78]) {
    for (const [k, { facing, cost }] of tried.entries()) {
      // clear of everything: a few more longitudes to compare, and that will do
      if (best && (cost >= best.total || (k > 3 && best.cost < CLEAR))) break;
      const one = arrange(asked.map((ask) => ({ ...ask, width: Math.max(FLAG.least, ask.width * size) })), facing);
      if (!best || one.cost + cost < best.total) best = { ...one, total: one.cost + cost };
    }
    if (best!.cost < CLEAR) break;
  }
  const { facing, placed, chosen } = best!;
  const rest = rad(FACING - facing);
  const pins = placed.map(({ i, words, width, spot }, k): Pinned => ({ i, words, width, spot, over: chosen[k]!.over, tall: chosen[k]!.tall, side: chosen[k]!.side, lean: chosen[k]!.lean }));
  return { rest, pins, routes: pins.slice(1).map((pin, k) => wayOf(pins[k]!.spot, pin.spot, bendOf(pins[k]!.spot, pin.spot, rest, chosen))) };
}

/** a short turned piece on the axis */
function Spindle({ from, to, r }: { from: number; to: number; r: number }) {
  const id = React.useId();
  const [x1, y1] = at(-r * COS, 0, r * SIN);
  const [x2, y2] = at(r * COS, 0, -r * SIN);
  const [ox, oy] = [at(to * SIN, 0, HEART + to * COS)[0] - AX, at(to * SIN, 0, HEART + to * COS)[1] - AY];
  return (
    <g data-paint="brass">
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1 + ox} y1={y1 + oy} x2={x2 + ox} y2={y2 + oy}>
        {BRASS.map(([offset, tone]) => (
          <stop key={offset} offset={offset} stopColor={tone} />
        ))}
      </linearGradient>
      <path d={hull([...collar(from, r), ...collar(to, r)])} fill={`url(#${id})`} />
      <path d={pathOf(collar(to, r), true)} fill="#ecd397" />
    </g>
  );
}

const BRASS: [number, string][] = [
  [0, "#8f6829"],
  [0.14, "#d6b065"],
  [0.3, "#fbe9bb"],
  [0.5, "#d4ad62"],
  [0.76, "#85601f"],
  [0.92, "#b8904a"],
  [1, "#8a6426"],
];

function Arm() {
  const id = React.useId();
  const outline = useOutline();
  if (outline)
    return (
      <g data-paint="brass">
        <path d={ARM_FACE} fill="var(--left)" />
      </g>
    );
  return (
    <g data-paint="brass">
      <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1={GX} y1={GY - BALL} x2={GX + BALL * 0.5} y2={GY + BALL}>
        <stop offset="0" stopColor="#e9cd8e" />
        <stop offset="0.35" stopColor="#d3ae66" />
        <stop offset="0.62" stopColor="#bd9550" />
        <stop offset="1" stopColor="#94702f" />
      </linearGradient>
      <linearGradient id={`${id}o`} gradientUnits="userSpaceOnUse" x1={GX + BALL * 0.35} y1={0} x2={GX + BALL * 1.13} y2={0}>
        <stop offset="0" stopColor="#fff3cf" />
        <stop offset="0.4" stopColor="#e2c27e" />
        <stop offset="1" stopColor="#9c7533" />
      </linearGradient>
      <path d={ARM_IN} fill="#7d5a20" />
      <path d={ARM_OUT} fill={`url(#${id}o)`} />
      <path d={ARM_END} fill="#f3dda5" />
      <path d={ARM_FACE} fill={`url(#${id}f)`} />
      <path className="figure-rim" d={pathOf(Array.from({ length: 49 }, (_, i) => onArm(mix(0, TO, i / 48), ARM.high, ARM.half)))} />
    </g>
  );
}

/* ————— the base ————— */

/** oiled walnut, which the kit has no paint for */
const WALNUT = { "--top": "#7c5339", "--left": "#66412b", "--right": "#432919", "--rim": "#b98f6c", "--seam": "#22120a" } as React.CSSProperties;
const walnut = "walnut" as Paint;

const PLATE = { r: BASE.r - 0.08, low: BASE.foot + 0.28, high: BASE.foot + 1.98, half: rad(52) };
/** the plane that touches the base at a heading: x runs right, y runs down */
const tangent = (heading: number, radius: number, z: number) => {
  const [s, c] = [Math.sin(heading), Math.cos(heading)];
  const [x, y] = at(radius * s, radius * c, z);
  return `matrix(${(c * ACROSS).toFixed(3)} ${(-s * TOWARD).toFixed(3)} 0 ${UP.toFixed(3)} ${x.toFixed(2)} ${y.toFixed(2)})`;
};
const sweep = (r: number, z: number, from: number, to: number, steps = 32): Flat[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const h = mix(from, to, i / steps);
    return at(r * Math.sin(h), r * Math.cos(h), z);
  });
const plate = (by = 0, drop = 0) =>
  pathOf([...sweep(PLATE.r, PLATE.high + by - drop, -PLATE.half - by / 5, PLATE.half + by / 5), ...sweep(PLATE.r, PLATE.low - by - drop, PLATE.half + by / 5, -PLATE.half - by / 5)], true);

/** Lettering cut into the plate, which goes round the base: every letter lies flat where it is. */
function Wrapped({ children, z, width, size, weight, stretch }: { children: string; z: number; width: number; size: number; weight: number; stretch: number }) {
  const probe = React.useRef<SVGTextElement>(null);
  const group = React.useRef<SVGGElement>(null);
  React.useLayoutEffect(() => {
    const set = () => {
      const el = probe.current;
      if (!el || !group.current) return;
      // measured at 100 and scaled, because browsers round very small type
      const length = el.textContent ? el.getComputedTextLength() / 100 : 0;
      const fit = length > 0 ? Math.min(size, width / length) : size;
      for (const glyph of group.current.children as Iterable<SVGGElement>) {
        const i = Number(glyph.dataset.at);
        const middle = (el.getStartPositionOfChar(i).x + el.getEndPositionOfChar(i).x) / 200 - length / 2;
        glyph.setAttribute("transform", tangent((middle * fit) / PLATE.r, PLATE.r, z));
        glyph.style.fontSize = `${fit}px`;
      }
    };
    set();
    let live = true;
    document.fonts?.ready.then(() => live && set());
    return () => {
      live = false;
    };
  }, [children, z, width, size, weight, stretch]);

  const type = { fontWeight: weight, fontStretch: `${stretch}%` };
  let index = 0;
  const glyphs = [...children].flatMap((char) => {
    const i = index;
    index += char.length;
    return char.trim() ? [{ char, i }] : [];
  });
  return (
    <g data-paint="brass">
      <text ref={probe} style={{ ...type, fontSize: 100, opacity: 0 }} xmlSpace="preserve">
        {children}
      </text>
      <g ref={group}>
        {glyphs.map(({ char, i }) => (
          <g key={i} data-at={i}>
            <text data-echo="" textAnchor="middle" dy="0.39em" style={{ ...type, fontSize: "inherit", fill: "#fff3cf", opacity: 0.8 }}>
              {char}
            </text>
            <text textAnchor="middle" dy="0.35em" style={{ ...type, fontSize: "inherit", fill: "#402a0b" }}>
              {char}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}

function Base({ title, line }: { title: string; line: string }) {
  const id = React.useId();
  const outline = useOutline();
  const edge = Math.sin(PLATE.half) * PLATE.r * ACROSS;
  const middle = (PLATE.low + PLATE.high) / 2;
  const width = PLATE.half * 2 * PLATE.r - 1.75;
  return (
    <>
      <g style={WALNUT}>
        <Cylinder x={0} y={0} radius={BASE.r + (outline ? 0.3 : 0.14)} z={0} h={BASE.foot} bevel={0.14} paint={walnut} />
        <Cylinder x={0} y={0} radius={BASE.r - 0.1} z={BASE.foot} h={BASE.wall} bevel={0.3} paint={walnut} seat />
        <Cylinder x={0} y={0} radius={2.9} z={DECK} h={STEP} bevel={0.16} paint={walnut} seat />
      </g>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={AX - edge} x2={AX + edge} y1={0} y2={0}>
        <stop offset="0" stopColor="#c0964b" />
        <stop offset="0.28" stopColor="#efd698" />
        <stop offset="0.6" stopColor="#d9b56c" />
        <stop offset="1" stopColor="#a47c37" />
      </linearGradient>
      <path data-shade="" d={plate(0.03, 0.05)} fill="#1d0f06" opacity={0.6} />
      <path d={plate()} fill={`url(#${id})`} />
      <path data-shade="" d={pathOf(sweep(PLATE.r, PLATE.high - 0.02, -PLATE.half, PLATE.half))} fill="none" stroke="#fff0c9" strokeWidth={0.9} opacity={0.8} />
      {outline
        ? null
        : [-1, 1].map((side) => (
            <g key={side} transform={tangent(side * (PLATE.half - 0.06), PLATE.r, middle)}>
              <circle r={0.11} fill="#5b431b" />
              <circle r={0.085} cx={-0.01} cy={-0.012} fill="#f0d79b" />
            </g>
          ))}
      <Wrapped z={line ? PLATE.high - 0.54 : middle} width={width} size={0.68} weight={680} stretch={108}>
        {title}
      </Wrapped>
      <Wrapped z={title ? PLATE.low + 0.39 : middle} width={width} size={0.4} weight={600} stretch={108}>
        {line}
      </Wrapped>
    </>
  );
}

/* ————— time ————— */

const TURNS = 2;
const LIFT = 0.42;
const SPIN = { start: 0.36, up: 0.7, length: 3.2 };
const LAND_AT = [3.2, 3.85, 4.4, 4.9];
const PUSH = 0.34;
const GROW = 0.62;
const STILL = 6;
const DURATION = 9.2;

/** a hand gives it a shove, then the bearing takes it all back */
const spun = (now: number) => {
  const t = Math.min(1, Math.max(0, (now - SPIN.start) / SPIN.length));
  const k = SPIN.up / SPIN.length;
  // speed climbs to its top at k, then dies away
  const top = 1 / (k / 2 + (1 - k) / 3.2);
  if (t < k) return (top * t * t) / (2 * k);
  return 1 - (top * (1 - k) * ((1 - t) / (1 - k)) ** 3.2) / 3.2;
};

export function DeskGlobe({ places = PLACES, title = "Shipping worldwide", line = "64 countries, 3 day delivery", accent = "#d23b2f", playing = true, outline = false, ...others }: DeskGlobeProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const land = React.useRef<(SVGPathElement | null)[]>([]);
  const grid = React.useRef<SVGPathElement>(null);
  const drawn = React.useRef<number>(undefined);
  const style = React.useRef<boolean>(undefined);
  const pins = React.useRef<(SVGGElement | null)[]>([]);
  const shafts = React.useRef<(SVGGElement | null)[]>([]);
  /** the part of a pin that goes down behind the globe */
  const tails = React.useRef<(SVGGElement | null)[]>([]);
  const cloths = React.useRef<(SVGGElement | null)[]>([]);
  const holes = React.useRef<(SVGGElement | null)[]>([]);
  const hits = React.useRef<(SVGGElement | null)[]>([]);
  const routes = React.useRef<(SVGPathElement | null)[][]>([]);
  const clock = React.useRef(STILL);
  /** how much of the pins and lines was there when somebody spun it: they leave from that */
  const held = React.useRef(Array.from({ length: MOST }, () => 1));
  const shown = React.useRef(Array.from({ length: MOST }, () => 1));
  const id = React.useId();
  const parts = useParts();
  const key = places.join("\n");
  const { rest, pins: flags, routes: ways } = React.useMemo(() => layoutOf(key.split("\n")), [key]);

  const jump = useTimeline({
    frame,
    duration: DURATION,
    still: STILL,
    playing,
    parts,
    draw: (now) => {
      clock.current = now;
      const nudge = parts.at("globe") * 0.075 + parts.at("shove");
      const turn = spun(now) * TURNS * Math.PI * 2 + nudge + rest;
      const near = Math.round((turn % (Math.PI * 2)) * 1000) / 1000;
      if (drawn.current !== near || style.current !== outline) {
        drawn.current = near;
        style.current = outline;
        land.current.forEach((el, i) => el?.setAttribute("d", mapOf(LAND[i]!, near, outline)));
        grid.current?.setAttribute("d", gridOf(near));
      }

      if (now > SPIN.start + SPIN.up) held.current = Array.from({ length: MOST }, () => 1);
      const gone = during(now, 0, LIFT, ease.in);
      flags.forEach(({ i, spot, over, side, lean }, order) => {
        const start = LAND_AT[order]!;
        const pushed = during(now, start, PUSH, ease.in);
        const there = now < start ? (1 - gone) * held.current[i]! : 1;
        const high = 0.85 * (now < start ? 1 - there : 1 - pushed);
        const seen = now < start ? Math.min(1, there * 2.2) : during(now, start, PUSH * 0.5, ease.linear);
        shown.current[i] = now < start ? there : pushed;
        const [x, y] = over ?? onBall(spot, nudge + rest);
        const up = parts.at("globe") * 0.16 + parts.at(`flag${i}`) * 0.42;
        const tail = Math.max(0, now - start - PUSH);
        // the point stops dead; the paper has not heard yet
        const flutter = now > start + PUSH && tail < 1 ? Math.exp(-6 * tail) * Math.sin(tail * 26) * 0.1 * (1 - tail) : 0;
        const at = `translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(1 0 ${-lean} 1 0 0)`;
        pins.current[i]?.setAttribute("transform", at);
        hits.current[i]?.setAttribute("transform", at);
        holes.current[i]?.setAttribute("transform", at);
        place(shafts.current[i], VIEW, [0, 0, high + up]);
        tails.current[i]?.setAttribute("transform", `translate(${x.toFixed(2)} ${(y - (high + up) * UP).toFixed(2)})`);
        fade(tails.current[i], seen, outline);
        cloths.current[i]?.setAttribute("transform", `matrix(1 ${(flutter + parts.at(`flag${i}`) * 0.05 * side * -1).toFixed(4)} 0 1 0 0)`);
        fade(shafts.current[i], seen, outline);
        fade(holes.current[i], now < start ? there : pushed > 0.97 ? 1 : 0, outline);

        const next = flags[order + 1];
        if (!next) return;
        const go = LAND_AT[order]! + PUSH;
        const grown = now < 1 ? (1 - during(now, 0, LIFT, ease.inOut)) * held.current[next.i]! : during(now, go, GROW, ease.inOut);
        const d = [routeOf(ways[order]!, nudge + rest, grown, true), routeOf(ways[order]!, nudge + rest, grown, false)];
        routes.current[order]?.forEach((el, k) => {
          if (!el) return;
          el.setAttribute("d", k === 2 ? d[1]! : d[0]!);
          el.style.visibility = grown > 0.004 ? "visible" : "hidden";
        });
      });
    },
  });
  const spin = () => {
    // already turning: another push, and no more than that
    if (clock.current > 0.1 && clock.current < LAND_AT[0]!) return parts.kick("shove", 3.2, FEEL.heavy);
    held.current = [...shown.current];
    jump(0);
  };

  // the far ones first
  const inDepth = [...flags].sort((p, q) => (p.over ?? onBall(p.spot, rest))[1] - (q.over ?? onBall(q.spot, rest))[1]);
  const said = flags.map(({ words }) => words).join(", ");
  return (
    <Figure {...others} outline={outline} accent={accent} view={VIEW} frame={frame} label={[said ? `A desk globe with pins in ${said}` : "A desk globe", [title, line].filter(Boolean).join(", ")].filter(Boolean).join(". ")}>
      <defs>
        <clipPath id={`${id}b`}>
          <circle cx={GX} cy={GY} r={BALL} />
        </clipPath>
        <clipPath id={`${id}h`}>
          <path d={HORIZON} />
        </clipPath>
        <radialGradient id={`${id}s`} cx="0.36" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#c3d4d9" />
          <stop offset="0.55" stopColor="#a5bdc6" />
          <stop offset="1" stopColor="#86a2ae" />
        </radialGradient>
        {/* the ball turns away from the light */}
        <radialGradient id={`${id}d`} cx="0.36" cy="0.27" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.26} />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity={0.05} />
          <stop offset="0.5" stopColor="#16232b" stopOpacity={0.02} />
          <stop offset="0.75" stopColor="#16232b" stopOpacity={0.2} />
          <stop offset="0.93" stopColor="#16232b" stopOpacity={0.46} />
          <stop offset="1" stopColor="#16232b" stopOpacity={0.5} />
        </radialGradient>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor="#000000" stopOpacity={0.55} />
          <stop offset="0.55" stopColor="#000000" stopOpacity={0.34} />
          <stop offset="1" stopColor="#000000" stopOpacity={0} />
        </radialGradient>
      </defs>

      <Shadow x={-BASE.r} y={-BASE.r} w={BASE.r * 2} d={BASE.r * 2} r={BASE.r} />
      <Base title={title} line={line} />
      <ellipse data-shade="" cx={AX + 6} cy={AY - DECK * UP} rx={4.9 * ACROSS} ry={4.9 * TOWARD} fill={`url(#${id}g)`} />

      <Cylinder x={0} y={0} radius={1.3} z={DECK + STEP} h={0.3} bevel={0.1} paint="brass" seat />
      <Cylinder x={0} y={0} radius={0.55} z={DECK + STEP + 0.3} h={HEART - ARM.high - DECK - STEP - 0.36} bevel={0.05} paint="brass" />
      <Cylinder x={0} y={0} radius={0.8} z={HEART - ARM.high - 0.34} h={0.3} bevel={0.08} paint="brass" />
      <Arm />

      {flags.map(({ i, over }) =>
        over ? (
          <g
            key={i}
            ref={(el) => {
              tails.current[i] = el;
            }}
          >
            <path d="M0 0V26" fill="none" stroke="#5d626a" strokeWidth={2} />
          </g>
        ) : null,
      )}
      <g {...parts.hover("globe", FEEL.loose)} data-hot="press" onClick={spin}>
        <circle cx={GX} cy={GY} r={BALL} fill={`url(#${id}s)`} />
        <g clipPath={`url(#${id}b)`}>
          <path data-shade="" d={PARALLELS} fill="none" stroke="#3f5a66" strokeWidth={0.7} opacity={0.24} />
          <path ref={grid} data-shade="" fill="none" stroke="#3f5a66" strokeWidth={0.7} opacity={0.24} />
          {["#efe7d3", "#dccfae"].map((tone, i) => (
            <path
              key={tone}
              ref={(el) => {
                land.current[i] = el;
              }}
              fill={tone}
              stroke="#6d6a58"
              strokeWidth={0.6}
              strokeOpacity={0.55}
              strokeLinejoin="round"
              style={{ "--line-width": 0.85 } as React.CSSProperties}
            />
          ))}
          <path data-shade="" d={EQUATOR} fill="none" stroke="#5a4a35" strokeWidth={0.8} opacity={0.35} />
        </g>
        <circle data-shade="" cx={GX} cy={GY} r={BALL} fill={`url(#${id}d)`} />
      </g>

      <Spindle from={R - 0.02} to={R + 0.12} r={0.6} />
      <Spindle from={R + 0.12} to={ARM.low} r={0.26} />
      <g clipPath={`url(#${id}h)`}>
        <Arm />
      </g>
      <Spindle from={ARM.high} to={ARM.high + 0.16} r={0.36} />
      <Spindle from={ARM.high + 0.16} to={ARM.high + 0.42} r={0.24} />

      {flags.slice(1).map(({ i }, order) => (
        <g key={i} style={{ pointerEvents: "none" }}>
          {[2, 1, 0].map((k) => (
            <path
              key={k}
              ref={(el) => {
                (routes.current[order] ??= [])[k] = el;
              }}
              fill="none"
              strokeLinecap="round"
              data-shade={k === 2 ? "" : undefined}
              data-tube={k === 2 ? undefined : k ? "core" : "edge"}
              stroke={k === 2 ? "#0e1a20" : k ? "none" : "var(--accent)"}
              strokeOpacity={k === 2 ? 0.2 : 1}
              style={{ strokeWidth: k === 2 ? 2.4 : k ? 7 : outline ? 1.6 : 2.6 }}
            />
          ))}
        </g>
      ))}

      {flags.map(({ i, over }) => over ? null : (
        <g
          key={i}
          ref={(el) => {
            holes.current[i] = el;
          }}
          style={{ pointerEvents: "none" }}
        >
          <ellipse data-shade="" cx={2} cy={1} rx={5} ry={3} fill="#0e1a20" opacity={0.28} />
          <ellipse rx={3.4} ry={2.4} fill="var(--accent)" />
        </g>
      ))}
      {inDepth.map(({ words, i, tall, side, width }) => {
        const x = side < 0 ? -width : 0;
        return (
          <g key={i}>
            <g
              ref={(el) => {
                pins.current[i] = el;
              }}
              style={{ pointerEvents: "none" }}
            >
              <g
                ref={(el) => {
                  shafts.current[i] = el;
                }}
              >
                <Pin tall={tall} />
                <g transform={`translate(0 ${f(-tall * UP)})`}>
                  <g
                    ref={(el) => {
                      cloths.current[i] = el;
                    }}
                  >
                    <Flag words={words} x={x} width={width} side={side} />
                  </g>
                </g>
              </g>
            </g>
            <g
              ref={(el) => {
                hits.current[i] = el;
              }}
              {...parts.hover(`flag${i}`, FEEL.loose)}
              data-hot="press"
              onClick={spin}
            >
              <g transform={`translate(0 ${f(-tall * UP)})`}>
                <FlagPlane>
                  <rect x={x - 0.1} y={-0.5} width={width + 0.2} height={FLAG.h + 0.9} fill="transparent" />
                </FlagPlane>
              </g>
            </g>
          </g>
        );
      })}
    </Figure>
  );
}

function Pin({ tall }: { tall: number }) {
  const outline = useOutline();
  const top = -(tall + STEEP) * UP;
  return (
    <>
      {outline ? (
        <path d={`M0 0V${f(top)}`} fill="none" />
      ) : (
        <>
          <path d={`M0 0V${f(top)}`} stroke="#5d626a" strokeWidth={2} strokeLinecap="round" />
          <path d={`M-0.4 -1V${f(top)}`} stroke="#eef0f2" strokeWidth={0.8} />
        </>
      )}
      <circle cy={top - 2} r={4.6} fill="var(--accent)" />
      <circle data-shade="" cx={-1.4} cy={top - 3.6} r={1.5} fill="#ffffff" opacity={0.65} />
    </>
  );
}

/** the plane every flag lies in, with its origin on the pin */
function FlagPlane({ children }: { children: React.ReactNode }) {
  const [ox, oy] = iso([0, 0, 0], VIEW);
  return (
    <g transform={`translate(${-ox} ${-oy})`}>
      <OnFace face="left" at={[0, 0, 0]} data-paint="paper">
        {children}
      </OnFace>
    </g>
  );
}

function Flag({ words, x, width, side }: { words: string; x: number; width: number; side: number }) {
  const id = React.useId();
  const { wrap } = FLAG;
  return (
    <FlagPlane>
      {/* glued round the pin: it is roundest there */}
      <linearGradient id={id} x1={side < 0 ? 1 : 0} x2={side < 0 ? 0 : 1} y1="0" y2="0">
        <stop offset="0" stopColor="#5a5548" stopOpacity={0.4} />
        <stop offset="0.05" stopColor="#5a5548" stopOpacity={0.05} />
        <stop offset="0.11" stopColor="#5a5548" stopOpacity={0.16} />
        <stop offset="0.2" stopColor="#5a5548" stopOpacity={0} />
        <stop offset="1" stopColor="#5a5548" stopOpacity={0.07} />
      </linearGradient>
      <rect className="figure-edge" x={x - side * wrap} width={width} height={FLAG.h} rx={0.06} fill="var(--top)" />
      <rect data-shade="" x={x - side * wrap} width={width} height={FLAG.h} rx={0.06} fill={`url(#${id})`} />
      <Words x={side < 0 ? x + wrap + 0.3 : 0.34} y={FLAG.h / 2} width={width - wrap - 0.64} size={0.78} weight={660} stretch={104} align="middle">
        {words}
      </Words>
    </FlagPlane>
  );
}
