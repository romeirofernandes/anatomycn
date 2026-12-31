"use client";

import * as React from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Parcel } from "@/components/anatomy/parcel/parcel";
import { nextPost, say, useShopTime } from "@/components/templates/corner/clock";
import { Roll } from "@/components/templates/corner/stepper";
import { BOXES, money, type Box, type BoxItem } from "@/components/templates/corner/stock";
import { useBasket } from "@/components/templates/corner/use-basket";
import { Resize } from "@/components/templates/motion/resize";
import "@/components/templates/corner/corner.css";

const TITLE = "Build a box";
const NOTE = "Two coffees every week, or four things off the shelves just once. Either way the postage is on us.";
const NUMBERS = ["none", "one", "two", "three", "four"];
const PICKED: Record<Box["id"], string[]> = { coffee: ["side-door", "night-shift"], pantry: ["beans", "oil", "jam", "tea"] };

const cardOf = (box: Box, inside: BoxItem[]) => {
  const names = inside.map(({ short }) => short);
  const said = box.id === "coffee" ? names.join(" and ") : names.join(", ");
  return said ? said[0].toUpperCase() + said.slice(1) : "Nothing in here yet";
};

function Tick() {
  return (
    <span aria-hidden="true" className="corner-choice-tick">
      <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={3} />
    </span>
  );
}

export function CornerBox() {
  const { add } = useBasket();
  const [kind, setKind] = React.useState<Box["id"]>("coffee");
  const [picked, setPicked] = React.useState(PICKED);
  const [name, setName] = React.useState("");
  const [tried, setTried] = React.useState<"" | "short" | "added">("");
  const posts = say(nextPost(useShopTime()), { weekday: "short", day: "numeric", month: "short" }).replace(",", "");

  const box = BOXES.find(({ id }) => id === kind) ?? BOXES[0];
  const inside = picked[kind].flatMap((id) => box.items.find((item) => item.id === id) ?? []);
  const short = box.pick - inside.length;
  const kilos = `${(inside.reduce((sum, { grams }) => sum + grams, 0) / 1000).toFixed(1)} kg`;
  const card = cardOf(box, inside);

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
    const to = name.trim();
    add({
      id: [kind, ...inside.map(({ id }) => id).sort(), to].join("/"),
      name: box.name,
      note: `${card}${to ? `, for ${to}` : ""}. ${box.id === "coffee" ? "Every week until you stop it." : "Just once."}`,
      price: box.price,
      postFree: true,
    });
    setTried("added");
  };

  return (
    <section id="box" aria-labelledby="corner-box-title" className="corner bg-(--corner-sky) pt-16 md:pt-28">
      <div className="corner-wrap">
        <h2 id="corner-box-title" className="corner-h2">
          {TITLE}
        </h2>
        <p className="corner-lead mt-4 max-w-[36rem]">{NOTE}</p>
        <form onSubmit={submit} className="mt-10 grid rounded-(--corner-round-panel) bg-(--corner-white) md:mt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="grid content-start gap-10 px-5 pt-6 sm:p-8 lg:p-10">
            <fieldset>
              <legend className="corner-h3">1. Choose a box</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {BOXES.map(({ id, name: label, how, price }) => (
                  <label key={id} className="corner-choice corner-press">
                    <input type="radio" name="corner-box-kind" className="sr-only" checked={kind === id} onChange={() => (setKind(id), setTried(""))} />
                    <span>
                      <span className="corner-label block">
                        {label}, {money(price)}
                      </span>
                      <span className="corner-small block text-(--corner-muted)">{how}</span>
                    </span>
                    <Tick />
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset aria-describedby="corner-box-hint">
              <legend className="corner-h3">2. Pick {NUMBERS[box.pick]} things to go in it</legend>
              <p id="corner-box-hint" className="corner-small mt-1 text-(--corner-muted)">
                {short > 0 ? `Room for ${NUMBERS[short]} more.` : "That’s full. Pick another and it swaps with your first."}
              </p>
              <Resize className="-mx-1">
                <div key={kind} className={`corner-arrive grid gap-3 px-1 pt-4 pb-1 ${kind === "pantry" ? "grid-cols-2 sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                  {box.items.map((item) => (
                    <label key={item.id} data-tight={kind === "pantry" || undefined} className="corner-choice corner-press">
                      <input type="checkbox" className="sr-only" checked={picked[kind].includes(item.id)} onChange={() => toggle(item.id)} />
                      <span className="corner-label">
                        {item.name}
                        <span className="corner-small block font-normal text-(--corner-muted)">{item.note}</span>
                      </span>
                      <Tick />
                    </label>
                  ))}
                </div>
              </Resize>
            </fieldset>
            <div>
              <label htmlFor="corner-box-name" className="corner-h3 block">
                3. Who’s it for?
              </label>
              <p id="corner-box-name-hint" className="corner-small mt-1 text-(--corner-muted)">
                We’ll write it on the label.
              </p>
              <input
                id="corner-box-name"
                name="recipient"
                autoComplete="name"
                maxLength={16}
                placeholder="Robin Hale"
                aria-describedby="corner-box-name-hint"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="corner-field mt-4"
              />
            </div>
          </div>
          <div className="flex flex-col p-5 sm:p-8 lg:p-10 lg:pl-0">
            <div className="mx-auto my-auto aspect-4/3 w-full max-w-[30rem]">
              <Parcel brand="Corner" to={name.trim() || "You"} status={`Posts ${posts}`} tracking={`${box.name} ${kilos}`} message={card} accent="#0b6b3a" />
            </div>
            <Resize>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 pt-6">
                {[
                  { term: "Inside", value: card },
                  { term: "Weight", value: kilos },
                  { term: "Posted", value: posts },
                ].map(({ term, value }) => (
                  <div key={term} className="col-span-2 grid grid-cols-subgrid border-t border-(--corner-line) py-2.5">
                    <dt className="text-(--corner-muted)">{term}</dt>
                    <dd className="text-right tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </Resize>
            <button type="submit" data-kind="main" className="corner-button corner-press mt-3 w-full">
              Add to basket,{" "}
              <span>
                <Roll>{money(box.price)}</Roll>
              </span>
            </button>
            <p role="status" className="corner-small mt-3 min-h-6 text-center">
              {tried === "short" ? `Pick ${NUMBERS[short]} more and it’s ready to go.` : null}
              {tried === "added" ? `${box.name} added to your basket.` : null}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
