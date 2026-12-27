import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerHexInput,
  ColorPickerHue,
  ColorPickerTrigger,
} from "@/components/motion/color-picker";
import { Button } from "@/components/motion/button/base";

/** One colour for the one part of a figure that carries the brand. */
export function AccentPicker({
  value,
  natural,
  onChange,
}: {
  value: string;
  /** the colour the part comes in */
  natural: string;
  onChange: (value: string) => void;
}) {
  return (
    <ColorPicker aria-label="Accent colour" value={value} onValueChange={onChange} alpha={false} className="flex w-fit">
      <ColorPickerTrigger />
      <ColorPickerContent align="end">
        <ColorPickerArea />
        <ColorPickerHue />
        <div className="flex items-center gap-2">
          <ColorPickerHexInput />
          <ColorPickerEyeDropper />
        </div>
        <Button variant="secondary" size="md" className="w-full" disabled={value === natural} onClick={() => onChange(natural)}>
          Back to its own colour
        </Button>
      </ColorPickerContent>
    </ColorPicker>
  );
}
