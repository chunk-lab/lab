// ゴルフ場のコースを、データ(src/world/golf_data/*.json)に書き出す。コースの形(golf_courses.js)を変えたら、これを1回
//   node tools/gen_golf.mjs
// 遊ぶときは、このデータを読むだけ(その場でコースを組み立てない)
import fs from 'fs';
import { SIGNATURE, layoutCourse } from '../src/world/golf_courses.js';
const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000;
const deep = (o, f) => Array.isArray(o) ? o.map(x => deep(x, f)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v, f)])) : typeof o === 'number' ? f(o) : o;
const L = layoutCourse(SIGNATURE);
const out = { ...L, trees: L.trees.map(([x, z, cr, h, v]) => [r1(x), r1(z), r1(cr), r1(h), Math.round(v * 100) / 100]), bunkers: L.bunkers.map(b => [...b.slice(0, 4).map(r1), r3(b[4])]), water: L.water.map(w => w.e ? { e: [...w.e.slice(0, 4).map(r1), r3(w.e[4])] } : deep(w, r1)) };
for (const k of ['holes', 'fair', 'tees', 'forests', 'zones', 'bounds', 'club']) out[k] = deep(L[k], r1);
fs.writeFileSync(new URL('../src/world/golf_data/hoshimiya.json', import.meta.url), JSON.stringify(out));
console.log('trees', out.trees.length, 'bytes', JSON.stringify(out).length);
