// 例文の枠データ(spec)→ 言葉(items)と clause を作り、エンジンで組み立てて元の英文と照合する
(() => {
  const { E, PS, C } = window.__EG, LEM = window.__LEM;
  const low = s => String(s || '').toLowerCase().trim();
  const unc = s => s.replace(/\b(\w+)n't\b/g, (m, a) => (a === 'ca' ? 'can' : a === 'wo' ? 'will' : a === 'sha' ? 'shall' : a) + ' not').replace(/\bcannot\b/g, 'can not');
  const norm = s => unc(low(s)).replace(/[“”"]/g, '').replace(/[.?!,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const PRON = { i: 'i', me: 'i', you: 'you', he: 'he', him: 'he', she: 'she', her: 'she', we: 'we', us: 'we', they: 'they', them: 'they' };
  const KIND = { s: ['people', 'things'], o: ['people', 'things'], io: ['people', 'things'], w: ['people', 'things'], v: ['verbs'], st: ['states'], m: ['manners'], p: ['places'], t: ['times'] };
  let items = [], seq = 0, H = '';
  const fullOf = x => low((x.en || '') + ' ' + (x.tail || '') + ' ' + (x.prep || '')).replace(/\s+/g, ' ');
  function opts(str) { const o = {}; String(str || '').split(';').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); o[k.trim()] = v === undefined ? 1 : v.trim(); }); return o; }
  const BRIT = new Set(['learnt', 'dreamt', 'burnt', 'spelt', 'spilt', 'smelt', 'spoilt', 'leant', 'leapt']);
  function irr(head) { const a = LEM.V[head]; if (!a) return null; if (BRIT.has(a[1])) return { past: head + 'ed', pp: head + 'ed' }; return { past: a[1], pp: a[2] }; }
  function mk(kind, en, ja, o) {
    const x = Object.assign({}, C.autoExtra(kind, en, ja));
    if (kind === 'verbs') {
      const head = low(en).split(/\s+/)[0], ir = irr(head); if (ir) { x.past = ir.past; x.pp = ir.pp; } if (LEM.V[head]) x.s3 = LEM.V[head][0]; if (head === 'have') x.s3 = 'has';
      if (BRIT.has(x.past)) { x.past = head + 'ed'; x.pp = head + 'ed'; }
      if (o.fr) x.fr = o.fr; if (o.past) x.past = o.past; if (o.pp) x.pp = o.pp;
    }
    if (kind === 'times' && o.ts) x.ts = o.ts.split(',');
    if (o.jt) x.jt = o.jt;
    if (kind === 'verbs' && /ある$/.test(ja) && (!o.jt || o.jt === 'g')) x.jt = 'aru'; // 「ある」の否定は「ない」
    if (kind === 'verbs' && o.jt === 'raw' && /いる$/.test(ja)) x.jt = 'i'; // 〜ている の否定は〜ていない
    if (kind === 'verbs' && o.jt === 'raw' && /ある$/.test(ja)) x.jt = 'aru';
    if (kind === 'states' && o.noun && !o.jt) x.jt = 'na'; // 名詞の補語（〜だ／〜だった）
    if (o.pl) x.pl = 1; if (o.sg) x.pl = 0;
    const it = C.makeItem(kind, { en, ja, e: o.e || '', x });
    it.id = 'x' + (++seq) + '_' + H.replace(/[^a-z0-9]/gi, '').slice(0, 12);
    it.custom = 'exc'; if (kind !== 'verbs' && kind !== 'states') it.en = en.trim(); if (kind === 'states' && /^to /i.test(en)) it.en = en.trim();
    if (kind === 'verbs' && x.s3) { const t = low(en).split(/\s+/); it.s3 = x.s3; }
    if (o.part) it.part = o.part; if (o.g) it.g = o.g; if (o.sg) it.pl = 0;
    if (o.motion) it.motion = 1;
    if (o.to) it.to = o.to;
    if (o.jat) it.jat = o.jat;
    if (o.jn) it.jn = o.jn;
    if (o.loc) { it.loc = 1; it.jt = 'raw'; it.jn = it.jn || ja.replace(/に$/, ''); }
    if (o.jtopic) it.jtopic = 1; if (o.sni) it.sni = 1; if (o.sep) it.sep = 1; if (o.np) it.np = 1; if (o.adj) it.jaAdj = 1; if (o.caus) it.caus = o.caus; if (o.cj) it.causJa = o.cj; if (o.clj != null) it.clj = o.clj === 1 ? '' : o.clj; if (o.vcj != null) it.vcj = o.vcj === 1 ? '' : o.vcj; if (o.cl) it.cl = o.cl; if (o.nq) it.nq = 1; if (o.weather) it.weather = 1; if (o.lk) it.lk = o.lk; if (kind === 'states' && o.clj != null) it.clj = o.clj === 1 ? '' : o.clj; if (o.dt) it.dt = o.dt; if (o.jt && !(kind === 'verbs' && x.jt !== o.jt)) it.jt = o.jt; if (o.loc) it.jt = 'raw';
    if (o.stative) it.stative = 1;
    if (kind === 'verbs' && (it.jt === 'aru' || /(いる|ある)$/.test(it.ja || ''))) it.stative = 1;   // 日本語がもう状態(ある・〜ている)の動詞は、進行形にしない(was having / あっていた を作らない)
    items.push(it); E.buildLex([{ id: 'exc', items }]);
    return it;
  }
  function ref(role, val) {
    if (val == null || val === '') return null;
    const [en, ja, op] = String(val).split('|');
    const kinds = KIND[role];
    if (ja === undefined) {
      if ((role === 's' || role === 'o' || role === 'io' || role === 'w') && PRON[low(en)]) return 'p:' + PRON[low(en)];
      for (const k of kinds) { const x = (E.LEX[k] || []).find(y => fullOf(y) === low(en) || y.id === en); if (x) return k === 'people' ? 'p:' + x.id : k === 'things' ? 't:' + x.id : x.id; }
      throw new Error('ない言葉: ' + role + '=' + en);
    }
    const o = opts(op);
    const k = o.person ? 'people' : kinds[kinds.length - 1];
    const it = mk(k, en, ja, o);
    return k === 'people' ? 'p:' + it.id : k === 'things' ? 't:' + it.id : it.id;
  }
  function clause(sp) {
    const c = E.newClause(sp.ty || undefined);
    if (sp.s) c.subj = ref('s', sp.s);
    if (sp.st) c.pred = { k: 's', id: ref('st', sp.st) };
    if (sp.st && sp.subs && sp.subs.comp) { const it = items.find(i => i.id === c.pred.id); if (it) it.cl = 1; }   // that 節をとる状態(obvious that ...)の印
    else if (sp.v) c.pred = { k: 'v', id: ref('v', sp.v) };
    if (sp.o) { c.obj = ref('o', sp.o); c.useObj = true; }
    if (sp.io) c.iobj = ref('io', sp.io);
    if (sp.th) c.thing = ref('o', sp.th);
    for (const f of ['m', 'p', 't', 'w']) if (sp[f]) c[{ m: 'manner', p: 'place', t: 'time', w: 'with' }[f]] = ref(f, sp[f]);
    for (const k of ['freq', 'degree', 'poss', 'modal', 'oadj', 'sadj', 'dts', 'imp', 'link', 'only', 'aord', 'share', 'quant', 'pbare', 'pfront', 'that', 'cif', 'vform', 'sepEnd', 'canpos']) if (sp[k] != null) c[k] = sp[k];
    if (sp.pa) c.padv = ref('m', sp.pa);
    if (sp.lead) { const [en, ja] = sp.lead.split('|'); let f = E.FRONTS.find(x => x.id === en) || E.FRONTS.find(x => low(x.en) === low(en) && (!ja || x.ja === ja)); if (!f) { f = { kind: 'leads', id: 'x' + (++seq) + '_lead', en, ja, e: '💬', g: 'link', custom: 'exc' }; items.push(f); E.buildLex([{ id: 'exc', items }]); } c.lead = f.id; }
    if (sp.than) c.than = ref('o', sp.than);
    c.tense = sp.tn || 'pres'; c.neg = !!sp.ng; if (sp.q) c.q = sp.q === 1 ? {} : typeof sp.q === 'object' ? sp.q : { wh: sp.q }; if (sp.pass) c.passive = true;
    if (sp.subs) for (const k in sp.subs) { const s = sp.subs[k]; const { c: _, ...rest } = s; c.subs[k] = Object.assign({}, rest.x || {}, { c: clause(s.c) }); }
    return c;
  }
  function render(c) { return { en: E.sentenceText({ main: c }), ja: E.sentenceJa({ main: c }) }; }
  // 変形のためし: 主語→he / 否定 / 疑問 / 時制
  function variants(c) {
    const out = [], cp = () => JSON.parse(JSON.stringify(c));
    const tries = [['neg', d => { d.neg = !d.neg; }], ['q', d => { d.q = d.q ? null : {}; }], ['he', d => { d.subj = d.subj === 'p:he' ? 'p:she' : 'p:he'; }], ['tense', d => { const a = E.allowedTenses(d).filter(t => t !== d.tense); if (a.length) d.tense = a.includes('past') ? 'past' : a[0]; }]];
    for (const [k, f] of tries) { try { const d = cp(); f(d); E.fixTense && E.fixTense(d); const r = render(d); out.push(k + ': ' + r.en + ' / ' + r.ja); } catch (e) { out.push(k + ': ERR ' + e.message); } }
    return out;
  }
  window.__build = (sp, withVar) => {
    items = []; H = sp.h || ''; E.buildLex([{ id: 'exc', items }]);
    try {
      const c = clause(sp); const r = render(c);
      const ok = norm(r.en) === norm(sp.en);
      return { h: sp.h, ok, target: sp.en, en: r.en, ja: r.ja, items: items.slice(), c, v: withVar ? variants(c) : undefined };
    } catch (e) { return { h: sp.h, ok: false, target: sp.en, err: e.message }; }
  };
})();
