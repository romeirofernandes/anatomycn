import type * as React from "react";

const LOOKS = {
  solid: "bg-(--frontdesk-oxblood) text-white hover:bg-(--frontdesk-oxblood-deep)",
  dark: "bg-(--frontdesk-ink) text-white hover:bg-(--frontdesk-oxblood)",
  pink: "bg-(--frontdesk-pink) text-(--frontdesk-ink) hover:bg-white",
};

const SHAPE = "frontdesk-press inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-lg font-semibold whitespace-nowrap";

type Look = { look?: keyof typeof LOOKS };

export function Button({ look = "solid", className = "", ...rest }: Look & React.ComponentProps<"button">) {
  return <button type="button" className={`${SHAPE} ${LOOKS[look]} ${className}`} {...rest} />;
}

export function ButtonLink({ look = "solid", className = "", ...rest }: Look & React.ComponentProps<"a">) {
  return <a className={`${SHAPE} ${LOOKS[look]} ${className}`} {...rest} />;
}
