"use client";

import * as React from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { nextPost, say, useShopTime } from "@/components/templates/corner/clock";
import { Roll, Stepper } from "@/components/templates/corner/stepper";
import { FREE_POST_FROM, money, pounds } from "@/components/templates/corner/stock";
import { useBasket, type Line } from "@/components/templates/corner/use-basket";
import { Resize } from "@/components/templates/motion/resize";
import "@/components/templates/corner/corner.css";

type Order = { lines: Line[]; goods: number; postage: number; total: number; email: string };

function Totals({ goods, postage, children }: { goods: number; postage: number; children: React.ReactNode }) {
  return (
    <dl className="grid gap-1.5">
      <div className="flex justify-between">
        <dt>Shopping</dt>
        <dd>
          <Roll>{pounds(goods)}</Roll>
        </dd>
      </div>
      <div className="flex justify-between">
        <dt>Postage{postage ? <span className="text-(--corner-muted)">, free from {money(FREE_POST_FROM)}</span> : null}</dt>
        <dd className="tabular-nums">{postage ? pounds(postage) : "Free"}</dd>
      </div>
      <div className="corner-label flex justify-between">
        <dt>Total</dt>
        <dd>{children}</dd>
      </div>
    </dl>
  );
}

/** Comes in and goes out with its height, so what is under it slides. */
function Folding({ children, as = "div", className }: { children: React.ReactNode; as?: "div" | "li"; className?: string }) {
  const calm = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: calm ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
      className={`overflow-clip ${className ?? ""}`}
    >
      {children}
    </Tag>
  );
}

/** The basket, opened from the header. On a phone it comes up from the bottom. */
export function CornerBasket() {
  const { lines, goods, postage, total, setCount, empty, open, setOpen } = useBasket();
  const [order, setOrder] = React.useState<Order | null>(null);
  const [error, setError] = React.useState("");
  const drawer = React.useRef<HTMLDialogElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);
  const email = React.useRef<HTMLInputElement>(null);
  const posts = say(nextPost(useShopTime()), { weekday: "long", day: "numeric", month: "long" });
  const ordered = lines.length ? null : order;

  React.useEffect(() => {
    if (open) drawer.current?.showModal();
  }, [open]);

  const close = () => drawer.current?.close();
  const change = (id: string, count: number) => {
    setCount(id, count);
    // its buttons go with the line, so the keyboard goes back to the top
    if (!count) title.current?.focus();
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const field = email.current;
    if (!field) return;
    if (!field.value || !field.validity.valid) {
      setError("Enter an email address, like robin@example.com");
      return field.focus();
    }
    setError("");
    setOrder({ lines, goods, postage, total, email: field.value });
    empty();
    title.current?.focus();
  };

  return (
    <dialog
      ref={drawer}
      aria-labelledby="corner-basket-title"
      className="corner corner-drawer"
      onClose={() => setOpen(false)}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="flex min-h-full flex-col px-5 pb-5 sm:px-7 sm:pb-7">
        <div className="sticky top-0 z-10 -mr-3 flex items-center justify-between bg-(--corner-white) py-3 sm:py-4">
          <h2 ref={title} id="corner-basket-title" tabIndex={-1} className="corner-h3 outline-none!">
            {ordered ? "Thanks, that’s ordered" : "Your basket"}
          </h2>
          <button type="button" onClick={close} aria-label="Close basket" className="corner-press corner-key grid size-11 place-items-center rounded-(--corner-round)">
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>

        <ul>
          <AnimatePresence initial={false}>
            {lines.map(({ id, name, note, price, count }) => (
              <Folding key={id} as="li">
                <div className="border-t border-(--corner-line) py-4">
                  <p className="corner-label flex justify-between gap-6">
                    {name}
                    <Roll>{pounds(price * count)}</Roll>
                  </p>
                  <p className="corner-small mt-0.5 mb-3 max-w-[18rem] text-(--corner-muted)">{note}</p>
                  <Stepper name={name} count={count} onChange={(next) => change(id, next)} />
                </div>
              </Folding>
            ))}
          </AnimatePresence>
        </ul>
        {/* its answer opens under the lines while the till below folds away */}
        <AnimatePresence initial={false}>
          {lines.length ? null : ordered ? (
            <Folding key="done">
              <p>
                It goes out on {posts}. The receipt is on its way to <span className="corner-label break-words">{ordered.email}</span>.
              </p>
              <ul className="my-6 border-y border-(--corner-line) py-4">
                {ordered.lines.map(({ id, name, note, price, count }) => (
                  <li key={id} className="flex justify-between gap-6 not-first:mt-3">
                    <span>
                      {count} {name}
                      <span className="corner-small block text-pretty text-(--corner-muted)">{note}</span>
                    </span>
                    <span className="tabular-nums">{pounds(price * count)}</span>
                  </li>
                ))}
              </ul>
              <Totals goods={ordered.goods} postage={ordered.postage}>
                <span className="tabular-nums">{pounds(ordered.total)}</span>
              </Totals>
              <button type="button" onClick={close} className="corner-button corner-press mt-8 w-full">
                Back to the shop
              </button>
            </Folding>
          ) : (
            <Folding key="empty">
              <div className="pb-6">
                <p>There’s nothing in it yet. Start with a bag of coffee, or build a box and the postage is free.</p>
                <div className="mt-6 grid gap-3">
                  <a href="#coffees" onClick={close} className="corner-button corner-press">
                    See this week’s coffee
                  </a>
                  <a href="#box" onClick={close} className="corner-button corner-press">
                    Build a box
                  </a>
                </div>
              </div>
            </Folding>
          )}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {lines.length ? (
            <Folding key="pay" className="sticky bottom-0 -mb-5 mt-auto shrink-0 bg-(--corner-white) sm:-mb-7">
              <div className="border-t border-(--corner-line) pt-4 pb-5 sm:pb-7">
                <Totals goods={goods} postage={postage}>
                  <Roll>{pounds(total)}</Roll>
                </Totals>
                <form onSubmit={submit} noValidate className="mt-4">
                  <label htmlFor="corner-basket-email" className="corner-small block" data-strong="">
                    Email for the receipt
                  </label>
                  <input
                    ref={email}
                    id="corner-basket-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="robin@example.com"
                    aria-invalid={error ? true : undefined}
                    aria-describedby="corner-basket-note"
                    onChange={() => setError("")}
                    className="corner-field mt-1.5"
                  />
                  <Resize>
                    <p id="corner-basket-note" role="status" className={`corner-small mt-1.5 mb-3 ${error ? "text-(--corner-tomato)" : "text-(--corner-muted)"}`}>
                      {error || `Goes out on ${posts}.`}
                    </p>
                  </Resize>
                  <button type="submit" data-kind="main" className="corner-button corner-press w-full">
                    Place order
                  </button>
                </form>
              </div>
            </Folding>
          ) : null}
        </AnimatePresence>
      </div>
    </dialog>
  );
}
