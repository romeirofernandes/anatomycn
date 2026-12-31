import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "microphone",
  name: "Microphone",
  category: "Product",
  keywords:
    "podcast mic microphone audio sound voice speech ai voice agent assistant interview recording record recorder studio radio broadcast live on air stream streaming transcript transcription transcribe captions subtitles dictation speech to text talk speaker show episode host guest webinar event music level meter waveform",
  tagline: "The light comes on, somebody speaks, and the words appear.",
  summary:
    "A broadcast microphone on a sprung desk arm, wired to a small recorder. The light comes on, the meter jumps with every syllable, and the sentence fills in word by word as it is said, then holds long enough to read. The microphone tips in its bracket under the pointer, the arm gives and springs back, and pressing the mute button takes it off air and starts again.",
  uses: [
    "The hero of a podcast, with the line that sells the show",
    "A voice AI, dictation or transcription product",
    "An interview or customer story, in their own words",
    "A page for a live event, webinar or audio course",
  ],
  files: ["@components/anatomy/microphone/microphone.tsx", ...KIT_FILES],
  accent: "#e5352b",
  controls: [
    { kind: "text", prop: "line", label: "What is said", value: "Good ideas start with a good conversation.", max: 52 },
    { kind: "text", prop: "show", label: "Show or name", value: "The Morning Talk", max: 24 },
    { kind: "text", prop: "sign", label: "Words on the light", value: "On air", max: 12 },
    { kind: "text", prop: "brand", label: "Name on the microphone", value: "Acme", max: 12 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/microphone/microphone")).Microphone),
} satisfies FigureEntry as FigureEntry;
