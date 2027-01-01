"use client";

import * as React from "react";
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { TheTurntable } from "@/components/anatomy/the-turntable/the-turntable";
import { Cover, Disc } from "@/components/templates/longplay/covers";
import { play, skip, toggleDeck, useDeck } from "@/components/templates/longplay/deck";
import { RECORDS, type Record } from "@/components/templates/longplay/records";
import "@/components/templates/longplay/longplay.css";

const COUNT = RECORDS.length;
/** how far a sleeve that isn't in front is turned away, in degrees */
const TURNED = 54;
/** the deck stands beside the sleeves here, and under them anywhere else. The stylesheet asks the same */
const BESIDE = "(min-width: 64rem) and (min-aspect-ratio: 6/5)";

/** how many sleeves from the front this one stands. The crate goes round, so never more than half of them */
const fromFront = (index: number, at: number) => {
  const away = (((index - at) % COUNT) + COUNT) % COUNT;
  return away > COUNT / 2 ? away - COUNT : away;
};

/** The crate: every sleeve in one run across the screen, the one in front, and the deck its record goes on. */
export function Crate() {
  const record = useDeck((deck) => deck.record);
  const still = useReducedMotion();
  const scene = React.useRef<HTMLDivElement>(null);
  const sleeves = React.useRef<(HTMLButtonElement | null)[]>([]);
  // which sleeve is in front, and by how much: 2.4 is on its way from the third to the fourth
  const at = useMotionValue(RECORDS.indexOf(record));
  const drag = React.useRef<{ x: number; from: number; moved: boolean; last: number; time: number; speed: number } | null>(null);
  const dragged = React.useRef(false);

  const place = React.useCallback(() => {
    const box = scene.current;
    const first = sleeves.current[0];
    if (!box || !first) return;
    const width = box.clientWidth;
    const size = first.offsetWidth;
    const front = first.offsetLeft + size / 2;
    const wide = window.matchMedia(BESIDE).matches;
    // the first sleeve on each side, then even steps until the sixth is off the screen
    const left = front - size * (wide ? 0.7 : 0.78);
    const right = wide ? width / 2 + size * 1.34 : front + size * 0.78;
    const [stepLeft, stepRight] = [(left + size * 0.3) / 4.5, (width + size * 0.3 - right) / 4.5];
    const now = at.get();
    sleeves.current.forEach((el, i) => {
      if (!el) return;
      const away = fromFront(i, now);
      const near = Math.min(1, Math.abs(away));
      const past = Math.max(0, Math.abs(away) - 1);
      const x = away < 0 ? (left - front) * near - stepLeft * past : (right - front) * near + stepRight * past;
      el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${(-size * 0.3 * near).toFixed(1)}px) rotateY(${(-Math.sign(away) * TURNED * near).toFixed(2)}deg)`;
      el.style.zIndex = String(20 - Math.round(Math.abs(away) * 2));
      (el.lastElementChild!.firstElementChild as HTMLElement).style.opacity = (near * 0.34 + past * 0.05).toFixed(3);
    });
  }, [at]);

  useMotionValueEvent(at, "change", place);

  React.useLayoutEffect(() => {
    place();
    const fit = new ResizeObserver(place);
    if (scene.current) fit.observe(scene.current);
    return () => fit.disconnect();
  }, [place]);

  // the nearest way round to wherever the deck says
  const settle = React.useCallback(
    (to: Record) => {
      const away = fromFront(RECORDS.indexOf(to), at.get());
      const goal = Math.round(at.get() + away);
      if (still) at.set(goal);
      else animate(at, goal, { type: "spring", stiffness: 170, damping: 26, mass: 0.9 });
    },
    [at, still],
  );
  const arrived = React.useRef(false);
  React.useEffect(() => {
    // on arrival somebody has just been through the first three
    if (!arrived.current && !still) at.set(at.get() - 3);
    arrived.current = true;
    settle(record);
  }, [record, settle, at, still]);

  const down = (event: React.PointerEvent) => {
    dragged.current = false;
    if (event.button !== 0 || (event.target as Element).closest(".longplay-deck")) return;
    drag.current = { x: event.clientX, from: at.get(), moved: false, last: event.clientX, time: event.timeStamp, speed: 0 };
  };
  const move = (event: React.PointerEvent) => {
    const one = drag.current;
    if (!one) return;
    const by = event.clientX - one.x;
    if (!one.moved) {
      if (Math.abs(by) < 6) return;
      one.moved = true;
      dragged.current = true;
      at.stop();
      one.from = at.get();
      one.x = event.clientX;
      scene.current?.setPointerCapture(event.pointerId);
      return;
    }
    const passed = event.timeStamp - one.time;
    if (passed > 0) one.speed = 0.6 * one.speed + 0.4 * ((event.clientX - one.last) / passed);
    one.last = event.clientX;
    one.time = event.timeStamp;
    at.set(one.from - by / dragStep(scene.current));
  };
  const up = (event: React.PointerEvent) => {
    const one = drag.current;
    drag.current = null;
    if (!one?.moved) return;
    // a flick carries on for a moment, a slow drag stops where it was let go
    const flung = event.timeStamp - one.time < 60 ? (one.speed * 140) / dragStep(scene.current) : 0;
    const index = ((Math.round(at.get() - flung) % COUNT) + COUNT) % COUNT;
    if (RECORDS[index] === record) settle(record);
    else play(RECORDS[index]);
  };

  const turnTo = (event: React.KeyboardEvent) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    skip(by);
    sleeves.current[(RECORDS.indexOf(record) + by + COUNT) % COUNT]?.focus({ preventScroll: true });
  };

  return (
    <div ref={scene} className="longplay-crate" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div role="group" aria-label="The last twelve records. Arrow keys flip through them." className="longplay-run" onKeyDown={turnTo}>
        {RECORDS.map((one, i) => (
          <button
            key={one.episode}
            ref={(el) => {
              sleeves.current[i] = el;
            }}
            type="button"
            tabIndex={one === record ? 0 : -1}
            aria-current={one === record}
            aria-label={`${one.title} by ${one.artist}`}
            onClick={() => {
              if (dragged.current) return;
              if (one === record) toggleDeck();
              else play(one);
            }}
            className="longplay-sleeve"
          >
            <Cover record={one} />
            <span className="longplay-shade">
              <span />
            </span>
          </button>
        ))}
      </div>
      <Deck scene={scene} still={Boolean(still)} />
    </div>
  );
}

/** how far to drag for one sleeve */
const dragStep = (box: HTMLElement | null) => Math.min(170, (box?.clientWidth ?? 800) * 0.32);

/* ————— the deck ————— */

/** the sleeve has come round before its record leaves it */
const SETTLE = 300;
const FLIGHT = 760;
/** the platter's own time to run down, then the loop can be held where it is */
const RUN_DOWN = 1450;

function Deck({ scene, still }: { scene: React.RefObject<HTMLDivElement | null>; still: boolean }) {
  const record = useDeck((deck) => deck.record);
  const spinning = useDeck((deck) => deck.spinning);
  // what is on the platter, a moment behind what is in front
  const [loaded, setLoaded] = React.useState(record);
  // the loop held still, once the platter has run down
  const [held, setHeld] = React.useState(false);
  const deck = React.useRef<HTMLDivElement>(null);
  const disc = React.useRef<HTMLDivElement>(null);

  /** the figure's own controls: the first is its start and stop key, the last its arm */
  const press = (which: "start" | "arm") =>
    [...(deck.current?.querySelectorAll('[data-hot="press"]') ?? [])].at(which === "start" ? 0 : -1)?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

  const was = React.useRef(spinning);
  React.useEffect(() => {
    if (was.current === spinning) return;
    was.current = spinning;
    if (spinning) {
      press("start");
      return;
    }
    // the arm comes up, the platter runs down under it, and only then is the loop held
    press("arm");
    press("start");
    const hold = setTimeout(() => setHeld(true), RUN_DOWN);
    return () => {
      clearTimeout(hold);
      setHeld(false);
    };
  }, [spinning]);

  React.useEffect(() => {
    if (record === loaded) return;
    const box = scene.current;
    const from = disc.current;
    const platter = deck.current?.querySelectorAll('[data-hot="hover"]')[1]?.querySelector("circle");
    const seen = box?.getBoundingClientRect();
    const watched = !still && seen && seen.bottom > 0 && seen.top < window.innerHeight;
    let flight: Animation | undefined;
    const leave = setTimeout(() => {
      press("arm");
      if (!watched || !from || !platter) {
        setLoaded(record);
        return;
      }
      const crate = box!.getBoundingClientRect();
      const slot = from.parentElement!;
      const size = slot.offsetWidth;
      // the record already on it, as the drawing puts it on the screen: a circle seen from above
      const mat = platter.getScreenCTM()!;
      const across = platter.r.baseVal.value * 2;
      const x = mat.e - (crate.x + slot.offsetLeft + size / 2);
      const y = mat.f - (crate.y + slot.offsetTop + size / 2);
      const beside = window.matchMedia(BESIDE).matches;
      const out = size * 1.02;
      const slid = beside ? `translate(${out}px, 0px) scale(1, 1)` : `translate(0px, ${out}px) scale(1, 1)`;
      flight = from.animate(
        [
          { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1, easing: "cubic-bezier(0.5, 0, 0.7, 0.7)" },
          { transform: slid, opacity: 1, offset: 0.46, easing: "cubic-bezier(0.3, 0.5, 0.3, 1)" },
          { transform: `translate(${x}px, ${y}px) scale(${(across * Math.hypot(mat.a, mat.c)) / size}, ${(across * Math.hypot(mat.b, mat.d)) / size})`, opacity: 1 },
        ],
        { duration: FLIGHT, fill: "forwards" },
      );
      flight.onfinish = () => {
        setLoaded(record);
        from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140 }).onfinish = () => flight?.cancel();
      };
    }, watched ? SETTLE : 0);
    return () => {
      clearTimeout(leave);
      if (flight?.playState === "running") flight.cancel();
    };
  }, [record, loaded, scene, still]);

  return (
    <>
      <div
        ref={deck}
        // a press on the deck does what the stop button does, so the two never disagree
        onClickCapture={(event) => {
          if (!event.nativeEvent.isTrusted || !(event.target as Element).closest("svg g")) return;
          event.stopPropagation();
          toggleDeck();
        }}
        className="longplay-deck"
      >
        <TheTurntable theme="dark" title={loaded.title} artist={loaded.artist} brand="Longplay" accent={loaded.label} playing={spinning || !held} />
      </div>
      {/* cut off at the sleeve's edge, so the record comes out of it */}
      <div className="longplay-out">
        <div ref={disc} className="longplay-flying">
          <Disc label={record.label} words={record.title} />
        </div>
      </div>
    </>
  );
}
