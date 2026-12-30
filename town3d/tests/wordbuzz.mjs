import assert from 'node:assert/strict';
import {
  questions,
  clean,
  drawSet,
  points,
  reveal,
  valid,
  residents,
  think,
  decide,
} from '../src/apps/gamebox/buzz/rules.js';

import { readFileSync } from 'node:fs';
// Read the shared generated dictionary as data. Do not execute a script in Node.
const source = readFileSync(
  process.argv[2] || new URL('../../series/core/dict/data.js', import.meta.url),
  'utf8',
);
const [rows] = JSON.parse('[' + source.split('window.__csDictLoad(')[1].split(');\n')[0] + ']');
const dict = { list: [], byW: new Map() };
for (const l of rows.split('\n')) {
  const [w, parts] = l.split('\t');
  if (!parts || !/^[a-z]+$/.test(w)) continue;
  const ps = parts
    .split(';')
    .map((t) => [t.slice(0, t.indexOf('=')), t.slice(t.indexOf('=') + 1).replaceAll(',', '、')]);
  const entry = { w, ps, rank: dict.list.length };
  dict.list.push(entry);
  dict.byW.set(w, entry);
}
const all = dict.list.flatMap(questions);
assert.deepEqual(clean('りんご、アップル、ＡＢＣ、ﾃｽﾄ、りんご、果物'), ['りんご', '果物']);
assert.deepEqual(clean('公園でテニスをする、街を歩く'), ['街を歩く']);
assert.deepEqual(clean('〜を軽くたたく、ポンとたたく、〜を軽くたたいて整える'), [
  '〜を軽くたたく',
  '〜を軽くたたいて整える',
]);
assert.deepEqual([0, 1, 2, 3, 4, 9].map(points), [50, 40, 30, 20, 10, 10]);
assert.deepEqual(questions({ w: 'cat', ps: [['n', '猫']], rank: 0 }), []);
assert(questions(dict.byW.get('hop')).some((q) => q.p === 'v' && q.ja.includes('片足でぴょんぴょんと跳ぶ')));
assert(new Set(all.map((q) => q.word)).size > 10000);
for (const q of all) {
  assert(!/[\p{Script=Katakana}ー\p{Script=Latin}]/u.test(q.ja.normalize('NFKC')));
  const raw = dict.byW.get(q.word).ps.find(([p]) => p === q.p)[1];
  assert(q.senses.every((s) => raw.includes(s)));
  assert(q.senses.length > 1 || q.ja.length >= 7);
  assert.match(q.word, /^[a-z]{3,}$/);
  assert(valid(q, [], q.word.toUpperCase(), dict));
  assert(!valid(q, [], '', dict));
  let mask = [];
  for (let i = 0; i <= q.word.length; i++) {
    mask = reveal(q, i, mask, () => 0.5);
    assert.equal(mask.length, i ? q.word.length : 0);
    assert.equal(mask.filter(Boolean).length, Math.max(i - 1, 0));
    if (i >= 2) assert.equal(mask.at(-1), q.word.at(-1));
    if (i >= 3) assert.equal(mask[0], q.word[0]);
    assert(valid(q, mask, q.word, dict));
  }
}
const choice = { word: 'fast', p: 'adj', senses: ['速い', '素早い'] };
const accepted = {
  byW: new Map([
    ['quick', { ps: [['adj', '素早い、速い']] }],
    ['rapid', { ps: [['adj', '速い']] }],
    ['slow', { ps: [['v', '速い、素早い']] }],
  ]),
};
assert(valid(choice, [], 'quick', accepted));
assert(!valid(choice, [], 'rapid', accepted));
assert(!valid(choice, [], 'slow', accepted));
assert(!valid(choice, reveal(choice, 1, []), 'quick', accepted));
for (let lv = 1; lv <= 3; lv++) {
  const next = drawSet(dict, lv, () => 0),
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
console.log(
  'Word Buzz OK',
  all.length,
  'prompts,',
  new Set(all.map((q) => q.word)).size,
  'distinct spellings',
);
