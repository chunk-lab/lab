// サムネの元の絵を、本物の3D画面から撮る: node build.mjs && node tools/shot_thumbs.mjs [出力フォルダ] → 〜_done.png を webp にして assets/gamebox/ へ
import { chromium } from 'playwright'; import fs from 'fs'; import http from 'http'; import path from 'path';
const D = new URL('../dist', import.meta.url).pathname, O = process.argv[2] || '/tmp/thumbs', exe = '/opt/pw-browsers/chromium'; fs.mkdirSync(O, { recursive: true });
const srv = http.createServer((q, s) => fs.readFile(path.join(D, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => { const x = path.extname(q.url.split('?')[0]); s.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html' }[x] || 'application/octet-stream' }); s.end(b); })).listen(0);
const b = await chromium.launch({ executablePath: fs.existsSync(exe) ? exe : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await p.addInitScript(() => localStorage.setItem('town:settings', JSON.stringify({ bldg: 'new' }))); p.setDefaultTimeout(120000); p.on('pageerror', e => console.log(e.message));
const wait = ms => p.waitForTimeout(ms), later = () => p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'あとで')?.click());
const open = async () => { await p.setViewportSize({ width: 390, height: 844 }); await p.goto(`http://localhost:${srv.address().port}/index.html?coins=5000`); await p.waitForSelector('.tw-start'); await wait(3000); await p.click('.tw-start', { force: true }); await wait(4000); await later(); await p.evaluate(() => town.openApp('gamebox', {})); await wait(2500); await later(); };
const wide = async css => { await p.addStyleTag({ content: css }); await p.setViewportSize({ width: 1600, height: 800 }); await wait(500); };
const only = process.env.ONLY;
if (only !== 'chase') {
  await open(); await p.evaluate(() => document.querySelector('.gb [data-g="wordbuzz"]').click()); await p.waitForSelector('.wbz .start:not([disabled])');
  await p.evaluate(async () => { const s = document.querySelector('.wbz').buzz.scene; await Promise.all(['self:mio', 'gon', 'hana', 'sora', 'baron', 'mii', 'luna', 'choco'].map((id, i) => s.assign(i, id))); });
  await wide('.wbz{position:fixed!important;inset:0!important;z-index:99999}.wbz .arena,.wbz .fx{display:none!important}.wbz .showtime{max-width:none!important;inset:0!important}');
  for (const [n, st, px, py, pz, lx, ly, fov] of [['buzz', 2, 0, 1.2, 4.9, 0, 1.42, 35]]) {
    await p.evaluate(([st, px, py, pz, lx, ly, fov]) => { const B = document.querySelector('.wbz').buzz, s = B.scene; s.place([[0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3], [0, 3]][st], st, B.now, true); s.lens(c => { c.fov = fov; c.position.set(px, py, pz); c.lookAt(lx, ly, 0); }); setTimeout(() => { s.react(0, 'buzz', B.now); setTimeout(() => { s.react(0, 'win', B.now); s.burst(-2.6, 3, -1.5); s.burst(2.6, 3, -1.5, 0xff3d6e); }, 500); }, 1500); }, [st, px, py, pz, lx, ly, fov]);
    await wait(2350); await p.screenshot({ path: `${O}/${n}.png` });
  }
}
if (only !== 'buzz') {
  await open(); await p.evaluate(() => [...document.querySelectorAll('.gb [data-g]')].find(x => x.dataset.g === 'townchase').click()); await p.waitForSelector('.cb-chase .runner'); await wait(2000); await p.click('.runner'); await wait(500); await p.click('.ready'); await p.waitForSelector('.cb-chase .clock', { timeout: 120000 });
  await p.evaluate(() => { document.body.append(document.querySelector('.cb-chase')); window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); });
  await wide('.cb-chase{position:fixed!important;inset:0!important;z-index:99999}.cb-chase .ui,.cb-chase .rotate{display:none!important}.cb-chase .stage{transform:none!important;translate:none!important;margin:0!important;max-width:none!important;inset:0!important;width:100%!important;height:100%!important}');
  for (const [n, x, z, yaw] of [['chase', 1.5, 27, Math.PI]]) {
    await p.evaluate(([x, z, yaw]) => {
      const v = document.querySelector('.cb-chase').chase.view, d0 = v._d ??= v.draw, S = Math.sin(yaw), C = Math.cos(yaw);
      const at = (id, f, r, o) => ({ id, x: x + S * f - C * r, z: z + C * f + S * r, yaw: yaw + Math.PI + (o.t || 0), speed: 4.6, st: 'free', mode: 'patrol', ...o });
      const players = [{ id: 0, kind: 'hunt', x, z, yaw, st: 'free' }, at(1, 2.35, .86, { kind: 'run', look: 1, t: -.22 }), at(16, 3.9, 2.75, { kind: 'hunt', t: -.3 }), at(17, 4.0, .28, { kind: 'hunt', t: .05 }), at(18, 6.4, -1.1, { kind: 'hunt' })];
      v.draw = (m, id, pitch, dt) => d0({ players, time: m.time }, 0, -.06, dt);
    }, [x, z, yaw]);
    await wait(900); await p.screenshot({ path: `${O}/${n}.png` });
  }
}
// 仕上げ: 集中線・題字を重ねて 720×360 の webp に
const q = await b.newPage({ viewport: { width: 720, height: 360 } }), uri = n => 'data:image/png;base64,' + fs.readFileSync(`${O}/${n}.png`).toString('base64');
const logo = 'position:absolute;font:italic 1000 86px/.84 Arial Black,Arial;letter-spacing:-4px;paint-order:stroke fill;-webkit-text-stroke:15px';
const lines = (x, y, c) => `<div style="position:absolute;inset:-60px;background:repeating-conic-gradient(from 0deg at ${x} ${y},${c} 0 .9deg,transparent .9deg 5.3deg,${c} 5.3deg 5.8deg,transparent 5.8deg 11deg);-webkit-mask-image:radial-gradient(ellipse at ${x} ${y},transparent 42%,#000 80%)"></div>`;
for (const [src, out, html] of [
  ['chase', 'townchase', `<img src="${uri('chase')}" style="position:absolute;width:880px;left:-86px;top:-58px;transform:rotate(-5deg) scale(1.14);filter:contrast(1.1) saturate(1.2)">${lines('62%', '52%', '#fffc')}<div style="position:absolute;inset:0;background:linear-gradient(100deg,#ff1f3dd0,#ff1f3d55 26%,#ff1f3d00 46%)"></div><div style="${logo} #08142e;left:16px;top:26px;transform:rotate(-6deg);color:#fff;filter:drop-shadow(0 6px 0 #ff1f3d)">TOWN<br><span style="color:#ffd400;font-size:98px">CHASE</span></div>`],
  ['buzz', 'wordbuzz', `<img src="${uri('buzz')}" style="position:absolute;width:720px;left:0;top:0;filter:contrast(1.08) saturate(1.15)">${lines('50%', '40%', '#ffe95c88')}<div style="${logo} #0b1b8f;left:0;width:720px;text-align:center;top:20px;transform:rotate(-3deg);color:#fff;font-size:62px;filter:drop-shadow(0 5px 0 #19e3ff)">WORD <span style="color:#ffd400;-webkit-text-stroke-color:#c2002f;font-size:90px">BUZZ!</span></div>`],
]) {
  if (!fs.existsSync(`${O}/${src}.png`)) continue;
  await q.setContent(`<body style="margin:0;width:720px;height:360px;overflow:hidden;position:relative">${html}</body>`); await q.waitForTimeout(400); await q.screenshot({ path: `${O}/${out}_done.png` });
}
await b.close(); process.exit();
