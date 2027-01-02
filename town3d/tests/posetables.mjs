// 姿勢の表に、キャラの入れ忘れ・モデルの差しかえ忘れがないか: node tests/posetables.mjs
import assert from 'node:assert/strict'; import fs from 'fs'; import { createHash } from 'crypto';
import { cast } from '../src/apps/gamebox/burst/cast.js';
const R = new URL('..', import.meta.url).pathname, mark = f => createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 10), FIX = ' → node tools/gen_posetables.mjs を1回通す'; let old = 0; const same = (a, b, m) => { if (a !== b) { old++; console.warn('⚠️ ' + m + FIX); } };
const len = s => Buffer.from(s, 'base64').length / 2, d = JSON.parse(fs.readFileSync(R + 'assets/burst/pose.json')), h = JSON.parse(fs.readFileSync(R + 'assets/gamebox/hunter_pose.json'));
assert.equal(len(d.arm), d.IM * d.bones.length * 4); assert.equal(len(d.head), d.IM * d.HT * 4); assert.equal(d.win.length, d.HT); assert.equal(d.soft.length, d.IM * d.BT * 6);
for (const c of cast) {
  const b = d.body[c.id], f = [`assets/models/${c.id}.glb`, `assets/paid/${c.id}.glb`].map(x => R + x).find(x => fs.existsSync(x));
  assert(b && b.size > 0 && b.cue.length === d.IM * 7 && [...b.at, ...b.cue].every(Number.isFinite), c.name + ' が姿勢の表にない' + FIX);
  assert(fs.existsSync(`${R}assets/burst/still${c.i}.webp`), c.name + ' の写真がない' + FIX);
  same(d.src[c.id], mark(f), c.name + ' のモデルが、表を作った時と違う');
}
assert.equal(len(h.run), h.UN * h.CN * h.bones.length * 4); assert.equal(h.up.length, h.UN * h.CN); assert.equal(len(h.head), h.HN * 4);
same(h.src, mark(R + 'assets/gamebox/hunter_cuff.glb'), 'ハンターのモデルが、表を作った時と違う');
if (!old) console.log('姿勢の表 OK', cast.length, '人 + ハンター');
