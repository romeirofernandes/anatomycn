/*
  node scripts/shoot-pages.mjs [slug ...]

  The first screen of every landing page, into public/pages-art for the gallery and
  public/og for a shared link. Needs the dev server on 5199 and playwright-core
  somewhere (PLAYWRIGHT_CORE), like shoot-previews.
*/
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const root = new URL("..", import.meta.url).pathname;
const slugs = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(`${root}src/templates`).map((file) => file.replace(".json", ""));
mkdirSync(`${root}public/pages-art`, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
// the gallery shows them small, so they go out as webp at the width a sharp screen needs
const shrink = (page, shot) =>
  page.evaluate(async (data) => {
    const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = new OffscreenCanvas(1200, (1200 * picture.height) / picture.width);
    const pen = canvas.getContext("2d");
    pen.imageSmoothingQuality = "high";
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
    return [...new Uint8Array(await (await canvas.convertToBlob({ type: "image/webp", quality: 0.84 })).arrayBuffer())];
  }, shot.toString("base64"));
const shoot = async (slug, viewport, path) => {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  // corner opens on the hour it is in Britain, and early evening is its best one
  await page.clock.setFixedTime(new Date("2027-01-07T18:12:00Z"));
  await page.goto(`http://localhost:5199/view/${slug}`);
  await page.waitForSelector("[data-view] h1", { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  if (path.endsWith(".webp")) writeFileSync(`${root}public/${path}`, Buffer.from(await shrink(page, await page.screenshot())));
  else await page.screenshot({ path: `${root}public/${path}`, type: "jpeg", quality: 86 });
  await page.close();
};
await Promise.all(
  slugs.flatMap((slug) => [
    shoot(slug, { width: 1440, height: 900 }, `pages-art/${slug}.webp`),
    shoot(slug, { width: 1200, height: 630 }, `og/page-${slug}.jpg`),
  ]),
);
await browser.close();
console.log(`${slugs.length} pages shot`);
