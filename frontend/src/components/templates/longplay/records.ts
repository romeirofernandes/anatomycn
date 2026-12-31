import type * as React from "react";

export type Craft = "players" | "singers" | "desk" | "sleeve";

export type Record = {
  episode: number;
  /** up to 22 characters, so it still reads on the sleeve */
  title: string;
  artist: string;
  year: number;
  guest: string;
  job: string;
  craft: Craft;
  /** h:mm:ss or mm:ss */
  length: string;
  /** the colour of the paper label in the middle */
  label: string;
  notes: string;
  chapters: { at: string; what: string }[];
};

export const CRAFTS: { craft: Craft; name: string }[] = [
  { craft: "players", name: "Players" },
  { craft: "singers", name: "Singers" },
  { craft: "desk", name: "Behind the desk" },
  { craft: "sleeve", name: "Cut and sleeve" },
];

export const labelOf = (record: Record) => ({ "--longplay-label": record.label }) as React.CSSProperties;

/** newest first */
export const RECORDS: Record[] = [
  {
    episode: 61,
    title: "Night Bus Home",
    artist: "The Halden Girls",
    year: 1998,
    guest: "Marguerite Sole",
    job: "tape operator",
    craft: "desk",
    length: "1:14:20",
    label: "#ee4c32",
    notes:
      "Marguerite was nineteen, on her second week, and the only person in the building who knew which reel was which. She explains how the last song came to have the wrong drum take on it, and why nobody has ever asked for it to be fixed.",
    chapters: [
      { at: "04:12", what: "Getting the job by fixing the kettle" },
      { at: "22:48", what: "Forty reels and no labels" },
      { at: "51:30", what: "The wrong drums, played next to the right ones" },
    ],
  },
  {
    episode: 60,
    title: "Salt Ledger",
    artist: "Orrin Vale",
    year: 2011,
    guest: "Tobias Renn",
    job: "double bass",
    craft: "players",
    length: "58:41",
    label: "#d9a03c",
    notes:
      "Nine songs, two days, one microphone hung from a coat stand. Tobias brought the bass in through a window and says you can hear the draught on side two.",
    chapters: [
      { at: "06:05", what: "The window" },
      { at: "19:33", what: "Playing quieter than the chair" },
      { at: "44:10", what: "What Orrin cut from the title song" },
    ],
  },
  {
    episode: 59,
    title: "Cold Store",
    artist: "Mirelle and the Kin",
    year: 1983,
    guest: "Pauline Achterberg",
    job: "engineer",
    craft: "desk",
    length: "1:22:05",
    label: "#ece5da",
    notes:
      "A meat warehouse in January, a singer with a cold and a room that had to be handed back by six. Pauline brought the original track sheets, including the one where the vocal is marked “level check, wipe”.",
    chapters: [
      { at: "09:27", what: "Hiring a warehouse by the hour" },
      { at: "41:07", what: "The level check that became the record" },
      { at: "1:06:52", what: "Hearing it in a taxi" },
    ],
  },
  {
    episode: 58,
    title: "Plain Dealing",
    artist: "Jonah Creed",
    year: 2004,
    guest: "Adaeze Umeh",
    job: "backing vocals",
    craft: "singers",
    length: "1:03:37",
    label: "#d9a03c",
    notes:
      "Adaeze sang all eleven voices in the choir. There was a budget for a real one, and she tells us where it went. Includes the choir on its own, one voice at a time.",
    chapters: [
      { at: "11:20", what: "Being eleven people" },
      { at: "33:02", what: "The choir, voice by voice" },
      { at: "49:45", what: "The invoice" },
    ],
  },
  {
    episode: 57,
    title: "Ferry Weather",
    artist: "Low Harbour",
    year: 1976,
    guest: "Stellan Boyce",
    job: "producer",
    craft: "desk",
    length: "1:31:12",
    label: "#ee4c32",
    notes:
      "Our longest one. Stellan kept a diary for all fourteen weeks and reads from it, including the page about the foghorn, which was not planned and is in the right key.",
    chapters: [
      { at: "07:58", what: "Week one: no songs" },
      { at: "38:16", what: "The foghorn" },
      { at: "1:12:40", what: "Week fourteen: nine songs, no money" },
    ],
  },
  {
    episode: 56,
    title: "Nothing on Sunday",
    artist: "The Quarter Past",
    year: 1991,
    guest: "Ruta Maslow",
    job: "drums",
    craft: "players",
    length: "49:58",
    label: "#d9a03c",
    notes:
      "Ruta joined on the Thursday and recorded on the Friday. She plays the fill everybody gets wrong, slowly, four times.",
    chapters: [
      { at: "03:40", what: "An audition over the phone" },
      { at: "21:15", what: "The fill, slowly" },
      { at: "40:08", what: "Leaving on the Monday" },
    ],
  },
  {
    episode: 55,
    title: "Glasshouse",
    artist: "Imke Torvald",
    year: 1987,
    guest: "Benedikt Crane",
    job: "cutting engineer",
    craft: "sleeve",
    length: "1:08:16",
    label: "#ece5da",
    notes:
      "How twenty-six minutes were fitted on a side meant for twenty. Benedikt cut it three times, and brought the two that jumped.",
    chapters: [
      { at: "08:31", what: "What a groove can hold" },
      { at: "29:50", what: "The cut that jumped" },
      { at: "55:04", what: "Writing in the run-out" },
    ],
  },
  {
    episode: 54,
    title: "Second Kitchen",
    artist: "Dara Quill",
    year: 2016,
    guest: "Lupe Santering",
    job: "string arranger",
    craft: "players",
    length: "56:22",
    label: "#d9a03c",
    notes:
      "Four players made to sound like twenty, then made to sound like four again. Lupe reads the message from Dara that said “less film”.",
    chapters: [
      { at: "05:55", what: "The first version" },
      { at: "24:37", what: "“Less film”" },
      { at: "42:19", what: "Four chairs, one microphone each" },
    ],
  },
  {
    episode: 53,
    title: "Long Field",
    artist: "The Abel Moss Trio",
    year: 1969,
    guest: "Winifred Tarr",
    job: "sleeve photographer",
    craft: "sleeve",
    length: "52:49",
    label: "#ee4c32",
    notes:
      "The horse was not hired. Winifred had one frame left when it walked in, and the label paid for the whole day anyway.",
    chapters: [
      { at: "10:02", what: "Finding a field" },
      { at: "27:26", what: "The last frame" },
      { at: "46:30", what: "Where the horse lived" },
    ],
  },
  {
    episode: 52,
    title: "Hotel Piano",
    artist: "Celeste Marrow",
    year: 2009,
    guest: "Kofi Brandtley",
    job: "producer",
    craft: "desk",
    length: "1:11:33",
    label: "#ece5da",
    notes:
      "Recorded in a lobby between midnight and five, with the lift switched off by arrangement. Kofi explains the arrangement.",
    chapters: [
      { at: "06:44", what: "Asking the night porter" },
      { at: "35:12", what: "A piano nobody had tuned" },
      { at: "59:08", what: "The guest in room 14" },
    ],
  },
  {
    episode: 51,
    title: "Paper Boats",
    artist: "Sister Lowell",
    year: 1979,
    guest: "Ghislaine Porteus",
    job: "lead vocal",
    craft: "singers",
    length: "1:02:10",
    label: "#d9a03c",
    notes:
      "Ghislaine was asked for a guide vocal and sent home. The first time she heard it finished was in a shoe shop.",
    chapters: [
      { at: "12:36", what: "One pass, coat on" },
      { at: "31:41", what: "The shoe shop" },
      { at: "48:55", what: "Getting the credit, in 1994" },
    ],
  },
  {
    episode: 50,
    title: "The Big Quiet",
    artist: "Norrland Motor Club",
    year: 2002,
    guest: "Aksel Finnmoor",
    job: "guitar",
    craft: "players",
    length: "1:07:04",
    label: "#ee4c32",
    notes:
      "Everybody remembers the forty seconds of nothing in the middle. Aksel explains that the amplifier had caught fire.",
    chapters: [
      { at: "04:59", what: "A borrowed amplifier" },
      { at: "26:13", what: "The forty seconds" },
      { at: "53:47", what: "Doing it live, on purpose" },
    ],
  },
];
