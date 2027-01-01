import { cn } from "@/lib/utils";

const CREDIT =
  "rounded-sm text-foreground underline decoration-wavy decoration-[0.5px] decoration-muted-foreground underline-offset-[3px] transition-colors hover:decoration-foreground";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-10 text-sm text-muted-foreground sm:px-6", className)}>
      <p className="m-0">
        crafted by{" "}
        <a className={CREDIT} href="https://romeiro.dev" target="_blank" rel="noreferrer">
          romeiro
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        &rsquo;s agents
      </p>
      <p className="m-0">
        drawn with the anatomy skill by{" "}
        <a
          className={CREDIT}
          href="https://skills.wheresryan.sh/anatomy"
          target="_blank"
          rel="noreferrer"
        >
          aryan
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </footer>
  );
}
