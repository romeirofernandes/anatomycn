# anatomycn

Isometric SVG illustrations for the web. Each figure is a real object drawn to
scale, carries the reader's own words, answers the pointer, ships as one React
component, and can be dropped into any project with the shadcn CLI.

```
npm install
npm run dev
```

## The site

The routes:

| route | page |
| --- | --- |
| `/` | The hero with the finder in it, then every component in a grid. `?q=` holds the request. |
| `/<slug>` | One component: the sidebar, a stage with its controls, install, and where it works. |
| `/pages` | The landing pages. |
| `/pages/<slug>` | One landing page in a live frame, with an install command for all of it or any one section. |
| `/view/<slug>` | That page alone, which is what the frame shows. |

`src/lib/router.ts` is a thirty-line history router (`pushState` plus a
`popstate` listener) and `src/lib/link.tsx` is the anchor that drives it, so the
site carries no router dependency. The build writes a real `<slug>/index.html` for
every component (`scripts/pages.ts`), with its own title, description, share picture
and plain text, so nothing has to be rewritten on the host. The same script writes
`404.html`, `robots.txt`, `sitemap.xml`, `llms.txt` and the list in
`skills/anatomycn`. After adding or redrawing a figure, run
`node scripts/shoot-previews.mjs <slug>` with the dev server on 5199 for its picture.

The finder is `src/lib/match.ts`: a weighted word match over each figure's name,
`keywords`, uses and tagline, run in the browser on every key. The top result
stands on the hero's gradient. When a request finds nothing, it links to a new
GitHub issue with the request filled in. Adding a figure means giving it good
`keywords`, because that is how people will find it.

The gradient is `src/components/anatomy/gradient-backdrop`, which is a registry
item of its own: one CSS radial gradient in five colours, drifting on a
transform.

The page's surfaces are the `--ui-*` tokens in `src/index.css`. A figure takes its
own `theme`, so it can be set to light on a dark page.

A figure stops itself when it leaves the viewport, and each one sits on its own
layer. In the library only the rows in the middle of the screen loop: the others
sit inside the kit's `<Resting>`, which lets a figure play on to its finished
moment and sleep there until the pointer wakes it.

A route change moves focus to `<main>`, and a skip link ahead of the masthead is
the first thing in the tab order.

`src/catalog/<slug>.tsx` is the one place a figure is described: slug, name,
category, keywords, tagline, what it is for, its accent, and the `controls` that
become fields on its page. `src/figures.ts` gathers them and sets the order.

A figure's code is its own file in the build. `drawing()` in the catalog entry
fetches it the first time it is drawn, and the home page draws a card once it is
near the screen, so opening the site costs one figure instead of all of them.

## The figures

Everything lives under `src/components/anatomy`.

```
figure-kit/figure-kit.tsx   <Figure>, the solids and details, <Words>, <LiveText>, useParts, useTimeline
figure-kit/figure-kit.css   the paints, in light and dark
iso-kit.ts                  the projection and shape helpers (pure)
react/live.tsx              in view, reduced motion, follow
<slug>/<slug>.tsx           one figure, one file
```

- **Paint** is a material, not a colour: set `data-paint="steel"` and the faces read
  `--top`, `--left` and `--right`. A gradient inside `<defs>` needs its own
  `data-paint`, or it renders black.
- **Words** go on a face with `<Words>` in ink, engraving or relief, and shrink to
  the width they are given. `<LiveText>` is for a screen whose text changes. It is
  HTML above the drawing, so nothing may pass in front of it.
- **Motion** is `useTimeline`: `draw(now)` runs every frame and writes transforms
  and opacity through refs. It also runs on render, so it has to be a pure function
  of time and props. `still` is the finished moment, and the loop opens there.
- **The outline** is the same figure with `outline` set. The kit's CSS fills every face
  with `--figure-ground` and strokes it, so near parts hide the lines behind them. Mark
  anything that is only light or shade `data-shade` to leave it out, draw cables and
  bars with `<Tube>`, and branch on `useOutline()` where the lines need their own shape.
- **The pointer** is `useParts`: named springs with a feel, read inside `draw`. They
  keep working while the figure is paused.

### Adding one

1. Draw it in `src/components/anatomy/<slug>/<slug>.tsx`.
2. Describe it in `src/catalog/<slug>.tsx`. The site picks it up from there.
3. Add its item to `registry.json`, the same shape as the others.
4. Add the slug to `LEAD` in `src/figures.ts` if it should not come first.

`/bench.html?figure=<slug>&theme=dark&long` draws one figure alone with every field
at its limit (dev only). With the dev server on 5199 and `PLAYWRIGHT_CORE` pointing
at playwright-core:

```
node scripts/shoot-figure.mjs <slug> <loop seconds> <out dir>    # the loop as a sheet, and any text that collides
node scripts/poke-figure.mjs <slug> <out.png> '<query>|<wait>|<x,y>|hover|<wait>'
```

## The registry

`registry.json` follows the [shadcn registry spec](https://ui.shadcn.com/docs/registry/registry-item-json).
`shadcn build` writes the payloads to `public/r`, which Vite serves as static
files.

```
npm run registry:build     # -> public/r/registry.json and one file per item
```

Install a figure into another project, with the dev server running:

```
npx shadcn@latest add http://localhost:5173/r/the-zip.json
npx shadcn@latest add http://localhost:5173/r/the-turntable.json
```

The install sheet reads the command's host from `window.location.origin`, and its
**manual** tab fetches the built item (`/r/<slug>.json`) and prints every file
from it. So the sheet documents the exact payload `shadcn build` produced rather
than a copy of the source that could drift.

`homepage` in `registry.json` points at `https://anatomycn.vercel.app`, and the
CLI requires the field, so change it if the sheet moves.

The item is self-contained: it carries the kit and the figure, so the files land
as working components with nothing else to wire up. The external packages are
`torph` and `@fontsource-variable/mona-sans`.

Every figure writes to `@components/anatomy/...`, so the consuming project needs
the `@/*` alias in three places. Miss the third one and the CLI cannot resolve
the alias: it falls back to a literal directory called `@/` at the project root.

1. `tsconfig.json`, `compilerOptions.paths` — the CLI reads this one.
2. `tsconfig.app.json`, `compilerOptions.paths` — `tsc -b` reads this one, and
   the Vite template's root tsconfig has no `compilerOptions` of its own.
3. `vite.config.ts`, `resolve.alias`.

TypeScript 6 deprecates `baseUrl`, so put `"ignoreDeprecations": "6.0"` beside
it until the CLI stops wanting it.

### Items

| item | what it is |
| --- | --- |
| `<slug>` | A finished figure with the kit it needs. |
| `figure-kit` | The kit alone. Install this if you are building your own figure. |
| `gradient-backdrop` | The gradient behind the hero. |
| `texture-gradient` | The textured gradient behind some of the landing pages. |
| `anatomy-kit` | The old line-drawing kit. No figure uses it now; it stays so existing installs keep working. |

## Landing pages

A page is a folder in `src/components/templates/<slug>`, one file per section, and
`src/templates/<slug>.json` says what it is. The code lands in other people's
projects, so it only imports figures, its own folder and npm packages, and never the
site's tokens. Each section carries the page's class and stylesheet, so it also works
alone.

`src/components/templates/motion` is shared by the pages: `Resize` eases a box to its new
height when its content changes, and `useProgress` is smoothed scroll progress.

`scripts/templates.mjs` reads the imports and writes `page-<slug>` and
`<slug>-<section>` into `registry.json`. It runs as part of `npm run registry:build`,
so don't edit those items by hand. Figures are linked from an item by their live URL
rather than copied into it, so a page can only be installed once its figures are deployed.

With the dev server on 5199:

```
node scripts/shoot-view.mjs <slug> <out dir>    # every screen at both widths, and what is wrong with them
node scripts/shoot-pages.mjs [slug]             # the gallery and share pictures
```

## Vendored beUI

The install section and the controls are built from [beUI](https://beui.dev)
components, copied in rather than imported, so we own and can patch them.

```
src/components/motion/tabs.tsx          tabs (pill / underline / segment)
src/components/motion/file-tree.tsx     the file tree
src/components/motion/shared-layout-bg  the sliding pill behind tabs
src/components/motion/color-picker.tsx  the accent picker
src/components/motion/input.tsx         text fields
src/components/motion/switch.tsx        the play switch
src/components/motion/button/           buttons
src/components/agents/code-block.tsx    the code block
src/components/agents/agent-code.tsx    shiki tokenising
src/lib/ease.ts                         motion tokens
src/lib/utils.ts                        cn()
```

beUI speaks shadcn's token names, so `src/index.css` maps them onto the
anatomy palette with `@theme inline`. That keeps one set of utility classes and
lets them follow the sheet's theme instead of freezing at load. The install
block also rescopes four of those tokens on itself in light mode, because the
vendored surfaces sit on cool greys while the sheet is a warm off-white.

Four local edits, all marked `// local:` in place:

1. `@custom-variant dark` in `src/index.css`. Tailwind's `dark:` follows the
   operating system by default, which would leave the code block on the wrong
   palette whenever the toggle disagreed with the OS.
2. `showStatus` on `CodeBlock`. The "Ready" badge belongs to streaming agent
   output, not to an install command.
3. `agent-code.tsx` uses `shiki/core` with the JS regex engine and one dynamic
   chunk per grammar. The stock `createHighlighter` emits every grammar in the
   project plus a 622 kB wasm chunk.
4. `agent-code.tsx` also carries a `css` grammar, for the manual file list.

Re-running `shadcn add @beui/...` will overwrite these. Diff before you do.

## Other vendored art

- `public/file-icons/*.svg` — the TypeScript, CSS and React marks for the manual
  file tree, downloaded from [svgl.app](https://svgl.app). React is the one mark
  that needs two builds, so `src/components/site/file-type-icon.tsx` renders both
  and `src/index.css` swaps them on the sheet's theme.

## What is next

Nothing is queued right now. `ROADMAP.md` keeps the record of what shipped and
the briefs the last four were built from.
