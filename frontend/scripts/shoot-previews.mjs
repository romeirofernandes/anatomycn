/*
  node scripts/shoot-previews.mjs [slug ...]

  The picture a link shows when it's shared, one per component and one for the
  home page, into public/og. Needs the dev server on 5199 and playwright-core
  somewhere (PLAYWRIGHT_CORE), like shoot-figure.
*/
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const at = process.env.PLAYWRIGHT_CORE ?? "playwright-core";
const { chromium } = createRequire(import.meta.url)(at);
const root = new URL("..", import.meta.url).pathname;
const all = readdirSync(`${root}src/catalog`).map((file) => file.replace(".tsx", ""));
const slugs = process.argv.length > 2 ? process.argv.slice(2) : ["home", ...all];
const HOME = ["laptop", "receipt-printer", "the-lighthouse", "flap-board", "phone", "the-turntable"];
mkdirSync(`${root}public/og`, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const logo = readFileSync(`${root}public/favicon.svg`, "utf8");
const nameOf = (slug) => readFileSync(`${root}src/catalog/${slug}.tsx`, "utf8").match(/name: "([^"]+)"/)[1];

async function drawing(slug) {
  const page = await browser.newPage({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.goto(`http://localhost:5199/bench.html?figure=${slug}&theme=light`);
  await page.waitForSelector(".figure", { timeout: 20000 });
  await page.addStyleTag({ content: "html,body,#root>div{background:transparent!important}.figure{--figure-paper:transparent;background:transparent!important}" });
  await page.waitForTimeout(900);
  const shot = (await page.screenshot({ omitBackground: true })).toString("base64");
  await page.close();
  return `data:image/png;base64,${shot}`;
}

async function preview(slug) {
  const home = slug === "home";
  const art = await Promise.all((home ? HOME : [slug]).map(drawing));
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  // on the dev server, so the font is the site's own
  await page.goto(`http://localhost:5199/bench.html?figure=${home ? HOME[0] : slug}`);
  await page.waitForSelector(".figure", { timeout: 20000 });
  await page.evaluate(
    ({ home, art, logo, name }) => {
      document.body.innerHTML = `
        <style>
          body{margin:0;background:#f3f3f4;font-family:"Mona Sans Variable",sans-serif;color:#0b0c12}
          .panel{position:absolute;inset:14px 14px 92px;border-radius:40px;background:#fff;border:1px solid #e4e4e9;box-sizing:border-box;overflow:hidden}
          .strip{position:absolute;inset:auto 48px 0;height:92px;display:flex;align-items:center;justify-content:space-between;font-size:34px;font-weight:600;letter-spacing:-.02em}
          .brand{display:flex;align-items:center;gap:12px;font-weight:500;color:#5b5d68}
          .brand svg{width:44px;height:44px}
          .one{position:absolute;left:50%;top:50%;width:690px;transform:translate(-50%,-50%)}
          .many{display:grid;grid-template-columns:repeat(3,1fr);height:100%;align-items:center;align-content:center;padding:0 110px;box-sizing:border-box}
          .many img{width:100%}
        </style>
        <div class="panel">${home ? `<div class="many">${art.map((src) => `<img src="${src}">`).join("")}</div>` : `<img class="one" src="${art[0]}">`}</div>
        <div class="strip"><span>${name}</span><span class="brand">${logo}anatomycn</span></div>`;
    },
    { home, art, logo, name: home ? "Illustrations that move" : nameOf(slug) },
  );
  await page.evaluate(() => Promise.all([document.fonts.load('600 34px "Mona Sans Variable"'), document.fonts.ready]));
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${root}public/og/${slug}.jpg`, type: "jpeg", quality: 88 });
  await page.close();
}

// a few at a time, each figure is a page of its own
const queue = [...slugs];
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await preview(queue.shift()); }));
await browser.close();
console.log(`${slugs.length} written to public/og`);
