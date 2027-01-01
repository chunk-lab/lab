import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  drawSet,
  points,
  reveal,
  valid,
  share,
  decide,
  guess,
  think,
  residents,
  levels,
  poolFor,
  readingTime,
  hintTime,
  spell,
  leaders,
  STAGES,
  lineup,
  tourney,
} from '../src/apps/gamebox/buzz/rules.js';
import { choiceBank } from '../tools/buzz_choices.mjs';

const words = new Set();
for (const level of [1, 2, 3]) {
  const data = JSON.parse(
    readFileSync(new URL('../assets/gamebox/oewn26-' + level + '.json', import.meta.url)),
  );
  const { license, translations } = JSON.parse(
    readFileSync(new URL('../assets/gamebox/oewn26-ja-' + level + '.json', import.meta.url)),
  );
  assert(license.includes('Japanese WordNet'));
  assert.equal(Object.keys(translations).length, data.length);
  if (level === 2) {
    assert.match(translations.tuna, /魚/);
    assert.match(translations.will, /自分で決める/);
    assert(!data.find(([word]) => word === 'departure')[3].includes('deviation'));
  }
  if (level === 3) {
    assert.match(translations.coincidence, /偶然/);
    assert.match(data.find(([word]) => word === 'scoff')[2], /laugh at/);
  }
  for (const [word, p, definition, aliases] of data) {
    const translation = translations[word];
    assert.match(translation, /[ぁ-ん一-龥]/u);
    assert(!new RegExp('(?<![a-z])' + word + '(?![a-z])', 'i').test(translation.normalize('NFKC')), word);
    assert(!/[<>]/u.test(translation));
    assert(!words.has(word));
    words.add(word);
    assert.match(word, /^[a-z]{3,15}$/);
    assert(['v', 'n', 'adj', 'adv', 'det'].includes(p));
    assert(definition.length <= 88 && definition.split(/\s+/).length >= (level === 1 ? 2 : 5));
    assert(!new RegExp('\\b' + word + '\\b', 'i').test(definition));
    assert(!/[<>ぁ-ん一-龥ァ-ヶ]/u.test(definition));
    let mask = [];
    const q = { word, p, definition, aliases };
    for (let i = 0; i <= word.length; i++) {
      mask = reveal(q, i, mask, () => 0.25);
      assert(valid(q, mask, word.toUpperCase(), i));
      assert(!valid(q, mask, '', i));
      assert.equal(mask.filter(Boolean).length, Math.max(0, i - 1));
    }
  }
  assert.equal(
    data.some((r) => r[0] === 'scoff'),
    level === 3,
  );
  if (level === 1) {
    const intro = poolFor(data, 0);
    assert.equal(intro.length, 500);
    assert.equal(poolFor(data, 1).length, 1500);
    assert.equal(new Set(data.map((r) => r[2])).size, 1500);
    for (const [w, , def, alts] of data) {
      assert(!alts.includes(w));
      assert(!alts.some((a) => new RegExp('\\b' + a + '\\b', 'i').test(def)), w);
    }
    assert.match(intro.find((r) => r[0] === 'dog')[2], /barks/);
    assert.match(intro.find((r) => r[0] === 'car')[2], /four wheels/);
    const bike = { word: 'bike', aliases: intro.find((r) => r[0] === 'bike')[3] };
    assert(valid(bike, [], 'bicycle', 0));
    assert(!valid(bike, Array(4).fill(''), 'bicycle', 1));
  }
  for (const lv of level === 1 ? [0, 1] : [level]) {
    const bank = poolFor(data, lv);
    const byWord = new Map(bank.map(row => [row[0], row]));
    const choices = choiceBank(bank);
    assert.equal(choices.length, bank.length);
    for (const [word, part, definition, aliases, wrong] of choices) {
      const q = { word, aliases };
      assert.equal(new Set([word, ...wrong]).size, 4);
      assert.equal(wrong.length, 3);
      for (const w of wrong) {
        const other = byWord.get(w);
        assert.equal(other[1], part);
        assert.notEqual(other[2], definition);
        assert(!other[3].includes(word) && !valid(q, [], w, 0), word + '/' + w);
      }
    }
    for (let i = 0; i < 4; i++) {
      const q = drawSet(choices, lv, () => i / 4)();
      assert.equal(q.choices[i], q.word);
      assert.equal(q.choices.filter(w => valid(q, [], w, 0)).length, 1);
    }
    assert(choices.every(row => row[4].length === 3));
    assert.equal(drawSet(bank, lv)().choices, undefined);
  }
  const draw = drawSet(data, level, () => 0),
    deck = Array.from({ length: 8 }, draw);
  assert.equal(new Set(deck.map((q) => q.definition)).size, 8);
}
const q = { word: 'horse', aliases: ['steed'] };
assert(valid(q, [], 'STEED', 0));
let m = share(q, [], 'HOUSE');
assert.deepEqual(m, ['h', 'o', '', 's', 'e']);
assert(!valid(q, m, 'steed', 0));
for (let i = 1; i <= 4; i++) assert.deepEqual(reveal(q, i, m), m);
assert.deepEqual(share(q, m, 'turn'), [...'horse']);
assert.deepEqual(share(q, m, 'XXXXX'), m);
assert.deepEqual(share(q, [], 'hat'), ['h']);
assert.deepEqual(reveal(q, 1, ['h']), ['h', '', '', '', '']);
assert.deepEqual(share(q, [], 'ohr'), ['', '', 'r']);
assert.equal(
  guess(
    [
      ['house', 'n'],
      ['train', 'n'],
    ],
    'n',
    m,
    1,
    new Set(),
  ),
  'house',
);
assert.equal(guess([['house', 'n']], 'n', m, 1, new Set(['house'])), '');
assert.deepEqual(leaders([30, 80, 60, 80]), [1, 3]);
assert.deepEqual(leaders([30, 80, 60, 90]), [3]);
assert.deepEqual([0, 1, 2, 3, 4, 5].map(points), [50, 40, 30, 20, 10, 10]);
assert.equal(levels.length, 4);
for (const cpu of residents) {
  assert(think(cpu, () => 0, 0) > think(cpu, () => 0, 1));
  assert.equal(
    decide(cpu, 0, 0, 'n', [], () => 0.2),
    'pass',
  );
  assert.equal(
    decide(cpu, 0, 0, 'n', [], () => 0),
    'know',
  );
  assert.equal(
    decide(cpu, 1, 1, 'n', Array(5).fill(''), () => 0.3),
    'pass',
  );
  assert.equal(
    decide(cpu, 1, 1, 'n', m, () => 0.18),
    'know',
  );
  assert.equal(
    spell(cpu, 'horse', m, 0, new Set(), () => 1),
    'horse',
  );
  const wrong = spell(cpu, 'horse', m, 0, new Set(), () => 0);
  assert.notEqual(wrong, 'horse');
  assert.deepEqual(share(q, [], wrong), m);
}
assert.equal(
  decide(residents[3], 0, 0, 'n', [], () => 0.09),
  'guess',
);
assert(readingTime(0, 'A pet that barks.') + think(residents[3], () => 0, 0) > 7);
assert(hintTime(0) > hintTime(3));
{
  // 勝ち抜き戦: 8→4→2→1。順位は1〜8が1人ずつ
  const people = [null, ...lineup()];
  assert.equal(new Set(people).size, 8);
  for (let k = 0; k < 200; k++) {
    const c = tourney(people);
    if (k % 2) c.finishAll();
    else
      for (const s of STAGES) {
        assert.equal(c.alive.length, s.n);
        for (let q = 0; q < s.need; q++) assert.equal(c.correct(0, 50).through, q === s.need - 1);
        while (c.left() > 0) c.fill(c.pickRest());
        const out = c.close();
        assert.equal(out.length, s.n - s.seats);
        assert(!out.includes(0));
        assert.equal(c.next(), s.seats > 1);
      }
    assert.deepEqual(c.rank.slice().sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
    if (!(k % 2)) assert.equal(c.table()[0], 0);
  }
  const c = tourney(people);
  c.cutoff();
  assert.equal(c.through.length, 4);
}
console.log('Word Buzz OK', words.size, 'words');
