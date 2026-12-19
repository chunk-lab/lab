import { lessonRows, lessonPlay } from './lesson.js';
import { SB } from './slot.js';
import { ENV } from './env.js';
import { sentenceJa, sentenceText } from './engine.js';
import { DB, practiceLex, currentPracticeWords, save, toast } from './common.js';
import { APP, SAMPLE, esc, go, normalize } from './play.js';
import { cached, resolveExample, showExample, closeExample } from './examples.js';

export const aiReady = () => !!((ENV.core && ENV.core.ai && ENV.core.ai.ready) || SAMPLE);
export async function askJ(system, user, max) {
  const ai = ENV.core && ENV.core.ai;
  if (ai && ai.ready) return ai.askJSON(system, user, max || 700);
  if (SAMPLE) { const r = await SAMPLE(system + '\n出力はJSONだけ。\n' + user, { modelTier: 'quick' }); const m = String(r && r.text || '').match(/\{[\s\S]*\}|\[[\s\S]*\]/); if (!m) throw new Error('AIの返事を読めませんでした'); return JSON.parse(m[0]); }
  throw new Error('AIのキーが入っていません');
}
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
export function render1(c) { try { const en = sentenceText({ main: c }), ja = sentenceJa({ main: c }); return en && /[a-z]/i.test(en) ? { en, ja } : null; } catch (e) { return null; } }
export function allPlays() { return DB.sets.flatMap(s => s.plays || []); }
// ▶:組み立て済みの文を「つくる」に読み込む
function remember(p) {
  DB.memo=[p,...(DB.memo||[]).filter(x=>norm(x.en)!==norm(p.en))];
  save();toast('💾 この文を記憶しました');
}

export function loadPlay(p,bar) {
  closeExample();
  if(p.parts)p=lessonPlay(p.expr,p)||p;
  if(p.parts){
    ENV.root.querySelectorAll('.eg-plays,.eg-try').forEach(e=>e.remove());
    const another=aiReady() && (p.source==='word'||norm(p.expr)!==norm(p.en)) ? async panel=>{
      const next=await resolveExample({en:p.expr,ja:p.meaning},{force:true,ask:askJ,previous:[p]});
      if(panel.isConnected)loadPlay(next,bar);
    } : null;
    showExample(p,{bar,remember,another});
    return;
  }
  if (p.words || currentPracticeWords().length) practiceLex(p.words || []);
  document.querySelectorAll('.eg-inbox,.eg-plays,.eg-try').forEach(e => e.remove());
  Object.assign(SB,{np:{S:null,O:null,C:null},r:null,sub:null,q:'',beDef:false,pend:null,nxt:null});
  APP.reelObjMemo=null;
  APP.S = { main: JSON.parse(JSON.stringify(p.clause)) }; APP.active = 'main'; APP.lsub = null; APP.pass = {}; APP.open = null; APP.finished = true; APP.hist = [];
  try { normalize(); } catch (e) { console.error(e); }
  go('make');
}
// ===== 文の記憶(その人の端末だけ):いまの文を覚えておいて、いつでも引き出す =====
export function saveMemo() {
  const m = APP.S && APP.S.main, r = m && m.pred ? render1(m) : null; if (!r) { toast('まず、文を作ってね'); return false; }
  DB.memo = DB.memo || []; DB.memo = DB.memo.filter(x => norm(x.en) !== norm(r.en)); DB.memo.unshift({ words: currentPracticeWords().slice(), id: 'm' + Date.now().toString(36), en: r.en, ja: r.ja, clause: JSON.parse(JSON.stringify(m)), at: Date.now() });
  save(); toast('💾 この文を記憶しました'); return true;
}
// 記憶した文・表現の文の一覧(▶で「つくる」に、×で消す)
export function showPlays() {
  const root = ENV.root; if (!root) return; root.querySelector('.eg-plays')?.remove();
  const draw = () => {
    const memo = DB.memo || [], pl = allPlays(); root.querySelector('.eg-plays')?.remove();
    const row = (p, src, i) => `<div style="display:flex;gap:6px;margin-bottom:6px"><button data-l="${src}${i}" style="flex:1;text-align:left;border:0;border-radius:12px;background:#f4f1fb;padding:9px 12px;font:inherit"><b style="font-size:14px">▶ ${esc(p.en)}</b><br><small style="color:#8d7f9e">${esc(p.ja || '')}${p.expr && p.expr !== p.en ? '　(' + esc(p.expr) + ')' : ''}</small></button><button data-d="${src}${i}" aria-label="消す" style="border:0;background:none;font:inherit;color:#b06;padding:0 6px">×</button></div>`;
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
// 内蔵・保存済みの例文を優先。明示した場合だけ別の文を作る。
export async function runTry(q, sayStatus=()=>{}, force=false) {
  const en=String(q.en||'').trim().replace(/\s+/g,' ');
  if(!/[a-z]/i.test(en)){toast('英語を入れてね');return null;}
  sayStatus('例文を探しています…');
  return resolveExample({...q,en},{ask:aiReady()?askJ:null,sayStatus,force});
}
// 入力して「使ってみる」を押すだけの画面(単体で使える)
export function openTry(pre) {
  const root = ENV.root; if (!root) return; root.querySelector('.eg-try')?.remove();
  const el = document.createElement('div'); el.className = 'eg-try'; let cls = pre && pre.cls || '';
  el.addEventListener('click', e => { if (e.target === el && !(el.querySelector('[data-en]') || {}).value) el.remove(); });   // 外をタップ=とじる(英語を打ち込み中は閉じない)
  el.style.cssText = 'position:absolute;inset:0;z-index:50;background:#0006;display:flex;align-items:center;justify-content:center;padding:16px';
  const seg = (v, l) => `<button data-c="${v}" style="flex:1;border:0;border-radius:999px;padding:7px 4px;font:inherit;font-size:12px;background:${cls === v ? '#ffd36b' : '#f4f1fb'}">${l}</button>`;
  const draw = () => {
    const en0 = el.querySelector('[data-en]'), ja0 = el.querySelector('[data-ja]'), enV = en0 ? en0.value : (pre && pre.en) || '', jaV = ja0 ? ja0.value : (pre && pre.ja) || '';
    el.innerHTML = `<div style="background:#fff;border-radius:18px;padding:16px;max-width:380px;width:100%;max-height:100%;overflow:auto;color:#3b3552;font-weight:700"><div style="font-size:16px;font-weight:900;text-align:center">✨ 使ってみる</div>
      <div style="font-size:12px;color:#8d7f9e;margin:6px 0 8px;text-align:center">内蔵・保存済みの例文から選べます。${aiReady() ? "例文がないときだけ自動でAIを使います。" : "例文がなくても発音を練習できます。"}</div>
      <input data-en value="${esc(enV)}" placeholder="英語(例:hang out / at the station / apple)" autocomplete="off" autocapitalize="off" style="width:100%;box-sizing:border-box;border:2px solid #e3dcf3;border-radius:12px;padding:10px;font:inherit;margin-bottom:6px">
      <input data-ja value="${esc(jaV)}" placeholder="日本語の意味(なくてもOK)" autocomplete="off" style="width:100%;box-sizing:border-box;border:2px solid #e3dcf3;border-radius:12px;padding:10px;font:inherit;margin-bottom:8px">
      <div style="display:flex;gap:4px;margin-bottom:10px">${seg('', 'おまかせ')}${seg('word', '単語')}${seg('phrase', '熟語・慣用句')}${seg('sentence', '文章')}</div>
      <div data-exs style="margin:0 0 10px;max-height:34vh;overflow-y:auto"></div>
      <button data-go style="width:100%;border:0;border-radius:999px;padding:12px;background:linear-gradient(160deg,#ffd0dc,#ffb3c1);color:#fff;font:inherit;font-size:15px">使ってみる</button>
      ${aiReady()?'<button data-new style="width:100%;padding:9px;border:0;background:none;color:#6344a3">AIで別の例文を作る</button>':''}
      <div data-msg style="min-height:18px;font-size:12px;color:#8d7f9e;text-align:center;margin-top:6px"></div>
      <button data-x style="width:100%;border:0;background:none;font:inherit;font-size:12px;color:#8d7f9e;padding:6px">とじる</button></div>`;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cls = b.dataset.c; draw(); });
    // 内蔵の例文(句動詞・熟語・単語の例文集、本の文)を先に出す。選ぶと、その文を「つくる」の枠に分けて遊べる
    const box = el.querySelector('[data-exs]'), enI = el.querySelector('[data-en]'); let tm = 0;
    const exSearch = async () => {
      const w = enI.value.trim(), find = ENV.core && ENV.core.useit && ENV.core.useit.find; if (!box) return;
      if (!/[a-z]/i.test(w) || !find) { box.innerHTML = ''; return; }
      let L = [];
      try {
        const direct=await ENV.core.useit.lookup?.(w) || [];
        L=lessonRows(w,direct).concat(cached(w));
        if(!L.length)L=await find(w,true);
      } catch { L=cached(w); }
      if (enI.value.trim() !== w) return;   // 入力が変わっていたら捨てる
      box.innerHTML = L.length ? `<div style="font-size:12px;color:#8d7f9e;margin:0 0 4px">📖 例文を選んで組み立てる</div>` + L.map((x, i) => `<button data-ex="${i}" style="display:block;width:100%;text-align:left;border:2px solid #e3dcf3;background:#faf8ff;border-radius:12px;padding:8px 10px;margin:0 0 5px;font:inherit;color:#3b3552"><span style="font-size:14px">${x.editable?'<b style="display:block;color:#6744a2;font-size:12px">通常画面で編集</b>':''}${esc(x.en)}</span><br><span style="font-size:11px;color:#8d7f9e;font-weight:600">${esc(x.ja || '')}</span></button>`).join('') : `<div style="font-size:12px;color:#8d7f9e">例文が見つかりませんでした。</div>`;
      box.querySelectorAll('[data-ex]').forEach(b => b.onclick = async () => {
        const x = L[+b.dataset.ex], msg = el.querySelector('[data-msg]'); b.disabled = true;
        try { const p = await runTry({ en: w, row: x }, t => { msg.textContent = t; }); if (p && el.isConnected) { el.remove(); loadPlay(p); return; } } catch (e) { console.error(e); msg.textContent = String(e && e.message || e).slice(0, 80); }
        b.disabled = false;
      });
    };
    if (enI) { enI.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(exSearch, 350); }); exSearch(); }
    el.querySelector('[data-x]').onclick = () => el.remove();
    el.querySelectorAll('[data-go],[data-new]').forEach(btn=>btn.onclick = async () => {
      const msg = el.querySelector('[data-msg]'); const buttons=el.querySelectorAll('[data-go],[data-new]'); buttons.forEach(b=>b.disabled=true);
      try { const p = await runTry({ en: el.querySelector('[data-en]').value, ja: el.querySelector('[data-ja]').value, cls: cls || undefined }, t => { msg.textContent = t; }, btn.hasAttribute('data-new')); if (p && el.isConnected) { el.remove(); loadPlay(p); return; } } catch (e) { console.error(e); msg.textContent = String(e && e.message || e).slice(0, 80); }
      buttons.forEach(b=>b.disabled=false);
    });
  };
  (root.closest('.cs-mount') || root).appendChild(el); draw(); const f = el.querySelector('[data-en]'); if (f && !f.value) setTimeout(() => f.focus(), 50);
}

// 受け取った表現は練習用。セットや記憶した文には書き込まない。
export function prepareExpression(q, local = false, core=ENV.core) {
  return resolveExample(q,{local,core,ask:!local && aiReady()?askJ:null});
}
