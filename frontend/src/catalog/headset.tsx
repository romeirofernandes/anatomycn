import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "headset",
  name: "Headset",
  category: "Product",
  keywords:
    "headset headphones headphone earphones customer support call centre call center contact center helpdesk help desk phone call calls caller answer agent ai voice agent voicebot assistant live chat sales call cold call dialer telephony voip receptionist service ticket resolved solved music audio sound listen podcast boom mic operator conversation",
  tagline: "A call comes in, the boom swings down, and it is answered.",
  summary:
    "An over-ear office headset hanging on its charging stand. A call comes in: the ring on the ear cup lights, the headset buzzes, and the boom swings down into place. The caller's words move up the display and the answer is written under them as it is spoken, with a small meter following the voice, until the result holds. Hover the boom and it swings, hover a cup and it tips on its yoke, and press the button on the stand to take the next call.",
  uses: [
    "The hero of a support or helpdesk product",
    "An AI voice agent, with a real question and a real answer",
    "A sales calling or call centre feature",
    "A contact page that promises somebody picks up",
  ],
  files: ["@components/anatomy/headset/headset.tsx", ...KIT_FILES],
  accent: "#22c07a",
  controls: [
    { kind: "text", prop: "caller", label: "What the caller says", value: "Where is my order?", max: 32 },
    { kind: "text", prop: "answer", label: "The answer", value: "It ships today and lands on Friday.", max: 48 },
    { kind: "text", prop: "status", label: "Result", value: "Solved", max: 18 },
    { kind: "text", prop: "brand", label: "Name on the ear cup", value: "Acme", max: 10 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/headset/headset")).Headset),
} satisfies FigureEntry as FigureEntry;
