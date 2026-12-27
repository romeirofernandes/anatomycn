import type { Theme } from "../lib/theme";

type ThemeToggleProps = {
  theme: Theme;
  onToggle: () => void;
};

/**
 * A ring with one half filled. It turns over when the theme does: on its own
 * where view transitions are missing, otherwise with the incoming page.
 */
export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="press grid size-10 flex-none place-items-center rounded-full text-foreground [view-transition-name:theme-toggle]"
    >
      <svg
        viewBox="0 0 20 20"
        width={20}
        height={20}
        fill="none"
        aria-hidden="true"
        className="transition-transform duration-500 ease-in-out supports-[view-transition-name:none]:transition-none motion-reduce:transition-none"
        style={{ transform: isDark ? "rotate(180deg)" : "none" }}
      >
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.75" />
        <path d="M10 2a8 8 0 0 1 0 16Z" fill="currentColor" />
      </svg>
    </button>
  );
}
