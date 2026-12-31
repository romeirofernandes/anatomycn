/*
  node scripts/measure-view.mjs <slug ...>

  The type, spacing and speed of a landing page as numbers, at 1440 and 390: every
  text style in use, lines too long to read, the room above and below each section,
  the edges things line up on, what the header does on scroll, and slow frames.
  Needs the dev server on 5199 and playwright-core somewhere (PLAYWRIGHT_CORE).
*/
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const browser = await chromium.launch({ channel: "chrome" });
const measure = async (slug, width) => {
  const page = await browser.newPage({ viewport: { width, height: width < 700 ? 844 : 900 } });
  await page.goto(`http://localhost:5199/view/${slug}`, { timeout: 20000 });
  await page.waitForSelector("[data-view] h1");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  const found = await page.evaluate(() => {
    const px = (value) => Math.round(parseFloat(value) * 100) / 100;
    const styles = {}, edges = {}, long = [];
    for (const el of document.querySelectorAll("[data-view] *")) {
      if (el.closest("svg, .figure, .sr-only") || ![...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())) continue;
      const box = el.getBoundingClientRect(), css = getComputedStyle(el), size = px(css.fontSize);
      if (box.width < 2 || css.visibility === "hidden") continue;
      const key = `${size}px / ${(px(css.lineHeight) / size).toFixed(2)} / ${(px(css.letterSpacing) / size || 0).toFixed(3)}em / ${css.fontWeight}`;
      (styles[key] ??= { count: 0, like: el.textContent.trim().slice(0, 36) }).count++;
      edges[Math.round(box.left)] = (edges[Math.round(box.left)] ?? 0) + 1;
      const range = document.createRange();
      range.selectNodeContents(el);
      const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      const perLine = Math.round(el.textContent.trim().length / lines);
      if (lines > 1 && perLine > 75) long.push(`${perLine}ch "${el.textContent.trim().slice(0, 40)}"`);
    }
    const sections = [...document.querySelectorAll("[data-view] :is(section, header, footer)")].filter((el) => !el.parentElement.closest("section, footer")).map((el) => {
      const css = getComputedStyle(el);
      return `${el.tagName.toLowerCase()}#${el.id} h${Math.round(el.offsetHeight)} pad ${px(css.paddingTop)}/${px(css.paddingBottom)} figures ${el.querySelectorAll(".figure").length}`;
    });
    return {
      styles: Object.entries(styles).sort((a, b) => parseFloat(b[0]) - parseFloat(a[0])).map(([key, { count, like }]) => `${key}  x${count}  ${like}`),
      edges: Object.entries(edges).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([x, n]) => `${x}:${n}`).join(" "),
      long, sections,
      header: getComputedStyle(document.querySelector("[data-view] header") ?? document.body).position,
      scroll: `${getComputedStyle(document.documentElement).scrollBehavior}, padding ${getComputedStyle(document.documentElement).scrollPaddingTop}`,
    };
  });
  // scroll the whole page at a steady pace and count the frames that ran late
  found.frames = await page.evaluate(async () => {
    const late = [];
    let last = performance.now(), frames = 0;
    for (let y = 0; y < document.documentElement.scrollHeight - innerHeight; y += 40) {
      scrollTo({ top: y, behavior: "instant" });
      const now = await new Promise(requestAnimationFrame);
      if (frames++ && now - last > 25) late.push(Math.round(now - last));
      last = now;
    }
    return `${frames} frames, ${late.length} late, worst ${Math.max(0, ...late)}ms`;
  });
  await page.close();
  return `\n===== ${slug} ${width}\n${JSON.stringify(found, null, 1)}`;
};
for (const slug of process.argv.slice(2)) console.log((await Promise.all([1440, 390].map((width) => measure(slug, width)))).join("\n"));
await browser.close();
