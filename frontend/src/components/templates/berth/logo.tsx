/** three containers in a stack, and the name */
export function Logo() {
  return (
    <span className="berth-h3 flex items-center gap-2.5">
      <svg viewBox="0 0 26 20" className="h-4 w-5.5" fill="currentColor" aria-hidden="true">
        <path d="M0 0h12v9H0zM0 11h12v9H0z" />
        <path d="M14 11h12v9H14z" fill="var(--berth-orange)" />
      </svg>
      Berth
    </span>
  );
}
