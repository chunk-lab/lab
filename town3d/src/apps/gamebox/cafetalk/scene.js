// 台本1つ分の会話と練習の判定(画面・3Dのことは何も知らない)。答えは選ばせない。聞こえた文から、通じたかを見る
const NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '), TEN = { 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty' };
const IRR = { "can't": 'can not', cannot: 'can not', "won't": 'will not', gonna: 'going to', wanna: 'want to', gotta: 'have to', "let's": 'lets', "o'clock": 'oclock', alright: 'all right', ok: 'okay', yeah: 'yes', mr: 'mister', mum: 'mom', im: 'i am', ive: 'i have', dont: 'do not', didnt: 'did not' };
export const clean = s => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/(\d):(\d\d)/g, '$1 $2').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
// 短い形をひらき、数字を言葉にする(聞き取りは端末によって I'm / I am、2 / two のどちらも返す)
// keep=打ち消し(don't など)は、ひらかずに残す。ひらくと「I do」と「I do not」の区別がつかなくなる
export const open = (s, keep) => clean(s).split(' ').map(w => (keep && /n't$/.test(w) ? w : IRR[w]) || (NUM[+w] && w !== '' && /^\d+$/.test(w) ? NUM[+w] : TEN[w]) || w.replace(keep ? /$^/ : /n't$/, ' not').replace(/'re$/, ' are').replace(/'ll$/, ' will').replace(/'ve$/, ' have').replace(/'d$/, ' would').replace(/'m$/, ' am').replace(/^(it|that|what|she|he|there|who|where|how|here)'s$/, '$1 is').replace(keep ? /$^/ : /'/g, '')).join(' ').replace(/\s+/g, ' ').trim();
const SMALL = new Set('a an the to of in on at for and or is am are was were be it i you my your me we our he she his her him this that these those do did does will would can could not so very really just please some any too as with by if'.split(' '));
const words = s => open(s).split(' ').filter(Boolean), core = L => { const c = L.filter(w => !SMALL.has(w)); return c.length ? c : L; };
function near(a, b) {   // 5文字以上は、1文字ちがいまで同じ言葉とみなす
  if (a === b || a === b + 's' || b === a + 's') return true; const n = a.length, m = b.length; if (Math.min(n, m) < 5 || Math.abs(n - m) > 1) return false;
  let i = 0; while (i < n && i < m && a[i] === b[i]) i++; let j = 0; while (j < n - i && j < m - i && a[n - 1 - j] === b[m - 1 - j]) j++; return Math.max(n, m) - i - j <= 1;
}
const share = (need, got) => (need.length ? need.filter(w => got.some(g => near(w, g))).length / need.length : 1);
export const alike = (a, b) => { const x = words(a), y = words(b); return x.length && y.length ? Math.min(share(core(y), x), share(y, x) * 1.2, share(x, y) * 1.4) : 0; };

const AGAIN = /\b(pardon|say (that|it) again|one more time|once more|repeat|slow(ly|er)?|didn'?t (hear|catch)|can'?t hear|excuse me|sorry)\b/;
// 1つの番の答え合わせ。戻り値の a=相手の返事、you=聞こえた文、how='re'言葉 / 'model'お手本に似ている / 'any'何でもよい番
export function match(step, alts, model = 0) {
  const L = [].concat(alts).filter(x => clean(x)); if (!L.length) return null; let weak = null;
  const find = t => { const v = [clean(t), open(t, 1)]; return step.ans.find(a => a.re && v.some(x => new RegExp(`(?<![\\w'])(?:${a.re})(?![\\w'])`).test(x))); };
  for (const you of L) { const a = find(you); if (a && !a.x) return { a, you, how: 're' }; if (a && !weak) weak = { a, you, how: 're' }; }
  for (const you of L) for (const r of [step.rep[model], ...step.rep]) if (r && alike(you, r[0]) >= 0.6) { const a = find(r[0]); if (a) return { a, you, how: 'model' }; }
  if (weak) return weak; if (AGAIN.test(clean(L[0]))) return { again: true, you: L[0] };
  const any = step.ans.find(a => a.n); for (const you of L) if (any && words(you).length >= any.n) return { a: any, you, how: 'any' };
  return { you: L[0] };
}

export function createSceneTalk(C, way = 0) {
  const M = C.missions[way % C.missions.length], by = k => C.steps.find(s => s.k === k), hit = new Set();
  const S = { i: 0, step: M.order[0][0], miss: 0, log: [], done: false, line: null }, cur = () => by(S.step), rep = () => cur().rep[M.order[S.i]?.[1]] || cur().rep[0];
  const L = p => ({ en: p[0], ja: p[1] }), add = (a, b) => ({ en: a.en + ' ' + b.en, ja: a.ja + ' ' + b.ja }), out = (say, x = {}) => ({ say: (S.line = say), step: S.step, ...x });
  const note = (you, better) => { const m = rep(); S.log.push({ q: cur().q[0], you, better: better && alike(you, m[0]) < 0.75 ? m[0] : null, ja: m[1] }); };
  function go(pre, to) {   // つぎの番へ。最後の番のあとは、終わりのあいさつ
    if (to) S.i = Math.max(0, M.order.findIndex(o => o[0] === to)); else S.i++; S.miss = 0;
    if (S.i >= M.order.length) { S.done = true; return out(add(pre, L(C.bye)), { ok: true, done: true }); }
    S.step = M.order[S.i][0]; return out(add(pre, L(cur().q)), { ok: true });
  }
  function reply(alts) {
    if (S.done) return null; const m = match(cur(), alts, M.order[S.i][1]); if (!m) return null; const s = cur(), q = L(s.q);
    if (m.a) { const back = m.a.go === S.step; note(m.you, m.how === 'any' || S.miss > 1 || m.a.x || alike(m.you, rep()[0]) < 0.45 && words(m.you).length < 3); if (!m.a.x) hit.add(S.step); const r = go(L([m.a.en, m.a.ja]), m.a.go); return back ? { ...r, hint: 1 } : r; }
    if (m.again) return out(q, { ok: true, slow: true });
    S.miss++; if (S.miss > 3) { note('……', true); return { ...go(L(["No worries. Let's move on.", '大丈夫。つぎへ行きましょう。'])), ok: false, skip: true, hint: 0 }; }
    return out(S.miss === 1 ? add(L(['Sorry?', 'ごめんなさい、もう一度いいですか?']), s.alt ? L(s.alt) : q) : add(L(["Sorry, I didn't catch that.", 'ごめんなさい、聞き取れませんでした。']), s.alt && S.miss === 2 ? L(s.alt) : q), { ok: false, slow: S.miss > 1, hint: Math.min(2, S.miss - 1) });
  }
  return { S, mission: M, start: () => out(L(cur().q)), reply, model: () => L(rep()), tip: () => cur().tip, goals: () => M.goals.map(([k, ja]) => ({ ja, ok: hit.has(k) })) };
}

// --- 練習 ---
const headOf = en => words(en.replace(/〜(ing)?/g, ' ').replace(/…/g, ' '));
export function buildDrills(C) {
  const phrases = C.steps.map(s => ({ k: s.k, en: s.q[0], ja: s.q[1], why: s.why, rep: s.rep, tip: s.tip, s }));
  const frames = C.frames.map(f => ({ ...f, head: f.en.replace(/〜(ing)?/g, '').replace(/\s+([.?!,])/g, '$1').replace(/[ .,]+$/, '').replace(/^[ .,]+/, '').trim(), hw: headOf(f.en) }));
  return { phrases, frames };
}
// 練習の判定。文の形(言い回し)と、入れかえる言葉の両方が言えたか。足りない所を1つだけ言う
export function judgeScene(it, alts) {
  const L = [].concat(alts).filter(x => clean(x)); if (!L.length) return null;
  if (it.p) { const m = match(it.p.s, L), ok = !!m.a; return ok ? { ok, you: m.you, msg: '通じた!' } : { ok, you: L[0], msg: it.p.tip }; }
  const f = it.f, fixed = !it.w ? words(it.en).filter(w => !f.hw.includes(w)) : [];
  const R = L.map(a => {
    const g = words(a), h = share(f.hw, g) >= (f.hw.length < 3 ? 1 : 0.65) || share(core(f.hw), g) === 1 && share(f.hw, g) >= 0.5;
    const w = it.w ? it.w.every(alt => alt.some(x => share(core(words(x)), g) >= (core(words(x)).length > 2 ? 0.66 : 1))) : fixed.length ? share(core(fixed), g) >= 0.5 : h; return { a, h, w, n: (h ? 1 : 0) + (w ? 2 : 0) };
  }), b = R.reduce((x, y) => (y.n > x.n ? y : x));
  if (b.h && b.w) return { ok: true, you: b.a, msg: '通じた!' }; const say = it.w ? it.w.map(x => x[0]).join(' … ') : it.en;
  return { ok: false, you: b.a, msg: b.w && !b.h ? `そこは聞こえたよ! 「${f.head}」の形にしてみよう` : b.h ? `「${f.head}」は言えてる! あとは「${say}」` : 'もう一度、ゆっくり言ってみよう' };
}
