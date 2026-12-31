import type * as React from "react";
import { figureAt } from "@/figures";
import { navigate } from "@/lib/router";

type LinkProps = React.ComponentPropsWithoutRef<"a"> & { to: string };

/**
 * An anchor that routes. Modifier clicks and middle clicks fall through to the
 * browser, so "open in a new tab" keeps working. Pointing at a figure's link
 * fetches its code, so the page has it by the time the click lands.
 */
export function Link({ to, onClick, onPointerEnter, ...rest }: LinkProps) {
  return (
    <a
      href={to}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        figureAt(to)?.Figure.warm();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (event.button !== 0) return;
        event.preventDefault();
        navigate(to);
      }}
      {...rest}
    />
  );
}
