export type Coffee = { id: string; name: string; from: string; tastes: string; /** what it is best made in */ brew: string; price: number };

export const COFFEES: Coffee[] = [
  { id: "shopkeeper", name: "Shopkeeper", from: "Brazil and Guatemala", tastes: "Toasted hazelnut, cocoa, brown toast", brew: "For cafetière or moka pot", price: 8.5 },
  { id: "side-door", name: "Side Door", from: "Huila, Colombia", tastes: "Red apple, caramel, a bit of orange peel", brew: "For filter or cafetière", price: 9.5 },
  { id: "long-weekend", name: "Long Weekend", from: "Guji, Ethiopia", tastes: "Tinned peaches, black tea, honey", brew: "For filter", price: 11 },
  { id: "early-van", name: "Early Van", from: "Espresso blend, three farms", tastes: "Dark chocolate, treacle, walnut", brew: "For espresso, with or without milk", price: 9 },
  { id: "night-shift", name: "Night Shift", from: "Decaf from Chiapas, Mexico", tastes: "Malt loaf, dried fig, milk chocolate", brew: "For anything, at any hour", price: 9.5 },
];

export type BoxItem = { id: string; name: string; /** what fits on the card in the parcel */ short: string; note: string; grams: number };
export type Box = { id: "coffee" | "pantry"; name: string; pick: number; price: number; how: string; items: BoxItem[] };

export const BOXES: Box[] = [
  {
    id: "coffee",
    name: "Coffee box",
    pick: 2,
    price: 17,
    how: "Two bags, every week",
    items: COFFEES.map(({ id, name, tastes }) => ({ id, name, short: name, note: tastes.split(",").slice(0, 2).join(","), grams: 250 })),
  },
  {
    id: "pantry",
    name: "Pantry box",
    pick: 4,
    price: 26,
    how: "Four things, just once",
    items: [
      { id: "beans", name: "Butter beans", short: "beans", note: "700 g", grams: 700 },
      { id: "oil", name: "Olive oil", short: "oil", note: "500 ml", grams: 500 },
      { id: "jam", name: "Damson jam", short: "jam", note: "340 g", grams: 340 },
      { id: "honey", name: "Heather honey", short: "honey", note: "340 g", grams: 340 },
      { id: "pasta", name: "Dried pasta", short: "pasta", note: "500 g", grams: 500 },
      { id: "rice", name: "Risotto rice", short: "rice", note: "1 kg", grams: 1000 },
      { id: "salt", name: "Sea salt", short: "salt", note: "250 g", grams: 250 },
      { id: "tea", name: "Breakfast tea", short: "tea", note: "50 bags", grams: 125 },
    ],
  },
];

export const POSTAGE = 3.5;
export const FREE_POST_FROM = 30;

const POUNDS = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
/** £17, but £9.50 */
export const money = (amount: number) => POUNDS.format(amount).replace(".00", "");
/** £17.00, for a column of them */
export const pounds = (amount: number) => POUNDS.format(amount);
