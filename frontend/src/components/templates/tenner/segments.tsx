type SegmentsProps<Value extends string> = {
  legend: string;
  name: string;
  options: readonly { value: Value; label: string }[];
  /** null when none of them is picked */
  value: Value | null;
  onChange: (value: Value) => void;
};

/** Radio buttons drawn as one control, so arrow keys and forms keep working. */
export function Segments<Value extends string>({ legend, name, options, value, onChange }: SegmentsProps<Value>) {
  const at = options.findIndex((option) => option.value === value);
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="tenner-segments" style={{ "--tenner-count": options.length, "--tenner-at": Math.max(at, 0) } as React.CSSProperties}>
        <span aria-hidden="true" className="tenner-segments-thumb" data-none={at < 0 ? "" : undefined} />
        {options.map((option) => (
          <label key={option.value} className="tenner-segment">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
