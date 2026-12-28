#!/usr/bin/env node
import {bankPlugin} from './tools/poses.mjs';
import {checkPicture} from './tools/pictureGuard.mjs';
/* シリーズの組み立て：node build.mjs [アプリ名…]  （なしなら全部）
   → dist/<アプリ>/index.html（Web版・スマホ版の元）と dist/<アプリ>/artifact.html（Claudeの公開ページ用）
   アプリとゲームの組み合わせは series.config.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { createHash } from 'node:crypto';
import { PREBUILD, GAMES, APPS } from './series.config.mjs';
const ROOT = path.dirname(new URL(import.meta.url).pathname), require = createRequire(import.meta.url);
let esbuild; try { esbuild = require('esbuild'); } catch (e) { esbuild = require('/opt/npm-tools/node_modules/esbuild'); }
const copy = (src, dest) => {
  const s = path.join(ROOT, src), d = dest;
  if (fs.statSync(s).isDirectory()) { fs.mkdirSync(d, { recursive: true }); for (const f of fs.readdirSync(s)) { if (f === 'game.js') continue; copy(path.join(src, f), path.join(d, f)); } }
  else { fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(s, d); }
};
const REV = (() => { try { return String(process.env.LAB_REV || execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()).slice(0, 7); } catch (e) { return ''; } })();   // 版の番号(コミットの番号)。画面に出す
const poses=bankPlugin();
const BUILD = Date.now().toString(36);   // 組み立てのたびに変わる印。ブラウザが古いファイルを使い続けないよう、読み込むファイル名の後ろにつける
const want = process.argv.slice(2), apps = want.length ? want : Object.keys(APPS);
execFileSync('node', [path.join(ROOT, 'tools_check_names.mjs')], { stdio: 'inherit' });   // 町と外側で名前がかぶっていたら、ここで止める
for (const p of PREBUILD) execFileSync('python3', [path.join(ROOT, p)], { stdio: 'inherit' });
for (const id of apps) {
  const app = APPS[id]; if (!app) { console.error('アプリがありません: ' + id); process.exit(1); }
  const out = path.join(ROOT, 'dist', id); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  // games/index.js は、このアプリに入れるゲームだけを読む形にして組み立てる（単体アプリにほかのゲームが入らないように）
  const gamesIdx = path.join(ROOT, 'games', 'index.js'), src = fs.readFileSync(gamesIdx, 'utf8');
  const only = { name: 'only-games', setup(b) { b.onLoad({ filter: /games[\\/]index\.js$/ }, () => {
    const lines = [...src.matchAll(/^import (\w+) from '([^']+)';/gm)].filter(m => app.games.includes(m[1]));
    return { contents: lines.map(m => m[0]).join('\n') + `\nexport const GAMES = { ${lines.map(m => m[1]).join(', ')} };\n`, resolveDir: path.dirname(gamesIdx), loader: 'js' };
  }); } };
  await esbuild.build({ plugins: [only], entryPoints: [path.join(ROOT, 'apps', app.shell, 'main.js')], bundle: true, format: 'iife', target: 'es2020', outfile: path.join(out, 'app.js'), loader: { '.webp': 'file', '.html': 'text' }, external: ['img/*'], logLevel: 'warning', legalComments: 'none' });
  copy('core/avatar', path.join(out, 'core', 'avatar'));
  copy('core/dict', path.join(out, 'core', 'dict'));   // 共通の辞書のデータ（読む画面を開いたときに読み込む）
  for (const [s, d] of app.assets || []) copy(s, path.join(out, d));
  if (app.town3d) {   // 3Dの町：../town3d を組み立てて、開いたときに読み込むファイルとして置く（2Dだけの人は読み込まない）
    const t3 = path.join(ROOT, '..', 'town3d');
    execFileSync('node', ['build.mjs'], { cwd: t3, stdio: 'inherit', env: { ...process.env, SPLIT_THREE: '1', TOWN_RUNTIME_BUILD: '1' } });
    fs.mkdirSync(path.join(out, 'g', 'town3d'), { recursive: true });
    // 3Dの町の dist/ をまるごと置く(index.html だけは単体用なので除く)。素材を増やしてもここは直さない
    for (const d of fs.readdirSync(path.join(t3, 'dist'))) if (d !== 'index.html') fs.cpSync(path.join(t3, 'dist', d), path.join(out, 'g', 'town3d', d), { recursive: true });
  }
  for (const g of app.games) for (const f of GAMES[g]) {
    if (Array.isArray(f)) { copy(f[0], path.join(out, f[1])); continue; }
    // { bundle: 入口, out: 公開先 } … 開いたときに読み込む別ファイル（大きいゲームを app.js に入れないため）。見た目は同じ名前の .css に出る
    const picture=f.bundle==='games/eigonou/src/main.js';
    const result=await esbuild.build({ metafile:picture, plugins:[poses], entryPoints: [path.join(ROOT, f.bundle)], bundle: true, format: 'iife', target: 'es2020', outfile: path.join(out, f.out), loader: { '.html': 'text' }, logLevel: 'warning', logOverride: { 'duplicate-object-key': 'silent' }, legalComments: 'none', minify: true });
    if(picture)checkPicture(result.metafile);
  }
  // 開いたときに読み込むファイル(g/ の中の .js)は、中身が変わったときだけ名前の印が変わる → 変わっていないファイルは読み直さない
  await esbuild.build({entryPoints:[path.join(ROOT,'core/verbLibrary.js')],bundle:true,format:'iife',minify:true,target:'es2020',outfile:path.join(out,'g/verbcore.js')});
  const hashes = {}; const walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(path.join(d, e.name), r); else if (/\.(js|css)$/.test(e.name)) hashes[r] = createHash('sha1').update(fs.readFileSync(path.join(d, e.name))).digest('hex').slice(0, 8); } };
  if (fs.existsSync(path.join(out, 'g'))) walk(path.join(out, 'g'), 'g');
  walk(path.join(out, 'core', 'dict'), 'core/dict');
  // Keep release identity in HTML. Unchanged launch bundles retain the same URL.
  const assetTag = name => createHash('sha1').update(fs.readFileSync(path.join(out, name))).digest('hex').slice(0, 12);
  const jsTag = app.town3d ? assetTag('app.js') : BUILD;
  const cssTag = app.town3d ? assetTag('app.css') : BUILD;
  const branch = process.env.BUILD_BRANCH;
  const jst = new Date(Date.now() + 9 * 36e5).toISOString().slice(5,16).replace('T',' ');
  const townBuild = app.town3d ? `${jst} ${(REV || BUILD).slice(0,5)}${branch && branch !== 'polish' ? ' '+branch : ''}` : undefined;
  // OP完成後は apps/town/img/opening.mp4 を置く。動画なしの版では通信もUIも追加しない。
  const movie = 'img/opening.mp4';
  const opening = id === 'town' && fs.existsSync(path.join(out, movie)) && fs.statSync(path.join(out, movie)).size
    ? movie + '?v=' + assetTag(movie) : undefined;
  const cfg = JSON.stringify({ build: BUILD, rev: REV, townBuild, opening, hashes: hashes, appId: id, title: app.title, games: app.games, grants: app.grants, backButton: !!app.backButton, backLabel: app.backLabel, theme: app.theme, opts: app.opts || undefined }).replace(/</g, '\\u003c');
  const head = `<title>${app.title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<link rel="stylesheet" href="app.css?v=${cssTag}">`;
  const body = `<script>window.__APP__=${cfg}</script>\n<script src="app.js?v=${jsTag}"></script>`;
  // 町: 開いたら、何も読む前に公開の版だけ確かめる。新しければ、すぐ読み直す(前の版を起動してから捨てる二度手間をなくす)。電波がない・遅い(2.5秒)ときは手元の版のまま
  const vbody = `<script>window.__APP__=${cfg}</script>\n<script>(function(){var c=__APP__.build,go=function(){var s=document.createElement('script');s.src='app.js?v=${jsTag}';document.body.appendChild(s)},n=function(b){return b&&b!==c&&parseInt(b,36)>parseInt(c,36)};if(location.protocol==='file:'||!window.fetch)return go();var done=0,t=setTimeout(function(){if(!done){done=1;go()}},2500);fetch(location.pathname+'?vc='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():''}).then(function(x){if(done)return;done=1;clearTimeout(t);var m=/"build":"([0-9a-z]+)"/.exec(x),b=m&&m[1],u=new URL(location.href);if(n(b)&&u.searchParams.get('v')!==b){u.searchParams.set('v',b);location.replace(u.toString())}else go()}).catch(function(){if(!done){done=1;clearTimeout(t);go()}})})()</script>`;
  fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">\n${head}\n</head><body>\n${app.shell === 'town' ? vbody : body}\n</body></html>\n`);
  fs.writeFileSync(path.join(out, 'artifact.html'), `${head}\n${body}\n`);
  const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
  console.log(`dist/${id}  ${(size(out) / 1048576).toFixed(1)}MB`);
}
