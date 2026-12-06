// 記録とランキング(全ゲーム共通)。いまは端末の中だけに保存する。
//   あとでサーバーができたら、add() で送り、list() で全体の順位を受けとるようにするだけでよい(呼ぶ側は変えない)。
//   key: 'golf:きょうのコースの日付' / 'golf:stars-all' / 'snow' / 'fish:pond' など。ゲームとコースごとに1つの順位表
//   1件: { name, who: 'me'|住人id|'net:…', score, sub, date, low: 少ないほど上か }
//   ゴースト(ゴルフ・フリスビー): その人の いちばん良い回の「1打ごとのボールの道すじ」。いっしょに回るときに同じ道すじを再生する
const MAX_LIST = 30, MAX_KEYS = 40, MAX_GHOSTS = 6;

export function createRecords(storage) {
  const st = storage.scope ? storage.scope('rec') : storage;
  const idx = () => st.get('keys') || [];
  const touch = key => { const k = idx().filter(x => x !== key); k.unshift(key); while (k.length > MAX_KEYS) { const old = k.pop(); st.remove('l:' + old); st.remove('g:' + old); } st.set('keys', k); };
  const lowFirst = key => /^(golf|frisbee)/.test(key);   // 打数は少ないほど上
  const sortL = (key, L) => L.sort((a, b) => (lowFirst(key) ? a.score - b.score : b.score - a.score) || (a.date || 0) - (b.date || 0));
  return {
    add(key, e) {   // 記録をのせる。同じ人は いちばん良いのだけ のこす
      const L = st.get('l:' + key) || [], low = lowFirst(key), i = L.findIndex(x => x.who === e.who);
      const better = i < 0 || (low ? e.score < L[i].score : e.score > L[i].score);
      if (better) { if (i >= 0) L.splice(i, 1); L.push({ ...e, date: e.date || Date.now() }); sortL(key, L); L.length = Math.min(L.length, MAX_LIST); st.set('l:' + key, L); touch(key); }
      return { best: better, rank: sortL(key, (st.get('l:' + key) || []).slice()).findIndex(x => x.who === e.who) + 1 };
    },
    list: key => sortL(key, (st.get('l:' + key) || []).slice()),
    saveGhost(key, g) {   // g = { who, name, score, holes: [{ n, shots: [[x,y,z, x,y,z, ...], ...] }] }  いちばん良い回だけ
      const G = st.get('g:' + key) || [], i = G.findIndex(x => x.who === g.who);
      if (i >= 0 && G[i].score <= g.score) return false;
      if (i >= 0) G.splice(i, 1); G.push(g); G.sort((a, b) => a.score - b.score); G.length = Math.min(G.length, MAX_GHOSTS);
      try { st.set('g:' + key, G); } catch (e) { return false; } touch(key); return true;
    },
    ghosts: key => st.get('g:' + key) || [],
  };
}
