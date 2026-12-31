import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { TextMorph } from "torph/react";
import { Button } from "@/components/motion/button/base";
import { Awaited } from "@/components/site/awaited";
import { GradientBackdrop } from "@/components/anatomy/gradient-backdrop/gradient-backdrop";
import { defaultsOf, FIGURES } from "@/figures";
import { EASE_OUT } from "@/lib/ease";
import { Link } from "@/lib/link";
import type { Match } from "@/lib/match";

const PROMPTS = ["Pricing", "Integrations", "AI product", "Uptime", "How it works"];
const OPENER = FIGURES.find((entry) => entry.slug === "flap-board") ?? FIGURES[0];

/**
 * The hero answers the request itself: whatever ranks first is the figure
 * standing on the gradient, so nobody has to scroll to see that it understood.
 * The gradient is the same in both themes, and the light drawing is the one that
 * holds against every band of it.
 */
export function Hero({
  request,
  onRequest,
  matches,
  onSubmit,
}: {
  request: string;
  onRequest: (request: string) => void;
  matches: Match[] | null;
  onSubmit: () => void;
}) {
  const input = React.useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const best = matches?.[0];
  const shown = best?.entry ?? OPENER;
  const { Figure } = shown;
  const line = matches && !best ? "Nothing fits that yet" : shown.name;

  return (
    <GradientBackdrop className="mx-2 rounded-3xl text-white sm:mx-3">
      <div className="grid items-center gap-x-10 gap-y-6 px-5 pt-14 pb-6 sm:px-10 lg:min-h-[38rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:px-14 lg:py-10">
        <div className="min-w-0">
          <h1 className="m-0 max-w-[12ch] text-[clamp(2.75rem,6vw,5rem)] leading-[0.98] font-medium tracking-[-0.05em] text-balance">
            Illustrations that move
          </h1>
          <p className="mt-5 max-w-[40ch] text-lg leading-normal text-pretty text-white/85">
            Tell us what the section is for and we&rsquo;ll find you one. It drops into any React
            project with one command.
          </p>

          <form
            role="search"
            className="finder mt-8 flex h-14 max-w-lg items-center gap-3 rounded-2xl bg-white ps-4 pe-2 text-[#0b0c12]"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
          >
            <HugeiconsIcon icon={Search01Icon} size={20} strokeWidth={1.8} className="shrink-0 text-black/50" />
            <input
              ref={input}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              value={request}
              onChange={(event) => onRequest(event.target.value)}
              aria-label="What are you building?"
              placeholder="A checkout page for my shop"
              autoComplete="off"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-black/50"
            />
            {request ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear"
                onClick={() => {
                  onRequest("");
                  input.current?.focus();
                }}
                className="size-10 shrink-0 text-black/55 hover:bg-black/5 hover:text-black"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.8} />
              </Button>
            ) : null}
          </form>

          <ul className="mt-4 flex max-w-lg flex-wrap gap-2 p-0" aria-label="Try one of these">
            {PROMPTS.map((prompt) => (
              <li key={prompt}>
                <Button
                  aria-pressed={request === prompt}
                  onClick={() => onRequest(request === prompt ? "" : prompt)}
                  className="h-9 bg-[#06070d]/70 px-3.5 font-normal text-white hover:bg-[#06070d] aria-pressed:bg-white aria-pressed:text-[#0b0c12]"
                >
                  {prompt}
                </Button>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <div className="figure-bare hero-figure relative grid">
            <AnimatePresence initial={false}>
              <motion.div
                key={shown.slug}
                className="col-start-1 row-start-1 min-w-0"
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(14px) scale(0.97)" }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px) scale(1)" }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              >
                <Awaited>
                  <Figure {...defaultsOf(shown)} theme="light" accent={shown.accent} />
                </Awaited>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-2 flex min-h-16 items-center justify-between gap-4 rounded-2xl bg-[#06070d] py-2 ps-5 pe-2">
            <p className="m-0 min-w-0" aria-live="polite">
              <TextMorph as="span" className="block text-base font-medium">
                {line}
              </TextMorph>
              {matches ? (
                <span className="block truncate text-sm text-white/65">
                  {best ? best.reason : "Try other words, or ask for it below"}
                </span>
              ) : null}
            </p>
            {matches && !best ? null : (
              <Link
                to={`/${shown.slug}`}
                className="press flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-white ps-4 pe-3 text-sm font-medium text-[#0b0c12] no-underline"
              >
                Use it
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </GradientBackdrop>
  );
}
