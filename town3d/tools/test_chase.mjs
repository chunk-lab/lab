// 建物の新旧の両方で確かめる(BLDG=old で「いまの」、なしで「新しい」)
// タウンチェイスを、本物の画面(スマホの大きさ)で動かして、場面ごとに撮る: node build.mjs && node tools/test_chase.mjs [出力フォルダ]
import { chromium } from 'playwright'; import fs from 'fs'; import http from 'http'; import path from 'path';
const D = new URL('../dist', import.meta.url).pathname, O = process.argv[2] || '/tmp/chase'; fs.mkdirSync(O, { recursive: true }); const exe = '/opt/pw-browsers/chromium';
const srv = http.createServer((q, s) => fs.readFile(path.join(D, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => { const x = path.extname(q.url.split('?')[0]); s.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '': 'text/html', '.html': 'text/html' }[x] || 'application/octet-stream' }); s.end(b); })).listen(0);
const b = await chromium.launch({ executablePath: fs.existsSync(exe) ? exe : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await p.addInitScript(k => localStorage.setItem('town:settings', JSON.stringify({ bldg: k })), process.env.BLDG || 'new'); p.setDefaultTimeout(120000); const errs = []; p.on('pageerror', e => errs.push(e.stack || e.message)); p.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
const shot = n => p.screenshot({ path: `${O}/${n}.png` }), wait = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
await p.goto(`http://localhost:${srv.address().port}/index.html?coins=5000`); await p.waitForSelector('.tw-start'); await wait(3000); await ev(() => document.querySelector('.tw-start').click()); await wait(4000);
await ev(() => { [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'あとで')?.click(); }); await ev(() => town.openApp('gamebox', {})); await wait(2500);
await ev(() => { [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'あとで')?.click(); [...document.querySelectorAll('.gb .card')].find(x => x.textContent.includes('タウンチェイス')).click(); });
await p.waitForSelector('.cb-chase .runner'); await wait(2500); await shot('01menu');
const setM = f => ev(`(()=>{const m=document.querySelector('.cb-chase').chase.match,P=m.players,me=P[${process.env.ROLE ? 16 : 0}];(${f})(m,P,me)})()`);
if (process.env.ROLE) { await ev(() => document.querySelector('.hunter').click()); } else { await ev(() => document.querySelector('.runner').click()); await wait(700); await shot('02setup'); await ev(() => document.querySelector('.ready').click()); }
const t0 = Date.now(); await p.waitForSelector('.cb-chase .clock', { timeout: 120000 }); console.log('準備', Date.now() - t0, 'ms'); await wait(900); await shot('03start'); await wait(3500);
const ahead = (i, d, side = 0) => `(m,P,me)=>{const q=P[${i}],a=me.yaw+${side};q.x=me.x+Math.sin(a)*${d};q.z=me.z+Math.cos(a)*${d};q.yaw=a+Math.PI;q.goal=null;q.rest=1e9;q.route=0}`;
if (process.env.ROLE) {
  await setM(ahead(8, 1.7)); await setM(ahead(0, 6, .3)); await wait(700); await shot('10person'); await ev(() => document.querySelector('.hand').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await wait(500); await shot('11touched'); await wait(2500);
  await setM(ahead(1, 1.6)); await wait(600); await ev(() => document.querySelector('.hand').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await wait(500); await shot('12caught'); await wait(4000); await shot('13radio');
} else {
  await setM(ahead(9, 1.8, .15)); await setM(ahead(12, 5, -.4)); await wait(700); await shot('04folk'); await setM('(m,P,me)=>{P[9].turnAt=m.time+120;P[9].turnFrom=m.time-60;m.events.push({to:"r",type:"changing",look:P[9].look,area:3,id:9})}'); await wait(1200); await shot('05changing');
  await setM(ahead(16, 15)); await setM('(m,P,me)=>{P[16].rest=0;P[16].doubt.set(me,1)}'); await wait(1300); await shot('06found');
  const free = '(m,P,me)=>{for(const h of m.hunters()){h.x=60;h.z=62;h.target=null;h.mode="patrol";h.goal=null;h.stun=1e9;h.rest=1e9}}';
  await setM(free); await setM('(m,P,me)=>{me.safe=1e9;me.st="free";me.caught=0;m.plan[0].start=0;me.x=0;me.z=24;me.yaw=Math.PI}'); await wait(1500); await shot('08mission'); await wait(4500);
  const hand = () => ev(() => document.querySelector('.hand').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  const face = (k, d = 4) => `(m,P,me)=>{const g=${k};if(!g)return;me.x=g.x;me.z=g.z+${d};me.yaw=Math.PI}`;
  await setM('(m,P,me)=>{for(const i of [1,2]){P[i].st="jail";P[i].caught=1;P[i].inAt=i;P[i].x=6.4+i;P[i].z=6.4;P[i].yaw=0}}'); await wait(11000); await setM('(m,P,me)=>{const k=m.key;if(k){me.x=k.x;me.z=k.z}}'); await wait(900); await shot('09key'); await hand(); await wait(700); await shot('10gotkey'); await wait(3500);
  await setM('(m,P,me)=>{me.x=0;me.z=-25;me.yaw=Math.PI/2}'); await wait(700); await shot('11door'); await setM('(m,P,me)=>{m.key.door=0;me.x=24.5;me.z=-25;me.yaw=-Math.PI/2}'); await wait(700); await shot('12back'); await setM('(m,P,me)=>{me.x=20;me.z=-25;me.yaw=-Math.PI/2}'); await wait(700); await hand(); await wait(450); await shot('13rescue');
  await wait(2500); await setM(ahead(16, .9)); await setM('(m,P,me)=>{me.safe=0;P[16].target=me;P[16].mode="chase";P[16].stun=0;P[16].rest=0;P[16].seen={x:me.x,z:me.z,yaw:0,p:me,t:m.time}}'); await wait(500); await shot('14smoke'); await setM(free);
  await ev(() => { const m = document.querySelector('.cb-chase').chase.match; for (let i = 0; i < 30 * 700 && m.duration - m.time > .5; i++) { m.players[0].safe = 1e9; m.players[0].trail = []; m.step({}); m.events.splice(0, Math.max(0, m.events.length - 2)); } }); await setM('(m,P,me)=>{me.x=0;me.z=24;me.yaw=0}'); await wait(1700); await shot('15payback');
  for (const n of ['16pow', '17combo', '18combo']) { await setM('(m,P,me)=>{const h=m.hunters().filter(h=>m.time-(h.born||0)>.5);h.slice(0,3).forEach((q,i)=>{const a=me.yaw+(i-1)*.35,d=i?4+i:1.5;q.x=me.x+Math.sin(a)*d;q.z=me.z+Math.cos(a)*d;q.born=0})}'); await wait(420); await shot(n); await wait(300); }
  await ev(() => { const m = document.querySelector('.cb-chase').chase.match; while (!m.done) m.step({}); }); await wait(1500); await shot('19result');
}
console.log(await ev(() => { const m = document.querySelector('.cb-chase').chase.match; return m && JSON.stringify({ t: m.time, h: m.hunters().length, r: m.runners().length }); }));
console.log(errs.length ? 'エラー\n' + [...new Set(errs)].slice(0, 8).join('\n') : 'エラーなし'); await b.close(); srv.close(); process.exit();
