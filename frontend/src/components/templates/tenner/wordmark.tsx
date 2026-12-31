/** Four strokes and one across: a tenner of five. */
export function Wordmark() {
  return (
    <span className="tenner-heading inline-flex items-center gap-2">
      <svg viewBox="0 0 32 28" aria-hidden="true" className="h-5 w-6" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
        <path d="M6 3v22M12.7 3v22M19.3 3v22M26 3v22M2 20 30 8" />
      </svg>
      <span className="tenner-word">Tenner</span>
    </span>
  );
}
