// 町の物を前もって測った値の表(src/world/premeas.json)を作る: 建物・置き物の外形の箱、看板の位置、噴水の高さ、池のかたむき・高さ・水の形、岸の高さの表、石の高さ、バス停でバスが走れる長さ
//   モデルを差し替えた・置き場所を変えたら、組み立て → これ を1回 → もう一度組み立て
//   node tools/gen_premeas.mjs [町のURL(既定 http://localhost:8765/t.html)]   (dist を出しておく: python3 -m http.server 8765 --directory dist)
import fs from 'fs';
const PW = process.env.PW || '/opt/node-tools/node_modules/playwright-core/index.mjs';
const { chromium } = await import(PW);
const base = process.argv[2] || 'http://localhost:8765/t.html';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 400, height: 700 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
const all = {};
for (const q of ['b=new&s=spring', 'b=new&s=winter']) {   // 季節で置く物が変わることがあるので、2つ開いて合わせる
  await p.goto(base + (base.includes('?') ? '&' : '?') + q + '&premeas=1');
  await p.waitForFunction(() => window.town && window.town.premeasBus, null, { timeout: 300000 });
  let n = -1;
  for (let i = 0; i < 40; i++) { await p.waitForTimeout(3000); const m = await p.evaluate(() => Object.keys(window.__pmRec || {}).length); if (m === n && i > 8) break; n = m; }   // 増えなくなるまで待つ(岸の高さの表は少しずつ作る)
  await p.evaluate(() => window.town.premeasBus());
  Object.assign(all, await p.evaluate(() => window.__pmRec));
}
const out = new URL('../src/world/premeas.json', import.meta.url);
fs.writeFileSync(out, JSON.stringify(Object.fromEntries(Object.entries(all).sort(([a], [c]) => (a < c ? -1 : 1)))));
console.log('keys', Object.keys(all).length, 'bytes', fs.statSync(out).size, 'errs', errs.slice(0, 2)); await b.close();
