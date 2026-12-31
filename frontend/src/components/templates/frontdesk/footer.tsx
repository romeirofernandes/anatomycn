import "@/components/templates/frontdesk/frontdesk.css";

/** top floor first, the way a lobby board lists them */
const FLOORS = [
  { floor: "4", rooms: [{ label: "Questions", href: "#faq" }, { label: "What it won’t do", href: "#limits" }] },
  { floor: "3", rooms: [{ label: "Pricing", href: "#pricing" }, { label: "Set up a desk", href: "#start" }] },
  { floor: "2", rooms: [{ label: "Handovers", href: "#handover" }, { label: "A whole call", href: "#transcript" }] },
  { floor: "1", rooms: [{ label: "Phone", href: "#phone" }, { label: "Chat and email", href: "#chat" }] },
  { floor: "G", rooms: [{ label: "Front desk", href: "#top" }] },
];

const CONTACT = {
  phone: "020 7946 0142",
  email: "hello@frontdesk.example",
  note: "Yes, it will be the automated one. Ask for Imogen if you’d like a person.",
};
const LEGAL = "© 2026 Frontdesk Ltd, 3 Cloak Lane, Leeds";

export function Footer() {
  return (
    <footer className="frontdesk bg-(--frontdesk-ink) text-white">
      <div className="frontdesk-wrap grid gap-x-16 gap-y-14 py-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:py-24">
        <nav aria-label="Footer">
          <ul className="grid gap-y-3">
            {FLOORS.map(({ floor, rooms }) => (
              <li key={floor} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline lg:grid-cols-[6rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="text-4xl leading-none font-extrabold text-(--frontdesk-brass) lg:text-5xl">
                  {floor}
                </span>
                <span className="flex flex-wrap gap-x-8 text-xl font-semibold tracking-[-0.015em] lg:text-2xl">
                  {rooms.map((room) => (
                    <a key={room.href} href={room.href} className="inline-flex min-h-11 items-center underline-offset-[0.3em] hover:underline hover:decoration-2">
                      {room.label}
                    </a>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col justify-between gap-10 text-lg leading-[1.5]">
          <div>
            <a href={`tel:${CONTACT.phone.replaceAll(" ", "")}`} className="frontdesk-link inline-flex min-h-11 items-center text-2xl font-semibold tabular-nums">
              {CONTACT.phone}
            </a>
            <br />
            <a href={`mailto:${CONTACT.email}`} className="frontdesk-link inline-flex min-h-11 items-center">
              {CONTACT.email}
            </a>
            <p className="mt-4 max-w-[22rem] text-(--frontdesk-pink) text-pretty">{CONTACT.note}</p>
          </div>
          <p className="text-base text-(--frontdesk-pink-soft)">{LEGAL}</p>
        </div>
      </div>
    </footer>
  );
}
