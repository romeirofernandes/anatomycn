// poke.mjs <slug> <out.png> 'query|ms|x,y|hover or down or click|ms after' ...   one tiled sheet, 640x480 each at 1.5x
import { createRequire } from 'node:module';
const P=process.env.PLAYWRIGHT_CORE; const { chromium } = createRequire(P+'/')(P);
const [slug,out,...qs]=process.argv.slice(2);
const b=await chromium.launch({channel:'chrome'});
const shots=await Promise.all(qs.map(async(q)=>{const [query,wait='800',at,how='hover',after='500']=q.split('|');
 const p=await b.newPage({viewport:{width:640,height:480},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log(q,e.message));
 await p.goto(`http://localhost:5199/bench.html?figure=${slug}&${query}`);await p.waitForSelector('.figure');await p.waitForTimeout(+wait);
 if(at){const [x,y]=at.split(',').map(Number);await p.mouse.move(x,y);if(how==='down')await p.mouse.down();if(how==='click')await p.mouse.click(x,y);await p.waitForTimeout(+after);}
 const s=(await p.screenshot()).toString('base64');await p.close();return s;}));
const cols=Math.min(2,shots.length);const p=await b.newPage({viewport:{width:960*cols,height:100}});
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},960px)">${shots.map(s=>`<img width=960 src="data:image/png;base64,${s}">`).join('')}`);
await p.waitForTimeout(150);await p.screenshot({path:out,fullPage:true});await b.close();
