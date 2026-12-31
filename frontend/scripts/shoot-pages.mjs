/*
  node scripts/shoot-pages.mjs [slug ...]

  The first screen of every landing page, into public/pages-art for the gallery and
  public/og for a shared link. Needs the dev server on 5199 and playwright-core
  somewhere (PLAYWRIGHT_CORE), like shoot-previews.
*/
import { mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const root = new URL("..", import.meta.url).pathname;
const slugs = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(`${root}src/templates`).map((file) => file.replace(".json", ""));
mkdirSync(`${root}public/pages-art`, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const shoot = async (slug, viewport, path) => {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  await page.goto(`http://localhost:5199/view/${slug}`);
  await page.waitForSelector("[data-view] h1", { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${root}public/${path}`, type: "jpeg", quality: 86 });
  await page.close();
};
await Promise.all(
  slugs.flatMap((slug) => [
    shoot(slug, { width: 1440, height: 900 }, `pages-art/${slug}.jpg`),
    shoot(slug, { width: 1200, height: 630 }, `og/page-${slug}.jpg`),
  ]),
);
await browser.close();
console.log(`${slugs.length} pages shot`);
