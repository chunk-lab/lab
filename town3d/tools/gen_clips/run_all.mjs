// 使い方: 組み立てて /tmp/sm で町を出してから  node tools/gen_clips/run_all.mjs  → assets/models/motions_all.json(主人公だけ)
import fs from 'fs'; import { build } from 'esbuild';
const here = new URL('.', import.meta.url).pathname, root = here + '../../';
await build({ entryPoints: [here + 'entry_all.js'], bundle: true, format: 'iife', outfile: '/tmp/sm/genall/b.js', loader: { '.json': 'json' } });
const BODIES = [['self_mio.glb'], ['self_ren.glb'], ['player_mio.glb'], ['player_ren.glb']];
fs.writeFileSync('/tmp/sm/genall/index.html', `<script>window.__BODIES=${JSON.stringify(BODIES)};window.__BASE='/town/g/town3d/models/'</script><script src="b.js"></script>`);
const { chromium } = await import(process.env.PW || '/opt/node-tools/node_modules/playwright-core/index.mjs');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8110/genall/'); await p.waitForFunction(() => window.__OUT || window.__ERR, null, { timeout: 600000 });
const o = await p.evaluate(() => window.__OUT || { err: window.__ERR }); await b.close();
if (o.err) { console.log(o.err); process.exit(1); }
const worst = Math.max(...Object.values(o.diff)); console.log('max diff between bodies', worst);
if (worst > 1e-3) { console.log('NG: 体ごとに回転がちがう'); process.exit(1); }
for (const tr of Object.values(o.rot)) for (const e of Object.values(tr)) { const v = e.v; if (v.every((x, i) => Math.abs(x - v[i % 4]) < 2e-4)) { e.t = [0]; e.v = v.slice(0, 4); } }
fs.writeFileSync(root + 'assets/models/motions_all.json', JSON.stringify({ rot: o.rot, dur: o.dur, hips: o.hips }));
console.log('written', fs.statSync(root + 'assets/models/motions_all.json').size);
