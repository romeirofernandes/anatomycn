/** the sun coming up over a line */
export function Logo() {
  return (
    <span className="dayone-h3 inline-flex items-center gap-2 whitespace-nowrap">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d="M4.5 16a7.5 7.5 0 0 1 15 0z" fill="var(--dayone-sun)" />
        <path d="M1.5 19h21" stroke="currentColor" strokeWidth="2" />
      </svg>
      Day One
    </span>
  );
}
