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
// The first 500 entries of the authored 1500-word bank form the starter set.
export const levels = ['入門', '初級', '中級', '上級'];
export function poolFor(bank, level) {
  return level === 0 ? bank.slice(0, 500) : bank;
}
const recall = [
  [0.018, 0.035, 0.07, 0.135, 0.2],
  [0.04, 0.07, 0.11, 0.2, 0.29],
  [0.075, 0.12, 0.18, 0.27, 0.37],
];
export function readingTime(level, definition) {
  return Math.max([4, 3, 2, 2][level], definition.split(/\s+/).length * [0.54, 0.46, 0.4, 0.38][level]);
}
export function hintTime(level) {
  return [6, 5.5, 5, 4.5][level];
}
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

export function think(cpu, rand = Math.random, level = 2) {
  return [2.75, 1.85, 0.8, 0.45][level] + cpu.min * 0.8 + rand() * (cpu.max - cpu.min);
}
// No answer or definition is passed in. Each seat gets one decision per timed hint.
export function decide(cpu, stage, level, part, mask, rand = Math.random) {
  const shown = mask.filter(Boolean).length;
  const ratio = stage ? shown / Math.max(1, mask.length) : Math.min(0.5, shown * 0.12);
  const base = recall[cpu.tier - 1][Math.min(4, stage)] * (cpu.fav === part ? 1.22 : 1);
  const recallChance = (base + ratio * 0.32) * [0.44, 0.65, 0.84, 0.92][level];
  const rash = (0.018 + cpu.risk * 0.42) * (1 - 0.65 * ratio);
  const roll = rand();
  if (roll < recallChance) return 'know';
  return roll < recallChance + rash ? 'guess' : 'pass';
}
// Even a recalled word must be spelled. Preserve all public letters on a slip.
export function spell(cpu, word, mask, level, tried, rand = Math.random) {
  const risk = [0.29, 0.21, 0.14, 0.1][level] + cpu.risk * 0.42 - 0.032 * (cpu.tier - 1);
  if (rand() >= risk) return word;
  const keys = 'qwertyuiopasdfghjklzxcvbnm';
  const hidden = [...word].map((_, i) => i).filter((i) => !mask[i]);
  const start = Math.floor(rand() * hidden.length);
  for (let n = 0; n < hidden.length; n++) {
    const i = hidden[(start + n) % hidden.length];
    const swap = i + 1 < word.length && !mask[i + 1] && word[i] !== word[i + 1];
    const typo = swap
      ? word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2)
      : word.slice(0, i) + keys[(keys.indexOf(word[i]) + 1) % 26] + word.slice(i + 1);
    if (!tried.has(typo)) return typo;
  }
  return word;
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
