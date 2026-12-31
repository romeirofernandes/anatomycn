"use client";

import * as React from "react";
import { Parcel } from "@/components/anatomy/parcel/parcel";
import { useBasket } from "@/components/templates/corner/use-basket";
import { nextPost, say, useShopTime } from "@/components/templates/corner/clock";
import { BOXES, money, type Box, type BoxItem } from "@/components/templates/corner/stock";
import "@/components/templates/corner/corner.css";

const TITLE = "Build a box";
const NUMBERS = ["none", "one", "two", "three", "four"];
const PICKED: Record<Box["id"], string[]> = { coffee: ["side-door", "night-shift"], pantry: ["beans", "oil", "jam", "tea"] };

const CHOICE =
  "corner-press relative flex items-center rounded-full bg-(--corner-tomato-deep) has-checked:bg-(--corner-white) has-checked:text-(--corner-ink)";

const cardOf = (box: Box, inside: BoxItem[]) => {
  const names = inside.map(({ short }) => short);
  const said = box.id === "coffee" ? names.join(" and ") : names.join(", ");
  return said ? said[0].toUpperCase() + said.slice(1) : "Nothing in here yet";
};

export function CornerBox() {
  const { add } = useBasket();
  const [kind, setKind] = React.useState<Box["id"]>("coffee");
  const [picked, setPicked] = React.useState(PICKED);
  const [name, setName] = React.useState("Robin Hale");
  const [tried, setTried] = React.useState<"" | "short" | "added">("");
  const posts = nextPost(useShopTime());

  const box = BOXES.find(({ id }) => id === kind) ?? BOXES[0];
  const inside = picked[kind].flatMap((id) => box.items.find((item) => item.id === id) ?? []);
  const short = box.pick - inside.length;
  const kilos = inside.reduce((sum, { grams }) => sum + grams, 0) / 1000;

  const toggle = (id: string) => {
    setTried("");
    setPicked((now) => {
      const kept = now[kind].filter((one) => one !== id);
      // a full box swaps out whatever has been in it longest
      return { ...now, [kind]: kept.length < now[kind].length ? kept : [...kept, id].slice(-box.pick) };
    });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (short > 0) return setTried("short");
    const card = cardOf(box, inside);
    const to = name.trim();
    add({ id: [kind, ...inside.map(({ id }) => id).sort(), to].join("/"), name: box.name, note: to ? `${card}, for ${to}` : card, price: box.price, postFree: true });
    setTried("added");
  };

  return (
    <section id="box" aria-labelledby="corner-box-title" className="corner overflow-clip bg-(--corner-tomato) py-20 md:py-28" data-on="colour">
      <div className="corner-wrap">
        <h2 id="corner-box-title" className="corner-sign" data-size="huge">
          {TITLE}
        </h2>
        <form onSubmit={submit} className="mt-10 grid grid-cols-1 gap-x-10 gap-y-9 lg:mt-14 lg:grid-cols-[minmax(0,32rem)_minmax(0,1fr)]">
          <fieldset>
            <legend className="mb-4 text-2xl font-bold">Which box?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {BOXES.map(({ id, name: label, how, price }) => (
                <label key={id} className={`${CHOICE} rounded-[1.75rem]! px-6 py-5`}>
                  <input type="radio" name="corner-box-kind" className="sr-only" checked={kind === id} onChange={() => (setKind(id), setTried(""))} />
                  <span>
                    <span className="block text-[1.75rem] font-extrabold leading-tight">
                      {label}, {money(price)}
                    </span>
                    {how}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-2xl font-bold">Pick {NUMBERS[box.pick]}</legend>
            <p className="mb-4">One more than that swaps out the first.</p>
            <div className="flex flex-wrap gap-2.5">
              {box.items.map((item) => (
                <label key={item.id} className={`${CHOICE} min-h-12 px-5 text-xl font-bold`}>
                  <input type="checkbox" className="sr-only" checked={picked[kind].includes(item.id)} onChange={() => toggle(item.id)} />
                  {item.name}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="relative -mx-[14%] lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mx-0">
            <Parcel
              className="lg:absolute! lg:-left-[6%] lg:-top-24 lg:w-[122%]!"
              brand="Corner"
              to={name.trim() || "You"}
              status={`Posts ${say(posts, { weekday: "short", day: "numeric", month: "short" }).replace(",", "")}`}
              tracking={`${box.name} ${kilos.toFixed(1)} kg`}
              message={cardOf(box, inside)}
              accent="#0b6b3a"
            />
          </div>
          <div>
            <label htmlFor="corner-box-name" className="mb-3 block text-2xl font-bold">
              Who’s it for?
            </label>
            <input
              id="corner-box-name"
              name="recipient"
              autoComplete="name"
              maxLength={16}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-16 w-full rounded-full bg-(--corner-white) px-7 text-2xl font-bold text-(--corner-ink)"
            />
          </div>
          <div>
            <button type="submit" className="corner-press w-full rounded-full bg-(--corner-ink) px-8 py-5 text-2xl font-bold hover:bg-(--corner-green)">
              Add to basket, {money(box.price)}
            </button>
            <p role="status" className="mt-4 min-h-8 text-xl font-semibold leading-snug">
              {tried === "short" ? `There’s room for ${NUMBERS[short]} more. Pick ${short > 1 ? "them" : "it"} and we’ll send the box.` : null}
              {tried === "added" ? (
                <>
                  {box.name} added.{" "}
                  <a href="#basket" className="corner-link">
                    See your basket
                  </a>
                </>
              ) : null}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
