/** A figure whose digits roll to their new value, or stand at nought while `empty`. Screen readers get the plain text. */
export function Rolling({ value, empty = false }: { value: string; empty?: boolean }) {
  const marks = [...value];
  return (
    <>
      <span className="sr-only">{value}</span>
      <span className="berth-roll" aria-hidden="true">
        {marks.map((mark, i) => {
          // counted from the right, so the cents stay the cents when a digit is added
          const place = marks.length - i;
          if (!/\d/.test(mark)) return <span key={`mark-${place}`}>{mark}</span>;
          return (
            <span key={place} data-digit="">
              <span className="berth-reel" style={{ transform: `translateY(-${(empty ? 0 : Number(mark)) * 10}%)` }}>
                {Array.from({ length: 10 }, (_, digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}
