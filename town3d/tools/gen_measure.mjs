// 体ごとの「測った値」の表(assets_gen/measure.json)と、腰の位置のデータ(assets_gen/hips/)を作る。モデルや動きを差し替えたら、組み立て → これ を1回
//   node tools/gen_measure.mjs [町のURL(既定 http://localhost:8110/town/)]
// 町を開いて、全員をその場で測り(高画質=models/ の版で)、版の印といっしょに書き出す。町の側は、印が合うときだけこの値を使う
import fs from 'fs';
const PW = process.env.PW || '/home/claude/.npm-global/lib/node_modules/@playwright/mcp/node_modules/playwright-core/index.mjs';
const { chromium } = await import(PW);
const url = process.argv[2] || 'http://localhost:8110/town/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 800, height: 700 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { try { localStorage.setItem('hoshimiya:chartex', 'hi'); } catch (e) { } });
await p.goto(url); await p.waitForFunction(() => window.__glbMeasureAll, null, { timeout: 200000 });
const ids = await p.evaluate(() => window.__glbMeasureAll());
await p.waitForFunction(n => Object.values(window.__glbMeasured).filter(m => !m.pre).length >= n, ids.length, { timeout: 2400000 });
// 使うときに作る動き(スローイン)と、主人公の「ぜんぶの動き」も、表に入れる
const nAll = await p.evaluate(async ids => { const D = await window.__glbAllMotions(); let n = 0; for (const id of ids) { const c = window.__glbChar[id]; if (!c) continue; c._lazy && c._lazy('throwin'); if (D && c.addMotions) n += c.addMotions(D); } return n; }, ids);
console.log('全部の動き', nAll);
const out = await p.evaluate(async ids => {
  const base = new URL('g/town3d/models/', location.href).href, v = await fetch(base + 'versions.json', { cache: 'no-cache' }).then(r => r.json());
  const pv = await fetch(new URL('g/town3d/paid/', location.href).href + 'versions.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));   // 浴衣・水着(paid/)の版
  return { v, pv, m: Object.fromEntries(ids.map(id => [id, window.__glbMeasured[id]])) };
}, ids);
const bakes = await p.evaluate(ids => Object.fromEntries(ids.map(id => [id, window.__glbChar[id] && window.__glbChar[id]._bake ? window.__glbChar[id]._bake() : null])), ids);
const models = fs.readFileSync(new URL('../src/world/glbchar.js', import.meta.url), 'utf8');
const res = {};
for (const [id, m] of Object.entries(out.m)) {
  const re = new RegExp(`['"]?${id.replace(/[:]/g, '\\:')}['"]?: (\\{[^}]*\\})`), mm = models.match(re); if (!mm) { console.log('?', id); continue; }
  const um = mm[1].match(/url: '(models|paid)\/([^']+)'/), file = um[2], vers = um[1] === 'paid' ? out.pv : out.v, af = (mm[1].match(/animFrom: '([^']+)'/) || [])[1], afFile = af ? models.match(new RegExp(`\\b${af}: \\{ url: 'models/([^']+)'`))[1] : null;
  const { pre, live, fix, ...data } = m; res[id] = { ...data, mv: vers[file], ...(afFile ? { av: out.v[afFile] } : {}), ...(bakes[id] ? { hb: 1 } : {}) };
}
// 体ごとの腰の位置のデータ(assets_gen/hips/<id>.json): 動きごとの足元・左右・前後を、腰の位置に入れたもの。町ではこれを当てるだけ
const hdir = new URL('../assets_gen/hips/', import.meta.url); fs.rmSync(hdir, { recursive: true, force: true }); fs.mkdirSync(hdir, { recursive: true });
for (const [id, h] of Object.entries(bakes)) if (h && res[id]) fs.writeFileSync(new URL(id.replace(/:/g, '_') + '.json', hdir), JSON.stringify(h));
await import('./borrow_hips.mjs');   // 借りた歩き・走りの腰の高さを、その体に合わせる
fs.writeFileSync(new URL('../assets_gen/measure.json', import.meta.url), JSON.stringify(res));
console.log('measured', Object.keys(res).length, 'errs', errs.slice(0, 2)); await b.close();
