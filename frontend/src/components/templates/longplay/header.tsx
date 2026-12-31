import "@/components/templates/longplay/longplay.css";

const LINKS = [
  { label: "Episodes", href: "#episodes" },
  { label: "Hosts", href: "#hosts" },
  { label: "Tapings", href: "#tapings" },
  { label: "Liner notes", href: "#liner-notes" },
];

export function Header() {
  return (
    <header className="longplay">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center gap-x-10 gap-y-1 px-5 pt-4 md:px-8 md:pt-5">
        <a href="#top" className="longplay-wide flex min-h-11 items-center text-xl">
          Longplay
        </a>
        <nav aria-label="Main" className="order-last -mx-2 w-[calc(100%+1rem)] md:order-none md:mx-0 md:w-auto">
          <ul className="flex gap-x-2 md:gap-x-4">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="flex min-h-11 items-center px-2 decoration-2 underline-offset-[0.35em] hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#membership" className="longplay-link ms-auto flex min-h-11 items-center font-bold">
          Become a member
        </a>
      </div>
    </header>
  );
}
