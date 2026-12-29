import { ENV } from './env.js';
import { LEX, buildLex, newClause, sentenceJa, sentenceText, sentenceComplete, sentenceParts, predV, ST, CJ } from './engine.js';
import { DB, practiceLex, currentPracticeWords, REG, autoExtra, judge, makeItem, refreshLex, save, toast, dupOf } from './common.js';
import { mySet } from './addword.js';
import {conditional, sentenceSystem, validateSpec, matches} from './sentenceSpec.js';
import { sbReset } from './slot.js';
import { APP, SAMPLE, esc, go, normalize } from './play.js';
// ================= 完成した文を、組み立て済みの状態で用意する =================
// 英語脳は、文を「誰が・どうする・何を・いつ・どこ・どんなふうに」の枠に1つずつ入れて作る。
// 登録した表現を使った文を、枠ぜんぶ埋めた状態(clause)で持っておき、▶ を押すと「つくる」にそのまま読み込む。
//   AIがあれば:例文を枠に分けてもらい(足りない部品は登録)、エンジンで組み立てる。端末内の練習は明示的に区別する。
// AIに聞いてJSONで返してもらう(使っている人のAIのキー → なければClaude内蔵のsample)
export const aiReady = () => !!((ENV.core && ENV.core.ai && ENV.core.ai.ready) || SAMPLE);
export async function askJ(system, user, max) {
  const ai = ENV.core && ENV.core.ai;
  if (ai && ai.ready) return ai.askJSON(system, user, max || 700);
  if (SAMPLE) { const r = await SAMPLE(system + '\n出力はJSONだけ。\n' + user, { modelTier: 'quick' }); const m = String(r && r.text || '').match(/\{[\s\S]*\}|\[[\s\S]*\]/); if (!m) throw new Error('AIの返事を読めませんでした'); return JSON.parse(m[0]); }
  throw new Error('AIのキーが入っていません');
}
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const fullOf = x => norm((x.en || '') + ' ' + (x.tail || '') + ' ' + (x.prep || ''));
const SUBJ = { i: 'i', you: 'you', he: 'he', she: 'she', we: 'we', they: 'they', it:'it' }, OBJ = { me: 'i', him: 'he', her: 'she', us: 'we', them: 'they', you: 'you' };
const NOUNK = ['people', 'things'];
function findId(kind, full) { const k = norm(full), noArt = k.replace(/^(a|an|the) /, ''); const x = (LEX[kind] || []).find(y => (temporary || y.custom !== 'practice') && !y.caus && (fullOf(y) === k || fullOf(y) === noArt)); return x ? x.id : null; }
// 言葉を探し、なければ登録して(マイセットへ)、idを返す
// 外から受け取った文の追加語は、その文にだけ添える。登録用のセットには書かない。
let temporary = null;
function ensure(kind, full, ja, x, cls, force=false) {
  let id = !force && findId(kind, full); if (id) return id;
  if (temporary) {
    const it = makeItem(kind,{ en:full, ja:ja||'', e:'', x:{...autoExtra(kind,full,ja||''), ...x} });
    if (!it?.en) return null;
    it.cls = cls || (/\s/.test(full.trim()) ? 'phrase' : 'word');
    temporary.push(it);
    buildLex([{id:'practice',items:temporary}]);
    return it.id;
  }
  const bak = { en: REG.en, ja: REG.ja, e: REG.e, x: REG.x };
  try {
    REG.en = full; REG.ja = ja || ''; REG.e = ''; REG.x = Object.assign({}, autoExtra(kind, full, ja || ''), x || {});
    const it = makeItem(kind); if (!it || !it.en) return null;
    it.cls = cls || (/\s/.test(full.trim()) ? 'phrase' : 'word');
    const dd = dupOf(it); if (dd) { refreshLex(); return dd.id; }   // もう入っている(届いたことばなど)。二重には入れない
    mySet().items.push(it); save(); refreshLex(); return it.id;
  } finally { Object.assign(REG, bak); }
}
function nounRef(word, kind, ja, plural) {
  const w = norm(word); if (!w) return null;
  if (Object.hasOwn(SUBJ,w)) return 'p:' + SUBJ[w]; if (Object.hasOwn(OBJ,w)) return 'p:' + OBJ[w];
  const k=NOUNK.includes(kind)?kind:'things';
  const bare=t=>norm(t).replace(/^(a|an|the) /,'');
  const example=!ja&&LEX[k].find(n=>bare(n.en)===bare(word)&&n.ja);
  const gloss=String(ja||example?.ja||'').trim().replace(/[はがをにもへ]$/,'');
  const number=typeof plural==='boolean'?{pl:+plural}:/^one of /i.test(w)?{pl:0}:undefined;
  const id=ensure(k,word,gloss,number);
  return id?(k==='people'?'p:':'t:')+id:null;
}
const TENSES = ['pres', 'past', 'fut', 'prog', 'pastprog', 'perf'];
// AIが返した枠(spec)→ clause。作れなければ null
// AIが「has / goes / got over / looking forward to」のように活用した形で返しても、英語脳が使う原形(have / go / get over)に戻す
const IRR = { has: 'have', had: 'have', having: 'have', does: 'do', did: 'do', done: 'do', doing: 'do', goes: 'go', went: 'go', gone: 'go', going: 'go', is: 'be', am: 'be', are: 'be', was: 'be', were: 'be', been: 'be', being: 'be', gets: 'get', got: 'get', gotten: 'get', getting: 'get', makes: 'make', made: 'make', making: 'make', takes: 'take', took: 'take', taken: 'take', taking: 'take', comes: 'come', came: 'come', coming: 'come', sees: 'see', saw: 'see', seen: 'see', puts: 'put', says: 'say', said: 'say', runs: 'run', ran: 'run', running: 'run', sits: 'sit', sat: 'sit', sitting: 'sit', gives: 'give', gave: 'give', given: 'give', keeps: 'keep', kept: 'keep', looks: 'look', thinks: 'think', thought: 'think', brings: 'bring', brought: 'bring', finds: 'find', found: 'find', knows: 'know', knew: 'know', known: 'know', tells: 'tell', told: 'tell', leaves: 'leave', left: 'leave', stands: 'stand', stood: 'stand', falls: 'fall', fell: 'fall', fallen: 'fall', breaks: 'break', broke: 'break', broken: 'break', holds: 'hold', held: 'hold', turns: 'turn', sets: 'set', lets: 'let', lies: 'lie', ties: 'tie', dies: 'die' };
function baseHead(w) {
  const lw = w.toLowerCase(); if (IRR[lw]) return IRR[lw];
  const has = x => LEX.verbs.some(v => String(v.en || '').toLowerCase().split(' ')[0] === x);
  if (has(lw)) return lw;
  const c = [];
  if (/ies$/.test(lw)) c.push(lw.slice(0, -3) + 'y');
  if (/(s|x|z|ch|sh|o)es$/.test(lw)) c.push(lw.slice(0, -2));
  if (/s$/.test(lw) && !/ss$/.test(lw)) c.push(lw.slice(0, -1));
  if (/ied$/.test(lw)) c.push(lw.slice(0, -3) + 'y');
  if (/ed$/.test(lw)) { c.push(lw.slice(0, -2), lw.slice(0, -1)); if (/(.)\1ed$/.test(lw)) c.push(lw.slice(0, -3)); }
  if (/ing$/.test(lw)) { c.push(lw.slice(0, -3), lw.slice(0, -3) + 'e'); if (/(.)\1ing$/.test(lw)) c.push(lw.slice(0, -4)); }
  const hit = c.find(has); if (hit) return hit;
  // 辞書に無い語は、三単現の -s/-es だけ安全に直す
  if (/ies$/.test(lw)) return lw.slice(0, -3) + 'y';
  if (/(s|x|z|ch|sh|o)es$/.test(lw)) return lw.slice(0, -2);
  if (/[^s]s$/.test(lw) && !/(us|is)$/.test(lw)) return lw.slice(0, -1);
  return lw;
}
export function baseVerb(p) {
  const ws = String(p || '').trim().replace(/^to\s+/i, '').split(/\s+/); if (!ws[0]) return '';
  if (ws[0].toLowerCase() === 'be' && ws.length > 1) return ws.join(' ').toLowerCase();   // be going to など
  ws[0] = baseHead(ws[0]); return ws.join(' ');
}
export function clauseFromSpec(sp) {
  if (!sp || !sp.verb) return null;
  sp = Object.assign({}, sp, { verb: baseVerb(sp.verb) || sp.verb });
  const c = newClause(), subj=nounRef(sp.subject||'I',sp.subject_kind,sp.subject_ja,sp.subject_plural);
  if(!subj)return null;
  c.subj=subj;
  if(sp.verb==='be'){
    const state=sp.state||sp.object||sp.place;
    if(!state)return null;
    let id;
    if(!sp.state&&!sp.object){
      const place=ensure('places',state,String(sp.place_ja||'').replace(/に(ある|いる)$/,''));
      const loc=place?.startsWith('lc_')?'ls_'+place.slice(3):'ls_adv_'+place;
      if(ST(loc))id=loc;
      sp.place=null;
    }
    id ||= ensure('states',state,sp.state_ja||sp.object_ja||sp.place_ja||'');
    if(!id)return null;
    c.pred={k:'s',id};
  }else{
    const head=x=>String(x||'').trim().split(/\s+/)[0];
    const extra={fr:['intr','tr','both'].includes(sp.verb_fr)?sp.verb_fr:sp.object?'tr':'intr'};
    if(sp.past)extra.past=head(sp.past);
    if(sp.pp)extra.pp=head(sp.pp);
    // A word can have more than one valency. Preserve the built-in entry.
    const existing=findId('verbs',sp.verb),known=existing&&LEX.verbs.find(v=>v.id===existing);
    const variant=temporary&&known&&(known.fr==='cl'||(sp.object?known.fr==='intr':known.fr==='tr'&&extra.fr==='intr'));
    const id=ensure('verbs',sp.verb,sp.verb_ja||known?.ja||'',extra,undefined,variant);
    if(!id)return null;
    c.pred={k:'v',id};
    if(sp.object){
      if(predV(c)?.fr==='intr')return null;
      c.obj=nounRef(sp.object,sp.object_kind,sp.object_ja,sp.object_plural);
      if(!c.obj)return null;
      c.useObj=true;
    }
  }
  for(const [f,k] of [['time','times'],['place','places'],['manner','manners'],['lead','leads']]){
    if(sp[f])c[f]=ensure(k,String(sp[f]).replace(/,$/,''),sp[f+'_ja']||'');
  }
  c.tense=TENSES.includes(sp.tense)?sp.tense:'pres';
  c.modal=sp.modal||null;c.neg=sp.neg===true;
  if(sp.question===true)c.q={};
  return c;
}
// AIなしの型どおりの文(登録画面の「ゲームではこう使われます」と同じ作り)
export function autoClause(kind, id, item) {
  const mk = o => Object.assign(newClause(), o);
  if (kind === 'verbs') { const v = LEX.verbs.find(x => x.id === id), tr = v && v.fr !== 'intr', tags = (v && v.t) || [], hang = /\b(to|of|with|for|on|at|in|about|from|into)$/.test(String(v && v.en || '').trim()), idm = v && (v.cls === 'phrase' && v.tail && !/\b(to|of|with|for|on|at|in|about|from|into)$/.test(String(v.tail).trim())), ob = tr && !idm ? (LEX.things.find(t => tags.some(g => (t.t || []).includes(g))) || (hang ? LEX.things[0] : null)) : null; return mk({ subj: 'p:i', pred: { k: 'v', id }, useObj: !!ob, obj: ob ? 't:' + ob.id : null, tense: 'past', time: 'yesterday' }); }
  if (kind === 'things') return mk({ subj: 'p:i', pred: { k: 'v', id: 'like' }, useObj: true, obj: 't:' + id });
  if (kind === 'people') return mk({ subj: 'p:' + id, pred: { k: 's', id: 'happy' } });
  if (kind === 'states') return mk({ subj: 'p:he', pred: { k: 's', id }, tense: 'past' });
  if (kind === 'places') return mk({ subj: 'p:we', pred: { k: 'v', id: 'eat' }, place: id });
  if (kind === 'times') return mk({ subj: 'p:i', pred: { k: 'v', id: 'walk' }, time: id });
  if (kind === 'manners') return mk({ subj: 'p:she', pred: { k: 'v', id: 'run' }, manner: id });
  if (kind === 'leads') return null;
  return null;
}
// clause を実際に組み立てて、英語・日本語を確かめる(組めなければ null)
export function render1(c) { try { const en = sentenceText({ main: c }), ja = sentenceJa({ main: c }); return en && /[a-z]/i.test(en) ? { en, ja } : null; } catch (e) { return null; } }
// Resolve new words in a disposable lexicon. Failed or partial model replies
// must never change the user's vocabulary or the document being edited.
export async function makePlay(q,kind,onlyAi,local=false){
  let spec=null;
  const online=!local&&aiReady();
  if(online){
    const request={mode:onlyAi?'convert':'example',target:q.en,meaning:q.ja||'',kind,example:q.ex||'',translation:q.exja||''};
    spec=await askJ(sentenceSystem,JSON.stringify(request),1600);
    if(!validateSpec(spec,q.en,onlyAi))return null;
  }else if(onlyAi||!local)return null;
  const words=[];
  try{
    temporary=words;
    buildLex([]);
    let c,source,targetKind;
    if(online){
      c=clauseFromSpec(spec.main);
      if(!c)return null;
      if(spec.sub){
        const {join,front,clause}=spec.sub,sub=clauseFromSpec(clause);
        if(!sub||!CJ(join))return null;
        c.subs.conj={conj:join,front,c:sub};
      }
      source=q.source||(onlyAi?'converted':'ai');
    }else{
      if(q.ai?.slots?.verb){
        c=clauseFromSpec(q.ai.slots);
        if(c&&!norm(render1(c)?.en).includes(norm(q.en)))c=null;
      }
      if(!c){
        if(kind==='leads'||conditional(q.en)||norm(q.en)==='be')return null;
        const id=ensure(kind,q.en,q.ja||'',q.ai?.kind==='verbs'?{fr:q.ai.fr,past:q.ai.past,pp:q.ai.pp}:null,q.cls);
        c=id&&autoClause(kind,id);
      }
      source='local';
    }
    if(online&&words.some(w=>!w.ja?.trim()))return null;
    if(!c||online&&!sentenceComplete({main:c}))return null;
    const result=render1(c);
    if(!result)return null;
    if(online){
      const parts=sentenceParts({main:c});
      const verbs=parts.filter(p=>p.pos==='verb'&&p.key.endsWith('.verb')).map(p=>{
        const cl=p.clause==='m'?c:c.subs.conj?.c;
        return [cl?.pred.k==='s'?'be':fullOf(predV(cl)||{}),p.en];
      });
      if(!matches(result.en,spec,q.en,verbs))return null;
      const target=norm(q.en);
      for(const item of [spec.main,spec.sub?.clause].filter(Boolean)){
        for(const [slot,k] of Object.entries({verb:'verbs',subject:item.subject_kind,object:item.object_kind,state:'states',time:'times',place:'places',manner:'manners',lead:'leads'})){
          if(k&&norm(item[slot])===target)targetKind=k;
        }
      }
      c.keep=true;
    }
    return {source,targetKind,words,expr:q.en,...result,clause:c};
  }finally{
    temporary=null;
    if(DB)refreshLex();else buildLex([]);
  }
}
export const sourceName=source=>({ai:'AI例文',converted:'入力文・AIで分解',lesson:'内蔵例文',parsed:'内蔵例文・AIで分解',local:'自動練習',user:'自分で作成',edited:'自分で編集'})[source]||'保存済み';
export function savePlay(p, persist = true) { const set = mySet(); set.plays = (set.plays || []).filter(x => norm(x.expr) !== norm(p.expr)); set.plays.unshift(p); if (persist) save(); }
export function allPlays() { return DB.sets.flatMap(s => s.plays || []); }
// ▶:組み立て済みの文を「つくる」に読み込む
export function loadPlay(p) {
  if (p.words || currentPracticeWords().length) practiceLex(p.words || []);
  document.querySelectorAll('.eg-inbox,.eg-plays,.eg-try').forEach(e => e.remove());
  APP.excHead = null;
  if(p.source&&p.source!=='lesson')ENV.core?.ui?.toast?.(sourceName(p.source));
  // A different example always opens on the whole picture, even when the
  // last example was being edited. Keep edits to the same sentence intact.
  APP.reelKey = APP.reelObjMemo = APP.hlSnap = APP.hlMark = null;
  APP.finStage = 'ja'; APP.finBar = APP.finSm = false; APP.finScroll = 0;
  ENV.root?.querySelector('#app')?.classList.remove('lab-tools');
  APP.S = { main: JSON.parse(JSON.stringify(p.clause)) }; APP.S.main.origin={source:p.source||'saved',en:p.en}; APP.active = 'main'; APP.lsub = null; APP.pass = {}; APP.open = null; APP.finished = true; APP.hist = [];
  try { normalize(); } catch (e) { console.error(e); }
  go('make');
}
// ===== 文の記憶(その人の端末だけ):いまの文を覚えておいて、いつでも引き出す =====
export function saveMemo() {
  const m = APP.S && APP.S.main, r = m && m.pred ? render1(m) : null; if (!r) { toast('まず、文を作ってね'); return false; }
  DB.memo = DB.memo || []; DB.memo = DB.memo.filter(x => norm(x.en) !== norm(r.en)); DB.memo.unshift({ source:m.origin?(m.origin.en===r.en?m.origin.source:'edited'):'user', words: currentPracticeWords().slice(), id: 'm' + Date.now().toString(36), en: r.en, ja: r.ja, clause: JSON.parse(JSON.stringify(m)), at: Date.now() });
  save(); toast('💾 この文を記憶しました'); return true;
}
// 記憶した文・表現の文の一覧(▶で「つくる」に、×で消す)
export function showPlays() {
  const root = ENV.root; if (!root) return; root.querySelector('.eg-plays')?.remove();
  const draw = () => {
    const memo = DB.memo || [], pl = allPlays(); root.querySelector('.eg-plays')?.remove();
    const row = (p, src, i) => `<div style="display:flex;gap:6px;margin-bottom:6px"><button data-l="${src}${i}" style="flex:1;text-align:left;border:0;border-radius:12px;background:#f4f1fb;padding:9px 12px;font:inherit"><b style="font-size:14px">▶ ${esc(p.en)}</b><br><small style="color:#8d7f9e">${sourceName(p.source)}　${esc(p.ja || '')}${p.expr && p.expr !== p.en ? '　(' + esc(p.expr) + ')' : ''}</small></button><button data-d="${src}${i}" aria-label="消す" style="border:0;background:none;font:inherit;color:#b06;padding:0 6px">×</button></div>`;
    const el = document.createElement('div'); el.className = 'eg-plays';
    el.addEventListener('click', e => { if (e.target === el) el.remove(); });   // 外をタップ=とじる
    el.style.cssText = 'position:absolute;inset:0;z-index:50;background:#0006;display:flex;align-items:center;justify-content:center;padding:16px';
    el.innerHTML = `<div style="background:#fff;border-radius:18px;padding:14px;max-width:380px;width:100%;max-height:82vh;display:flex;flex-direction:column;color:#3b3552;font-weight:700"><div style="font-size:16px;font-weight:900;text-align:center">📚 記憶した文</div><div style="overflow:auto;margin:10px 0">
      <div style="font-size:12px;color:#8d7f9e;margin:4px 0">💾 自分で記憶した文</div>${memo.length ? memo.map((p, i) => row(p, 'm', i)).join('') : '<div style="font-size:12px;color:#8d7f9e;margin-bottom:6px">まだありません。文を作ったら、上の「💾 記憶」を押してね。</div>'}
      <div style="font-size:12px;color:#8d7f9e;margin:10px 0 4px">✨ 使ってみる・もらった表現の文</div>${pl.length ? pl.map((p, i) => row(p, 'p', i)).join('') : '<div style="font-size:12px;color:#8d7f9e">まだありません。</div>'}</div><button data-x style="border:0;background:none;font:inherit;font-size:13px;color:#8d7f9e;padding:6px">とじる</button></div>`;
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const k = b.dataset.l; loadPlay((k[0] === 'm' ? memo : pl)[+k.slice(1)]); });
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d, i = +k.slice(1); if (k[0] === 'm') DB.memo.splice(i, 1); else { const p = pl[i]; DB.sets.forEach(s => { s.plays = (s.plays || []).filter(x => x !== p && x.en !== p.en); }); } save(); draw(); });
    el.querySelector('[data-x]').onclick = () => el.remove(); (root.closest('.cs-mount') || root).appendChild(el);
  };
  draw();
}
// ===== 「使ってみる」:どんな単語・熟語・チャンク・文でも、入力したものにふさわしい文をAIが考えて、つくる画面に入れる =====
const guessCls = en => { const e = String(en || '').trim(), n = e.split(/\s+/).filter(Boolean).length; return /[.?!]$/.test(e) && n >= 3 || n >= 7 && !conditional(e) ? 'sentence' : n >= 2 ? 'phrase' : 'word'; };
export async function runTry({en,ja,cls,kind,source},say){
  en=String(en||'').trim().replace(/\s+/g,' ');ja=String(ja||'').trim();
  const fail=msg=>{if(say)say(msg);else toast(msg);return null};
  if(!/[a-z]/i.test(en))return fail('英語を入れてね');
  if(!aiReady())return fail('AI未設定です。設定でキーを入れるか、内蔵例文を選んでください。');
  cls=cls||guessCls(en);
  const convert=cls==='sentence';
  say?.(convert?'AIが文を役割ごとに分けています…':'AIが例文を作っています…');
  let p;
  try{p=await makePlay({en,ja,source},kind||(conditional(en)?'leads':undefined),convert)}
  catch{return fail('AIの回答を取得できませんでした。通信とAIの設定を確認してください。')}
  if(!p)return fail('AIの回答を元の意味や語順を保って組み立てられませんでした。もう一度試してください。');
  if(convert&&!source){
    const set=mySet();set.sentences||=[];
    if(!set.sentences.some(t=>norm(t.en)===norm(en)))set.sentences.push({en,ja});
  }else if(!convert){
    // Keep the original expression in My Set, never the model's failed attempts.
    const hit=p.words.find(w=>fullOf(w)===norm(en));
    const k=conditional(en)?'leads':/^be( |$)/i.test(en)?'verbs':hit?.kind||p.targetKind||kind||judge(en,ja);
    if(k&&k!=='sentence'&&!(k==='verbs'&&norm(en)==='be'))ensure(k,en,ja||hit?.ja||'',hit,cls);
  }
  savePlay(p);
  return p;
}
// 組み立て済みの例文(core/dict/exc)を、AIなしで「つくる」に入れる。枠は初期値をはぶいてあるので、初期値に重ねて元にもどすだけ
// keep: 例文はレベルや時制の自動調整を受けずに、そのまま出す(さわったら外れる)
export const fillC = c => { const o = Object.assign(newClause(c.type), c, { subs: {}, keep: true }); for (const k in (c.subs || {})) { const s = c.subs[k]; o.subs[k] = s && s.c ? Object.assign({}, s, { c: fillC(s.c) }) : s; } return o; };
export function playExc(x) { const p = { source:"lesson", words: x.exc.w, expr: x.en, en: x.en, ja: x.ja, clause: fillC(x.exc.c) }; savePlay(p); return p; }
// 入力して「使ってみる」を押すだけの画面(単体で使える)
export function openTry(pre) {
  const root = ENV.root; if (!root) return; root.querySelector('.eg-try')?.remove();
  const el = document.createElement('div'); el.className = 'eg-try'; let cls = pre && pre.cls || '';
  el.addEventListener('click', e => { if (e.target === el && !(el.querySelector('[data-en]') || {}).value) el.remove(); });   // 外をタップ=とじる(英語を打ち込み中は閉じない)
  el.style.cssText = 'position:absolute;inset:0;z-index:50;background:#0006;display:flex;align-items:center;justify-content:center;padding:16px';
  const seg = (v, l) => `<button data-c="${v}" style="flex:1;border:0;border-radius:999px;padding:7px 4px;font:inherit;font-size:12px;background:${cls === v ? '#ffd36b' : '#f4f1fb'}">${l}</button>`;
  const draw = () => {
    const en0 = el.querySelector('[data-en]'), ja0 = el.querySelector('[data-ja]'), enV = en0 ? en0.value : (pre && pre.en) || '', jaV = ja0 ? ja0.value : (pre && pre.ja) || '';
    el.innerHTML = `<div style="background:#fff;border-radius:18px;padding:16px;max-width:380px;width:100%;max-height:96%;overflow:auto;color:#3b3552;font-weight:700"><div style="font-size:16px;font-weight:900;text-align:center">✨ 使ってみる</div>
      <div style="font-size:12px;color:#8d7f9e;margin:6px 0 8px;text-align:center">英語を入れると、内蔵の例文を探します。</div>
      <input data-en value="${esc(enV)}" placeholder="英語(例:hang out / at the station / apple)" autocomplete="off" autocapitalize="off" style="width:100%;box-sizing:border-box;border:2px solid #e3dcf3;border-radius:12px;padding:10px;font:inherit;margin-bottom:6px">
      <input data-ja value="${esc(jaV)}" placeholder="日本語の意味(なくてもOK)" autocomplete="off" style="width:100%;box-sizing:border-box;border:2px solid #e3dcf3;border-radius:12px;padding:10px;font:inherit;margin-bottom:8px">
      <div style="display:flex;gap:4px;margin-bottom:10px">${seg('', 'おまかせ')}${seg('word', '単語')}${seg('phrase', '熟語・慣用句')}${seg('sentence', '文章')}</div>
      <div data-exs style="margin:0 0 10px;max-height:34vh;overflow-y:auto"></div>
      <button data-go style="width:100%;border:0;border-radius:999px;padding:12px;background:linear-gradient(160deg,#ffd0dc,#ffb3c1);color:#fff;font:inherit;font-size:15px">AIを設定する</button>
      <button data-own style="width:100%;border:0;border-radius:20px;padding:9px;background:#eff5ff;margin-top:6px;font:inherit">自分で文を作る</button>
      <div role="status" data-msg style="min-height:18px;font-size:12px;color:#8d7f9e;text-align:center;margin-top:6px"></div>
      <button data-x style="width:100%;border:0;background:none;font:inherit;font-size:12px;color:#8d7f9e;padding:6px">とじる</button></div>`;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cls = b.dataset.c; draw(); });
    // 内蔵の例文(句動詞・熟語・単語の例文集、本の文)を先に出す。選ぶと、その文を「つくる」の枠に分けて遊べる
    const box = el.querySelector('[data-exs]'), enI = el.querySelector('[data-en]'); let tm = 0;
    const exSearch = async () => {
      const w = enI.value.trim(), find = ENV.core && ENV.core.useit && ENV.core.useit.find; if (!box) return;
      if (!/[a-z]/i.test(w) || !find) { box.innerHTML = ''; return; }
      let L = []; try { L = (await find(w)).slice(0, 6); } catch (e) { }
      if (enI.value.trim() !== w) return;   // 入力が変わっていたら捨てる
      box.innerHTML = L.length ? `<div style="font-size:12px;color:#8d7f9e;margin:0 0 4px">📖 内蔵の例文</div>` + L.map((x, i) => `<button data-ex="${i}" style="display:block;width:100%;text-align:left;border:2px solid #e3dcf3;background:#faf8ff;border-radius:12px;padding:8px 10px;margin:0 0 5px;font:inherit;color:#3b3552"><span style="font-size:14px">${esc(x.en)}</span>${x.exc?'':'<small>　AIで分解</small>'}<br><span style="font-size:11px;color:#8d7f9e;font-weight:600">${esc(x.ja || '')}</span></button>`).join('') : `<div style="font-size:12px;color:#8d7f9e">内蔵の例文は見つかりませんでした。</div>`;
      box.querySelectorAll('[data-ex]').forEach(b => b.onclick = async () => {
        const x = L[+b.dataset.ex], msg = el.querySelector('[data-msg]'); b.disabled = true;
        try { const p = x.exc ? playExc(x) : await runTry({ en: x.en, ja: x.ja, cls: 'sentence',source:'parsed' }, t => { msg.textContent = t; }); if (p) { el.remove(); loadPlay(p); return; } } catch (e) { console.error(e); msg.textContent = String(e && e.message || e).slice(0, 80); }
        b.disabled = false;
      });
    };
    const update=()=>{
      el.querySelector('[data-go]').textContent=!aiReady()?'AIを設定する':(cls||guessCls(enI.value))==='sentence'?'AIで入力文を分解する':'AIで例文を作る';
    };
    update();
    el.querySelector('[data-own]').onclick=()=>{el.remove();go('make');if(APP.S?.main?.subj||APP.finished)sbReset();};
    if (enI) { enI.addEventListener('input', () => { update();box.innerHTML='';clearTimeout(tm); tm = setTimeout(exSearch, 350); }); exSearch(); }
    el.querySelector('[data-x]').onclick = () => el.remove();
    el.querySelector('[data-go]').onclick = async () => {
      const msg = el.querySelector('[data-msg]'), btn = el.querySelector('[data-go]');
      if(!aiReady()){
        msg.textContent='設定の「AIのキー」を入力してください。';
        ENV.core.ui.settings(update);
        return;
      }
      btn.disabled = true;
      try { const p = await runTry({ en: el.querySelector('[data-en]').value, ja: el.querySelector('[data-ja]').value, cls: cls || undefined }, t => { msg.textContent = t; }); if (p) { el.remove(); loadPlay(p); return; } } catch (e) { console.error(e); msg.textContent = String(e && e.message || e).slice(0, 80); }
      btn.disabled = false;
    };
  };
  (root.closest('.cs-mount') || root).appendChild(el); draw(); const f = el.querySelector('[data-en]'); if (f && !f.value) setTimeout(() => f.focus(), 50);
}

// 受け取った表現は練習用。セットや記憶した文には書き込まない。
export function prepareExpression(q, local = true) {
  const kind = q.ai?.kind || q.kind || judge(q.en, q.ja || '') || 'things';
  const sentence = kind === 'sentence';
  return makePlay({ ...q, practice:true }, sentence ? 'verbs' : kind, sentence, local||!aiReady());
}

