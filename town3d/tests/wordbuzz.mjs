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
  leaders,
} from '../src/apps/gamebox/buzz/rules.js';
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
  for (const [word, p, definition, aliases] of data) {
    const translation = translations[word];
    assert.match(translation, /[ぁ-ん一-龥]/u);
    assert(!new RegExp('(?<![a-z])' + word + '(?![a-z])', 'i').test(translation.normalize('NFKC')), word);
    assert(!/[<>]/u.test(translation));
    assert(!words.has(word));
    words.add(word);
    assert.match(word, /^[a-z]{3,15}$/);
    assert(['v', 'n', 'adj', 'adv'].includes(p));
    assert(definition.length <= 88 && definition.split(/\s+/).length >= 5);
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
for (const r of residents) {
  assert.equal(
    think(r, () => 0),
    r.min,
  );
  assert.equal(
    decide(r, 1, 1, 'n', Array(5).fill(''), () => 0.45),
    'pass',
  );
  assert.equal(
    decide(r, 1, 1, 'n', m, () => 0.45),
    'know',
  );
}
console.log('Word Buzz OK', words.size, 'words');
