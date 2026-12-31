type ChoicesProps<Value extends string> = {
  legend: string;
  name: string;
  options: readonly { value: Value; label: string }[];
  /** null when none of them is picked */
  value: Value | null;
  onChange: (value: Value) => void;
  tone?: "light" | "dark";
};

const TONES = {
  light: "bg-(--tenner-soft) text-(--tenner-green) has-checked:bg-(--tenner-green) has-checked:text-white",
  dark: "bg-(--tenner-green-deep) text-white has-checked:bg-(--tenner-butter) has-checked:text-(--tenner-ink)",
};

/** Radio buttons drawn as a row of buttons, so arrow keys and forms keep working. */
export function Choices<Value extends string>({ legend, name, options, value, onChange, tone = "light" }: ChoicesProps<Value>) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative flex min-h-11 cursor-pointer items-center rounded-xl px-4 text-base font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.96] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-(--tenner-focus) motion-reduce:active:scale-100 ${TONES[tone]}`}
          >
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
