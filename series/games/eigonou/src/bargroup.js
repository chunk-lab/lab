// 文のバーの並び(画面を触らない、決まった並べ方だけ)。
// sentenceParts の部品を、いま組み立てている節(actKey)のかたまりと、ほかの節をまとめた「折りたたみ」に分ける。
// 熟語・慣用句(idg が同じ部品)は、間にほかの部品が入らないかぎり、1つの枠(type:'idm')にまとめる。
//   - 枠の中の部品は、熟語の語(idm あり)と、分離型の句動詞の間に入る目的語(idin:1。熟語の語ではない)。
//   - ほかの節の部品(折りたたみ)が間に入ったら、そこで枠を閉じる。
// 戻り値: [{type:'ck', part} | {type:'fold', key, text} | {type:'idm', idg, idm, parts:[...]}]
export function groupBar(parts, actKey, cap = s => s) {
  const out = [], texts = {};
  let fold = [], foldKey = null, frame = null, firstEn = true;
  const closeFrame = () => { frame = null; };
  const flushFold = () => { if (fold.length) { out.push({ type: 'fold', key: foldKey, text: fold.join(' ') }); fold = []; } };
  for (const p of parts) {
    if (p.subStart) continue;
    if (p.subEnd) { if (foldKey === p.subEnd) flushFold(); continue; }
    const ck = p.clause; let en = p.en || ''; if (en && firstEn) { en = cap(en); firstEn = false; }
    texts[p.key] = p.hole ? '' : en;
    const q = Object.assign({}, p, { en });
    if (actKey !== 'all' && ck !== actKey) { closeFrame(); if (foldKey !== ck) flushFold(); foldKey = ck; if (en) fold.push(en); continue; }
    flushFold(); foldKey = null;
    if (!p.idg) { closeFrame(); out.push({ type: 'ck', part: q }); continue; }
    if (!frame || frame.idg !== p.idg) { frame = { type: 'idm', idg: p.idg, idm: 0, parts: [] }; out.push(frame); }
    if (p.idm) frame.idm = frame.idm || p.idm;
    frame.parts.push(q);
  }
  flushFold();
  return { segs: out, texts };
}
