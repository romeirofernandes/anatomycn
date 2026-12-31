import * as React from "react";
import { CodeBlock } from "@/components/agents/code-block";
import { GradientBackdrop } from "@/components/anatomy/gradient-backdrop/gradient-backdrop";
import { Switch } from "@/components/motion/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { AccentPicker } from "@/components/site/accent-picker";
import { Awaited } from "@/components/site/awaited";
import { Frame } from "@/components/site/frame";
import { WordControls } from "@/components/site/word-controls";
import { defaultsOf, type ControlValue, type FigureEntry } from "@/figures";
import { LOOKS, useLook, type Look } from "@/lib/look";
import type { Theme } from "@/lib/theme";

type Backdrop = "plain" | "gradient";

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <Tabs value={value} onValueChange={(next) => onChange(next as T)} variant="segment">
        <TabsList aria-label={label} className="bg-card">
          {options.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}

const quote = (value: ControlValue): string => {
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[\n${value.map((row) => `    ${quote(row)},`).join("\n")}\n  ]`;
  return `{ label: ${JSON.stringify(value.label)}, value: ${JSON.stringify(value.value)} }`;
};
// a JSX string has no escapes, so anything with a quote in it goes in braces
const prop = (name: string, value: ControlValue) =>
  typeof value === "string" && !/["\\&{}]/.test(value) ? `${name}="${value}"` : `${name}={${quote(value)}}`;

type Setup = {
  look: Look;
  theme: Theme;
  backdrop: Backdrop;
  playing: boolean;
  accent?: string;
  words: Record<string, ControlValue>;
};

/** The code for exactly what is on the stage, with defaults left out. */
function usage(entry: FigureEntry, { look, theme, backdrop, playing, accent, words }: Setup) {
  const tag = entry.component ?? entry.name.replace(/\s/g, "");
  const defaults = defaultsOf(entry);
  const props = [
    look === "outline" ? "outline" : "",
    theme === "light" ? "" : `theme="${theme}"`,
    accent && accent !== entry.accent && look === "solid" ? `accent="${accent}"` : "",
    playing ? "" : "playing={false}",
    ...Object.entries(words)
      .filter(([name, value]) => JSON.stringify(value) !== JSON.stringify(defaults[name]))
      .map(([name, value]) => prop(name, value)),
  ].filter(Boolean);
  const figure = props.length ? `<${tag}\n  ${props.join("\n  ")}\n/>` : `<${tag} />`;
  const imports = [`import { ${tag} } from "@/components/anatomy/${entry.slug}/${entry.slug}";`];
  if (backdrop === "plain") return `${imports[0]}\n\n${figure}`;
  imports.push(
    'import { GradientBackdrop } from "@/components/anatomy/gradient-backdrop/gradient-backdrop";',
  );
  const install = `// npx shadcn@latest add ${window.location.origin}/r/gradient-backdrop.json`;
  return `${install}\n${imports.join("\n")}\n\n<GradientBackdrop>\n  ${figure.replaceAll("\n", "\n  ")}\n</GradientBackdrop>`;
}

export function Playground({ entry, theme: siteTheme }: { entry: FigureEntry; theme: Theme }) {
  const [picked, setTheme] = React.useState<Theme | null>(null);
  const [backdrop, setBackdrop] = React.useState<Backdrop>("plain");
  const [playing, setPlaying] = React.useState(true);
  const [look, setLook] = useLook();
  const [accent, setAccent] = React.useState(entry.accent);
  const [words, setWords] = React.useState(() => defaultsOf(entry));
  const { Figure } = entry;
  // follows the site until the reader says otherwise
  const theme = picked ?? siteTheme;
  const figure = (
    <Awaited>
      <Figure {...words} theme={theme} accent={accent} outline={look === "outline"} playing={playing} onPlayingChange={setPlaying} />
    </Awaited>
  );

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid min-w-0 gap-4">
      <Frame>
      <div className="figure-stage iso grid" data-theme={theme} data-backdrop={backdrop}>
        {backdrop === "gradient" ? (
          <GradientBackdrop className="grid items-center">{figure}</GradientBackdrop>
        ) : (
          <div className="grid items-center">{figure}</div>
        )}
      </div>
      </Frame>
        <CodeBlock
          code={usage(entry, { look, theme, backdrop, playing, accent, words })}
          language="tsx"
          filename="usage"
          wrap
          showLineNumbers={false}
          showStatus={false}
          className="install-code"
        />
      </div>

      <Frame
        panelClassName="flex flex-col gap-5 p-5"
        label={
          <>
            <span className="text-base font-medium tracking-[-0.01em] text-foreground">Play</span>
            <Switch checked={playing} onCheckedChange={setPlaying} ariaLabel="Play" />
          </>
        }
      >
        <h2 className="m-0 text-base font-medium text-foreground">Make it yours</h2>
        {entry.controls ? (
          <WordControls
            controls={entry.controls}
            values={words}
            onChange={(name, value) => setWords((old) => ({ ...old, [name]: value }))}
          />
        ) : null}
        {entry.controls ? <hr className="m-0 border-0 border-t border-border" /> : null}
        <div className="grid gap-3">
        {entry.accent && accent && look === "solid" ? (
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Accent</span>
            <AccentPicker value={accent} natural={entry.accent} onChange={setAccent} />
          </div>
        ) : null}
        <Choice label="Style" value={look} onChange={setLook} options={LOOKS} />
        <Choice
          label="Theme"
          value={theme}
          onChange={setTheme}
          options={[
            { value: "dark", label: "Dark" },
            { value: "light", label: "Light" },
          ]}
        />
        <Choice
          label="Background"
          value={backdrop}
          onChange={setBackdrop}
          options={[
            { value: "plain", label: "Plain" },
            { value: "gradient", label: "Gradient" },
          ]}
        />
        </div>
      </Frame>
    </div>
  );
}
