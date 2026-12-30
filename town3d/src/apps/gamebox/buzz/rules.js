import { SW } from '../stream_words.js';
export const residents = [
  // recall tier, reaction range (s), rash guess rate, specialty
  ['mii', 'ミイ', 1, 2.1, 4.1, 0.16, 'n', '名詞が得意。たまに勘で押す！', 'やったにゃ！', 'あれれ？'],
  ['hana', 'はな', 1, 1.6, 3.6, 0.045, 'a', 'じっくり考える形容詞派', 'わかった！', '惜しかったなぁ'],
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
  ['shiori', 'しおり', 3, 1.45, 3.25, 0.018, 'r', '語彙が豊富でミスが少ない', '正解ですね', '勉強になります'],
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
  a: '形容詞',
  r: '副詞',
  pp: '前置詞',
  cj: '接続詞',
  pn: '代名詞',
  ij: '感動詞',
};
const recall = [
  [0.05, 0.1, 0.15, 0.3, 0.5],
  [0.15, 0.2, 0.3, 0.5, 0.7],
  [0.35, 0.4, 0.5, 0.7, 0.85],
];
export function clean(raw) {
  return [
    ...new Set(
      raw
        .normalize('NFKC')
        .split(/[、,;；／/]/)
        .map((v) => v.trim())
        .filter((v) => v && /[ぁ-ん一-龥]/u.test(v) && !/[\p{Script=Katakana}ーa-zA-Z<>＝=]/u.test(v)),
    ),
  ];
}
let cached;
export function bank() {
  if (cached) return cached;
  const rows = [],
    index = new Map(),
    seen = new Set();
  for (const [lv, data] of Object.entries(SW))
    for (const [rank, [raw, p, meaning]] of data.entries()) {
      const word = raw.toLowerCase(),
        senses = clean(meaning);
      if (!pos[p] || !senses.length || !/^[a-z]+$/.test(word)) continue;
      for (const s of senses) {
        const key = p + ':' + s;
        if (!index.has(key)) index.set(key, new Set());
        index.get(key).add(word);
      }
      const ja = senses.join('、');
      if (word.length < 4 || word.length > 12 || ja.length > 33 || seen.has(word + ':' + p)) continue;
      // The source groups senses by level, and places common vocabulary first.
      // Keep the first difficulty accessible even when a rare word has a simple gloss.
      const difficulty =
        +lv === 1 ? (rank < 1050 && word.length <= 8 ? 1 : 2) : +lv === 2 && rank > 1350 ? 3 : +lv;
      seen.add(word + ':' + p);
      rows.push({ word, p, ja, lv: difficulty, senses });
    }
  for (const q of rows) {
    const [first, ...rest] = q.senses.map((s) => index.get(q.p + ':' + s));
    q.accept = [...first].filter((w) => rest.every((set) => set.has(w)));
  }
  return (cached = rows);
}
export function drawSet(level, rand = Math.random) {
  const seen = new Set(),
    pool = bank().filter((q) => q.lv === level);
  return () => {
    const choices = pool.filter((q) => !seen.has(q.word) && !seen.has(q.ja));
    if (!choices.length) throw Error('Empty quiz deck');
    const q = choices[Math.floor(rand() * choices.length)];
    seen.add(q.word);
    seen.add(q.ja);
    return q;
  };
}
export const points = (stage) => Math.max(10, 50 - stage * 10);
export const hintName = ['意味と品詞', '文字数', '最後の文字', '頭文字', '途中の文字'];
export function reveal(q, stage, mask, rand = Math.random) {
  const n = q.word.length;
  if (stage === 1) return Array(n).fill('');
  if (stage === 2) mask[n - 1] = q.word[n - 1];
  if (stage === 3) mask[0] = q.word[0];
  if (stage >= 4) {
    const options = mask.map((c, i) => (c ? -1 : i)).filter((i) => i > 0);
    if (options.length > 1) {
      const j = options[Math.floor(rand() * options.length)];
      mask[j] = q.word[j];
    }
  }
  return mask;
}
export function valid(q, mask, value) {
  const s = value.trim().toLowerCase();
  return (
    q.accept.includes(s) &&
    (!mask.length || (mask.length === s.length && mask.every((v, i) => !v || s[i] === v)))
  );
}
// This API only sees public difficulty and hint state, never a word or player input.
export function think(cpu, rand = Math.random) {
  return cpu.min + rand() * (cpu.max - cpu.min);
}
export function decide(cpu, stage, level, part, rand = Math.random) {
  const p =
    recall[cpu.tier - 1][Math.min(4, stage)] * [1, 0.83, 0.67][level - 1] +
    (cpu.fav === part ? 0.055 : 0) +
    Math.max(0, stage - 4) * 0.07;
  if (rand() < Math.min(0.94, p)) return 'know';
  return rand() < cpu.risk ? 'guess' : 'pass';
}
