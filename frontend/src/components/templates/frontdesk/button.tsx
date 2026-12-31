import type * as React from "react";

const LOOKS = {
  solid: "bg-(--frontdesk-oxblood) text-white hover:bg-(--frontdesk-oxblood-deep)",
  light: "bg-(--frontdesk-paper) text-(--frontdesk-oxblood) hover:bg-(--frontdesk-pink)",
};

const SHAPE =
  "frontdesk-press frontdesk-label inline-flex min-h-11 items-center justify-center rounded-(--frontdesk-radius) px-5 whitespace-nowrap";

type Look = { look?: keyof typeof LOOKS };

export function Button({ look = "solid", className = "", ...rest }: Look & React.ComponentProps<"button">) {
  return <button type="button" className={`${SHAPE} ${LOOKS[look]} ${className}`} {...rest} />;
}

export function ButtonLink({ look = "solid", className = "", ...rest }: Look & React.ComponentProps<"a">) {
  return <a className={`${SHAPE} ${LOOKS[look]} ${className}`} {...rest} />;
}
