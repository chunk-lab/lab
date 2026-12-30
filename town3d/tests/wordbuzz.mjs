import assert from 'node:assert/strict';
import {
  bank,
  clean,
  drawSet,
  points,
  reveal,
  valid,
  residents,
  think,
  decide,
} from '../src/apps/gamebox/buzz/rules.js';

const all = bank();
assert.deepEqual(clean('りんご、アップル、ＡＢＣ、ﾃｽﾄ、りんご、果物'), ['りんご', '果物']);
assert.deepEqual(clean('公園でテニスをする、街を歩く'), ['街を歩く']);
assert.deepEqual([0, 1, 2, 3, 4, 9].map(points), [50, 40, 30, 20, 10, 10]);
assert(all.length > 4000);
let alternatives = 0;
for (const q of all) {
  assert(!/[\p{Script=Katakana}ーa-zA-Z]/u.test(q.ja));
  assert.match(q.word, /^[a-z]{4,12}$/);
  assert(valid(q, [], q.word.toUpperCase()));
  assert(!valid(q, [], ''));
  for (const word of q.accept) {
    assert(valid(q, [], word));
    if (word !== q.word) alternatives++;
  }
  let mask = [];
  for (let i = 0; i <= q.word.length; i++) {
    mask = reveal(q, i, mask, () => 0.5);
    assert.equal(mask.length, i ? q.word.length : 0);
    assert.equal(mask.filter(Boolean).length, Math.max(i - 1, 0));
    if (i >= 2) assert.equal(mask.at(-1), q.word.at(-1));
    if (i >= 3) assert.equal(mask[0], q.word[0]);
    assert(valid(q, mask, q.word));
  }
}
assert(alternatives > 0);
const choice = { word: 'fast', accept: ['fast', 'quick', 'lost', 'fits'] };
assert(valid(choice, [], 'quick'));
let mask = reveal(choice, 1, []);
assert(!valid(choice, mask, 'quick'));
mask = reveal(choice, 2, mask);
assert(valid(choice, mask, 'lost'));
assert(!valid(choice, mask, 'fits'));
mask = reveal(choice, 3, mask);
assert(!valid(choice, mask, 'lost'));
for (let lv = 1; lv <= 3; lv++) {
  const next = drawSet(lv, () => 0),
    deck = Array.from({ length: 8 }, next);
  assert(deck.every((q) => q.lv === lv));
  assert.equal(new Set(deck.map((q) => q.word)).size, 8);
  assert.equal(new Set(deck.map((q) => q.ja)).size, 8);
}
assert.equal(new Set(residents.map((r) => r.id)).size, 6);
for (const cpu of residents) {
  assert.equal(
    think(cpu, () => 0),
    cpu.min,
  );
  assert(think(cpu, () => 0.99) < cpu.max);
  for (let stage = 0; stage < 7; stage++) {
    assert.equal(
      decide(cpu, stage, 1, cpu.fav, () => 0),
      'know',
    );
    assert.equal(
      decide(cpu, stage, 1, cpu.fav, () => 0.99),
      'pass',
    );
    const rolls = [0.99, 0];
    assert.equal(
      decide(cpu, stage, 1, cpu.fav, () => rolls.shift()),
      'guess',
    );
  }
}
assert.equal(
  decide(residents[0], 0, 1, 'v', () => 0.2),
  'pass',
);
assert.equal(
  decide(residents[0], 4, 1, 'v', () => 0.2),
  'know',
);
assert.equal(
  decide(residents.at(-1), 0, 1, 'v', () => 0.2),
  'know',
);
console.log('Word Buzz OK', all.length, 'prompts,', alternatives, 'alternative answers');
