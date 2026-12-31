import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "chat-machine",
  name: "Chat Machine",
  category: "Product",
  keywords:
    "ai chat chatbot assistant prompt answer question reply llm gpt agent copilot bot conversation message computer desktop retro vintage 80s terminal pc screen monitor keyboard typing help generate writing",
  tagline: "Types your prompt, thinks for a second, then answers it.",
  summary:
    "A desktop computer from 1985 with your product running on it. The prompt types itself while the right keys go down, Return sends it up the screen, three dots think it over, and the answer comes in a few words at a time, then holds long enough to read. Every key dips under the pointer, the glass catches the light, the disk slides out a little, and pressing Return asks again.",
  uses: [
    "The hero of an AI product, with a real prompt and the answer it gives",
    "A feature section for a chat assistant, copilot or agent",
    "A support or help centre page that answers questions instantly",
    "An example gallery, one machine for each thing people ask",
  ],
  files: ["@components/anatomy/chat-machine/chat-machine.tsx", ...KIT_FILES],
  accent: "#d8572a",
  controls: [
    { kind: "text", prop: "prompt", label: "Prompt", value: "Plan my launch week", max: 24 },
    { kind: "text", prop: "answer", label: "Answer", value: "Done. Five posts, two emails and one demo, ready by Monday.", max: 64 },
    { kind: "text", prop: "brand", label: "Name on the case", value: "Acme", max: 14 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/chat-machine/chat-machine")).ChatMachine),
} satisfies FigureEntry as FigureEntry;
