import { ENV } from './env.js';
import { prepareExpression } from './playsent.js';
import { openList, runBatch, keyOf } from './batches.js';

export async function drainInbox() {
  const {core,ctx} = ENV, box = core?.eigo;
  if (!box?.count()) return;
  const pending = box.pending();
  const active = pending.findLast(q => q.play && q.bid)?.bid;
  const groups = new Map();
  for (const q of pending) {
    const id = q.bid || 'other';
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(q);
  }
  // いま開いた組を先に出す。後から届いた分で操作中の画面を奪わない。
  const ids = [...groups.keys()];
  if (active) ids.unshift(...ids.splice(ids.indexOf(active),1));
  for (const id of ids) {
    if (ENV.ctx!==ctx || !ENV.mounted) return;
    const batch = box.batches().find(b=>b.id===id);
    const local = batch?.local || ['ゴルフ','フリスビー','スポーツ'].includes(batch?.label);
    const rows = [];
    for (const q of groups.get(id)) {
      let play = q.prepared;
      if (!play) {
        try { play = await prepareExpression(q, !!local); }
        catch (e) { console.warn('表現の組み立て',e); }
      }
      rows.push({en:q.en,ja:q.ja||'',ex:q.ex,exja:q.exja,play});
    }
    if (ENV.ctx!==ctx || !ENV.mounted) return;
    const all = box.batches();
    let b = all.find(x=>x.id===id);
    if (!b) {
      b={id:id==='other'?'x'+Date.now().toString(36):id,label:'いろいろ',at:Date.now(),items:[],idx:0};
      all.push(b);
    }
    const byWord = new Map(b.items.map(x=>[keyOf(x),x]));
    for (const r of rows) if (!byWord.get(keyOf(r))?.play) byWord.set(keyOf(r),r);
    b.items=[...byWord.values()]; b.n=b.items.length;
    box.saveBatches(all);
    const stored = box.batches().find(t=>t.id===b.id);
    if (stored && rows.every(r=>stored.items.some(x=>keyOf(r)===keyOf(x)))) box.received(groups.get(id));
    if (ENV.ctx !== ctx || !ENV.mounted) continue;
    if (id===active) runBatch(b.id, 0);
    else if (!active && id===ids.at(-1)) openList();
  }
}
