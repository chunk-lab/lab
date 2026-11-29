// 自動で作ったゴルフコースから、30コースを選んでデータにする(golf_data/courses.json)。作り方を変えたら、これを1回
//   node tools/gen_courses.mjs
// テーマ(森・池・バンカー・川・いろいろ)ごとに6コース。仕かけの多いもの・種類がばらけているものを選ぶ
import fs from 'fs';
import { genCourse, THEMES } from '../src/world/golf_courses.js';
const SIG = { forest: ['林'], lake: ['湖', '池'], links: ['バンカー', '砂'], river: ['川'], mixed: ['林', '湖', 'バンカー', '川'] };
const NA = ['かえで', 'しらかば', 'ほたる', 'こもれび', 'すずかぜ', 'あおば', 'もみじ', 'さくら', 'かすみ', 'ゆうひ', 'ほしぞら', 'わかば', 'こだま', 'しずく', 'つきみ', 'あけぼの', 'みずべ', 'そよかぜ', 'いずみ', 'ひばり', 'やまびこ', 'せせらぎ', 'なぎさ', 'みどり', 'あさぎり', 'はるかぜ', 'ささなみ', 'こはく', 'るり', 'ひなた'];
const r1 = v => Math.round(v * 10) / 10;
const deep = o => Array.isArray(o) ? o.map(deep) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v)])) : typeof o === 'number' ? r1(o) : o;
const byTheme = Object.fromEntries(THEMES.map(t => [t, []]));
for (let s = 1; s <= 600; s++) { const c = genCourse(s); if (!c) continue; const all = c.feats.flat(), kinds = new Set(all).size, plain = c.feats.filter(f => !f.length).length; const sig = all.filter(f => SIG[c.theme].some(k => f.includes(k))).length; c.score = sig * 4 + kinds * 2 + all.length - plain * 3; byTheme[c.theme].push(c); }
const out = [];
for (const t of THEMES) byTheme[t].sort((a, b) => b.score - a.score).slice(0, 6).forEach(c => out.push(c));
const names = new Set();
const list = [];
// 1番から: 森→池→バンカー→川→いろいろ の順にくり返す
for (let i = 0; i < 6; i++) for (const t of THEMES) { const c = out.filter(c => c.theme === t)[i]; if (!c) continue; let nm = c.name; const pre = NA.find(a => nm.startsWith(a)); if ([...names].some(n => n.startsWith(pre))) { const A = NA.find(a => ![...names].some(n => n.startsWith(a))); nm = A + nm.slice(pre.length); } names.add(nm); list.push({ no: list.length + 1, code: c.code, seed: c.seed, theme: c.theme, name: nm, feats: Object.entries(c.feats.flat().reduce((m, f) => (m[f] = (m[f] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]), holes: deep(c.holes).map(h => { const o = { ...h }; if (!o.island) delete o.island; for (const k of ['bunkers', 'water', 'forest']) if (!o[k].length) delete o[k]; return o; }) }); }
fs.writeFileSync(new URL('../src/world/golf_data/courses.json', import.meta.url), JSON.stringify(list));
console.log(list.length, 'courses', JSON.stringify(list).length, 'bytes'); list.forEach(c => console.log(c.no, c.code, c.name, c.feats.join('・')));
