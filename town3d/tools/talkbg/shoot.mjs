// 英会話の背景の絵を作り直す道具。結果は assets/cafetalk/bg/*.webp(公開には、この絵だけが入る)
//   屋内: node tools/talkbg/shoot.mjs rooms [名前…]     … rooms.mjs の部屋を描く
//   屋外: node tools/talkbg/shoot.mjs town <町のURL> [名前…] … 「建物:新しい」の町を撮る(古い見た目の町は使わない)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { build } from 'esbuild';
const { chromium } = createRequire(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/')('playwright'), DIR = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(DIR, '../../assets/cafetalk/bg'); fs.mkdirSync(OUT, { recursive: true });
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], [mode, ...rest] = process.argv.slice(2);
// 背景は少しだけぼかして、前に立つ住人を見やすくする
const save = (id, buf, blur) => { const t = `/tmp/bg_${id}.png`; fs.writeFileSync(t, buf); execFileSync('python3', ['-c', `from PIL import Image,ImageFilter\nImage.open(${JSON.stringify(t)}).convert('RGB').resize((960,1200),Image.LANCZOS).filter(ImageFilter.GaussianBlur(${blur})).save(${JSON.stringify(`${OUT}/${id}.webp`)},quality=80,method=6)`]); console.log(id, fs.statSync(`${OUT}/${id}.webp`).size); };
// カメラの場所 → 見る所、時刻
const TOWN = { plaza: [[-9, 1.6, 11], [4, 2.5, -8], 11], street: [[3, 1.6, 62], [-3, 2.9, 30], 11], cafeout: [[4, 1.6, 53], [-9, 2.6, 47], 11], cinema: [[-4, 1.6, 53], [11, 3.0, 47], 11], bus: [[-50, 1.6, 12], [-60, 2.0, 3], 11], door: [[36, 1.6, 3], [29, 2.6, -10], 11], park: [[56, 1.6, 28], [38, 2.1, 15], 11], parkeve: [[56, 1.6, 28], [38, 2.1, 15], 17.4] };
const br = await chromium.launch({ args });
if (mode === 'rooms') {
  const { ROOMS } = await import('./rooms.mjs'), r = await build({ entryPoints: [DIR + '/bake.js'], bundle: true, format: 'iife', write: false }), pg = await br.newPage(); await pg.setContent('<body></body>'); await pg.addScriptTag({ content: r.outputFiles[0].text });
  for (const id of rest.length ? rest : ROOMS) save(id, Buffer.from((await pg.evaluate(a => window.bakeRoom(a, 90), id)).split(',')[1], 'base64'), 1.1);
} else {
  const [url, ...ids] = rest, pg = await br.newPage({ viewport: { width: 480, height: 600 }, deviceScaleFactor: 2 });
  await pg.addInitScript(() => { localStorage.setItem('hoshimiya:introDone', '1'); localStorage.setItem('cs:town:openingSeen', '1'); localStorage.setItem('town:settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('town:settings') || '{}'), bldg: 'new', quality: 'high' })); });
  await pg.goto(url); await pg.waitForSelector('.md-preload', { state: 'attached', timeout: 60000 }); await pg.waitForSelector('.md-preload', { state: 'detached', timeout: 400000 }); await pg.waitForTimeout(1500);
  await pg.click('[data-3d]', { timeout: 8000 }).catch(() => { }); await pg.waitForTimeout(3000); await pg.evaluate(() => window.town3d.quickStart?.()); await pg.waitForTimeout(3000);
  await pg.addStyleTag({ content: 'body *{visibility:hidden!important}canvas.tw-canvas{visibility:visible!important}' }); await pg.evaluate(() => { const t = window.town3d; t.season('spring'); for (const id in t.getState().npcs) t.moveNpc(id, 400, 400); });
  for (const [k, [pos, look, h]] of Object.entries(TOWN)) { if (ids.length && !ids.includes(k)) continue; await pg.evaluate(([pos, look, h]) => { window.town3d.setHour(h); window.__camOverride = { pos, look }; }, [pos, look, h]); await pg.waitForTimeout(4000); save(k, await pg.screenshot(), 1.6); }
}
await br.close();
