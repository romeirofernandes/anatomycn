import "@/components/templates/longplay/longplay.css";

const LINKS = [
  { label: "Episodes", href: "#episodes" },
  { label: "Hosts", href: "#hosts" },
  { label: "Tapings", href: "#tapings" },
];

/** Scrolls away with the page. The dock takes over from it. */
export function Header() {
  return (
    <header id="top" className="longplay">
      <div className="longplay-wrap flex min-h-(--longplay-bar) items-center gap-x-8">
        <a href="#top" className="longplay-h3 flex min-h-11 items-center">
          Longplay
        </a>
        <nav aria-label="Main" className="ms-auto">
          <ul className="flex items-center gap-x-5 md:gap-x-8">
            {LINKS.map((link) => (
              <li key={link.href} className={link.href === "#episodes" ? "max-[23rem]:hidden" : "hidden md:block"}>
                <a href={link.href} className="longplay-small flex min-h-11 items-center text-(--longplay-quiet) transition-colors duration-150 hover:text-(--longplay-ink)">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a href="#membership" className="longplay-small longplay-link flex min-h-11 items-center">
                Become a member
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
