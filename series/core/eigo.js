/* 英語脳アプリへの「受け渡し箱」:ほかのアプリ(勉強ノート・スポーツの表現など)から、言葉・表現・文を送っておくと、
   ホールごとに同じ組へ追加し、組み立てた例文も渡せる。学習リストと本人の登録は別に扱う。 */
import { createStore } from './store.js';
export function createEigoInbox() {
  const st = createStore('core'), K = 'eigoInbox', BK = 'eigoBatch';   // まとまり: { id, label, at, n, items:[{en,ja,play}], done, doneAt, idx }
  const list = () => st.get(K) || [];
  return {
    send(items, batch) {   // 送る。同じまとまりに同じ英語が入っていれば足さない。入れた数を返す。batch={label} を付けると「まとまり」(ゴルフ5こ・拾い物12こ…)として数える
      const L = list(); let n = 0;
      const bid = batch?.id || (batch && batch.label ? 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) : '');
      (items || []).forEach(it => {
        const en = String(it && it.en || '').trim().replace(/\s+/g, ' '); if (!en || !/[a-zA-Z]/.test(en)) return;
        const old = L.find(x => (x.bid || '') === (bid || it.bid || '') && x.en.toLowerCase() === en.toLowerCase());
        if (old) { if (it.play) old.play = true; if (!old.ex && it.ex) { old.ex = it.ex; old.exja = it.exja || ''; } if (!old.ai && it.ai) old.ai = it.ai; return; }   // もう箱にある:足さずに、「すぐ遊ぶ」の印や例文だけ足す
        L.push({ bid: it.bid || bid || undefined, en, ja: String(it.ja || '').trim(), kind: it.kind || '', ex: it.ex || '', exja: it.exja || '', ai: it.ai || undefined, play: !!it.play, at: Date.now() }); n++;
      });
      st.set(K, L.slice(-200));
      if (bid && n > 0) {
        const B = st.get(BK) || [], prior = B.find(x => x.id === bid);
        if (prior) prior.n += n;
        else B.push({ id: bid, label: String(batch.label), local:!!batch.local, at: Date.now(), n, items: [], done:false, idx:0 });
        st.set(BK, B.slice(-60));
      }
      return n;
    },
    prepared(bid, en, play) {
      const L = list(), item = L.find(x => x.bid === bid && x.en.toLowerCase() === en.trim().replace(/\s+/g,' ').toLowerCase());
      if (item) { item.prepared = play; st.set(K,L); }
    },
    pending: list,
    received(items) {
      // 組み立て中に閉じても未処理分を消さず、保存できた組だけを箱から外す。
      const key = q => JSON.stringify([q.bid,q.at,q.en]);
      const done = new Set(items.map(key));
      st.set(K,list().filter(q=>!done.has(key(q))));
    },
    take() { const L = list(); st.set(K, []); return L; },   // 箱をからにして、中身を返す(英ラボが開いたとき)
    count: () => list().length,
    batches: () => st.get(BK) || [],   // まとまりの一覧(古い順)
    saveBatches: B => st.set(BK, (B || []).slice(-60)),
  };
}
