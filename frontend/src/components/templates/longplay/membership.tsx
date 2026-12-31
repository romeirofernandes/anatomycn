"use client";

import * as React from "react";
import { CardStack } from "@/components/anatomy/card-stack/card-stack";
import "@/components/templates/longplay/longplay.css";

const TIERS = [
  {
    name: "Single",
    price: 4,
    gets: ["Every episode without adverts", "Two days early, on the Wednesday"],
    pays: "Pays for the tea and the train fares.",
  },
  {
    name: "Album",
    price: 8,
    gets: ["Everything in Single", "The whole conversation, uncut, usually about three hours", "First go at tickets for the tapings, a week ahead"],
    pays: "Pays for a day at Pell Street.",
  },
  {
    name: "Box set",
    price: 15,
    gets: ["Everything in Album", "A 7-inch in the post four times a year, with something from an episode on it", "Your name in the credits, read out by Dov"],
    pays: "Pays for the pressing, and most of the postage.",
  },
];

export function Membership() {
  const [chosen, setChosen] = React.useState(1);
  const [name, setName] = React.useState("");
  const [joined, setJoined] = React.useState(false);
  const tier = TIERS[chosen];
  // the chosen card goes to the front of the stand
  const cards = [...TIERS.slice(chosen), ...TIERS.slice(0, chosen)].map((one) => ({ label: one.name, value: `£${one.price} a month` }));

  const choose = (index: number) => {
    setChosen(index);
    setJoined(false);
  };

  return (
    <section id="membership" aria-labelledby="longplay-membership" data-surface="raised" className="longplay overflow-hidden">
      <div className="mx-auto max-w-[1680px] px-5 py-20 md:px-8 lg:py-28">
        <div className="grid gap-x-8 gap-y-4 lg:grid-cols-12">
          <h2 id="longplay-membership" className="text-2xl font-bold lg:col-span-4 lg:text-3xl lg:leading-tight">
            Membership keeps the show going
          </h2>
          <p className="max-w-[56ch] text-lg text-pretty lg:col-span-6 lg:col-start-7">
            Every episode is free in the end. About one listener in thirty pays, and that covers the studio, the clearances and
            Hanne. Stop whenever you like.
          </p>
        </div>

        <fieldset className="mt-12 flex flex-col items-start gap-x-[3.5vw] md:flex-row md:flex-wrap lg:mt-16">
          <legend className="sr-only">Pick a membership</legend>
          {TIERS.map((one, i) => (
            <div key={one.name} className="relative">
              <input
                type="radio"
                name="longplay-tier"
                id={`longplay-tier-${i}`}
                checked={i === chosen}
                onChange={() => choose(i)}
                className="peer sr-only"
              />
              <label
                htmlFor={`longplay-tier-${i}`}
                className="longplay-wide block cursor-pointer py-1 text-[clamp(3.25rem,7vw,7.5rem)] text-[#857e74] decoration-[0.06em] underline-offset-[0.12em] peer-checked:text-(--longplay-red) peer-checked:underline hover:text-(--longplay-text) peer-checked:hover:text-(--longplay-red)"
              >
                {one.name}
              </label>
            </div>
          ))}
        </fieldset>

        <div className="mt-6 grid items-center gap-x-8 gap-y-6 lg:grid-cols-12">
          {/* a press on the stand turns to the next card, the same as picking it above */}
          <div
            onClickCapture={(event) => {
              event.stopPropagation();
              choose((chosen + 1) % TIERS.length);
            }}
            className="-mx-5 lg:col-span-7 lg:-my-10 lg:-ml-16"
          >
            <div key={chosen} className="longplay-swap [--longplay-from:16px]">
              <CardStack theme="dark" accent="#ff4320" brand="Longplay" cards={cards} holder={name.trim() || "Your name"} playing={false} />
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="longplay-narrow text-[4.5rem]">
              £{tier.price} <span className="text-[2rem] tracking-normal">a month</span>
            </p>
            <ul className="mt-5 space-y-2 text-lg leading-snug">
              {tier.gets.map((get) => (
                <li key={get} className="max-w-[44ch] text-pretty">
                  {get}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-(--longplay-quiet)">{tier.pays}</p>

            <form
              className="mt-8 max-w-md"
              onSubmit={(event) => {
                event.preventDefault();
                setJoined(true);
              }}
            >
              <label htmlFor="longplay-holder" className="font-bold">
                Name on the card
              </label>
              <input
                id="longplay-holder"
                name="name"
                autoComplete="name"
                required
                maxLength={22}
                placeholder="Alex Morgan"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setJoined(false);
                }}
                className="longplay-field mt-2"
              />
              <button type="submit" className="longplay-button mt-4 w-full">
                Join on {tier.name}, £{tier.price} a month
              </button>
              <p role="status" className="mt-3 min-h-[1.5em] text-pretty">
                {joined ? `That is your card, ${name.trim()}. Payment is the next page.` : ""}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
