// 町(と、キャラを見るで着がえ全部)を開いて、表を使わずに その場で測った体が0人か確かめる
const PW = process.env.PW || '/opt/node-tools/node_modules/playwright-core/index.mjs';
const { chromium } = await import(PW);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 760 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { try { localStorage.setItem('hoshimiya:chartex', 'hi'); localStorage.setItem('cs:core:admin', '1'); } catch (e) { } });
await p.goto('http://localhost:8110/town/'); await p.waitForFunction(() => window.__glbLive, null, { timeout: 200000 });
// 着がえを全部読む(ふだんの読み方と同じ useGlb。測るのは表がないときだけ)
await p.evaluate(() => window.__glbLoadAll && window.__glbLoadAll());
await p.waitForTimeout(60000);
console.log('live', JSON.stringify(await p.evaluate(() => window.__glbLive())), 'loaded', (await p.evaluate(() => window.__glbLive(true))).length, 'errs', errs.length);
await b.close();
