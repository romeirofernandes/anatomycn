"use client";

import * as React from "react";
import { motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { readNotes } from "@/components/templates/longplay/deck";
import { useProgress } from "@/components/templates/motion/progress";
import "@/components/templates/longplay/longplay.css";

const QUOTE = {
  words:
    "She had a cold and we had the room until six. I told her I was only setting a level, and I let the tape run. That is the take. She found out in March, when her mother rang to say it was on the radio.",
  who: "Pauline Achterberg",
  what: "Engineer on Cold Store, by Mirelle and the Kin",
  label: "Cold Store, Mirelle and the Kin, 1983, side A, 33 rpm",
  /** minutes and seconds into the episode */
  at: [41, 7],
  episode: 59,
};

const WORDS = `“${QUOTE.words}”`.split(" ");
const SAID = QUOTE.at[0] * 60 + QUOTE.at[1];
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/* when each thing happens, as a share of the pinned stretch */
const READ = [0.03, 0.44];
const GONE = [0.48, 0.55];
const TURN = [0.47, 0.68];

/* the arm, in hundredths of the record's radius from its middle */
const PIVOT = { x: 80, y: -66 };
const NEEDLE = { x: 58, y: -15 };
const needleAt = (degrees: number) => {
  const turn = (degrees * Math.PI) / 180;
  const [dx, dy] = [NEEDLE.x - PIVOT.x, NEEDLE.y - PIVOT.y];
  const [x, y] = [PIVOT.x + dx * Math.cos(turn) - dy * Math.sin(turn), PIVOT.y + dx * Math.sin(turn) + dy * Math.cos(turn)];
  return { radius: Math.hypot(x, y), angle: (Math.atan2(y, x) * 180) / Math.PI };
};
const REST = needleAt(0);

/**
 * One record behind one quote, turned by the scroll. The words light up as the needle goes in; then the record is
 * turned over, and its other side is the ground the rest of the page stands on.
 */
export function Quote() {
  const section = React.useRef<HTMLElement>(null);
  const time = React.useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const coming = useProgress(section, ["start end", "start start"]);
  const travel = useProgress(section, ["start start", "end end"]);

  // the clock runs up to the minute as the record comes into view, and stops on it
  useMotionValueEvent(coming, "change", (now) => {
    const text = still ? clock(SAID) : clock(SAID - Math.round((1 - now) * 24));
    if (time.current && time.current.textContent !== text) time.current.textContent = text;
  });

  const spin = useTransform(() => coming.get() * 120 + travel.get() * 420);
  const swing = useTransform(travel, [0, READ[1]], [0, 9]);
  const groove = useTransform(swing, (now) => {
    const { radius, angle } = needleAt(now);
    return `rotate(${angle.toFixed(2)}deg) scale(${(radius / 100).toFixed(4)})`;
  });
  const away = useTransform(travel, GONE, [1, 0]);
  const hidden = useTransform(travel, (now) => (now > GONE[1] ? "hidden" : "visible"));
  // seen from straight ahead a turning disc is an ellipse, closing and then opening
  const over = useTransform(travel, TURN, [0, Math.PI]);
  const front = useTransform(over, (now) => Math.max(0, Math.cos(now)));
  // and once it is lying open it spreads until it is the ground, and its label goes in
  const lift = useTransform(travel, [0.62, 0.74], [1, 1.9]);
  const label = useTransform(travel, [0.62, 0.73], [1, 0]);
  const back = useTransform(() => Math.max(0, -Math.cos(over.get())) * lift.get());
  const titleY = useTransform(travel, [0.58, 0.76], ["55%", "0%"]);
  const title = useTransform(travel, [0.6, 0.66], [0, 1]);

  return (
    <section ref={section} aria-label={`From episode ${QUOTE.episode}`} className="longplay longplay-side-a">
      <div className="longplay-stage">
        <motion.div aria-hidden="true" className="longplay-platter" style={still ? undefined : { scaleY: front }}>
          <svg viewBox="-100 -100 200 200" className="longplay-vinyl">
            <circle r={100} />
            {[97, 91, 90, 84, 78, 77, 71, 65, 59, 58, 52, 46, 40].map((r) => (
              <circle key={r} r={r} data-groove="" />
            ))}
          </svg>
          {/* the groove it's in, from the needle to the edge of the screen */}
          <motion.svg viewBox="-100 -100 200 200" className="longplay-groove" style={still ? { transform: `rotate(${REST.angle}deg) scale(${REST.radius / 100})` } : { transform: groove }}>
            <path d="M100 0A100 100 0 0 1 64 77" />
          </motion.svg>
          <motion.svg viewBox="-33 -33 66 66" className="longplay-label-ring" style={still ? undefined : { rotate: spin }}>
            <defs>
              <path id="longplay-label-ring" d="M0 28.6A28.6 28.6 0 1 1 0.01 28.6" />
            </defs>
            <circle r={33} />
            <text>
              <textPath href="#longplay-label-ring" textLength={177} lengthAdjust="spacing">{`${QUOTE.label}  /  `.repeat(2)}</textPath>
            </text>
          </motion.svg>
          <motion.svg
            viewBox="-100 -100 200 200"
            className="longplay-arm"
            style={still ? undefined : { rotate: swing, transformOrigin: `${(PIVOT.x + 100) / 2}% ${(PIVOT.y + 100) / 2}%` }}
          >
            <path d={`M${PIVOT.x + 4.6} ${PIVOT.y - 10.6}L${NEEDLE.x + 2.6} ${NEEDLE.y - 6}`} strokeWidth={1.1} />
            <path d={`M${NEEDLE.x + 3.5} ${NEEDLE.y - 8}L${NEEDLE.x} ${NEEDLE.y}`} strokeWidth={2.8} />
            <circle cx={PIVOT.x} cy={PIVOT.y} r={3.4} />
          </motion.svg>
        </motion.div>

        <motion.figure className="longplay-wrap longplay-said" style={still ? undefined : { opacity: away, visibility: hidden }}>
          <blockquote className="longplay-quote">
            {WORDS.map((word, i) => (
              <Word key={i} at={i / WORDS.length} travel={travel} still={Boolean(still)}>
                {i ? ` ${word}` : word}
              </Word>
            ))}
          </blockquote>
          <figcaption className="longplay-by">
            <p>
              <span className="longplay-label block">{QUOTE.who}</span>
              <span className="text-(--longplay-quiet)">{QUOTE.what}</span>
            </p>
            <a href={`#episode-${QUOTE.episode}`} onClick={() => readNotes(QUOTE.episode)} className="longplay-link inline-flex min-h-11 items-center">
              Read the notes for episode {QUOTE.episode}
            </a>
          </figcaption>
          <p className="longplay-minute">
            <span className="sr-only">Said at </span>
            <span ref={time}>{clock(SAID)}</span>
          </p>
        </motion.figure>

        {still ? null : (
          <>
            <motion.div aria-hidden="true" className="longplay-platter longplay-over" style={{ scaleX: lift, scaleY: back }}>
              <motion.svg viewBox="-100 -100 200 200" style={{ opacity: label }}>
                {[97, 91, 84, 77, 71, 65, 58, 52, 46, 40].map((r) => (
                  <circle key={r} r={r} />
                ))}
              </motion.svg>
              <motion.span style={{ scale: label }} />
            </motion.div>
            <motion.p className="longplay-wrap longplay-side" style={{ opacity: title, y: titleY }}>
              <span>Side</span> <span>B</span>
            </motion.p>
          </>
        )}
      </div>
      {still ? (
        <p className="longplay-side">
          <span>Side</span> <span>B</span>
        </p>
      ) : null}
    </section>
  );
}

function Word({ at, travel, still, children }: { at: number; travel: MotionValue<number>; still: boolean; children: string }) {
  const start = READ[0] + at * (READ[1] - READ[0] - 0.04);
  const opacity = useTransform(travel, [start, start + 0.04], [0.26, 1]);
  return <motion.span style={still ? undefined : { opacity }}>{children}</motion.span>;
}
