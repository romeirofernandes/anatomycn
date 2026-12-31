"use client";

import * as React from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  motion,
  transform,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ground, hour } from "@/components/templates/dayone/daylight";
import { Logo } from "@/components/templates/dayone/logo";
import { DAYS } from "@/components/templates/dayone/programme";
import { useTimetable } from "@/components/templates/dayone/timetable-view";
import "@/components/templates/dayone/dayone.css";

const DATES = "16–17 Sep 2027";
const BUY = { label: "Get a ticket", href: "#tickets" };

/** `covers` are the ids of the sections a link stands for */
const LINKS = [
  { label: "Timetable", href: "#timetable", covers: ["timetable"] },
  { label: "Speakers", href: "#speakers", covers: ["speakers"] },
  { label: "Tickets", href: "#tickets", covers: ["tickets", "register"] },
  { label: "Getting there", href: "#getting-there", covers: ["getting-there"] },
  { label: "Questions", href: "#questions", covers: ["questions"] },
];

/** the link for the last section to have reached the middle of the screen, or -1 before the first */
function useCurrent() {
  const [current, setCurrent] = React.useState(-1);
  React.useEffect(() => {
    const sections = LINKS.flatMap((link, i) => link.covers.map((id) => ({ i, el: document.getElementById(id) })));
    const settle = () => {
      const reached = sections.filter(({ el }) => el && el.getBoundingClientRect().top < window.innerHeight * 0.45);
      setCurrent(reached.at(-1)?.i ?? -1);
    };
    // everything above the middle counts as in view, so a jump past a section is noticed too
    const watch = new IntersectionObserver(settle, { rootMargin: "99999px 0px -55% 0px" });
    for (const { el } of sections) if (el) watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return current;
}

/** where the sun stands on the bar's line, in pixels, and whether it is up */
function useSun(line: React.RefObject<HTMLElement | null>, stops: React.RefObject<HTMLElement | null>) {
  const { scrollY } = useScroll();
  const x = useMotionValue(0);
  const low = useMotionValue(8);
  const stretches = React.useRef<{ y: number[]; x: number[] }>({ y: [0, 1], x: [0, 0] });

  React.useEffect(() => {
    const move = () => {
      const { y: from, x: to } = stretches.current;
      const at = window.scrollY;
      x.set(transform(at, from, to));
      const [rise, set] = [from[1]!, from.at(-1)!];
      low.set(transform(at, [0, rise * 0.6, set - 260, set], [8, 0, 0, 8]));
    };
    // each link's own width of the line is the length of the section it stands for
    const measure = () => {
      const links = [...(stops.current?.querySelectorAll("a") ?? [])].map((el) => el.getBoundingClientRect());
      if (!links.length || !links[0]!.width || !line.current) return;
      const tops = LINKS.map((link) => document.getElementById(link.covers[0]!)).map((el) =>
        el ? el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45 : 0,
      );
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = [0, ...tops, end];
      if (y.some((value, i) => i && value <= y[i - 1]!)) return;
      const start = line.current.getBoundingClientRect().left;
      stretches.current = { y, x: [24, ...links.map((box) => box.left - start), links.at(-1)!.right - start] };
      move();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    if (stops.current) watch.observe(stops.current);
    const stop = scrollY.on("change", move);
    return () => {
      watch.disconnect();
      stop();
    };
  }, [line, stops, scrollY, x, low]);

  const smooth = useSpring(x, { stiffness: 320, damping: 42, mass: 0.4 });
  return { x: useReducedMotion() ? x : smooth, low };
}

/** the sky at the top and the night at the bottom colour the bar while they pass under it */
function useNight() {
  const [night, setNight] = React.useState(true);
  React.useEffect(() => {
    const under = new Set<Element>();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.target !== document.body) under[entry.isIntersecting ? "add" : "delete"](entry.target);
        setNight(under.size > 0);
      },
      { rootMargin: "-65px 0px -88% 0px" },
    );
    document.querySelectorAll("[data-dayone-night]").forEach((el) => watch.observe(el));
    // a page without a sky still gets an answer
    watch.observe(document.body);
    return () => watch.disconnect();
  }, []);
  return night;
}

export function Header() {
  const current = useCurrent();
  return (
    <header className="dayone-header">
      <a
        href="#main"
        className="dayone sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-40 focus:w-44 focus:rounded-[10px] focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <TopBar current={current} />
      <Bar current={current} />
    </header>
  );
}

/** the date, and while the timetable goes by, the hour it has got to */
function When({ day, children }: { day: string; children: React.ReactNode }) {
  const [running, setRunning] = React.useState(false);
  useMotionValueEvent(hour, "change", (now) => setRunning(now !== ""));
  return (
    <span className="dayone-when" data-running={running || undefined}>
      <span>{children}</span>
      <span aria-hidden>
        <span className="dayone-label tabular-nums">
          {day} <motion.span>{hour}</motion.span>
        </span>
      </span>
    </span>
  );
}

function TopBar({ current }: { current: number }) {
  const line = React.useRef<HTMLDivElement>(null);
  const stops = React.useRef<HTMLUListElement>(null);
  const { x, low } = useSun(line, stops);
  const passed = useTransform(x, (at) => `translateX(calc(-100% + ${at + 8}px))`);
  const night = useNight();
  const { day } = useTimetable();

  return (
    <motion.div className="dayone dayone-top" data-night={night || undefined} style={{ backgroundColor: ground }}>
      <div className="dayone-wrap relative flex h-full items-center">
        <a href="#top" className="-m-1 rounded-md p-1">
          <Logo />
          <span className="sr-only">, back to top</span>
        </a>
        <span className="dayone-small ml-6 text-(--dayone-muted) @max-6xl:hidden">
          <When day={DAYS[day]!.short}>{DATES}, Leipzig</When>
        </span>
        <nav aria-label="Main" className="mr-6 ml-auto h-full">
          <ul ref={stops} className="flex h-full">
            {LINKS.map((link, i) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={i === current ? "true" : undefined}
                  className="dayone-label flex h-full items-center rounded-md px-4 whitespace-nowrap text-(--dayone-muted) transition-colors duration-150 hover:text-(--dayone-ink) aria-[current]:text-(--dayone-ink)"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={BUY.href} className="dayone-button dayone-primary">
          {BUY.label}
        </a>
      </div>
      <div ref={line} className="dayone-horizon" aria-hidden>
        <motion.span className="dayone-passed" style={{ transform: passed }} />
        <motion.span className="dayone-small-sun" style={{ x, y: low }} />
      </div>
    </motion.div>
  );
}

function Bar({ current }: { current: number }) {
  const [open, setOpen] = React.useState(false);
  const bar = React.useRef<HTMLDivElement>(null);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const { day } = useTimetable();
  const { scrollYProgress } = useScroll();
  const across = useTransform(scrollYProgress, (at) => `${at * 100}%`);

  React.useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    bar.current?.querySelector<HTMLElement>("nav a")?.focus();
    return () => {
      root.style.overflow = "";
    };
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return;
    if (event.key === "Escape") {
      setOpen(false);
      toggle.current?.focus();
    }
    if (event.key !== "Tab") return;
    const stops = [...bar.current!.querySelectorAll<HTMLElement>("a, button")];
    const [first, last] = [stops[0], stops.at(-1)!];
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  return (
    <div ref={bar} data-open={open || undefined} onKeyDown={onKeyDown} className="dayone dayone-bar">
      <div className="dayone-shade fixed inset-x-0 bottom-0 h-dvh bg-(--dayone-night)/50" onClick={() => setOpen(false)} />
      <motion.nav
        id="dayone-menu"
        aria-label="Menu"
        className="dayone-sheet absolute inset-x-0 bottom-full rounded-t-[20px] pt-4 pb-4"
        style={{ backgroundColor: ground }}
      >
        <ul className="dayone-wrap">
          {LINKS.map((link, i) => (
            <li key={link.href} className="border-b border-(--dayone-line) last:border-0">
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={i === current ? "true" : undefined}
                className="dayone-h3 flex h-14 items-center justify-between"
              >
                {link.label}
                {i === current && <span className="size-[11px] rounded-full bg-(--dayone-sun)" />}
              </a>
            </li>
          ))}
        </ul>
      </motion.nav>
      <motion.div className="relative border-t border-(--dayone-line) pb-[env(safe-area-inset-bottom)]" style={{ backgroundColor: ground }}>
        <div className="dayone-crossing" aria-hidden>
          <motion.span style={{ x: across }}>
            <span className="dayone-small-sun" />
          </motion.span>
        </div>
        <div className="dayone-wrap flex h-[4.25rem] items-center gap-2">
          <a href="#top" onClick={() => setOpen(false)} className="dayone-label mr-auto whitespace-nowrap">
            <When day={DAYS[day]!.short.slice(0, 3)}>
              <span className="block">16–17 Sep</span>
            </When>
            <span className="block font-normal text-(--dayone-muted)">Leipzig</span>
            <span className="sr-only">, back to top</span>
          </a>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="dayone-menu"
            onClick={() => setOpen(!open)}
            className="dayone-button dayone-secondary px-3.5"
          >
            <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={18} strokeWidth={2} className="max-[359px]:hidden" aria-hidden />
            Menu
          </button>
          <a href={BUY.href} onClick={() => setOpen(false)} className="dayone-button dayone-primary">
            {BUY.label}
          </a>
        </div>
      </motion.div>
    </div>
  );
}
