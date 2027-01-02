// クラウンボールとタウンチェイスの「姿勢の表」と、クラウンボールのキャラ選びの写真を作る。ゲームは数字を当てるだけ
//   キャラを足した時: cast.js に足す → モデルを置く(unify_bones.py を通したもの) → node tools/gen_posetables.mjs
//   作る物: assets/burst/pose.json・assets/burst/still<番号>.webp・assets/gamebox/hunter_pose.json
//   入れ忘れは build.mjs が止める。モデルの差しかえ忘れは build.mjs が知らせる(調べる中身は tests/posetables.mjs)
import fs from 'fs'; import http from 'http'; import path from 'path'; import { createHash } from 'crypto'; import { chromium } from 'playwright'; import { build } from 'esbuild';
import { cast } from '../src/apps/gamebox/burst/cast.js';
const R = new URL('..', import.meta.url).pathname, exe = '/opt/pw-browsers/chromium';
export const source = id => [`assets/models/${id}.glb`, `assets/paid/${id}.glb`].map(f => R + f).find(f => fs.existsSync(f));
const mark = f => createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 10), b64 = a => Buffer.from(Int16Array.from(a, v => Math.round(v * 32767)).buffer).toString('base64'), r5 = v => Math.round(v * 1e5) / 1e5;
const bundle = async f => (await build({ entryPoints: [R + 'tools/posetable/' + f], bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { s.setHeader('content-type', 'text/html'); return s.end('<body style="margin:0"></body>'); } const f = R + 'assets' + u; if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.end(fs.readFileSync(f)); }).listen(0);
const b = await chromium.launch({ executablePath: fs.existsSync(exe) ? exe : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = async f => { const p = await b.newPage(); p.setDefaultTimeout(180000); p.on('pageerror', e => { throw e; }); await p.goto(`http://localhost:${srv.address().port}/`); await p.addScriptTag({ content: await bundle(f) }); return p; };
const url = c => source(c.id).slice((R + 'assets').length);
const IM = 25, HT = 96, BT = 48, p = await page('page.js');
const tb = await p.evaluate(([u, a, h]) => crownTable(u, a, h), ['/models/self_mio.glb', IM, HT]), body = {}, src = {};
for (const c of cast) { const o = await p.evaluate(([u, t, n]) => crownBody(u, t, n), [url(c), tb, IM]); body[c.id] = { size: r5(o.size), at: o.at.map(r5), cue: o.cue.map(r5) }; src[c.id] = mark(source(c.id)); }
// チャンクくん(骨なし)は、はずみ方の表: 突きの強さ×はずみ [高さ, 傾き3つ, のび縮み2つ]
const soft = []; for (let i = 0; i < IM; i++) for (let k = 0; k < BT; k++) { const m = i / (IM - 1), c = k / BT * 2 * Math.PI, s = Math.sin(c); soft.push(.35 + .042 * s, .04 * Math.cos(c), .08 + s * .18, s * .08 - m * .26, 1 - .035 * s, 1 + .05 * s - .1 * m); }
const win = Array.from({ length: HT }, (_, k) => r5(.12 + .048 * Math.sin(k / HT * 2 * Math.PI * 3)));
fs.writeFileSync(R + 'assets/burst/pose.json', JSON.stringify({ IM, HT, BT, bones: tb.bones, set: tb.set, arm: b64(tb.arm), head: b64(tb.head), win, soft: soft.map(r5), body, src }));
const H = await p.evaluate(a => hunterTable(...a), ['/gamebox/hunter_cuff.glb', 13, 32, 64]);
fs.writeFileSync(R + 'assets/gamebox/hunter_pose.json', JSON.stringify({ UN: 13, CN: 32, HN: 64, bones: H.bones, set: H.set, hips: H.hips, run: b64(H.run), up: H.up, head: b64(H.head), src: mark(R + 'assets/gamebox/hunter_cuff.glb') }));
// 写真: ゲームと同じ会場・カメラ・1こま目の姿勢で撮る
const w = await page('still.js');
for (const c of cast) { const d = await w.evaluate(i => still(i), c.i); fs.writeFileSync(`${R}assets/burst/still${c.i}.webp`, Buffer.from(d.split(',')[1], 'base64')); }
console.log('動く骨', tb.bones.length, '/ 1回だけの骨', Object.keys(tb.set).length, '/ 表', ['assets/burst/pose.json', 'assets/gamebox/hunter_pose.json'].map(f => Math.round(fs.statSync(R + f).size / 1024) + 'KB').join(' '), '/ 写真', cast.length, '枚', Math.round(cast.reduce((a, c) => a + fs.statSync(`${R}assets/burst/still${c.i}.webp`).size, 0) / 1024 / cast.length) + 'KB');
await b.close(); process.exit();
