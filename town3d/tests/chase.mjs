// node tests/chase.mjs
import assert from 'node:assert/strict';
import { game, arena, DT, TIME, clue } from '../src/apps/gamebox/chase/match.js';
const map = arena([
  { cx: 0, cz: 0, r: 4.2, h: 1 },
  { x0: 6, x1: 17, z0: -31, z1: -18, h: 8 },
]);
assert(!map.clear({ x: 5, z: -24 }, { x: 18, z: -24 }));
const seats = () => [{}, {}, {}, {}, {}];
const a = game(map, 471),
  b = game(map, 471);
const commands = seats();
commands[0] = { x: 1, dash: true, order: 0 };
commands[4] = { z: -1, order: 1 };
for (let t = 0; t < 90; t++) {
  assert.deepEqual(a.step(commands), b.step(JSON.parse(JSON.stringify(commands))));
  commands[0].order = commands[4].order = -1;
}
assert.deepEqual(a.snapshot(), b.snapshot());
assert(a.snapshot().players[0].x > 5);
assert(a.snapshot().players[4].z < -12);
assert(a.snapshot().players.every((p) => p.order === -1));
const match = game(map, 18);
match.step({ 0: { order: 2 }, 3: { order: 0 } });
assert.deepEqual(
  match.snapshot().players.map((p) => p.order),
  [-1, 2, 2, -1, 0],
);
for (let t = 0; t < 215; t++) match.step({ 0: {}, 3: {} });
assert(match.snapshot().players[1].until <= match.snapshot().tick);
for (let seed = 1; seed < 10; seed++) {
  const round = game(map, seed * 93911);
  for (let k = 0; k < TIME / DT; k++) {
    const s = round.snapshot(),
      p = s.players[0],
      goal = s.gates[s.route[s.stage]];
    assert(clue(s, 0)[0].length && clue(s, 1)[0].length);
    const to = map.steer(p, goal),
      c = seats();
    c[0] = { x: to.x - p.x, z: to.z - p.z };
    // Hunters are stationary here, move out of the path north.
    if (k < 45) c[3] = { x: -1 };
    if (round.step(c).some((e) => e.kind === 'end')) break;
  }
  assert.equal(round.snapshot().stage, 3);
  assert.equal(round.snapshot().winner, 0);
}
const chase = game(map, 101);
for (let i = 0; i < 1500; i++) {
  const s = chase.snapshot(),
    p = s.players[3],
    c = seats(),
    q = s.players.find((q) => !q.team && !q.caught);
  if (!q) break;
  const to = map.steer(p, q);
  c[3] = { x: to.x - p.x, z: to.z - p.z };
  chase.step(c);
}
assert.equal(chase.snapshot().winner, 1);
const idle = game(map, 5);
for (let i = 0; i < TIME / DT; i++) idle.step(seats());
assert.equal(idle.snapshot().winner, 0);
assert.equal(idle.snapshot().tick, TIME / DT);
console.log('Town Chase OK');
