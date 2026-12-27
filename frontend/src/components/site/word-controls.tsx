import type * as React from "react";
import { Button } from "@/components/motion/button/base";
import { Input } from "@/components/motion/input";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import type { Control, ControlValue, Pair } from "@/figures";

function Field({ name, value, max, onChange }: { name: string; value: string; max: number; onChange: (value: string) => void }) {
  return (
    <Input
      type="text"
      aria-label={name}
      autoComplete="off"
      maxLength={max}
      value={value}
      onChange={onChange}
      className="w-full min-w-0"
      classNames={{ field: "h-10 rounded-xl bg-background", input: "px-3 text-sm pointer-coarse:text-base" }}
    />
  );
}

function Rows<T>({
  label,
  rows,
  limit,
  blank,
  onChange,
  children,
}: {
  label: string;
  rows: T[];
  limit: number;
  blank: T;
  onChange: (rows: T[]) => void;
  children: (row: T, set: (row: T) => void, name: string) => React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      {rows.map((row, i) => (
        <div key={i} className="flex items-center gap-1">
          {children(row, (next) => onChange(rows.map((old, at) => (at === i ? next : old))), `${label} ${i + 1}`)}
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${label.toLowerCase()} ${i + 1}`}
            disabled={rows.length === 1}
            onClick={() => onChange(rows.filter((_, at) => at !== i))}
            className="size-10 shrink-0"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.8} />
          </Button>
        </div>
      ))}
      {rows.length < limit ? (
        <Button variant="ghost" onClick={() => onChange([...rows, blank])} className="h-9 justify-self-start gap-1.5 ps-2.5 pe-3.5">
          <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} />
          Add one
        </Button>
      ) : null}
    </div>
  );
}

function PairFields({
  name,
  pair,
  max,
  valueMax = max,
  onChange,
}: {
  name: string;
  pair: Pair;
  max: number;
  valueMax?: number;
  onChange: (pair: Pair) => void;
}) {
  return (
    <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-1.5">
      <Field name={name} max={max} value={pair.label} onChange={(label) => onChange({ ...pair, label })} />
      <Field name={`${name} value`} max={valueMax} value={pair.value} onChange={(value) => onChange({ ...pair, value })} />
    </div>
  );
}

/** The figure's own words, each with the limit its drawing has room for. */
export function WordControls({
  controls,
  values,
  onChange,
}: {
  controls: Control[];
  values: Record<string, ControlValue>;
  onChange: (prop: string, value: ControlValue) => void;
}) {
  return controls.map((control) => {
    const set = (value: ControlValue) => onChange(control.prop, value);
    const value = values[control.prop];
    return (
      <fieldset key={control.prop} className="m-0 grid min-w-0 gap-1.5 border-0 p-0">
        <legend className="mb-2 p-0 text-sm text-muted-foreground">{control.label}</legend>
        {control.kind === "text" ? (
          <Field name={control.label} max={control.max} value={value as string} onChange={set} />
        ) : control.kind === "pair" ? (
          <PairFields name={control.label} pair={value as Pair} max={control.max} valueMax={control.valueMax} onChange={set} />
        ) : control.kind === "list" ? (
          <Rows label={control.label} rows={value as string[]} limit={control.items} blank="" onChange={set}>
            {(row, change, name) => <Field name={name} max={control.max} value={row} onChange={change} />}
          </Rows>
        ) : (
          <Rows label={control.label} rows={value as Pair[]} limit={control.items} blank={{ label: "", value: "" }} onChange={set}>
            {(row, change, name) => <PairFields name={name} pair={row} max={control.max} valueMax={control.valueMax} onChange={change} />}
          </Rows>
        )}
      </fieldset>
    );
  });
}
