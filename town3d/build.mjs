import { buildBuzzChoices } from './tools/buzz_choices.mjs';
import {buildHouses} from './tools/houses/build.mjs';
import { buildTalks } from './tools/talks.mjs';
// node build.mjs  → dist/index.html(これ1つで町が動く)と dist/town.js(組み込み用)
import { build } from 'esbuild';
import fs from 'fs';
import { execSync } from 'child_process';
import { createHash } from 'crypto';
const sha = ((() => { try { return execSync('git rev-parse HEAD').toString(); } catch (e) { return ''; } })() || process.env.GITHUB_SHA || 'local').slice(0, 5);   // lab のコミット(lab-preview で組み立てても lab の番号になる)
const jst = new Date(Date.now() + 9 * 36e5).toISOString().slice(5, 16).replace('T', ' ');
const branch = (process.env.BUILD_BRANCH || (() => { try { return execSync('git rev-parse --abbrev-ref HEAD').toString().trim(); } catch (e) { return ''; } })() || '').replace(/^HEAD$/, '');
const BUILD = `${jst} ${sha}${branch && branch !== 'polish' ? ' ' + branch : ''}`;
const SPLIT = process.env.SPLIT_THREE === '1';   // シリーズ用：three.js を別ファイルにして、町の本体だけ更新されたら本体だけ読み直せるようにする
const shim = { name: 'three-shim', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'three-shim' })); b.onLoad({ filter: /.*/, namespace: 'three-shim' }, () => ({ contents: 'module.exports = window.__THREE;', loader: 'js' })); } };
// Keep the original source for the motion editor and offline HTML.
// The phone build uses one file per action. Normal models already have corrected hip tracks.
const motionFiles = new Map(), motionURLs = {};
if (SPLIT) {
  const clips = JSON.parse(fs.readFileSync('src/world/motion_clips.json', 'utf8'));
  function asset(key, value) {
    const json = JSON.stringify(value);
    const hash = createHash('sha1').update(json).digest('hex').slice(0, 12);
    const path = 'motions/' + key + '-' + hash + '.json';
    motionFiles.set(path, json);
    motionURLs[key] = path;
  }
  for (const [key, rot] of Object.entries(clips.rot)) {
    asset(key, { rot, dur: clips.dur[key] });
    asset(key + '-hips', Object.fromEntries(Object.entries(clips.hips).map(([file, data]) => [file, data[key]])));
  }
}
const r = await build({ plugins: SPLIT ? [shim] : [], entryPoints: ['src/entry.js'], bundle: true, minify: true, ...(SPLIT ? {
  format: 'esm', splitting: true, outdir: 'dist', entryNames: 'town', chunkNames: 'part-[name]-[hash]',
  // Each part resolves assets relative to the same directory as town.js.
  banner: { js: 'const __townScript={src:import.meta.url};' }
} : { format: 'iife', globalName: 'Hoshimiya' }), write: false, target: 'es2020', legalComments: 'none', loader: { '.webp': 'dataurl' }, define: { __MOTION_SPLIT__: JSON.stringify(SPLIT), ...(SPLIT ? { 'document.currentScript': '__townScript', __MOTION_URLS__: JSON.stringify(motionURLs) } : {}), __BUILD__: process.env.TOWN_RUNTIME_BUILD === '1' ? 'window.__APP__.townBuild' : JSON.stringify(BUILD) } });
const js = r.outputFiles[0].text;
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
if (SPLIT) {
  for (const f of r.outputFiles) fs.writeFileSync(f.path, f.contents);
  fs.mkdirSync('dist/motions', { recursive: true });
  for (const [path, json] of motionFiles) fs.writeFileSync('dist/' + path, json);
}
else fs.writeFileSync('dist/town.js', js);
// The race is fetched only after opening its tile. Shared with the solo shell.
await build({ entryPoints:['src/apps/gamebox/chunkrace/entry.js'], bundle:true, minify:true, target:'es2020', format:'iife', outfile:'dist/chunkrace/race.js' });
// Shared physics, separate battle renderer and rules. No new Three.js or portraits in the town's initial bundle.
await import('./tests/posetables.mjs');   // 姿勢の表にいないキャラがいたら、ここで止まる
await build({ entryPoints:['src/apps/gamebox/burst/entry.js'], bundle:true, minify:true, target:'es2020', format:'iife', globalName:'BreakBurst', loader:{'.webp':'dataurl'}, outfile:'dist/burst/game.js' });
// 店番も、開いたときだけ読む
await build({ entryPoints:['src/apps/gamebox/shopkeep/entry.js'], bundle:true, minify:true, target:'es2020', format:'iife', outfile:'dist/shopkeep/game.js' });
// 英会話(シチュエーション練習)も、開いたときだけ読む。場面の台本は1場面ずつ別のファイルにして、選んだ場面だけ読む
await buildTalks('dist/cafetalk');
// 句動詞アドベンチャーも、開いたときだけ読む(別ページとして枠の中で動く。作りは ../phrasal。単独の公開ページと同じ中身)
execSync('node ../phrasal/build.mjs dist/phrasal', { env: { ...process.env, RAW: '1' }, stdio: 'inherit' });
if (SPLIT) {
  const v = await build({ stdin: { contents: "import * as T from 'three'; window.__THREE = T;", resolveDir: process.cwd(), loader: 'js' }, bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none' });
  fs.writeFileSync('dist/three.js', v.outputFiles[0].text);
}
const shell = fs.readFileSync('src/shell.html', 'utf8');
const html = SPLIT ? shell.replace(/<script>\/\*APP\*\/<\/script>\s*<script>/, '<script src="./three.js"></script><script type="module">import * as Hoshimiya from "./town.js"; window.Hoshimiya=Hoshimiya;') : shell.replace('/*APP*/', () => js.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync('dist/index.html', html);
fs.cpSync('apps', 'dist/apps', { recursive: true });
// 建物の見本(運営の確認用): dist/showroom.html
{ const sr = await build({ entryPoints: ['src/showroom.js'], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', legalComments: 'none' });
  fs.writeFileSync('dist/showroom.html', '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>建物の見本</title><style>html,body{margin:0;overflow:hidden;touch-action:none}</style><script type="module">' + sr.outputFiles[0].text.replace(/<\/script/g, '<\\/script') + '</script>'); }
fs.cpSync('sdk', 'dist/sdk', { recursive: true });
// assets/ の中のフォルダ(tarot・bgm・models など)は、全部そのまま dist/ に置く。
// 素材の種類を増やしても、ここ・統合アプリ・確認ページのどれも直さなくてよい(dist/ をまるごと使う決まり)。
for (const d of fs.readdirSync('assets', { withFileTypes: true })) if (d.isDirectory()) fs.cpSync('assets/' + d.name, 'dist/' + d.name, { recursive: true });
buildBuzzChoices('dist/gamebox');
buildHouses('dist/visits');
// Keep the room renderer out of both town.js and the inline build.
await build({entryPoints:['assets/visits/visit.js'],outfile:'dist/visits/visit.js',
  bundle:true,format:'esm',target:'es2020',minify:true,legalComments:'none'});
// The editor is loaded on demand with a build-specific URL. Bundle its local
// imports too, so mobile caches cannot mix different versions of the player.
await build({entryPoints:['assets/studio/index.js'],outfile:'dist/studio/index.js',
  bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'none'});

// 画質モード: dist/models は「形を詰めたもの」(高画質)、dist/models_lite は「絵も軽くしたもの」(軽量)。作り方は tools/gen_models.py
// 元(assets/models)と印がちがう=作り直し忘れのときは、元のファイルをそのまま使う(見た目が古くなったり、壊れたりしない)
if (fs.existsSync('dist/models')) {
  const man = fs.existsSync('assets_gen/src.json') ? JSON.parse(fs.readFileSync('assets_gen/src.json', 'utf8')) : {};
  fs.mkdirSync('dist/models_lite', { recursive: true }); const stale = [];
  for (const f of fs.readdirSync('assets/models')) {
    if (!f.endsWith('.glb')) continue;
    const h = createHash('sha1').update(fs.readFileSync('assets/models/' + f)).digest('hex').slice(0, 12);
    const ok = man[f] === h && fs.existsSync('assets_gen/hi/' + f) && fs.existsSync('assets_gen/lite/' + f);
    if (ok) { fs.copyFileSync('assets_gen/hi/' + f, 'dist/models/' + f); fs.copyFileSync('assets_gen/lite/' + f, 'dist/models_lite/' + f); }
    else { fs.copyFileSync('assets/models/' + f, 'dist/models_lite/' + f); stale.push(f); }
  }
  if (fs.existsSync('assets_gen/storycams.json')) fs.copyFileSync('assets_gen/storycams.json', 'dist/models/storycams.json');   // 物語のカメラの表(tools/gen_storycams.mjs)
  if (fs.existsSync('assets_gen/measure.json')) fs.copyFileSync('assets_gen/measure.json', 'dist/models/measure.json');
  if (fs.existsSync('assets_gen/hips')) fs.cpSync('assets_gen/hips', 'dist/models/hips', { recursive: true });   // 体ごとの腰の位置のデータ(tools/gen_measure.mjs)   // 体ごとの測った値(tools/gen_measure.mjs)。古い値は、町の側で見分けて使わない
  if (stale.length) console.log('⚠ 画質モード用が古いので、元のまま使うモデル:', stale.join(' '), '(python3 tools/gen_models.py で作り直す)');
  const ver = {}; for (const f of fs.readdirSync('dist/models_lite')) ver[f] = createHash('sha1').update(fs.readFileSync('dist/models_lite/' + f)).digest('hex').slice(0, 8);
  fs.writeFileSync('dist/models_lite/versions.json', JSON.stringify(ver));
}
// 建物のモデルにも同じ版の印(作り直したとき、スマホに古い建物が残らないように)
if (fs.existsSync('dist/buildings')) {
  if (fs.existsSync('assets_gen/bldg_1k')) for (const f of fs.readdirSync('assets_gen/bldg_1k')) if (f.endsWith('.glb') && fs.existsSync('assets/buildings/' + f)) fs.copyFileSync('assets_gen/bldg_1k/' + f, 'dist/buildings/' + f.replace('.glb', '_1k.glb'));   // 建物の絵1K(運営の切りかえ用。作り方は tools/gen_bldg1k.py)
  const ver = {};
  for (const f of fs.readdirSync('dist/buildings')) if (f.endsWith('.glb')) ver[f] = createHash('sha1').update(fs.readFileSync('dist/buildings/' + f)).digest('hex').slice(0, 8);
  fs.writeFileSync('dist/buildings/versions.json', JSON.stringify(ver));
}
// 3Dモデルの版の印(中身が変わると変わる)。古いモデルがスマホに残らないよう、読むときに ?v= を付ける
if (fs.existsSync('dist/models')) {
  const ver = {};
  for (const f of fs.readdirSync('dist/models')) if (fs.statSync('dist/models/' + f).isFile()) ver[f] = createHash('sha1').update(fs.readFileSync('dist/models/' + f)).digest('hex').slice(0, 8);
  fs.writeFileSync('dist/models/versions.json', JSON.stringify(ver));
}
// 有料モデル(水着)も、町のモデルと同じく 高画質=形を詰めたもの / 軽量=絵も軽くしたもの(dist/paid_lite)。作り方は tools/gen_models.py。元と印がちがえば元のまま
if (fs.existsSync('dist/paid') && fs.existsSync('assets_gen/paid_src.json')) {
  const man = JSON.parse(fs.readFileSync('assets_gen/paid_src.json', 'utf8')); fs.mkdirSync('dist/paid_lite', { recursive: true });
  for (const f of Object.keys(man)) {
    if (!fs.existsSync('assets/paid/' + f)) continue;
    const h = createHash('sha1').update(fs.readFileSync('assets/paid/' + f)).digest('hex').slice(0, 12);
    if (man[f] === h && fs.existsSync('assets_gen/paid_hi/' + f) && fs.existsSync('assets_gen/paid_lite/' + f)) { fs.copyFileSync('assets_gen/paid_hi/' + f, 'dist/paid/' + f); fs.copyFileSync('assets_gen/paid_lite/' + f, 'dist/paid_lite/' + f); }
  }
  const ver = {}; for (const f of fs.readdirSync('dist/paid_lite')) ver[f] = createHash('sha1').update(fs.readFileSync('dist/paid_lite/' + f)).digest('hex').slice(0, 8);
  fs.writeFileSync('dist/paid_lite/versions.json', JSON.stringify(ver));
}
// 有料モデル(運営の確認用)にも版の印。差し替えても、端末の古いデータが出つづけないように(models/ とは別の印の表。点検は models/ だけを見る)
if (fs.existsSync('dist/paid')) {
  const ver = {};
  for (const f of fs.readdirSync('dist/paid')) ver[f] = createHash('sha1').update(fs.readFileSync('dist/paid/' + f)).digest('hex').slice(0, 8);
  fs.writeFileSync('dist/paid/versions.json', JSON.stringify(ver));
}
// 公開用の town3d/index.html も毎回ここで上書きする(手でコピーし忘れて古いままになるのを防ぐ)
if (!SPLIT) fs.copyFileSync('dist/index.html', 'index.html');
console.log('dist/index.html', (html.length / 1024).toFixed(0) + 'KB');