/*
  node scripts/shoot-figure.mjs <slug> <loop seconds> [out dir]

  Needs the dev server on 5199 and playwright-core somewhere (PLAYWRIGHT_CORE).
  Writes <slug>.png: a sheet with time running across, and light, dark and the
  longest text a reader can type running down. It also prints any words that
  overlap other words or leave the frame, at any of the moments it looked.
*/
import { createRequire } from "node:module";
const at = process.env.PLAYWRIGHT_CORE ?? "playwright-core";
const { chromium } = createRequire(import.meta.url)(at);
const [slug, seconds = "8", out = "."] = process.argv.slice(2);
const FRAMES = 8;
const browser = await chromium.launch({ channel: "chrome" });
const rows = ["theme=light", "theme=dark&accent=%23ff7a1a", "theme=light&accent=%23ffc21a&long"];
const problems = new Set();

const shots = await Promise.all(
  rows.map(async (row) => {
    const page = await browser.newPage({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 1 });
    page.on("pageerror", (error) => problems.add(`${row}: ${error.message}`));
    page.on("console", (message) => message.type() === "error" && problems.add(`${row}: ${message.text().slice(0, 300)}`));
    await page.goto(`http://localhost:5199/bench.html?figure=${slug}&${row}`);
    await page.waitForSelector(".figure", { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    const started = Date.now();
    const taken = [];
    for (let i = 0; i < FRAMES; i++) {
      const due = started + (i * Number(seconds) * 1000) / FRAMES;
      await page.waitForTimeout(Math.max(0, due - Date.now()));
      const found = await page.evaluate(() => {
        const seen = [...document.querySelectorAll(".figure-svg text, .figure-live > span:last-child")]
          .filter((el) => el.textContent.trim() && el.checkVisibility({ opacityProperty: true }))
          .map((el) => {
            let corners;
            if (el instanceof SVGTextElement) {
              const box = el.getBBox();
              const m = el.getScreenCTM();
              // the ink, not the line box
              const [y0, y1] = [box.y + box.height * 0.22, box.y + box.height * 0.8];
              corners = [[box.x, y0], [box.x + box.width, y0], [box.x + box.width, y1], [box.x, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
            } else {
              const r = el.getBoundingClientRect();
              return { text: el.textContent, frame: r, corners: null };
            }
            const xs = corners.map((c) => c[0]);
            const ys = corners.map((c) => c[1]);
            return { text: el.textContent, corners, frame: { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) } };
          });
        const notes = [];
        for (const one of seen) {
          const f = one.frame;
          if (f.left < 0 || f.right > 640 || f.top < 0 || f.bottom > 480) notes.push(`"${one.text}" leaves the frame`);
        }
        // separating axes: two quads overlap unless some edge keeps them apart
        const apart = (a, b) =>
          [a, b].some((q) =>
            q.some((p, i) => {
              const n = q[(i + 1) % 4];
              const axis = [n[1] - p[1], p[0] - n[0]];
              const on = (s) => s.map((c) => c[0] * axis[0] + c[1] * axis[1]);
              const [x, y] = [on(a), on(b)];
              return Math.max(...x) <= Math.min(...y) || Math.max(...y) <= Math.min(...x);
            }),
          );
        for (let i = 0; i < seen.length; i++)
          for (let j = i + 1; j < seen.length; j++)
            if (seen[i].corners && seen[j].corners && !apart(seen[i].corners, seen[j].corners))
              notes.push(`"${seen[i].text}" overlaps "${seen[j].text}" (fine if one is hidden behind a part)`);
        return notes;
      });
      found.forEach((note) => problems.add(`${row}: ${note}`));
      taken.push((await page.screenshot()).toString("base64"));
    }
    await page.close();
    return taken;
  }),
);

const sheet = await browser.newPage({ viewport: { width: 1920, height: 100 } });
await sheet.setContent(
  `<body style="margin:0;display:grid;grid-template-columns:repeat(4,480px)">${shots.flat().map((s) => `<img width=480 src="data:image/png;base64,${s}">`).join("")}`,
);
await sheet.waitForTimeout(200);
await sheet.screenshot({ path: `${out}/${slug}.png`, fullPage: true });
await browser.close();
console.log(problems.size ? [...problems].join("\n") : "no text problems");
