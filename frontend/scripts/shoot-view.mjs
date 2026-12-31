/*
  node scripts/shoot-view.mjs <slug> <out dir> [1440,390] [--still]

  A landing page the way somebody scrolling it sees it: one picture per screen, at
  each width, then what is wrong with it (console errors, sideways scroll, anything
  reaching past the edge, small tap targets). Needs the dev server on 5199 and
  playwright-core somewhere (PLAYWRIGHT_CORE). --still asks for reduced motion.
*/
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const still = process.argv.includes("--still");
const [slug, out, widths = "1440,390"] = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
// every width at once, each in a page of its own
await Promise.all(widths.split(",").map(Number).map(async (width) => {
  const height = width < 700 ? 844 : 900;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: still ? "reduce" : "no-preference", hasTouch: width < 700 });
  const errors = [];
  page.on("console", (line) => line.type() === "error" && errors.push(line.text().slice(0, 300)));
  page.on("pageerror", (error) => errors.push(String(error).slice(0, 300)));
  await page.goto(`http://localhost:5199/view/${slug}`);
  await page.waitForSelector("[data-view] h1", { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  let shot = 0;
  for (let y = 0; ; y += height - 80) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `${out}/${width}-${String(shot++).padStart(2, "0")}.png` });
    if (await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)) break;
  }
  const report = await page.evaluate(() => {
    const wide = document.documentElement.clientWidth;
    const name = (el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}"`;
    const inScroller = (el) => { for (let at = el.parentElement; at; at = at.parentElement) if (getComputedStyle(at).overflowX !== "visible") return true; return false; };
    const all = [...document.querySelectorAll("[data-view] *")].filter((el) => !el.closest("svg, .figure"));
    return {
      sideways: document.documentElement.scrollWidth - wide,
      past: all.filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.right > wide + 1 || r.left < -1) && !inScroller(el); }).slice(0, 8).map(name),
      small: [...document.querySelectorAll("[data-view] :is(a, button, input, select)")].filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.height < 24 || r.width < 24) && !el.closest("p, .figure"); }).slice(0, 8).map(name),
      height: document.documentElement.scrollHeight,
    };
  });
  console.log(JSON.stringify({ width, shots: shot, errors, ...report }, null, 1));
  await page.close();
}));
await browser.close();
