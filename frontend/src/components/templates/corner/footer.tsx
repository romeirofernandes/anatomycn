"use client";

import { daysAfter, HOURS_IN_SHORT, nextPost, say, useShopTime } from "@/components/templates/corner/clock";
import "@/components/templates/corner/corner.css";

const LINKS = [
  { label: "This week’s coffee", href: "#coffees" },
  { label: "Build a box", href: "#box" },
  { label: "Delivery days", href: "#delivery" },
  { label: "Find the shop", href: "#visit" },
  { label: "Questions", href: "#questions" },
];
const CONTACT = [
  { label: "01632 960 114", href: "tel:+441632960114" },
  { label: "hello@corner.example", href: "mailto:hello@corner.example" },
];
const LEGAL = "Corner Provisions Ltd, 1 Fennel Street, Aldermouth, AL7 2DK";

export function CornerFooter() {
  const now = useShopTime();
  const posts = nextPost(now);

  return (
    <footer className="corner bg-(--corner-sky) pt-16 pb-8 md:pt-24">
      <div className="corner-wrap">
        <div className="grid gap-x-16 gap-y-12 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 className="corner-h2">The next roast is {say(posts, { weekday: "long", day: "numeric", month: "long" })}</h2>
            <p className="mt-4 max-w-[26rem]">
              Order by 5pm on {say(daysAfter(posts, -1), { weekday: "long" })} to be in it. The shop smells best around eleven that morning.
            </p>
          </div>
          <div className="grid gap-x-8 gap-y-10 min-[22rem]:grid-cols-2 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="max-sm:col-span-full">
              <h3 className="corner-label">Opening hours</h3>
              <dl className="corner-small mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 tabular-nums">
                {HOURS_IN_SHORT.map(({ days, hours }) => (
                  <div key={days} className="col-span-2 grid grid-cols-subgrid">
                    <dt className="whitespace-nowrap">{days}</dt>
                    <dd className="whitespace-nowrap">{hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className="corner-label">Talk to us</h3>
              <ul className="corner-small mt-2">
                {CONTACT.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href} data-quiet="" className="corner-link inline-block py-1">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <nav aria-label="Footer">
              <h3 className="corner-label">The shop</h3>
              <ul className="corner-small mt-2">
                {LINKS.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href} data-quiet="" className="corner-link inline-block py-1">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <div className="mt-16 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-(--corner-sky-deep) pt-6 md:mt-20">
          <a href="#top" className="corner-name py-1">
            Corner
          </a>
          <p className="corner-small text-(--corner-muted)">
            © {now.date.getUTCFullYear()} {LEGAL}
          </p>
        </div>
      </div>
    </footer>
  );
}
