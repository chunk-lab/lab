// 例文ごとに「切りかえてよい主語・時制・否定・疑問」を決め、全組み合わせを組み立てて確かめる(結果の vx を pack.py が例文データに入れる)。
// 使い方: ハーネス(bld.js と同じページ)で実行。出力 {n, bad, keep, vx}。bad が 0 件であること。
(async () => { const { E, PL, C } = window.__EG; const out = { n: 0, bad: [], keep: [], vx: {} };
 const files = (await (await fetch('/an/list.json')).json());
 const SUBJ = ['p:i', 'p:you', 'p:he', 'p:she', 'p:we', 'p:they'];
 const OVL = { 'p:i': /\b(I|me|my|myself|we|us|our)\b/, 'p:we': /\b(we|us|our|ourselves|I|me|my)\b/i, 'p:you': /\b(you|your|yourself)\b/i, 'p:he': /\b(he|him|his|himself)\b/i, 'p:she': /\b(she|her|herself)\b/i, 'p:they': /\b(they|them|their|themselves)\b/i };
 const NEGW = /\b(no|not|never|nobody|nothing|none|nowhere|rarely|hardly|seldom|neither|nor|little|few|always|often|usually|sometimes|still|already|just|yet|ever|every|any|anything|anyone|soon|even|too|either|rather|very well|certain degree|without|unless)\b/i, FREQ = /\b(a lot|often|usually|always|every|sometimes|well|twice|times|once|daily|weekly)\b/i, REFL = /\b(myself|yourself|himself|herself|ourselves|themselves|itself)\b/i, NOUNC = s => s && s.noun;
 const COORD = new Set(['and', 'but', 'or', 'so', 'nor', 'therefore', 'moreover', 'besides', 'otherwise', 'meanwhile', 'similarly', 'however', 'yet']);
 const BEN = /undefined|\bnull\b|\bNaN\b|\s{2}|\b(?!had\b)(\w+) \1\b/i, BJA = /undefined|〜|\bNaN\b|\bnull\b|をを|がが|にに|あらな|いらな|てなる|てなっ|ていていた|[a-z]{3,}/;
 const strip = c => { delete c.keep; for (const k in (c.subs || {})) if (c.subs[k] && c.subs[k].c) strip(c.subs[k].c); return c; };
 const refsOf = c => { const R = []; ['subj', 'obj', 'iobj', 'with', 'than', 'sobj'].forEach(k => c[k] && R.push(c[k])); for (const k in (c.subs || {})) if (c.subs[k] && c.subs[k].c) R.push(...refsOf(c.subs[k].c)); return R; };
 for (const f of files) { const R = await (await fetch('/an/' + f)).json();
  for (const r of R) { try {
   C.practiceLex(r.items); const base = strip(JSON.parse(JSON.stringify(r.c)));
   const text = r.en.replace(/^\S+/, ''); // 主語以外の部分(最初の語を除く)
   const itemsEn = r.items.map(i => i.en || '').join(' | ');
   // ② 選べる主語
   let sj = [];
   if (base.type === 'normal' && base.subj && /^p:/.test(base.subj) && !(base.q && base.q.wh === 'subj')) {
    const others = refsOf(base).filter(x => x !== base.subj).map(x => (E.N(x) || {}).en || '').join(' ') + ' ' + itemsEn.replace(/\{poss\}/g, '');
    sj = SUBJ.filter(s => s === base.subj || !OVL[s].test(others));
    if (REFL.test(itemsEn + ' ' + r.en) || (OVL[base.subj] && OVL[base.subj].test(others))) sj = [base.subj];   // 主語を指す語(her・自分で など)が入った文は主語を変えない   // 自分で(myself)などが入った文は主語を変えない
    if (/\b(together|each other|one another)\b/i.test(r.en)) { const pl0 = ['p:we', 'p:they'].includes(base.subj) || ((E.N(base.subj) || {}).pl); if (pl0) sj = sj.filter(x => ['p:we', 'p:they', 'p:you'].includes(x) || x === base.subj); else sj = [base.subj]; }   // いっしょに・おたがいに は複数の主語だけ
    { const pl0 = ['p:we', 'p:they'].includes(base.subj) || !!((E.N(base.subj) || {}).pl); sj = sj.filter(x => x === base.subj || x === 'p:you' || ['p:we', 'p:they'].includes(x) === pl0); }   // 主語は数(1人・複数)をそろえて変える
    if (/^(some|many|most|all|every|no|few|several|both|each|none)\b/i.test(r.en)) sj = [base.subj];
    const st0 = base.pred && base.pred.k === 's' ? E.ST(base.pred.id) : null;
    if (st0 && st0.noun) { const pl0 = ['p:we', 'p:they'].includes(base.subj) || ((E.N(base.subj) || {}).pl); sj = sj.filter(s => (['p:we', 'p:they'].includes(s) || s === 'p:you' && pl0) === !!pl0 || s === base.subj); }   // a nurse など名詞の補語は、数を合わせる
   }
   // ③④ 選べる時制
   const subsNoRt = Object.entries(base.subs || {}).some(([k, s]) => (k === 'conj' || k === 'comp') && s && s.c && !s.c.share && !s.c.vform && !s.c.rt);
   const v0 = base.pred && base.pred.k === 'v' ? E.V(base.pred.id) : null;
   const modalFixed = base.modal && !['can', 'will', 'want', 'haveto'].includes(base.modal);   // should・must などは時制を変えると意味が変わる
   let tn = (subsNoRt || modalFixed) ? [base.tense] : E.allowedTensesBase(base, { kind: 'main' }).filter(t => ['pres', 'past', 'fut', 'prog', 'perf'].includes(t));
   if (v0 && E.VMOM && (E.VMOM.has(v0.id) || E.VMOM.has(String(v0.en || '').toLowerCase().split(' ')[0]) || /^(find|discover|notice|reach|lose|win|catch|hit|drop|break|realize|recognize|spot|finish|start|begin|stop)$/.test(String(v0.en || '').toLowerCase().split(' ')[0]))) tn = tn.filter(t => t !== 'prog' || t === base.tense);   // 見つける・着く など一瞬の動作は進行形にしない
   if (!v0 || v0.stative || base.link || /(いる|ある)$/.test(v0.ja || '')) tn = tn.filter(t => t !== 'perf' || t === base.tense);   // 状態・見た目の文は完了形にしない
   const hasSub = Object.values(base.subs || {}).some(x => x && x.c);
   if (hasSub) tn = tn.filter(t => !['perf', 'prog'].includes(t) || t === base.tense);   // 節のある文は完了・進行にしない(「もう」「〜ている」が節に入るため)
   const vh = v0 ? String(v0.en || '').toLowerCase().split(' ')[0] : '';
   if (/^(see|hear|know|like|want|need|own|belong|seem|remember|understand|believe|love|hate|prefer|contain|cost|mean|recognize|realize|smell|taste|sound|resemble|deserve|consist|depend|matter|wish|doubt|forget|agree)$/.test(vh)) tn = tn.filter(t => t !== 'prog' || t === base.tense);   // 状態の動詞(見える・知っている など)は進行形にしない
   if (base.type !== 'normal') tn = [base.tense];
   if (FREQ.test(r.en)) tn = tn.filter(t => t !== 'perf' || t === base.tense);   // よく・毎〜 の文は完了形にしない
   if (!tn.includes(base.tense)) tn.push(base.tense);
   // 否定・疑問
   const negOK = !/^(some|many|most|all|every|no|few|several|both|each|none)\b/i.test(r.en) && base.type !== 'excl' && !base.neg && !base.q && !NEGW.test(r.en) && !(base.subs && base.subs.conj && COORD.has(base.subs.conj.conj));   // もとが否定の文・頻度や「まだ」の入った文は否定を切りかえない
   const cj = base.subs && base.subs.conj; const coord = cj && COORD.has(cj.conj) && !(cj.c && cj.c.share);
   const qOK = base.type === 'normal' && !(base.q && base.q.wh) && !base.lead && !base.front && !(cj && (cj.front || COORD.has(cj.conj)));
   const vx = { s: sj.filter(s => s !== base.subj), t: tn.filter(t => t !== base.tense), n: negOK, q: qOK };
   out.vx[r.h] = vx;
   const subs = [base.subj].concat(vx.s);
   for (const s of subs) for (const t of tn) for (const ng of (negOK ? [false, true] : [!!base.neg])) for (const q of (vx.q ? [null, {}] : [base.q || null])) {
    const c = JSON.parse(JSON.stringify(base)); c._mt = base.tense; if (s) c.subj = s; c.tense = t; c.neg = ng; c.q = q ? JSON.parse(JSON.stringify(q)) : null; if (!vx.q) c.q = base.q ? JSON.parse(JSON.stringify(base.q)) : null;
    PL.APP.S = { main: c }; PL.APP.active = 'main'; let en, ja;
    try { PL.normalize(); en = E.sentenceText(PL.APP.S); ja = E.sentenceJa(PL.APP.S); } catch (e) { out.bad.push({ h: r.h, k: [s, t, ng, !!q], err: String(e).slice(0, 80) }); continue; }
    out.n++; const m = PL.APP.S.main; const why = [];
    if (m.tense !== t) why.push('tense'); if (!!m.neg !== ng) why.push('neg'); if (!!m.q !== !!q) why.push('q');
    if (BEN.test(en)) why.push('EN'); if (BJA.test(ja.replace(/まだだ|SNS|child|CD/g, ''))) why.push('JA');
    const rec = { h: r.h, k: [s, t, ng, !!q], en, ja };
    if (why.length) out.bad.push(Object.assign({ why }, rec)); else if (Math.random() < 1 / 300) out.keep.push(rec);
   }
  } catch (e) { out.bad.push({ h: r.h, err: String(e).slice(0, 100) }); } } }
 return out; })()
