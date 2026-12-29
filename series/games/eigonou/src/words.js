// 「ことば」の画面(英ラボを開いたら、まずここ)
//  単語集:例文のある3,895語を、ランク(初級・中級・上級のタブ)→ 20語のセット → 語 の順にたどる。語をタップ → 例文が「つくる」に入る。
//         セットは順番に開く(有料会員も同じ):前のセットの半分(ECON.exc.openAt)に ✓ が付くと次が開く。ダイヤで1セット/ランクまとめて開ける(ずっと開いたまま)。
//         「つくる」で完成させた語に ✓ が付く(DB.excDone)。いちばん上の「つぎ」は、まだ ✓ のない最初の語。
//  自分 :さがした・登録した言葉と、保存した文。
//  並びは core/dict/exc/index.js(pack.py が作る。見出し語の順だけ)。開いたときに1回だけ読む。
import { ENV } from './env.js';
import { DB, refreshLex, save, toast } from './common.js';
import { APP, VIEWS, esc, go } from './play.js';
import { playExc, loadPlay, openTry, runTry, sourceName } from './playsent.js';
import { ECON } from '../../../core/economy.js';

const SET_N = 20, STAGE = ['初級', '中級', '上級'];
const W = { tab: 'list', rank: null, open: {}, idx: null };
const MB = () => (ENV.core && ENV.core.member) || null;
const owns = id => { try { return !!(MB() && MB().owns(id)); } catch (e) { return false; } };
// セットが開いているか:最初のセット / ダイヤで開いた / 1つ前のセット(ランクをまたいで続く)の半分が ✓
function isOpen(idx, s, k) {
  if (s === 0 && k === 0) return true;
  if (owns('exc:' + s + '-' + k) || owns('exc:r' + s)) return true;
  const ps = k > 0 ? s : s - 1, pl = sets(idx[ps]), pk = k > 0 ? k - 1 : pl.length - 1;
  return pl[pk].filter(done).length >= Math.min(ECON.exc.openAt, pl[pk].length);
}
const needOf = (idx, s, k) => { const ps = k > 0 ? s : s - 1, pl = sets(idx[ps]), pk = k > 0 ? k - 1 : pl.length - 1; return Math.max(0, Math.min(ECON.exc.openAt, pl[pk].length) - pl[pk].filter(done).length); };
let idxP = null;
const loadIdx = () => idxP || (idxP = new Promise((ok, ng) => { const s = document.createElement('script'); s.src = ENV.core.base + 'core/dict/exc/index.js'; s.onload = () => ok(window.__csExcIdx || []); s.onerror = () => { idxP = null; ng(new Error('index')); }; document.head.appendChild(s); }));
const done = h => !!(DB.excDone && DB.excDone[h]);
const sets = list => { const o = []; for (let i = 0; i < list.length; i += SET_N) o.push(list.slice(i, i + SET_N)); return o; };
function nextWord(idx) { for (let s = 0; s < idx.length; s++) for (let i = 0; i < idx[s].length; i++) if (!done(idx[s][i]) && isOpen(idx, s, Math.floor(i / SET_N))) return { s, set: Math.floor(i / SET_N), h: idx[s][i] }; return null; }

// 語の例文を「つくる」に入れる(AIなし)
async function playWord(h, btn) {
  if (btn) btn.disabled = true;
  try {
    const e = await ENV.core.useit.excOf(h);
    if (!e) { toast('この語の例文が見つかりませんでした'); return; }
    loadPlay(playExc({ en: e.en, ja: e.ja, exc: e }));
    APP.excHead = h;   // 完成させたら ✓
    toast(`「${h}」の例文です。言葉を入れかえて遊んで、「完成」で ✓`);
  } catch (er) { console.error(er); toast('読みこめませんでした'); } finally { if (btn) btn.disabled = false; }
}

function listHTML(idx) {
  const nx = nextWord(idx);
  if (W.rank == null) W.rank = nx ? nx.s : 0;
  if (nx && W.open[nx.s + '-' + nx.set] === undefined) W.open[nx.s + '-' + nx.set] = true;   // はじめは「つぎ」のあるセットを開いておく
  let h = `<div class="wd-rank">${idx.map((l, s) => `<button class="${W.rank === s ? 'on' : ''}" data-rk="${s}"><b>${STAGE[s]}</b><small>${l.filter(done).length}/${l.length}語</small></button>`).join('')}</div>`;
  h += nx ? `<button class="wd-next" data-w="${esc(nx.h)}"><small>つぎの言葉 ・ ${STAGE[nx.s]} セット${nx.set + 1}</small><b>${esc(nx.h)}</b><small>▶ タップして例文を組み立てる</small></button>` : `<p class="note">🎉 開いている言葉は、ぜんぶ完成させました</p>`;
  const s = W.rank, list = idx[s], ss = sets(list), allOpen = ss.every((_, k) => isOpen(idx, s, k));
  if (!allOpen) h += `<button class="wd-buyr" data-br="${s}">🔓 ${STAGE[s]}をまとめて開く <b>💎${ECON.exc.rankGems[s]}</b></button>`;
  let firstLock = true;
  ss.forEach((ws, k) => {
    const m = ws.filter(done).length, op = isOpen(idx, s, k), o2 = op && W.open[s + '-' + k];
    if (!op) { const msg = firstLock ? `前のセットをあと${needOf(idx, s, k)}語で開く` : ''; firstLock = false; h += `<div class="wd-set lock"><span class="nm">🔒 セット${k + 1}</span><em>${msg}</em><button class="wd-buy" data-bs="${s}-${k}">💎${ECON.exc.setGems}</button></div>`; return; }
    h += `<button class="wd-set${m === ws.length ? ' full' : ''}${o2 ? ' op' : ''}" data-set="${s}-${k}"><span class="nm">セット${k + 1}</span><span class="pb"><i style="width:${Math.round(m / ws.length * 100)}%"></i></span><em>${m}/${ws.length}</em></button>`;
    if (o2) h += `<div class="wd-ws">${ws.map(w => `<button class="wd-w${done(w) ? ' ok' : ''}" data-w="${esc(w)}">${done(w) ? '✓ ' : ''}${esc(w)}</button>`).join('')}</div>`;
  });
  return h;
}
// ダイヤで開く(確かめてから)
function buy(id, gems, label) {
  const M = MB(); if (!M) return toast('いまは開けません');
  const have = M.gems ? M.gems() : 0;
  const d = document.createElement('div'); d.className = 'idmcard';
  d.innerHTML = `<div class="box"><div class="hd"><b>🔓 ${esc(label)}</b></div><div class="mean">💎${gems} で開く</div><p>ずっと開いたままです。持っているダイヤ:💎${have}</p><div class="row"><button class="ng">やめる</button><button class="ok">開く</button></div></div>`;
  (ENV.root || document.body).appendChild(d);
  d.onclick = e => { if (e.target === d) d.remove(); };
  d.querySelector('.ng').onclick = () => d.remove();
  d.querySelector('.ok').onclick = () => { d.remove(); if (!M.buy(id, gems)) return toast('ダイヤが足りません'); toast(`🔓 ${label}を開きました`); renderWords(); };
}

function mineHTML() {
  const items = DB.sets.filter(s => !s.auto).flatMap(s => s.items.map(it => ({ s, it }))).reverse(), memo = DB.memo || [];
  const row = (l, a, b) => `<div class="wd-row"><button class="wd-rl" ${a}>${l}</button><button class="wd-x" ${b} aria-label="消す">×</button></div>`;
  return `<h3>さがした・登録した言葉 <small class="note">${items.length}</small></h3>
    ${items.length ? items.map(({ s, it }) => row(`▶ ${esc((it.en + (it.tail ? ' ' + it.tail : '')).trim())} <small>${esc(it.ja || '')}</small>`, `data-it="${s.id}|${it.id}"`, `data-di="${s.id}|${it.id}"`)).join('') : '<p class="note">まだありません。🔍 でさがすと、ここに入ります。</p>'}
    <button class="chip" data-reg>＋ ことばを登録する</button>
    <h3>保存した文 <small class="note">${memo.length}</small></h3>
    ${memo.length ? memo.map((p, i) => row(`▶ ${esc(p.en)}<small>${sourceName(p.source)}　${esc(p.ja || '')}</small>`, `data-m="${i}"`, `data-dm="${i}"`)).join('') : '<p class="note">まだありません。「つくる」の ☆保存 で入ります。</p>'}`;
}

export async function renderWords() {
  const R = ENV.root && ENV.root.querySelector('#words'); if (!R) return;
  const g = MB() && MB().gems ? MB().gems() : null;
  const top = `<div class="wd-top"><h2>ことば</h2>${g != null ? `<span class="wd-gem">💎${g}</span>` : ''}<button class="ib" data-find aria-label="さがす">🔍</button><button class="ib" data-cfg aria-label="設定">⚙️</button></div>
    <div class="seg wd-tab"><button class="${W.tab === 'list' ? 'on' : ''}" data-tab="list">単語集</button><button class="${W.tab === 'mine' ? 'on' : ''}" data-tab="mine">自分</button></div>`;
  let body = '';
  if (W.tab === 'list') { try { W.idx = W.idx || await loadIdx(); body = listHTML(W.idx); } catch (e) { body = '<p class="note">単語集を読みこめませんでした。通信を確かめてね。</p>'; } }
  else body = mineHTML();
  const sc = R.scrollTop; R.innerHTML = top + `<div class="wd-body">${body}</div>`; R.scrollTop = sc;
  R.querySelector('[data-find]').onclick = () => openTry();
  R.querySelector('[data-cfg]').onclick = () => go('settings');
  R.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { W.tab = b.dataset.tab; renderWords(); });
  R.querySelectorAll('[data-rk]').forEach(b => b.onclick = () => { W.rank = +b.dataset.rk; renderWords(); });
  R.querySelectorAll('[data-bs]').forEach(b => b.onclick = () => { const [s, k] = b.dataset.bs.split('-'); buy('exc:' + s + '-' + k, ECON.exc.setGems, `${STAGE[s]} セット${+k + 1}`); });
  R.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { const s = +b.dataset.br; buy('exc:r' + s, ECON.exc.rankGems[s], `${STAGE[s]}のぜんぶのセット`); });
  R.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set; W.open[k] = !W.open[k]; renderWords(); });
  R.querySelectorAll('[data-w]').forEach(b => b.onclick = () => playWord(b.dataset.w, b));
  R.querySelector('[data-reg]')?.addEventListener('click', () => go('reg'));
  R.querySelectorAll('[data-it]').forEach(b => b.onclick = async () => {
    const [sid, iid] = b.dataset.it.split('|'), st = DB.sets.find(x => x.id === sid), it = st && st.items.find(i => i.id === iid); if (!it) return;
    const en = (it.en + (it.tail ? ' ' + it.tail : '')).trim(), e = await ENV.core.useit.excOf(en.toLowerCase()).catch(() => null);
    if (e) { loadPlay(playExc({ en: e.en, ja: e.ja, exc: e })); return; }
    b.disabled = true; try { const p = await runTry({ en, ja: it.ja, kind: it.kind }); if (p) loadPlay(p); } catch (er) { toast(String(er && er.message || er).slice(0, 60)); } b.disabled = false;
  });
  R.querySelectorAll('[data-di]').forEach(b => b.onclick = () => { const [sid, iid] = b.dataset.di.split('|'), st = DB.sets.find(x => x.id === sid); if (st) { st.items = st.items.filter(i => i.id !== iid); save(); refreshLex(); renderWords(); } });
  R.querySelectorAll('[data-m]').forEach(b => b.onclick = () => loadPlay(DB.memo[+b.dataset.m]));
  R.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => { DB.memo.splice(+b.dataset.dm, 1); save(); renderWords(); });
}
VIEWS.words = renderWords;

// Share the normal unlock rules with the visual editor. Only the private QA build
// compiles in the complete index. No URL or runtime switch can unlock the store builds.
export async function exampleHeads(){
  const idx=await loadIdx();
  if(process.env.NODE_ENV==='lab-preview')return idx;
  return idx.map((items,s)=>sets(items).filter((_,k)=>isOpen(idx,s,k)).flat());
}

// Preserve offsets without exposing the headwords of closed sets to the picker.
export async function unlockedOffsets(){
  const [idx,open]=await Promise.all([loadIdx(),exampleHeads()]);
  const allowed=new Set(open.flat());
  return idx.flat().map(head=>allowed.has(head)?head:null);
}
