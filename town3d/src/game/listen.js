/* 聞き取りエンカウントの問題: 1回=1つの文。住人が文をチャンクごとに順に話し、意味を選んでいく(最後に文全体を唱える)。
   データは tools/gen_listen.mjs で前もって作った assets/listen/chunks.json(区切りはメソッド通りに手で切ったもの)。
   むずかしさは「少し簡単6割・今のレベル3割・1つ上1割」(その段の文がまだないときは、ある段から)。
   まだ出ていない文を先に。まちがえた文は、5回あとにもう一度。1日の上限はない。記録は端末の中だけ(town:listen2)。 */
const SRC = (() => { try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; } })();   // town.js の場所(素材はそこからの相対。glbchar.js と同じ)
const urlOf = u => { try { return SRC ? new URL(u, SRC).href : u; } catch (e) { return u; } };
const KEY = 'town:listen2';
const MIX = { easy: 0.6, cur: 0.3 };   // 残りが1つ上
const WRONG_GAP = 5;                  // まちがえた文を、何回あとに出すか
let data = null, loading = null;
const hist = () => { try { const h = JSON.parse(localStorage.getItem(KEY)) || {}; return { n: h.n || 0, w: h.w || {} }; } catch (e) { return { n: 0, w: {} }; } };
const saveH = h => { try { localStorage.setItem(KEY, JSON.stringify(h)); } catch (e) { } };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function loadListen() {   // 住人が近づいてくるときに1回だけ読む(起動のときは読まない)
  if (data) return Promise.resolve(data);
  return loading || (loading = fetch(urlOf('listen/chunks.json')).then(r => r.json()).then(d => {
    const by = { 1: [], 2: [], 3: [], 4: [] }; d.s.forEach((s, i) => by[s[2]] && by[s[2]].push(i)); data = { ...d, by }; return data;
  }).catch(() => { loading = null; return null; }));
}
function band(lv, kind) {   // 段ごとの文。レベル1の「少し簡単」は4チャンクまでの短い文、レベル3の「1つ上」はレベル4の文(プレイヤーのレベルは3まで)
  const B = data.by, S = data.s;
  const L = kind === 'easy' ? (lv <= 1 ? B[1].filter(i => S[i][3].length <= 4) : B[lv - 1]) : kind === 'up' ? (lv >= 3 ? (B[4] && B[4].length ? B[4] : B[3].filter(i => S[i][3].length >= 5)) : B[lv + 1]) : B[lv];
  if (L && L.length) return L;
  for (const l of [lv, lv - 1, lv + 1, 1, 2, 3, 4]) if (B[l] && B[l].length) return B[l];
  return [];
}
// 1つの文を選んで、チャンクごとの4択にする
export async function listenQs(lv) {
  if (!(await loadListen())) return [];
  lv = Math.max(1, Math.min(3, lv | 0 || 1));
  const h = hist(), S = data.s;
  const r = Math.random(), list = band(lv, r < MIX.easy ? 'easy' : r < MIX.easy + MIX.cur ? 'cur' : 'up');
  if (!list.length) return [];
  const wrong = list.filter(i => h.w[i] && h.w[i][1] && h.n - h.w[i][0] >= WRONG_GAP), fresh = list.filter(i => !h.w[i]);
  let sid;
  if (wrong.length && (Math.random() < 0.35 || !fresh.length)) sid = pick(wrong);
  else if (fresh.length) sid = pick(fresh);
  else sid = list.slice().sort((a, b) => h.w[a][0] - h.w[b][0])[Math.floor(Math.random() * Math.min(10, list.length))];   // 全部出たら、出たのが古い文から
  const [en, ja, , ch] = S[sid], sent = { id: sid, en, ja, ch };
  return ch.map(([cen, cja], k) => {
    const opts = [cja];
    for (const [, o] of shuf(ch.filter((_, j) => j !== k))) { if (opts.length >= 3) break; if (!opts.includes(o)) opts.push(o); }   // 同じ文のほかのチャンクを混ぜる(順番を聞き分ける)
    for (let t = 0; t < 60 && opts.length < 4; t++) { const o = pick(pick(S)[3])[1]; if (!opts.includes(o)) opts.push(o); }
    return { kind: 'listen', k, w: { en: cen }, ans: cja, ch: shuf(opts), sent };
  });
}
export function listenRecord(sid, ok) { const h = hist(); h.n++; h.w[sid] = [h.n, ok ? 0 : 1]; saveH(h); }
// 音が出せないときの「文字で見る」(設定は覚えておく)
export const listenText = { get: () => { try { return localStorage.getItem('town:listen:text') === '1'; } catch (e) { return false; } }, set: v => { try { localStorage.setItem('town:listen:text', v ? '1' : '0'); } catch (e) { } } };
