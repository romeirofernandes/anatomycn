"use client";

import * as React from "react";
import { LanyardBadge } from "@/components/anatomy/lanyard-badge/lanyard-badge";
import { useTicket } from "@/components/templates/dayone/ticket";
import "@/components/templates/dayone/dayone.css";

const HEADING = "Your badge has two sides";
const TEXT = "One says what you do now. The other says founder. Turn it round when you’re ready.";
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
    <section id="register" aria-labelledby="dayone-register" className="dayone overflow-hidden bg-(--dayone-blue) text-(--dayone-white)">
      <div className="grid gap-x-8 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <div className="lg:col-span-5">
          <h2 id="dayone-register" className="dayone-display text-7xl xl:text-8xl">
            {HEADING}
          </h2>
          <p className="mt-5 max-w-[30em] text-pretty">{TEXT}</p>
        </div>

        <div className="-mx-[14%] -my-4 lg:col-span-7 lg:row-span-2 lg:-mx-[6%] lg:my-0 lg:self-center">
          <LanyardBadge
            theme="light"
            accent="#ffd400"
            brand={BADGE.brand}
            name={name.trim() || EXAMPLE.name}
            role={job.trim() || EXAMPLE.job}
            nextRole={BADGE.nextRole}
            code={BADGE.code}
            tag={ticket.fob}
          />
        </div>

        <div className="relative lg:col-span-5">
          <div role="status">
            {sent && (
              <div className="mt-8 bg-(--dayone-yellow) p-6 text-(--dayone-black)">
                <p className="dayone-display text-5xl">Held for 48 hours, {name.trim()}</p>
                <p className="mt-4 text-pretty [overflow-wrap:anywhere]">
                  The payment link for {ticket.price} is on its way to {email.trim()}. Your badge is printed once it’s paid.
                </p>
                <button type="button" onClick={() => setSent(false)} className="mt-4 min-h-11 cursor-pointer font-bold underline underline-offset-4">
                  Change the details
                </button>
              </div>
            )}
          </div>

          {!sent && (
            <form ref={form} noValidate onSubmit={submit} className="mt-8 grid gap-5">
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
              <p>
                {ticket.name}, {ticket.price}.{" "}
                <a href="#tickets" className="font-bold underline underline-offset-4">
                  Change ticket
                </a>
              </p>
              <button
                type="submit"
                className="dayone-button bg-(--dayone-yellow) text-(--dayone-black) hover:bg-(--dayone-white)"
              >
                Hold my seat
              </button>
            </form>
          )}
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
  return (
    <div>
      <label htmlFor={id} className="block font-bold">
        {label}
      </label>
      <input
        {...input}
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-14 w-full rounded-none bg-(--dayone-white) px-4 text-xl text-(--dayone-black) placeholder:text-(--dayone-hint)"
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 font-bold text-(--dayone-yellow)">
          {error}
        </p>
      )}
    </div>
  );
}
