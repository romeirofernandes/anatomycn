import * as React from "react";

export const LOOKS = [
  { value: "solid", label: "Solid" },
  { value: "outline", label: "Outline" },
] as const;
export type Look = (typeof LOOKS)[number]["value"];

const STORAGE_KEY = "anatomy-look";

/** Solid or outline, remembered, so a component's page opens the way the library was left. */
export function useLook() {
  const [look, setLook] = React.useState<Look>(() =>
    window.localStorage.getItem(STORAGE_KEY) === "outline" ? "outline" : "solid",
  );
  const pick = (next: Look) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    setLook(next);
  };
  return [look, pick] as const;
}
