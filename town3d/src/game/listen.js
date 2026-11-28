/* 聞き取りエンカウントの問題(チャンク)。データは tools/gen_listen.mjs で前もって作った assets/listen/chunks.json。
   ふいに話しかけられて聞き取る練習なので、むずかしさは「少し簡単6割・今のレベル3割・1つ上1割」。
   1日の新しいチャンクは20個まで。まちがえたチャンクは少しあとで、もう一度出す。記録は端末の中だけ(town:listen)。 */
const SRC = (() => { try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; } })();   // town.js の場所(素材はそこからの相対。glbchar.js と同じ)
const urlOf = u => { try { return SRC ? new URL(u, SRC).href : u; } catch (e) { return u; } };
const KEY = 'town:listen';
const MIX = { easy: 0.6, cur: 0.3 };                 // 残りが1つ上
const NEW_DAY = 20, WRONG_GAP = 6, OK_GAP = 300;     // 1日の新出 / まちがいを再び出すまでの問題数 / 正解を再び出すまで
let data = null, loading = null;
const dayKey = () => { const d = new Date(Date.now() - 4 * 36e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const hist = () => { try { const h = JSON.parse(localStorage.getItem(KEY)) || {}; return { n: h.n || 0, w: h.w || {}, day: h.day || '', nd: h.nd || 0 }; } catch (e) { return { n: 0, w: {}, day: '', nd: 0 }; } };
const saveH = h => { try { localStorage.setItem(KEY, JSON.stringify(h)); } catch (e) { } };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nW = en => en.split(' ').length;

export function loadListen() {   // エンカウントの直前に1回だけ読む(起動のときは読まない)
  if (data) return Promise.resolve(data);
  return loading || (loading = fetch(urlOf('listen/chunks.json')).then(r => r.json()).then(d => {
    const by = { 1: [], 2: [], 3: [] }; d.c.forEach((c, i) => by[c[2]] && by[c[2]].push(i)); data = { ...d, by }; return data;
  }).catch(() => { loading = null; return null; }));
}
// 段(easy/cur/up)ごとの候補。レベル1の「少し簡単」は2〜3語の短いもの、レベル3の「1つ上」は5語以上の長いもの
function band(lv, kind) {
  const B = data.by, C = data.c;
  if (kind === 'easy') return lv <= 1 ? B[1].filter(i => nW(C[i][0]) <= 3) : B[lv - 1];
  if (kind === 'up') return lv >= 3 ? B[3].filter(i => nW(C[i][0]) >= 5) : B[lv + 1];
  return B[lv];
}
export async function listenQs(n, lv) {
  if (!(await loadListen())) return [];
  lv = Math.max(1, Math.min(3, lv | 0 || 1));
  const h = hist(), C = data.c; if (h.day !== dayKey()) { h.day = dayKey(); h.nd = 0; }
  const used = new Set(), qs = [];
  const wrong = shuf(Object.entries(h.w).filter(([, v]) => v[1] && h.n - v[0] >= WRONG_GAP).map(([k]) => +k));
  for (let q = 0; q < n; q++) {
    let id = null;
    if (wrong.length && Math.random() < 0.34) id = wrong.pop();   // まちがえたチャンクを、ときどき
    if (id == null) {
      const r = Math.random(), kind = r < MIX.easy ? 'easy' : r < MIX.easy + MIX.cur ? 'cur' : 'up', list = band(lv, kind);
      const fresh = h.nd < NEW_DAY, ok = i => !used.has(i) && (h.w[i] ? (!h.w[i][1] && h.n - h.w[i][0] >= OK_GAP) : fresh);
      for (let t = 0; t < 40 && id == null; t++) { const i = pick(list); if (ok(i)) id = i; }
      if (id == null) { const old = Object.keys(h.w).map(Number).filter(i => !used.has(i)); if (old.length) id = pick(old); }   // 今日の新しい分を出しきったら、前に出たものから
      if (id == null) for (let t = 0; t < 40 && id == null; t++) { const i = pick(list); if (!used.has(i)) id = i; }
      if (id != null && !h.w[id]) h.nd++;
    }
    if (id == null || used.has(id)) continue; used.add(id);
    const c = C[id], s = data.s[c[3]] || ['', ''], pool = band(c[2], 'cur'), ch = [c[1]];
    for (let t = 0; t < 60 && ch.length < 4; t++) { const o = C[pick(pool)][1]; if (o && !ch.includes(o)) ch.push(o); }
    qs.push({ kind: 'listen', id, w: { en: c[0] }, ans: c[1], ch: shuf(ch), ex: s[0] ? { en: s[0], ja: s[1] } : null });
  }
  saveH(h); return qs;
}
export function listenRecord(q, ok) { const h = hist(); h.n++; h.w[q.id] = [h.n, ok ? 0 : 1]; saveH(h); }
// 音が出せないときの「文字で見る」(設定は覚えておく)
export const listenText = { get: () => { try { return localStorage.getItem(KEY + ':text') === '1'; } catch (e) { return false; } }, set: v => { try { localStorage.setItem(KEY + ':text', v ? '1' : '0'); } catch (e) { } } };
