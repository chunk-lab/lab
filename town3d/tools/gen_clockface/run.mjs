// 使い方: 組み立てて /tmp/sm で町を出してから  node tools/gen_clockface/run.mjs  → src/world/clockface.json
import fs from 'fs'; import { build } from 'esbuild';
const here = new URL('.', import.meta.url).pathname, root = here + '../../';
fs.mkdirSync('/tmp/sm/genclock', { recursive: true });
await build({ entryPoints: [here + 'entry.js'], bundle: true, format: 'iife', outfile: '/tmp/sm/genclock/b.js' });
fs.writeFileSync('/tmp/sm/genclock/index.html', `<script>window.__URL='/town/g/town3d/buildings/clock.glb'</script><script src="b.js"></script>`);
const { chromium } = await import(process.env.PW || '/opt/node-tools/node_modules/playwright-core/index.mjs');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage(); await p.goto('http://localhost:8110/genclock/'); await p.waitForFunction(() => window.__OUT || window.__ERR, null, { timeout: 120000 });
const o = await p.evaluate(() => window.__OUT || { err: window.__ERR }); await b.close();
if (o.err) { console.log(o.err); process.exit(1); }
fs.writeFileSync(root + 'src/world/clockface.json', JSON.stringify(o)); console.log(o);
