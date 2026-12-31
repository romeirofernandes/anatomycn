"use client";

import * as React from "react";
import { LanyardBadge } from "@/components/anatomy/lanyard-badge/lanyard-badge";
import { useGlide } from "@/components/templates/dayone/glide";
import { useTicket } from "@/components/templates/dayone/ticket";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Your badge has two sides";
const TEXT = "One says what you do now. The other says founder. This is how yours will print.";
const BADGE = { brand: "Day One 2027", code: "16–17.09.2027", nextRole: "Founder" };
const EXAMPLE = { name: "Noor Aziz", job: "Physiotherapist" };

export function Register() {
  const [ticket] = useTicket();
  const [name, setName] = React.useState("");
  const [job, setJob] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [errors, setErrors] = React.useState<{ name?: string; email?: string }>({});
  const [sent, setSent] = React.useState(false);
  const form = React.useRef<HTMLFormElement>(null);
  const done = React.useRef<HTMLHeadingElement>(null);
  const panel = useGlide<HTMLDivElement>(sent);

  React.useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = {
      name: name.trim() ? undefined : "Enter the name you want on the badge.",
      email: /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : "Enter an email like name@example.com.",
    };
    setErrors(found);
    if (found.name || found.email) {
      form.current?.querySelector<HTMLInputElement>(found.name ? "[name=name]" : "[name=email]")?.focus();
      return;
    }
    setSent(true);
  };

  return (
    <section id="register" aria-labelledby="dayone-register" className="dayone dayone-ground overflow-clip">
      <div className="dayone-wrap dayone-section grid gap-x-8 @4xl:grid-cols-12 @4xl:grid-rows-[auto_1fr]">
        <div className="@4xl:col-span-5 @4xl:col-start-8 @4xl:row-start-1">
          <h2 id="dayone-register" className="dayone-h2">
            {HEADING}
          </h2>
          <p className="dayone-body mt-4 max-w-[26em] text-(--dayone-muted)">{TEXT}</p>
        </div>

        <div className="-mx-5 aspect-4/3 @4xl:col-span-7 @4xl:col-start-1 @4xl:row-span-2 @4xl:row-start-1 @4xl:-ml-[10%] @4xl:self-center">
          <LanyardBadge
            theme="light"
            accent="#ff8437"
            brand={BADGE.brand}
            name={name.trim() || EXAMPLE.name}
            role={job.trim() || EXAMPLE.job}
            nextRole={BADGE.nextRole}
            code={BADGE.code}
            tag={ticket.fob}
          />
        </div>

        <div className="@4xl:col-span-5 @4xl:col-start-8">
          {/* The confirmation takes the form's place, and the box eases to its height. */}
          <div ref={panel} className="@4xl:mt-8">
            <form ref={form} noValidate onSubmit={submit} className={`dayone-swap gap-5 ${sent ? "hidden" : "grid"}`}>
              <p className="dayone-small flex items-baseline justify-between gap-4 border-y border-(--dayone-line) py-3">
                <span>
                  <span className="dayone-label">{ticket.name}</span>, {ticket.price}
                </span>
                <a href="#tickets" className="dayone-link whitespace-nowrap">
                  Change ticket
                </a>
              </p>
              <Field
                label="Name on the badge"
                name="name"
                autoComplete="name"
                maxLength={20}
                placeholder={EXAMPLE.name}
                value={name}
                onChange={(value) => {
                  setName(value);
                  setErrors({ ...errors, name: undefined });
                }}
                error={errors.name}
              />
              <Field
                label="What you do now"
                name="job"
                autoComplete="organization-title"
                maxLength={18}
                placeholder={EXAMPLE.job}
                value={job}
                onChange={setJob}
              />
              <Field
                label="Email for the payment link"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                placeholder="name@example.com"
                value={email}
                onChange={(value) => {
                  setEmail(value);
                  setErrors({ ...errors, email: undefined });
                }}
                error={errors.email}
              />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <button type="submit" className="dayone-button dayone-primary">
                  Hold my seat
                </button>
                <span className="dayone-small text-(--dayone-muted)">Free for 48 hours, then you pay by link.</span>
              </div>
            </form>

            {sent && (
              <div className="dayone-swap border-y border-(--dayone-line) self-start py-6">
                <h3 ref={done} tabIndex={-1} className="dayone-h3 outline-none">
                  Your seat is held for 48 hours
                </h3>
                <p className="dayone-body mt-2 text-(--dayone-muted) [overflow-wrap:anywhere]">
                  The payment link for {ticket.price} is on its way to {email.trim()}. We print the badge for {name.trim()} once it’s paid.
                </p>
                <button type="button" onClick={() => setSent(false)} className="dayone-button dayone-secondary mt-5">
                  Change the details
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

type FieldProps = Omit<React.ComponentProps<"input">, "onChange"> & {
  label: string;
  name: string;
  error?: string;
  onChange: (value: string) => void;
};

function Field({ label, name, error, onChange, ...input }: FieldProps) {
  const id = `dayone-field-${name}`;
  // keeps its words while it closes
  const [said, setSaid] = React.useState(error);
  if (error && error !== said) setSaid(error);
  return (
    <div>
      <label htmlFor={id} className="dayone-label mb-1.5 block">
        {label}
      </label>
      <input
        {...input}
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="dayone-field dayone-body"
      />
      <div className="dayone-fold" data-open={error ? true : undefined}>
        <div>
          <p id={`${id}-error`} className="dayone-small pt-1.5 text-(--dayone-error)">
            {said}
          </p>
        </div>
      </div>
    </div>
  );
}
