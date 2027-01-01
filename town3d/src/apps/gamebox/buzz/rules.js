export const residents = [
  // recall tier, reaction range (s), rash guess rate, specialty
  ['mii', 'ミイ', 1, 2.1, 4.1, 0.16, 'n', '名詞が得意。たまに勘で押す！', '正解です、うれしい！', 'あら、残念です'],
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
  ['yuzu', 'ゆず', 1, 1.7, 3.8, 0.06, 'n', '落ち着いて待つタイプ', '当たりました！', 'はずれちゃった'],
  ['maru', 'マル', 1, 1.5, 3.7, 0.12, 'n', '物の名前に強い', 'まいどあり！', 'まいったなあ'],
  ['choco', 'チョコ', 1, 1.2, 3.4, 0.24, 'v', 'ひらめき勝負。よく外す', 'ウケた！', 'スベった！'],
  ['suna', '潮見', 2, 1.6, 3.3, 0.04, 'v', 'あわてず、よく当てる', 'お、釣れたな', '逃げられたか'],
  ['luna', 'ルナ', 2, 1.2, 3.1, 0.1, 'adj', '形容詞を見ぬく', '見えていたわ', '読みちがえたわ'],
  ['koharu', 'こはる', 3, 1.3, 2.9, 0.03, 'v', 'どの品詞も手ごわい', 'よくできました', '復習ですね'],
  ['tetsu', '哲学者', 3, 1.8, 3.4, 0.02, 'n', '遅いが、ほぼ外さない', '真理であるな', 'それもまた学び'],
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
        [word, p, definition, aliases, wrong] = pool[i];
      pool[i] = pool[pool.length - 1];
      pool.pop();
      if (seen.has(definition)) continue;
      seen.add(definition);
      const q = { word, p, definition, aliases, lv: level };
      if (wrong) {
        q.choices = wrong.slice();
        q.choices.splice(Math.floor(rand() * 4), 0, word);
      }
      return q;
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
export function decide(cpu, stage, level, part, mask, rand = Math.random, boost = 1) {
  const shown = mask.filter(Boolean).length;
  const ratio = stage ? shown / Math.max(1, mask.length) : Math.min(0.5, shown * 0.12);
  const base = recall[cpu.tier - 1][Math.min(4, stage)] * (cpu.fav === part ? 1.22 : 1);
  const recallChance = (base + ratio * 0.32) * [0.44, 0.65, 0.84, 0.92][level] * boost;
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
// ---- 勝ち抜き戦 ----
// seats=次へ進める人数、need=勝ち抜けに要る正解の数、bonus=点数の倍率、max=この問題数で打ち切り
export const STAGES = [
  { title: 'STAGE 1', n: 8, seats: 4, need: 1, bonus: 1, max: 12, voice: 'stage1' },
  { title: 'STAGE 2', n: 4, seats: 2, need: 2, bonus: 2, max: 10, voice: 'stage2' },
  { title: 'FINAL', n: 2, seats: 1, need: 3, bonus: 3, max: 9, voice: 'final' },
];
// 相手の手ごわさ(tools/sim_buzz.mjs で合わせた表)。crowd=1回のヒントで考える人数、boost=思い出しやすさ、quick=考える時間の倍率
const HEAT = [{ crowd: 6, boost: 1.9, quick: 0.8 }, { crowd: 3, boost: 2.3, quick: 0.72 }, { crowd: 1, boost: 3.1, quick: 0.6 }];
export const heat = (stage, streak) => ({ crowd: HEAT[stage].crowd, boost: HEAT[stage].boost * (1 + Math.min(1, streak * 0.12)), quick: HEAT[stage].quick * Math.max(0.6, 1 - streak * 0.06) });
export function lineup(rand = Math.random) {   // 対戦相手7人
  const a = residents.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, 7);
}
export function tourney(people, rand = Math.random) {   // people[0] があなた(null)。番号はずっと同じ
  let stage = 0,
    alive = people.map((_, i) => i),
    through = [];
  const wins = people.map(() => 0),
    pts = people.map(() => 0),
    rank = people.map(() => 0),
    S = () => STAGES[stage],
    playing = () => alive.filter((i) => !through.includes(i)),
    left = () => S().seats - through.length;
  function correct(i, base) {
    const gain = base * S().bonus;
    pts[i] += gain;
    wins[i]++;
    const t = wins[i] >= S().need;
    if (t) through.push(i);
    return { gain, through: t, closed: left() <= 0 };
  }
  const strength = (i) => (people[i]?.tier || 1) + wins[i] * 1.5;
  function pickRest() {   // あなたが先に抜けた後の、残りの席(強い人ほど入りやすい)
    const c = playing(),
      sum = c.reduce((a, i) => a + strength(i), 0);
    let r = rand() * sum;
    for (const i of c) if ((r -= strength(i)) <= 0) return i;
    return c[c.length - 1];
  }
  function fill(i) {
    wins[i] = S().need;
    pts[i] += (20 + 10 * Math.floor(rand() * 3)) * S().bonus;
    through.push(i);
  }
  function cutoff() {   // 打ち切り: 正解数 → 点数の順
    for (const i of playing().sort((a, b) => wins[b] - wins[a] || pts[b] - pts[a] || rand() - 0.5)) if (left() > 0) through.push(i);
  }
  function close() {   // 席が埋まった: 残りの人は脱落。順位は、正解数 → 点数の順
    const out = playing().sort((a, b) => wins[b] - wins[a] || pts[b] - pts[a] || rand() - 0.5);
    out.forEach((i, k) => (rank[i] = S().seats + k + 1));
    alive = alive.filter((i) => through.includes(i));
    if (S().seats === 1) rank[alive[0]] = 1;
    return out;
  }
  function next() {
    if (stage + 1 >= STAGES.length) return false;
    stage++;
    through = [];
    wins.fill(0);
    return true;
  }
  function finishAll() {   // あなたが負けた後の順位を最後まで決める
    while (true) {
      while (left() > 0) fill(pickRest());
      if (alive.length > S().seats) close();
      if (!next()) return;
    }
  }
  return { people, wins, pts, rank, correct, pickRest, fill, cutoff, close, next, finishAll, playing, left, get stage() { return stage; }, get rule() { return S(); }, get alive() { return alive; }, get through() { return through; },
    table: () => people.map((_, i) => i).sort((a, b) => rank[a] - rank[b]) };
}
export function leaders(scores) {
  const best = Math.max(...scores);
  return scores.flatMap((s, i) => (s === best ? [i] : []));
}
