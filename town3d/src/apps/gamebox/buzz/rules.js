export const residents = [
  // recall tier, reaction range (s), rash guess rate, specialty
  ['mii', 'ミイ', 1, 2.1, 4.1, 0.16, 'n', '名詞が得意。たまに勘で押す！', 'やったにゃ！', 'あれれ？'],
  ['hana', 'はな', 1, 1.6, 3.6, 0.045, 'adj', 'じっくり考える形容詞派', 'わかった！', '惜しかったなぁ'],
  ['sora', 'そら', 2, 1.1, 3.1, 0.1, 'v', '動詞を見たら即勝負！', 'よしっ！', 'しまった！'],
  [
    'baron',
    'ハッタリ男爵',
    2,
    0.85,
    2.45,
    0.28,
    'n',
    '速い！ でも見切り発車も多い',
    '当然ですな！',
    'こ、これは…',
  ],
  ['gon', 'ゴン', 3, 0.72, 2.35, 0.12, 'v', '動詞に強いスピード自慢', 'もらった！', 'やるなあ！'],
  [
    'shiori',
    'しおり',
    3,
    1.45,
    3.25,
    0.018,
    'adv',
    '語彙が豊富でミスが少ない',
    '正解ですね',
    '勉強になります',
  ],
].map(([id, name, tier, min, max, risk, fav, style, yes, no]) => ({
  id,
  name,
  tier,
  min,
  max,
  risk,
  fav,
  style,
  yes,
  no,
}));
export const pos = {
  n: '名詞',
  v: '動詞',
  adj: '形容詞',
  adv: '副詞',
  prep: '前置詞',
  conj: '接続詞',
  pr: '代名詞',
  aux: '助動詞',
  int: '感動詞',
  num: '数詞',
  art: '冠詞',
  det: '限定詞',
};
const recall = [
  [0.05, 0.1, 0.15, 0.3, 0.5],
  [0.15, 0.2, 0.3, 0.5, 0.7],
  [0.35, 0.4, 0.5, 0.7, 0.85],
];

export function drawSet(bank, level, rand = Math.random) {
  const pool = bank.slice(),
    seen = new Set();
  return () => {
    while (pool.length) {
      const i = Math.floor(rand() * pool.length),
        [word, p, definition, aliases] = pool[i];
      pool[i] = pool[pool.length - 1];
      pool.pop();
      if (seen.has(definition)) continue;
      seen.add(definition);
      return { word, p, definition, aliases, lv: level };
    }
    throw Error('Empty quiz deck');
  };
}
export const points = (stage) => Math.max(10, 50 - stage * 10);
export const hintName = ['英英辞書', '文字数', '最後の文字', '頭文字', '途中の文字'];
// Before the length hint, expose positions only up to the last match.
export function share(q, mask, guess) {
  const out = mask.slice(),
    s = guess.toLowerCase();
  for (let i = 0; i < q.word.length; i++)
    if (s[i] === q.word[i]) {
      while (out.length <= i) out.push('');
      out[i] = s[i];
    }
  return out;
}
export function reveal(q, stage, mask, rand = Math.random) {
  const out = mask.slice(),
    n = q.word.length;
  if (!stage) return out;
  while (out.length < n) out.push('');
  if (stage === 2) out[n - 1] = q.word[n - 1];
  if (stage === 3) out[0] = q.word[0];
  if (stage >= 4) {
    const hidden = out.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
    if (hidden.length > 1) {
      const i = hidden[Math.floor(rand() * hidden.length)];
      out[i] = q.word[i];
    }
  }
  return out;
}
export function fits(mask, s, hasLength) {
  return (!hasLength || s.length === mask.length) && mask.every((c, i) => !c || c === s[i]);
}
export function valid(q, mask, value, stage) {
  const s = value.trim().toLowerCase();
  return (s === q.word || q.aliases.includes(s)) && fits(mask, s, stage > 0);
}
export function think(cpu, rand = Math.random) {
  return cpu.min + rand() * (cpu.max - cpu.min);
}
// Only visible clues affect recall. A miss may supply extra letters before any timed hint.
export function decide(cpu, stage, level, part, mask, rand = Math.random) {
  const visible = mask.filter(Boolean).length;
  const ratio = stage ? visible / mask.length : Math.min(0.65, visible * 0.15);
  const base =
    recall[cpu.tier - 1][Math.min(stage, 4)] * [1, 0.83, 0.67][level - 1] + (cpu.fav === part ? 0.055 : 0);
  if (rand() < Math.min(0.96, base * 0.68 + ratio * 0.71)) return 'know';
  return rand() < cpu.risk * 0.63 ? 'guess' : 'pass';
}
// A premature buzz uses a spelling consistent with the public board only.
export function guess(bank, part, mask, stage, tried, rand = Math.random) {
  const start = Math.floor(rand() * bank.length);
  for (let i = 0; i < Math.min(40, bank.length); i++) {
    const [word, p] = bank[(start + i) % bank.length];
    if (part === p && !tried.has(word) && fits(mask, word, stage > 0)) return word;
  }
  return '';
}
export function leaders(scores) {
  const best = Math.max(...scores);
  return scores.flatMap((s, i) => (s === best ? [i] : []));
}
