// タウンチェイスの決まりの点検: node tests/chase.mjs
import assert from 'node:assert/strict'; import fs from 'fs';
import { townMap, distance } from '../src/apps/gamebox/chase/map.js'; import { game, RULE } from '../src/apps/gamebox/chase/match.js'; import { JAIL, POINTS, LINES } from '../src/apps/gamebox/chase/places.js'; import VOICE from '../src/apps/gamebox/chase/voice.js';
const map = townMap(JSON.parse(fs.readFileSync(new URL('../assets/gamebox/chase_map.json', import.meta.url)))), run = (m, sec, c = {}) => { for (let i = 0; i < sec * 30 && !m.done; i++) m.step(c); }, types = m => m.events.splice(0);
for (const k in POINTS) assert.ok(map.at(k) && !map.blocked(map.at(k).x, map.at(k).z), k);
for (const [k] of LINES) assert.ok(VOICE[k], '声がない ' + k);
for (const n of map.nodes) { let c = n, k = 0; const g = map.at('jail'); while (c !== g && k++ < 90) c = map.steer({ x: c.x, z: c.z }, g) === g ? g : map.near(map.steer({ x: c.x, z: c.z }, g)); assert.equal(c, g, '道順 ' + n.i); }
const seats = [...Array(18).keys()], mk = o => { const m = game(map, { seats, seed: 5, ...o }); m.players.forEach((p, i) => { const n = map.nodes[i * 20]; p.x = n.x; p.z = n.z; p.safe = 0; }); types(m); return m; };
const put = (p, q, d) => { p.x = q.x; p.z = q.z + d; p.yaw = 0; }, base = map.at('between1');
{ // ハンターが町人に触る → 走れない・色が変わる・時間がたつとハンターになる。知らせは逃走者だけ
  const m = mk(), h = m.players[16], q = m.players[8]; put(h, base, 0); put(q, base, 1.3); m.step({ 16: { touch: true } }); assert.ok(h.stamina < .1 && h.spent && q.turnAt); const e = types(m); assert.ok(e.find(x => x.type === 'changing').to === 'r' && !e.some(x => x.to === 'h' && x.type === 'changing'));
  run(m, 3, { 16: { y: 1, run: true, yaw: 0 } }); assert.ok(h.speed < 3); for (const p of m.players) p.safe = 1e9; run(m, RULE.change); assert.equal(q.kind, 'hunt'); }
{ // 逃走者が触ると元に戻る。通報は、少し遅れてハンターだけに届く
  const m = mk(), r = m.players[0], q = m.players[8]; put(r, base, 0); put(q, base, 1.3); q.turnAt = 99; m.step({ 0: { touch: true } }); assert.equal(q.turnAt, 0); assert.ok(!types(m).some(x => x.type === 'report')); run(m, RULE.lag + .2); assert.equal(types(m).find(x => x.type === 'report').to, 'h');
  m.step({ 0: { touch: true } }); assert.ok(q.block); }
{ // 捕まる → 牢屋 → 鍵で助かる → 2回目は終わり
  const m = mk(), h = m.players[16], r = m.players[1], f = m.players[0]; put(h, base, 0); put(r, base, 1.3); m.step({ 16: { touch: true } }); assert.equal(r.st, 'jail'); assert.ok(distance(r, JAIL) < 2); run(m, 9); assert.ok(m.key); f.x = m.key.x; f.z = m.key.z; m.step({ 0: { touch: true } }); assert.equal(m.key.by, f); put(f, map.at('jail'), 0); f.yaw = Math.PI; m.step({ 0: { touch: true } }); assert.equal(r.st, 'free'); assert.equal(m.keysLeft, 1);
  r.safe = 0; put(h, base, 0); put(r, base, 1.3); m.step({ 16: { touch: true } }); assert.equal(r.st, 'out'); }
{ // 建物の向こうは見つからない。全員確保で終わり
  const m = mk({ role: 1 }); m.players.slice(0, 7).forEach(p => (p.st = 'out')); put(m.players[16], base, 0); put(m.players[7], base, 1.3); m.step({ 16: { touch: true } }); assert.ok(m.done); }
console.log('Chase tests passed');
