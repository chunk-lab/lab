// タウンチェイスの決まりの点検: node tests/chase.mjs
import assert from 'node:assert/strict'; import fs from 'fs';
import { townMap, distance } from '../src/apps/gamebox/chase/map.js'; import { game, RULE } from '../src/apps/gamebox/chase/match.js'; import { JAIL, POINTS, LINES, DOORS } from '../src/apps/gamebox/chase/places.js'; import VOICE from '../src/apps/gamebox/chase/voice.js';
for (const file of ['chase_map.json', 'chase_map_new.json']) {   // 建物の新旧の両方
const map = townMap(JSON.parse(fs.readFileSync(new URL('../assets/gamebox/' + file, import.meta.url)))), run = (m, sec, c = {}) => { for (let i = 0; i < sec * 30 && !m.done; i++) m.step(c); }, types = m => m.events.splice(0);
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
{ // 捕まる → 鍵 → ちがう扉は開かない → 合う扉で1人だけ出てくる → 2回目は終わり
  const m = mk(), h = m.players[16], [f, r, r2] = m.players; for (const q of [r, r2]) { put(h, base, 0); put(q, base, 1.3); h.stun = 0; m.step({ 16: { touch: true } }); assert.equal(q.st, 'jail'); } put(h, map.at('bus'), 0); for (const p of m.players) p.safe = 1e9; run(m, 9); assert.ok(m.key); types(m); f.x = m.key.x; f.z = m.key.z; m.step({ 0: { touch: true } }); assert.equal(m.key.by, f);
  const e = types(m); assert.equal(e.find(x => x.type === 'gotkey').to, 'r'); assert.equal(e.find(x => x.type === 'keyman').to, 'h'); assert.ok(!('door' in e.find(x => x.type === 'keyman')));   // 扉の場所は、ハンターに教えない
  const bad = DOORS.findIndex((_, i) => i !== m.key.door), good = DOORS[m.key.door].at; put(f, map.at(DOORS[bad].at), 0); m.step({ 0: { touch: true } }); assert.equal(r.st, 'jail'); put(f, map.at(good), 0); m.step({ 0: { touch: true } }); assert.equal(r.st, 'free'); assert.equal(r2.st, 'jail'); assert.equal(m.keysLeft, RULE.keys - 1); assert.equal(f.smoke, 1);
  f.safe = 0; h.stun = 0; put(h, base, 0); put(f, base, 1.3); m.step({ 16: { touch: true } }); assert.equal(f.st, 'free'); assert.equal(f.smoke, 0);   // 煙玉で1回すり抜ける
  r.safe = 0; h.stun = 0; put(h, base, 0); put(r, base, 1.3); m.step({ 16: { touch: true } }); assert.equal(r.st, 'out'); }
{ // 上限でも、触った町人の色は必ず変わる
  const m = mk(), h = m.players[16]; for (let i = 8; i < 16; i++) { h.stun = 0; put(h, base, 0); put(m.players[i], base, 1.3); m.step({ 16: { touch: true } }); assert.ok(m.players[i].turnAt, '色 ' + i); const n = map.nodes[i * 9]; m.players[i].x = n.x; m.players[i].z = n.z; } for (const p of m.players) p.safe = 1e9; run(m, RULE.change + 5); assert.equal(m.hunters().length, RULE.maxHunters); }
{ // 時間まで残ると30秒の逆転。逃走者が触るとハンターが飛ぶ。残っていなければ起きない
  const m = game(map, { duration: 61, seed: 9 }), me = m.players[0]; while (!m.rev && !m.done) { me.safe = 1e9; m.step({}); } assert.ok(m.rev && m.won && m.hunters().length >= RULE.revCrowd); types(m); run(m, 1); const h = m.hunters()[0]; me.x = h.x; me.z = h.z; m.step({}); assert.ok(types(m).some(x => x.type === 'pow' && x.by === 0)); run(m, 31); assert.ok(m.done); }
{ // 建物の向こうは見つからない。全員確保で終わり
  const m = mk({ role: 1 }); m.players.slice(0, 7).forEach(p => (p.st = 'out')); put(m.players[16], base, 0); put(m.players[7], base, 1.3); m.step({ 16: { touch: true } }); assert.ok(m.done); }
for (const [i, d] of DOORS.entries()) { const [x, z] = map.doors[i]; assert.ok(distance({ x, z }, map.at(d.at)) < 2.7, '扉が遠い ' + d.at); for (const w of map.walls) if (w.length === 5 && w[4]) assert.ok(!(x > w[0] - .3 && x < w[1] + .3 && z > w[2] - .3 && z < w[3] + .3), file + ' 扉が壁の中 ' + d.at); }
{ // 25m以内をうろうろしていると通報。遠くへ動けば通報されない
  const go = far => { const m = mk(), a = m.players[0]; m.players.forEach(p => (p.safe = 1e9)); let hit = 0; for (let i = 0; i < 70 * 30; i++) { const k = Math.floor(i / 300) % 2, n = map.at(far ? (k ? 'libBack' : 'cinBack') : (k ? 'between1' : 'homeBack')); a.x = n.x; a.z = n.z; m.step({}); hit += types(m).filter(e => e.type === 'reported' && e.to === 0).length; } return hit; }; assert.ok(go(false) > 0); assert.equal(go(true), 0); }
}
console.log('Chase tests passed');
