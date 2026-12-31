---
name: anatomycn
description: Pick, install and set up animated isometric illustrations from anatomycn in a React project - a laptop, phone, receipt printer, card terminal, trophy, shop front, parcel, robot arm, desk globe, headset, control panel and more, each with the user's own words on it. Use when someone wants an illustration, animated graphic, hero visual or feature art for a landing page, pricing, integrations, security, uptime, onboarding, testimonial or AI product section, when they mention anatomycn, or when a page needs something better than stock art or an icon.
---

# anatomycn

Animated isometric objects for React. Each is one component copied into the
project by the shadcn CLI, and every word on it is a prop.

## 1. Pick one

Read [components.md](components.md). It lists every component with what it is good
for, its props and how many characters each one holds.

- Match the object to what the section says, not to its category. "Everything on
  one bill" is a receipt. "Nobody else can read it" is a padlock.
- One illustration a section, two or three a page. They are the loudest thing on
  the screen.
- If nothing fits, say so instead of forcing one.

If they want a whole landing page or a finished section, there are six pages to start
from: `berth` (hosting), `tenner` (payments), `frontdesk` (AI support), `longplay`
(podcast), `corner` (shop) and `dayone` (conference). Install `page-<slug>` for all of
it or `<slug>-<section>` for one part. The section names are in
https://anatomycn.vercel.app/llms.txt. They need Tailwind v4. Replace every word,
price and name.

## 2. Install it

```bash
npx shadcn@latest add https://anatomycn.vercel.app/r/<slug>.json
```

The project needs React and the `@/*` alias. In a Vite project the alias goes in
three places: `tsconfig.json`, `tsconfig.app.json` and `vite.config.ts`. If one is
missing the CLI writes a literal `@/` folder at the root, so check where the files
landed: they belong in `components/anatomy/<slug>/`.

`torph` and `@fontsource-variable/mona-sans` are installed with it.

## 3. Put it on the page

```tsx
import { TheZip } from "@/components/anatomy/the-zip/the-zip";

<TheZip title="You're in" note="Early access opens today" brand="Fieldwork" />
```

- **Always replace the words.** The defaults say "Acme". Use the product's real
  name, prices and features, inside the character limits. Longer text shrinks to
  fit, and stops being readable well before it stops fitting.
- It fills the width it is given and keeps its shape. Give it 320px or more; 480 to
  640px is where the small lettering reads well.
- In a Next.js app router project, render it from a file that starts with
  `"use client"`.

Props every component takes:

| prop | what it does |
| --- | --- |
| `theme` | `"light"` or `"dark"`. It does not follow the page by itself, so pass the site's own |
| `accent` | any CSS colour, on the one part that would carry it. A few have none |
| `outline` | line drawing in a single ink, same words and motion |
| `playing` | `false` holds it still |
| `onPlayingChange` | told when the figure wants to start again, for example when it is pressed |
| `className` | on the outer element |

In `outline` the faces are filled with the page colour so nothing shows through. If
the page isn't white or near black, set `--figure-ground` to its colour on a parent.

## 4. Check it

- Reduced motion, pausing off screen and the pointer are already handled. Don't add
  a wrapper that animates it again.
- Look at it once in the browser, in both themes if the site has them, at phone and
  desktop width. Check that every word on it is the product's.

Don't redraw one by hand to change it. The words, `accent` and `outline` cover most
requests, and the source is in the project for the rest.
