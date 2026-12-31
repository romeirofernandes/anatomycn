import { drawing, KIT_FILES, type FigureEntry } from "@/lib/catalog";

export default {
  slug: "laptop",
  name: "Laptop",
  category: "Launch",
  keywords:
    "laptop computer notebook macbook screen browser website web site landing page homepage hero headline web app saas software startup launch portfolio demo preview url domain address bar button cta call to action click cursor signup get started builder hosting designer developer freelancer agency studio keyboard",
  tagline: "Your website builds itself on screen, then somebody presses the button.",
  summary:
    "Return goes down and the page loads: the headline is laid in a line at a time, then the sentence under it, then the button. A pointer comes in, presses it, and your colour runs out across the page. The keys dip under your own pointer and the lid gives a little. Press any key or the button and the page builds again; press the trackpad and it clicks.",
  uses: [
    "The hero of a website or web app, with your real headline on the screen",
    "A launch or coming soon page",
    "A portfolio, studio or agency that makes websites",
    "A demo or sign up section that leads to one button",
  ],
  files: ["@components/anatomy/laptop/laptop.tsx", ...KIT_FILES],
  accent: "#2f6bff",
  controls: [
    { kind: "text", prop: "url", label: "Address", value: "acme.com", max: 26 },
    { kind: "text", prop: "headline", label: "Headline", value: "Ship your best work yet", max: 36 },
    { kind: "text", prop: "line", label: "Line under it", value: "Plan, build and launch from one place.", max: 48 },
    { kind: "text", prop: "button", label: "Button", value: "Get started", max: 18 },
  ],
  Figure: drawing(async () => (await import("@/components/anatomy/laptop/laptop")).Laptop),
} satisfies FigureEntry as FigureEntry;
