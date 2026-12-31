// ワードバズの勝ち抜きやすさを、自動の試合で確かめる: node tools/sim_buzz.mjs
// know = 単語を思い出せる割合(ヒントが出るごとに少しずつ上がる)、react = 説明を読み終えてから押すまでの秒
import { lineup, tourney, think, decide, heat, hintTime, points } from '../src/apps/gamebox/buzz/rules.js';
const R = Math.random, N = 3000;
function game(level, know, react, streak) {
  const people = [null, ...lineup()], c = tourney(people);
  let q = 0;
  while (true) {
    const S = c.rule, H = heat(c.stage, streak);
    for (let n = 0; c.left() > 0 && n < S.max && c.playing().includes(0); n++) {
      q++;
      const missed = new Set(); let done = false;
      const at = R();
      for (let h = 0; h < 6 && !done; h++) {
        const mine = at < Math.min(0.97, know + h * 0.13) ? (h && at < know + (h - 1) * 0.13 ? 0.3 : react * (0.6 + R() * 0.8)) : 99;
        const bots = c.playing().filter((i) => i && !(level < 2 && missed.has(i))).sort(() => R() - 0.5).slice(0, H.crowd)
          .map((i) => [think(people[i], R, level) * H.quick, i]).sort((a, b) => a[0] - b[0]);
        let me = mine;
        for (const [t, i] of bots) {
          if (me < t || t > hintTime(level)) break;
          const d = decide(people[i], h, level, 'n', h > 1 ? Array.from({ length: 6 }, (_, k) => (k < h - 1 ? 'x' : '')) : [], R, H.boost);
          if (d === 'pass') continue;
          if (d === 'know' && R() > people[i].risk) { c.correct(i, points(h)); done = true; break; }
          missed.add(i);
        }
        if (!done && me < hintTime(level)) { c.correct(0, points(h)); done = true; }
      }
    }
    if (c.left() > 0) { if (c.through.includes(0)) while (c.left() > 0) c.fill(c.pickRest()); else c.cutoff(); }
    if (c.close().includes(0)) return [c.stage, q];
    if (!c.next()) return [3, q];
  }
}
for (const level of [0, 1, 2, 3]) for (const [name, know, react] of [['苦手', 0.25, 4.5], ['ふつう', 0.5, 3.5], ['得意', 0.8, 2.6]]) {
  const line = [0, 3].map((st) => { const f = [0, 0, 0, 0]; let q = 0; for (let i = 0; i < N; i++) { const [s, k] = game(level, know, react, st); f[s]++; q += k; } return `連覇${st}: S1突破${Math.round(100 - f[0] / N * 100)}% 決勝${Math.round((f[2] + f[3]) / N * 100)}% 優勝${Math.round(f[3] / N * 100)}% 平均${(q / N).toFixed(1)}問`; });
  console.log(['入門', '初級', '中級', '上級'][level], name, line.join(' | '));
}
