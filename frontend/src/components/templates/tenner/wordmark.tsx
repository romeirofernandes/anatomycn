/** Four strokes and one across: a tenner of five. */
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5 text-[1.75rem] leading-none font-bold tracking-[-0.045em]">
      <svg viewBox="0 0 32 28" aria-hidden="true" className="h-7 w-8" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round">
        <path d="M6 3v22M12.7 3v22M19.3 3v22M26 3v22M2 20 30 8" />
      </svg>
      Tenner
    </span>
  );
}
