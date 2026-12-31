export type Talk = {
  title: string;
  speaker: string;
  who: string;
  about: string;
  /** the number they bring, and what it counts */
  figure: string;
  counts: string;
};
export type Session = { title: string; time: string; note: string };

/**
 * A row of the timetable. `everyone` rows fill all three rooms. A talk with a workshop and a
 * desk starts a block of two rows; the talk after it is the second row of the same block.
 */
export type Row =
  | { time: string; everyone: string; note: string }
  | { time: string; talk: Talk; opening?: boolean; workshop?: Session; desk?: Session };

export type Day = { id: string; short: string; name: string; rows: Row[] };

export const DAYS: Day[] = [
  {
    id: "thu",
    short: "Thursday",
    name: "Thursday 16",
    rows: [
      { time: "08:30", everyone: "Doors and coffee", note: "Collect your badge" },
      {
        time: "09:30",
        opening: true,
        talk: {
          title: "Quit slowly",
          speaker: "Marit Solberg",
          who: "Rota software for care homes, Bergen",
          about: "She took fourteen months to leave a hospital job, and says which of them were wasted.",
          figure: "14 months",
          counts: "to leave one job",
        },
      },
      {
        time: "10:10",
        talk: {
          title: "Forty phone calls before any code",
          speaker: "Dele Akinwande",
          who: "Scheduling for dental labs, Lagos",
          about: "The call list, the script, and the three answers that changed what he built.",
          figure: "40 calls",
          counts: "before any code",
        },
        workshop: { time: "10:10–11:30", title: "Twelve months in one spreadsheet", note: "With Tomasz Wilk. Bring a laptop." },
        desk: { time: "10:10–11:30", title: "Law desk", note: "Company forms, contracts, notice periods" },
      },
      {
        time: "10:50",
        talk: {
          title: "Splitting it with a friend",
          speaker: "Ilse Brandt",
          who: "Workwear repair, Ghent",
          about: "How two friends agreed on 60/40, and the clause that kept them friends when one left.",
          figure: "60/40",
          counts: "between two friends",
        },
      },
      { time: "11:30", everyone: "Coffee", note: "30 minutes" },
      {
        time: "12:00",
        talk: {
          title: "What year one costs",
          speaker: "Tomasz Wilk",
          who: "Used bakery ovens, Poznań",
          about: "€61,480, line by line, from the bank statements. Rent was the part he got right.",
          figure: "€61,480",
          counts: "spent in year one",
        },
        workshop: { time: "12:00–13:20", title: "Write your first ten calls", note: "With Dele Akinwande. You ring one of them." },
        desk: { time: "12:00–13:20", title: "Tax desk", note: "VAT, salaries, what to keep" },
      },
      {
        time: "12:40",
        talk: {
          title: "Sell it before it exists",
          speaker: "Rosa Quintana",
          who: "Shelving for small archives, Valencia",
          about: "Nine paid orders from one drawing, and how she worded the email to the tenth customer.",
          figure: "9 orders",
          counts: "from one drawing",
        },
      },
      { time: "13:20", everyone: "Lunch", note: "Included with every ticket" },
      {
        time: "14:40",
        talk: {
          title: "The idea I gave back",
          speaker: "Jorn Habeck",
          who: "Between companies, Kiel",
          about: "He returned €180,000 to his investors after seven months. He would do it in four now.",
          figure: "€180,000",
          counts: "given back",
        },
        workshop: { time: "14:40–16:00", title: "The founders’ agreement", note: "With Ilse Brandt. Come with your co-founder." },
        desk: { time: "14:40–16:00", title: "Insurance desk", note: "Liability, health, sick pay" },
      },
      {
        time: "15:20",
        talk: {
          title: "Borrowing from your mother",
          speaker: "Priya Nadkarni",
          who: "Repair kits for sewing machines, Leicester",
          about: "A family loan with a contract, a rate and a Sunday lunch where nobody mentions it.",
          figure: "1 loan",
          counts: "from family, with a contract",
        },
      },
      { time: "19:00", everyone: "Dinner in the hall", note: "One table, 40 places, for dinner tickets" },
    ],
  },
  {
    id: "fri",
    short: "Friday",
    name: "Friday 17",
    rows: [
      { time: "08:30", everyone: "Doors and coffee", note: "Keep your badge from Thursday" },
      {
        time: "09:30",
        opening: true,
        talk: {
          title: "The boring first week",
          speaker: "Aoife Brennan",
          who: "Payroll for theatres, Cork",
          about: "Bank account, registration, insurance, a phone number. The order that saves you nine days.",
          figure: "9 days",
          counts: "saved in the first weeks",
        },
      },
      {
        time: "10:10",
        talk: {
          title: "Say the price out loud",
          speaker: "Lukas Ehrig",
          who: "Lift inspections, Chemnitz",
          about: "He doubled his price on a Tuesday and lost one customer. The recording of that call is in the talk.",
          figure: "2× the price",
          counts: "and one customer lost",
        },
        workshop: { time: "10:10–11:30", title: "Find the first eleven", note: "With Nikhil Varde. Leave with a list of names." },
        desk: { time: "10:10–11:30", title: "Bank desk", note: "Business accounts, small loans" },
      },
      {
        time: "10:50",
        talk: {
          title: "Hiring the first person",
          speaker: "Samira Toubal",
          who: "Catering for film crews, Marseille",
          about: "What the first salary does to your month, and why she waited for the second big order.",
          figure: "2 big orders",
          counts: "before the first hire",
        },
      },
      { time: "11:30", everyone: "Coffee", note: "30 minutes" },
      {
        time: "12:00",
        talk: {
          title: "When to say no to money",
          speaker: "Edmund Oyelaran",
          who: "Cold storage for florists, Rotterdam",
          about: "Two offers, both refused, with the numbers from each and what he grew on instead.",
          figure: "2 offers",
          counts: "both refused",
        },
        workshop: { time: "12:00–13:20", title: "Set a price and defend it", note: "With Lukas Ehrig. You will be argued with." },
        desk: { time: "12:00–13:20", title: "Tax desk", note: "VAT, salaries, what to keep" },
      },
      {
        time: "12:40",
        talk: {
          title: "A shop is a company too",
          speaker: "Birgit Thoma",
          who: "Two hardware shops, Halle",
          about: "Stock, rent and opening hours, from someone who has never had an investor or wanted one.",
          figure: "2 shops",
          counts: "and never an investor",
        },
      },
      { time: "13:20", everyone: "Lunch", note: "Included with every ticket" },
      {
        time: "14:40",
        talk: {
          title: "Eleven customers, three years",
          speaker: "Nikhil Varde",
          who: "Label printing for breweries, Pune",
          about: "Why he stopped looking for more customers, and what the same eleven pay for now.",
          figure: "11 customers",
          counts: "in three years",
        },
        workshop: { time: "14:40–16:00", title: "Read a term sheet", note: "With Edmund Oyelaran. A real one, names removed." },
        desk: { time: "14:40–16:00", title: "Notary desk", note: "What to bring, what it costs" },
      },
      {
        time: "15:20",
        talk: {
          title: "Go and file it",
          speaker: "Carla Nunes",
          who: "Notary, Leipzig",
          about: "She fills in a company registration on stage, start to finish, in 31 minutes.",
          figure: "31 minutes",
          counts: "to file a company",
        },
      },
      { time: "16:00", everyone: "Drinks on the platform", note: "Until the hall closes at 18:00" },
    ],
  },
];
