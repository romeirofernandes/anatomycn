import { Link } from "@/lib/link";
import { REPO } from "@/lib/repo";
import type { Theme } from "@/lib/theme";
import { LogoMark } from "@/components/site/logo-mark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FIGURES } from "@/figures";

/** GitHub's own mark, solid, so it weighs the same as the toggle beside it. */
function GithubMark() {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** The cn in its own colour, so the name reads as anatomy, c, n. */
function Wordmark() {
  return (
    <span>
      anatomy<span className="text-[#1f45f0] dark:text-[#38bdf8]">cn</span>
    </span>
  );
}

export function SiteHeader({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <header className="sticky top-0 z-20 bg-background">
      <div className="flex h-16 items-center justify-between gap-6 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-md text-lg leading-none font-semibold tracking-[-0.03em] text-foreground no-underline"
            aria-label="anatomycn, home"
          >
            <LogoMark className="h-7 w-auto shrink-0" />
            <Wordmark />
          </Link>
          <Link
            to={`/${FIGURES[0].slug}`}
            className="hidden rounded-md text-sm text-muted-foreground no-underline transition-colors hover:text-foreground sm:block"
          >
            Components
          </Link>
          <Link
            to="/pages"
            className="-ms-2 rounded-md text-sm text-muted-foreground no-underline transition-colors hover:text-foreground"
          >
            Pages
          </Link>
        </div>
        <div className="-me-2.5 flex items-center">
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub (opens in a new tab)"
            className="press grid size-10 place-items-center rounded-full text-foreground"
          >
            <GithubMark />
          </a>
          <ThemeToggle theme={theme} onToggle={onToggle} />
        </div>
      </div>
    </header>
  );
}
