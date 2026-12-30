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
// The common dictionary separates senses with commas. Never splice two
// fragments of a definition together to hide a loanword or a spelling.
export function clean(raw) {
  const result = new Set();
  for (let sense of raw.split(/[、,；;]/u)) {
    sense = sense.trim();
    if (
      !/[ぁ-ん一-龥]/u.test(sense) ||
      /[\p{Script=Katakana}\p{Script=Latin}ー<>＝=《》]/u.test(sense.normalize('NFKC')) ||
      /[()（）]/u.test(sense.replace(/（[^（）]*）|\([^()]*\)/gu, '')) ||
      /^(?:では単数|では複数)|[：:]$/u.test(sense)
    )
      continue;
    result.add(sense);
  }
  return [...result];
}
export function questions({ w, ps, rank }) {
  if (!/^[a-z]{3,}$/.test(w)) return [];
  const lv = rank < 3000 ? 1 : rank < 7000 ? 2 : 3;
  const out = [];
  for (const [p, raw] of ps) {
    if (!Object.hasOwn(pos, p)) continue;
    const senses = clean(raw);
    // Exclude isolated translations. A single complete explanatory phrase
    // can still make a question, even if another sense had to be discarded.
    if (!senses.length || (senses.length === 1 && (senses[0].length < 7 || !/[ぁ-ん]/u.test(senses[0]))))
      continue;
    out.push({ word: w, p, ja: senses.join('、'), lv, senses });
  }
  return out;
}
// Sample from the dictionary in place. Keep only the prompts in this match,
// without building or downloading a second vocabulary index.
export function drawSet(dict, level, rand = Math.random) {
  const seen = new Set(),
    shown = new Set();
  const first = [0, 3000, 7000][level - 1],
    end = Math.min(dict.list.length, [3000, 7000, Infinity][level - 1]);
  return () => {
    const count = end - first;
    for (let i = 0; i < count + 40; i++) {
      const at = i < 40 ? Math.floor(rand() * count) : i - 40;
      const entry = dict.list[first + at];
      if (!entry || seen.has(entry.w)) continue;
      const choices = questions(entry).filter((q) => !shown.has(q.ja));
      if (!choices.length) continue;
      const q = choices[Math.floor(rand() * choices.length)];
      // Favour richer entries without excluding any eligible word.
      if (i < 16 && q.senses.length < 3 && q.ja.length < 9 && (seen.size === 0 || rand() < 0.72)) continue;
      seen.add(q.word);
      shown.add(q.ja);
      return q;
    }
    throw Error('No eligible dictionary entries');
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
export function valid(q, mask, value, dict) {
  const s = value.trim().toLowerCase();
  if (!s || (mask.length && (s.length !== mask.length || mask.some((c, i) => c && s[i] !== c)))) return false;
  if (s === q.word) return true;
  // Check only the submitted spelling, after the player confirms it.
  return !!dict.byW.get(s)?.ps.some(([part, raw]) => {
    if (part !== q.p) return false;
    const senses = clean(raw);
    return q.senses.every((v) => senses.includes(v));
  });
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
