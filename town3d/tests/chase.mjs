import assert from 'node:assert/strict';
import { arena, game, DT, sees, bearing, distance } from '../src/apps/gamebox/chase/match.js';
const map = arena([{ x0: 5, x1: 8, z0: 1, z1: 6, h: 5 }]);
const seats = Array.from({ length: 10 }, (_, i) => i);
const step = (s, n, c) => {
  for (let i = 0; i < n; i++) s.step(c);
};
assert.ok(map.connected.length > 18000);
assert.ok(map.blocked(0, -79) && map.blocked(71, 0) && map.blocked(0, 71));
assert.ok(!map.blocked(-63, -70));
assert.ok(map.blocked(6, 4));
const h = { x: 0, z: 0, yaw: 0 };
assert.equal(bearing(h, { x: 0, z: 4 }), 0);
assert.ok(sees(map, h, { x: 1, z: 1.01 }));
assert.ok(!sees(map, h, { x: 1, z: 0.99 }));
assert.ok(!sees(map, h, { x: 0, z: -1 }));
assert.ok(!sees(map, { ...h, yaw: Math.PI / 2 }, { x: 10, z: 4 }));
const s = game(map, { seats, spawn: { x: -60, z: -60 } });
assert.equal(new Set(s.players.slice(0, 8).map((p) => p.word)).size, 8);
assert.equal(s.players[0].z, -60);
for (let i = 0; i < 8; i++) assert.equal(s.players[i].word ^ 1, s.players[i ^ 1].word);
assert.equal(s.snapshot(8).sites.length, 0);
assert.equal(s.snapshot(0).sites.length, 4);
assert.equal(s.snapshot(0).pair.word, s.players[1].word);
function isolate(s) {
  for (const p of s.players) Object.assign(p, { x: p.hunter ? 55 : -55, z: p.id * 4, yaw: 0 });
}
isolate(s);
const a = s.players[0],
  b = s.players[8];
Object.assign(a, { x: 0, z: 25 });
Object.assign(b, h);
s.step({ 0: { scan: true } });
assert.ok(a.alert && !b.alert && !a.radar && b.radar);
a.z = 14;
s.step({ 8: { scan: true } });
assert.ok(b.alert && !b.radar);
step(s, 95);
s.step({ 0: { scan: true } });
assert.equal(a.scan, null);
a.z = -1;
step(s, 15);
assert.ok(!a.caught);
a.z = 1;
step(s, 10);
assert.ok(a.caught && b.tags === 1);
const single = game(map, { seed: 23 });
isolate(single);
Object.assign(single.players[8], h);
Object.assign(single.players[0], { x: 0, z: 1 });
step(single, 11);
assert.ok(single.done && single.players[0].caught);
const time = game(map, { duration: 181, seats });
isolate(time);
step(time, 5399);
assert.equal(time.players.length, 10);
time.step();
assert.equal(time.players.length, 11);
step(time, 30);
assert.ok(time.done && !time.players[0].caught);
const m = game(map, { seats });
isolate(m);
const p = m.players[0],
  pair = m.players[1],
  i = p.word >> 1,
  site = m.sites[i];
p.x = site.x;
p.z = site.z;
m.step({ 0: { answer: { i, ids: [i * 2 + 1, i * 2] } } });
assert.ok(!site.done);
step(m, 65);
pair.caught = true;
const input = { 0: { answer: { i, ids: [i * 2, i * 2 + 1] } } };
m.step(input);
assert.ok(!site.done && p.job);
step(m, 301, input);
assert.ok(site.done && m.slow > 20);
const joint = game(map, { seats });
isolate(joint);
const n = joint.players[0].word >> 1;
for (const q of joint.players.slice(0, 2)) Object.assign(q, { x: joint.sites[n].x, z: joint.sites[n].z });
joint.step({ 0: { answer: { i: n, ids: [2 * n, 2 * n + 1] } } });
assert.ok(joint.sites[n].done && joint.players[1].missionCount === 1);
const walking = game(map, { seats });
isolate(walking);
const runner = walking.players[0],
  hunter = walking.players[8];
step(walking, 30, { 0: { y: 1, yaw: 0 }, 8: { y: 1, yaw: 0 } });
assert.ok(runner.speed > hunter.speed && hunter.z > 33);
step(walking, 255, { 8: { run: true, y: 1, yaw: 0 } });
assert.ok(hunter.spent && hunter.speed < 2);
const hunt = game(map, { role: 1, seats: [8] });
isolate(hunt);
hunt.players.slice(0, 8).forEach((q) => (q.caught = true));
hunt.step();
assert.ok(hunt.done);

const listen = game(map, { seats });
isolate(listen);
const officer = listen.players[8];
officer.stamina = 1;
listen.step({ 8: { listen: officer.quiz } });
assert.equal(officer.stamina, officer.max);
assert.ok(officer.radioAt > 89);
const call = game(map, { seats });
isolate(call);
call.step({ 0: { call: 0 } });
step(call, 298);
assert.ok(call.players[0].call);
step(call, 3);
assert.equal(call.players[0].call, null);

// Direction and movement must use the same Z axis in both halves of town.
const nav = game(map, { seed: 51, role: 1 });
isolate(nav);
const sentinel = nav.players[9];
Object.assign(sentinel, { x: 45, z: 55, goal: { x: 45, z: 35 }, yaw: Math.PI, goUntil: 30 });
step(nav, 30);
assert.ok(sentinel.z < 54);
const concealed = game(map, { seats });
isolate(concealed);
Object.assign(concealed.players[0], { x: 8.5, z: 3 });
Object.assign(concealed.players[8], { x: 4, z: 3, yaw: Math.PI / 2 });
assert.equal(
  concealed.snapshot(8).visible.some((a) => a.id === 0),
  false,
);
assert.ok(!concealed.snapshot(8).sites.length);
console.log('Chase tests passed');
