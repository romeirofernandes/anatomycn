![anatomycn](docs/the-film.jpg)

isometric illustrations that actually move, with your own words on them. type what
you want on the thing, pick an accent, and drop it into any react project with the
shadcn cli.

live at [anatomycn.vercel.app](https://anatomycn.vercel.app).

tldr; fifty-four figures - a laptop, a phone, a receipt printer, a trophy, a little
shop, a robot arm and forty-eight more. real objects in their real colours, all of
them react to the pointer, and every word on them is a prop. no svg files to hunt
down and no runtime dependency on this site.

## why

two things i wanted to find out. how far
[the anatomy skill](https://github.com/wheresryan22/anatomy) actually goes when
you lean on it, and what the free models on opencode can do with something this
fiddly.

so i pointed every model i could at the same brief. deepseek v4.1 flash was the
only one that came back with something decent - every other model wasn't close.
which is funny, because the anthropic models are supposedly the good ones at
exactly this. hehe maybe deepseek is just distilled anthropic models :p

the first ten came out of that run, as dark line drawings. i didn't end up liking
them much, so all ten have been redrawn from scratch and forty-four new ones sit
next to them. the projection underneath still comes from
[wheresryan22](https://github.com/wheresryan22/anatomy) and the skill he wrote.

## the idea

every figure starts from a real product, at its real proportions, in the colours it
actually comes in. the padlock is brass, the card terminal is charcoal, and your
accent goes on the one part that would carry it - the card, the sticker, the start
button.

the words are made the way the object makes them. ink on the receipt, engraving on
the brass, thread in the loom's cloth. long text shrinks to fit the space it has, so
you can't break the drawing by typing too much into it.

then there's the pointer. keys dip, paper leans, curtain strips sway, and every
figure has something you can press to make it go again.

## the figures

| figure | it's for |
| --- | --- |
| `laptop` | a website or web app, your headline on the screen |
| `phone` | a mobile app, notifications, sales coming in |
| `receipt-printer` | pricing, line items and a total |
| `card-terminal` | checkout and payments |
| `desk-calendar` | a launch date, an event, booking a call |
| `instant-camera` | a testimonial, a team, a community |
| `mailbox` | a newsletter, a waitlist, contact |
| `keypad` | features, shortcuts, one key each |
| `flap-board` | a hero headline that changes |
| `the-zip` | a launch, an invite, early access |
| `chat-machine` | an AI product, a prompt and its answer |
| `switchboard` | integrations |
| `the-claw-machine` | search, discovery, picking a plan |
| `the-padlock` | a locked feature, privacy |
| `the-safe` | backups, vaults, where the data lives |
| `the-safe-dial` | sign in, passcodes, passkeys |
| `the-turntable` | anything with audio in it |
| `odometer` | the big number you're proud of |
| `server-rack` | regions and infrastructure |
| `the-lighthouse` | uptime, status, support |
| `conveyor` | how it works, step by step |
| `the-escalator` | milestones, a roadmap, onboarding |
| `the-loom` | many things made into one, several words woven in a row |
| `the-scanner` | security, reviews, checks |
| `trophy` | an award, a ranking, a milestone you want to show off |
| `shop-front` | an online store, opening day, a local business |
| `parcel` | shipping, orders, a thank you |
| `microphone` | a podcast, transcripts, voice |
| `card-stack` | three plans, or three kinds of member |
| `robot-arm` | automation, a build pipeline, three steps |
| `vending-machine` | plans and prices, one of them picked |
| `whiteboard` | a roadmap, a kanban board, planning |
| `thermostat` | one number that matters, usage, performance |
| `passport` | verification, membership, approvals |
| `filing-cabinet` | documents, search, records |
| `bookshelf` | docs, guides, a course, a library |
| `desk-bell` | support, a front desk, notifications |
| `ticket-machine` | a queue, a waitlist, an event |
| `desk-globe` | customers everywhere, worldwide shipping, a remote team |
| `platform-train` | a release, a deploy, whatever's arriving next |
| `building-bricks` | components, APIs, build it your way |
| `scoreboard` | you against them, before and after |
| `headset` | support, an AI voice agent, sales calls |
| `coin-counter` | savings, cashback, revenue |
| `game-console` | extensions, plugins, templates |
| `control-panel` | feature flags, settings, permissions |
| `satellite-dish` | webhooks, realtime, notifications |
| `lanyard-badge` | sign in, roles, API keys, an event |
| `container-crane` | hosting, containers, moving things over |
| `database-drums` | databases, storage, backups |
| `desk-phone` | calls, SMS, verification codes |
| `oscilloscope` | monitoring, logs, analytics |
| `mail-sorter` | email, a shared inbox, routing |
| `turnstile` | access control, bots, members only |

not sure which one you need? type what you're building into the box on the site and
it picks one for you. it matches words and not meaning, so be a little literal with
it.

## the pages

a figure on its own doesn't tell you much, so there are six landing pages built out of
them too. take the whole page or just the section you need.

| page | what it is |
| --- | --- |
| `berth` | container hosting |
| `tenner` | card payments for people who work for themselves |
| `frontdesk` | an AI support agent |
| `longplay` | a podcast |
| `corner` | a neighbourhood shop that delivers |
| `dayone` | a conference |

```bash
npx shadcn@latest add https://anatomycn.vercel.app/r/page-berth.json
npx shadcn@latest add https://anatomycn.vercel.app/r/berth-pricing.json
```

these need tailwind v4. see them all at
[anatomycn.vercel.app/pages](https://anatomycn.vercel.app/pages).

## install

```bash
npx shadcn@latest add https://anatomycn.vercel.app/r/the-zip.json
```

swap the slug for whichever one you want. the item carries the figure and the kit it
needs, so it lands as a working component:

```tsx
<TheZip title="You're in" note="Early access opens today" brand="Fieldwork" />
```

every figure also takes `accent`, `theme` (light or dark), `playing` and `outline`,
which draws the same thing in lines only, one ink and no accent - same words, same
motion. in outline the faces are filled with the page colour so nothing shows through, so if your page isn't
white set `--figure-ground` to whatever it is. the page for
each one has live controls, and the code under it updates as you type.

two things worth knowing before you run it:

- two outside packages come with it: `torph`, which morphs the text on the screens,
  and Mona Sans, the font on everything.
- the files write to `@/components/anatomy/...`, so your project needs the `@/*`
  alias in **three** places: `tsconfig.json`, `tsconfig.app.json` and
  `vite.config.ts`. miss the third one and the cli quietly drops a literal `@/`
  folder at your root instead. (that one cost me an evening.)

if you'd rather build your own figure on the primitives, there's a kit item too:

```bash
npx shadcn@latest add https://anatomycn.vercel.app/r/figure-kit.json
```

the gradient behind the hero is its own item as well, `gradient-backdrop`.

and the textured ones on the pages are `texture-gradient` - four shapes and ten surfaces
(grain, dither, ribbed glass, silk and so on), you just give it your colours.

## the skill

there's a skill for coding agents too, so yours can pick a figure and wire it up
without you reading any of this:

```bash
npx skills add romeirofernandes/anatomycn
```

it knows all fifty-four, what each prop takes and how much text fits, plus the
setup bits people trip on.

## how it's put together

a figure is one file. it asks the kit for its materials and faces, and hands
`useTimeline` a function of time. that runs one `requestAnimationFrame` loop, writes
straight onto the svg elements through refs, and never re-renders per frame.

```
src/components/anatomy/
  figure-kit/        paints, blocks, screws, lamps, lettering, the springs
                     behind the pointer, and the timeline
  iso-kit.ts         the 2:1 projection under all of it
  react/live.tsx     in view, reduced motion, following a value
  <figure>/          one file each
src/catalog/         what the site says about each figure, and its controls
```

a figure stops its own loop once it scrolls out of view, which is what makes a grid
of fifty-four of them bearable. every one of them checks `prefers-reduced-motion`
before it moves.

## running it

```bash
cd frontend
npm install
npm run dev
```

`npm run build` runs `tsc -b`, then the registry, then vite. it also writes a real page
per figure for search engines, `llms.txt`, the sitemap and the list the skill reads,
all from `src/catalog`. `npm run
registry:build` writes `public/r` on its own.

`frontend/README.md` is the long version of all this - the two routes, the
thirty-line router, how to add a figure, the registry spec, and the vendored beUI
components with the local edits i've made to them.

## credits

the isometric projection comes from
[the anatomy skill](https://github.com/wheresryan22/anatomy) by wheresryan22, which
is where all of this started. the site's controls are [beUI](https://beui.dev) and
the text morphing is [torph](https://github.com/lochie/torph). the figures, the site
and the copy are mine.

if you build something with one of these, i'd like to see it -
[@whotookromeiro](https://twitter.com/whotookromeiro).

## licence

[MIT](LICENSE). use them in anything, paid work included. the notice for the projection
is in [NOTICE](NOTICE).
